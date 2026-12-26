#!/usr/bin/env python3
"""
Resilient Rotating-WebSocket Colab Driver v3 for Lisan Video Studio (Pure-Python Drive v3 API, ZERO rclone on VM!)
- Extracts ONLY {client_id, client_secret, refresh_token} from local [gdrive] config into a temp
  0600 JSON, uploads to /tmp/_gd_creds.json on Colab, and immediately removes local temp file.
- Launches colab_render.py (zero rclone!) and streams /tmp/vjob.log via rotating 85s active
  WebSocket windows (0s idle gap + immune to long TCP drops).
- Stops ONLY its own named session in `finally:` so 0 CCU is leaked and sibling sessions are safe.
"""
import argparse
import configparser
import json
import os
import subprocess
import sys
import time
from pathlib import Path

os.environ.setdefault("HTTPS_PROXY", "http://127.0.0.1:7897")
os.environ.setdefault("HTTP_PROXY", "http://127.0.0.1:7897")
os.environ.setdefault("COLAB_CLI_ASSIGN_RETRIES", "0")

COLAB_BIN = "colab"
RENDER_SCRIPT = "./video_studio/scripts/colab_render.py"
RCLONE_CONF = Path.home() / ".config/rclone/rclone.conf"

ENV = os.environ.copy()
ENV["HTTPS_PROXY"] = "http://127.0.0.1:7897"
ENV["HTTP_PROXY"] = "http://127.0.0.1:7897"
ENV["COLAB_CLI_ASSIGN_RETRIES"] = "0"
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def colab_cmd(args, timeout=150, check=True):
    return subprocess.run([COLAB_BIN, *args], env=ENV, capture_output=True, text=True, timeout=timeout, check=check)


def build_temp_gd_creds(session_name: str) -> Path:
    cp = configparser.ConfigParser()
    cp.read(RCLONE_CONF, encoding="utf-8")
    sec = cp["gdrive"]
    tok = json.loads(sec["token"])
    payload = {
        "client_id": sec["client_id"],
        "client_secret": sec["client_secret"],
        "refresh_token": tok["refresh_token"],
    }
    tmp = Path(f"/tmp/_gd_creds_{session_name}.json")
    tmp.write_text(json.dumps(payload), encoding="utf-8")
    os.chmod(tmp, 0o600)
    return tmp


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--session", required=True)
    ap.add_argument("--targets", default="CPU:hm,T4:hm,L4", help="Comma-separated fallback target list")
    ap.add_argument("--mode", choices=["qc", "render", "both"], default="render")
    ap.add_argument("--manifest-name", default="manifest.json")
    ap.add_argument("--drive-input", required=True)
    ap.add_argument("--drive-output", required=True)
    ap.add_argument("--episodes", required=True)
    ap.add_argument("--window-sec", type=int, default=85, help="Active WebSocket streaming window before clean rotation")
    ap.add_argument("--max-minutes", type=int, default=95)
    args = ap.parse_args()

    s = args.session
    targets = [t.strip() for t in args.targets.split(",") if t.strip()]
    created = False
    local_creds = None
    try:
        for round_i in range(3):
            for tgt in targets:
                parts = tgt.split(":")
                base = parts[0].upper()
                shape = parts[1].lower() if len(parts) > 1 else ""
                new_args = ["new", "-s", s]
                if base != "CPU":
                    new_args += ["--gpu", base]
                if shape == "hm" and base not in ("L4", "G4", "H100"):
                    new_args.append("--high-mem")
                print(f"[DRIVER] Round {round_i+1}: trying {s} ({tgt})...", flush=True)
                try:
                    res = colab_cmd(new_args, timeout=80, check=False)
                except subprocess.TimeoutExpired:
                    print(f"[DRIVER WARN] {tgt} timed out after 80s", flush=True)
                    time.sleep(4)
                    continue
                if res.returncode == 0:
                    print(res.stdout.strip(), flush=True)
                    created = True
                    break
                err_msg = (res.stderr or res.stdout or "").strip().splitlines()[-3:]
                print(f"[DRIVER WARN] {tgt} unavailable: {' | '.join(err_msg)}", flush=True)
                time.sleep(4)
            if created:
                break
            time.sleep(15)
        if not created:
            raise RuntimeError(f"Failed to acquire any Colab target from {targets}")

        local_creds = build_temp_gd_creds(s)
        for src, dst in [(str(local_creds), "/tmp/_gd_creds.json"), (RENDER_SCRIPT, "/content/colab_render.py")]:
            for attempt in range(3):
                try:
                    u = colab_cmd(["upload", "-s", s, src, dst], timeout=60, check=True)
                    print(u.stdout.strip(), flush=True)
                    break
                except Exception as e:
                    print(f"[WARN] Upload {dst} attempt {attempt+1} failed: {e}", flush=True)
                    time.sleep(3)
        local_creds.unlink(missing_ok=True)
        local_creds = None

        launch_py = Path(f"/tmp/launch_{s}.py")
        cmd_list = [
            "python3", "-u", "/content/colab_render.py",
            "--mode", args.mode,
            "--manifest-name", args.manifest_name,
            "--drive-input", args.drive_input,
            "--drive-output", args.drive_output,
            "--creds", "/tmp/_gd_creds.json",
            "--episodes", args.episodes,
        ]
        launch_py.write_text(
            "import subprocess, shlex, pathlib\n"
            f"cmd = {cmd_list!r}\n"
            "sh = ' '.join(shlex.quote(x) for x in cmd) + '; echo $? > /tmp/vjob.rc'\n"
            "pathlib.Path('/tmp/vjob.log').write_text('')\n"
            "pathlib.Path('/tmp/vjob.rc').unlink(missing_ok=True)\n"
            "f = open('/tmp/vjob.log', 'ab')\n"
            "p = subprocess.Popen(['bash', '-lc', sh], stdout=f, stderr=subprocess.STDOUT, start_new_session=True)\n"
            "print(f'LAUNCHED pid={p.pid}', flush=True)\n",
            encoding="utf-8",
        )
        r = colab_cmd(["exec", "-s", s, "--timeout", "60", "-f", str(launch_py)], timeout=75, check=True)
        print(r.stdout.strip(), flush=True)

        stream_py = Path(f"/tmp/stream_{s}.py")
        offset = 0
        deadline = time.time() + args.max_minutes * 60
        consec_err = 0
        final_rc = None

        while time.time() < deadline:
            stream_py.write_text(
                "import pathlib, time\n"
                f"off = {offset}\n"
                f"end = time.time() + {args.window_sec}\n"
                "p = pathlib.Path('/tmp/vjob.log')\n"
                "rc_p = pathlib.Path('/tmp/vjob.rc')\n"
                "last_hb = time.time()\n"
                "while True:\n"
                "    data = p.read_bytes() if p.exists() else b''\n"
                "    if len(data) > off:\n"
                "        chunk = data[off:]\n"
                "        off = len(data)\n"
                "        print(chunk.decode('utf-8', 'replace'), end='', flush=True)\n"
                "        last_hb = time.time()\n"
                "    if rc_p.exists():\n"
                "        rc = rc_p.read_text().strip()\n"
                "        print(f'\\n__META__:{off}:{rc}', flush=True)\n"
                "        break\n"
                "    if time.time() >= end:\n"
                "        print(f'\\n__META__:{off}:', flush=True)\n"
                "        break\n"
                "    if time.time() - last_hb >= 12.0:\n"
                "        print('[ws-hb]', flush=True)\n"
                "        last_hb = time.time()\n"
                "    time.sleep(1.5)\n",
                encoding="utf-8",
            )
            try:
                pr = colab_cmd(
                    ["exec", "-s", s, "--timeout", str(args.window_sec + 40), "-f", str(stream_py)],
                    timeout=args.window_sec + 60,
                    check=False,
                )
                if pr.returncode != 0:
                    consec_err += 1
                    err_tail = (pr.stderr or pr.stdout or "").strip().splitlines()[-3:]
                    print(f"[DRIVER WARN] Window err ({consec_err}/5) rc={pr.returncode}: {' | '.join(err_tail)}", flush=True)
                    if "Session" in (pr.stdout + pr.stderr) and "lost" in (pr.stdout + pr.stderr):
                        raise RuntimeError("Colab session lost on server")
                    if consec_err >= 5:
                        raise RuntimeError("Too many consecutive window errors")
                    time.sleep(4)
                    continue

                consec_err = 0
                for ln in pr.stdout.splitlines(keepends=True):
                    if ln.startswith("__META__:"):
                        parts = ln.strip().split(":")
                        if len(parts) >= 3:
                            offset = int(parts[1])
                            if parts[2] != "":
                                final_rc = int(parts[2])
                    elif ln.strip() != "[ws-hb]":
                        print(ln, end="", flush=True)
                if final_rc is not None:
                    print(f"\n[DRIVER] Remote job finished with exit code {final_rc}", flush=True)
                    break
            except subprocess.TimeoutExpired:
                consec_err += 1
                print(f"[DRIVER WARN] Window timeout ({consec_err}/5), rotating immediately...", flush=True)
                if consec_err >= 5:
                    raise RuntimeError("Too many consecutive timeouts")

        if final_rc is None:
            raise TimeoutError(f"Job exceeded max-minutes={args.max_minutes}")
        if final_rc != 0:
            sys.exit(final_rc)
    finally:
        if local_creds is not None:
            local_creds.unlink(missing_ok=True)
        if created:
            print(f"[DRIVER] Stopping session {s}...", flush=True)
            for _ in range(3):
                try:
                    sr = colab_cmd(["stop", "-s", s], timeout=45, check=False)
                    print(sr.stdout.strip(), flush=True)
                    break
                except Exception:
                    time.sleep(3)
            u = colab_cmd(["usage"], timeout=30, check=False)
            print(u.stdout.strip(), flush=True)


if __name__ == "__main__":
    main()
