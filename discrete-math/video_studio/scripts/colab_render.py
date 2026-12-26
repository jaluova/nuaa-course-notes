#!/usr/bin/env python3
"""
Colab Cloud Remotion Renderer v3 for Lisan Video Studio (Pure-Python Google Drive v3 API, ZERO rclone!)
- Zero rclone binary/config on Colab VM (avoids Colab automated rclone container killer).
- Uses standard Google OAuth2 + official Drive v3 REST API (streaming download + resumable upload).
- Shreds /tmp/_gd_creds.json unconditionally in finally:.
- Single-browser fast QC + SHA-256 tail hold check + resumable HD 1080x1440 H.264/AAC MP4 batch rendering.
"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

import requests
from PIL import Image, ImageDraw

WORK_DIR = Path("/content/remotion_runner")
OUT_DIR = Path(os.environ.get("COLAB_OUTPUT_DIR", "/content/outputs"))

FAST_QC_MJS = r"""
import { openBrowser, selectComposition, renderStill } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const [,, serveUrl, compId, kfJsonPath, outDir] = process.argv;
const keyframes = JSON.parse(fs.readFileSync(kfJsonPath, 'utf-8'));
fs.mkdirSync(outDir, { recursive: true });

const browser = await openBrowser('chrome');
try {
  const composition = await selectComposition({
    serveUrl,
    id: compId,
    puppeteerInstance: browser,
  });
  for (let i = 0; i < keyframes.length; i++) {
    const [frame, label] = keyframes[i];
    const output = path.join(outDir, `${label}.png`);
    await renderStill({
      composition,
      serveUrl,
      output,
      frame: Number(frame),
      puppeteerInstance: browser,
      imageFormat: 'png',
    });
    if ((i + 1) % 5 === 0 || i === keyframes.length - 1) {
      console.log(`[QC-STILL] ${compId} ${i + 1}/${keyframes.length} (${label})`);
    }
  }
} finally {
  await browser.close({ silent: false });
}
"""


class GDriveClient:
    """Minimal, official Google Drive v3 REST client using OAuth2 refresh_token."""

    TOKEN_URL = "https://oauth2.googleapis.com/token"
    API_BASE = "https://www.googleapis.com/drive/v3"
    UPLOAD_BASE = "https://www.googleapis.com/upload/drive/v3"

    def __init__(self, creds_path: Path):
        data = json.loads(creds_path.read_text(encoding="utf-8"))
        self.client_id = data["client_id"]
        self.client_secret = data["client_secret"]
        self.refresh_token = data["refresh_token"]
        self.access_token = ""
        self.expires_at = 0.0
        self.sess = requests.Session()
        self._refresh()

    def _refresh(self):
        for attempt in range(4):
            try:
                r = self.sess.post(
                    self.TOKEN_URL,
                    data={
                        "client_id": self.client_id,
                        "client_secret": self.client_secret,
                        "refresh_token": self.refresh_token,
                        "grant_type": "refresh_token",
                    },
                    timeout=30,
                )
                r.raise_for_status()
                tok = r.json()
                self.access_token = tok["access_token"]
                self.expires_at = time.time() + float(tok.get("expires_in", 3600))
                return
            except Exception as e:
                if attempt == 3:
                    raise
                print(f"[GDRIVE WARN] token refresh attempt {attempt+1} failed: {e}", flush=True)
                time.sleep(2 ** attempt)

    def _headers(self, extra: dict | None = None) -> dict:
        if time.time() >= self.expires_at - 300:
            self._refresh()
        h = {"Authorization": f"Bearer {self.access_token}"}
        if extra:
            h.update(extra)
        return h

    def _req(self, method: str, url: str, **kwargs):
        for attempt in range(4):
            try:
                extra_h = kwargs.pop("headers", None)
                h = self._headers(extra_h)
                r = self.sess.request(method, url, headers=h, timeout=kwargs.pop("timeout", 60), **kwargs)
                if r.status_code == 401 and attempt == 0:
                    self._refresh()
                    continue
                if r.status_code in (429, 500, 502, 503, 504) and attempt < 3:
                    time.sleep(2 ** (attempt + 1))
                    continue
                r.raise_for_status()
                return r
            except requests.RequestException as e:
                if attempt == 3:
                    raise
                print(f"[GDRIVE WARN] {method} retry {attempt+1}: {e}", flush=True)
                time.sleep(2 ** attempt)
        raise RuntimeError("unreachable")

    @staticmethod
    def _esc(s: str) -> str:
        return s.replace("\\", "\\\\").replace("'", "\\'")

    def resolve_folder(self, drive_path: str, create: bool = False) -> str:
        parts = [p for p in drive_path.strip("/").split("/") if p]
        parent = "root"
        for name in parts:
            q = (
                f"name='{self._esc(name)}' and '{parent}' in parents "
                "and mimeType='application/vnd.google-apps.folder' and trashed=false"
            )
            r = self._req("GET", f"{self.API_BASE}/files", params={"q": q, "fields": "files(id,name)", "pageSize": 10})
            files = r.json().get("files", [])
            if files:
                parent = files[0]["id"]
            elif create:
                cr = self._req(
                    "POST",
                    f"{self.API_BASE}/files",
                    params={"fields": "id,name"},
                    json={
                        "name": name,
                        "mimeType": "application/vnd.google-apps.folder",
                        "parents": [parent],
                    },
                )
                parent = cr.json()["id"]
            else:
                raise FileNotFoundError(f"Drive folder not found: {drive_path} (missing '{name}')")
        return parent

    def list_files(self, folder_id: str) -> dict[str, dict]:
        out = {}
        page_token = None
        q = f"'{folder_id}' in parents and trashed=false"
        while True:
            params = {
                "q": q,
                "fields": "nextPageToken,files(id,name,size,mimeType)",
                "pageSize": 200,
            }
            if page_token:
                params["pageToken"] = page_token
            r = self._req("GET", f"{self.API_BASE}/files", params=params)
            body = r.json()
            for f in body.get("files", []):
                out[f["name"]] = f
            page_token = body.get("nextPageToken")
            if not page_token:
                break
        return out

    def download_file(self, file_id: str, dst: Path, expected_size: int | None = None):
        dst.parent.mkdir(parents=True, exist_ok=True)
        tmp = dst.with_suffix(dst.suffix + ".part")
        for attempt in range(4):
            try:
                r = self._req("GET", f"{self.API_BASE}/files/{file_id}", params={"alt": "media"}, stream=True, timeout=180)
                nbytes = 0
                with tmp.open("wb") as f:
                    for chunk in r.iter_content(chunk_size=4 * 1024 * 1024):
                        if chunk:
                            f.write(chunk)
                            nbytes += len(chunk)
                if expected_size is not None and nbytes != expected_size:
                    raise IOError(f"Size mismatch for {dst.name}: got {nbytes}, expected {expected_size}")
                shutil.move(str(tmp), str(dst))
                return nbytes
            except Exception as e:
                tmp.unlink(missing_ok=True)
                if attempt == 3:
                    raise
                print(f"[GDRIVE WARN] download {dst.name} attempt {attempt+1} failed: {e}", flush=True)
                time.sleep(2 ** attempt)

    def upload_file(self, src: Path, parent_id: str, remote_name: str | None = None, mime: str = "application/octet-stream"):
        name = remote_name or src.name
        size = src.stat().st_size
        existing = self.list_files(parent_id).get(name)

        if existing:
            init_url = f"{self.UPLOAD_BASE}/files/{existing['id']}?uploadType=resumable"
            init_method = "PATCH"
            meta = {"name": name}
        else:
            init_url = f"{self.UPLOAD_BASE}/files?uploadType=resumable"
            init_method = "POST"
            meta = {"name": name, "parents": [parent_id]}

        r = self._req(
            init_method,
            init_url,
            headers={
                "Content-Type": "application/json; charset=UTF-8",
                "X-Upload-Content-Type": mime,
                "X-Upload-Content-Length": str(size),
            },
            data=json.dumps(meta).encode("utf-8"),
            timeout=60,
        )
        upload_uri = r.headers["Location"]

        chunk_size = 8 * 1024 * 1024
        with src.open("rb") as f:
            offset = 0
            while offset < size:
                chunk = f.read(chunk_size)
                end = offset + len(chunk) - 1
                crange = f"bytes {offset}-{end}/{size}"
                for attempt in range(4):
                    try:
                        ur = self.sess.put(
                            upload_uri,
                            headers={
                                "Authorization": f"Bearer {self.access_token}",
                                "Content-Type": mime,
                                "Content-Length": str(len(chunk)),
                                "Content-Range": crange,
                            },
                            data=chunk,
                            timeout=180,
                        )
                        if ur.status_code in (200, 201, 308):
                            break
                        if ur.status_code in (429, 500, 502, 503, 504) and attempt < 3:
                            time.sleep(2 ** (attempt + 1))
                            continue
                        ur.raise_for_status()
                    except requests.RequestException as e:
                        if attempt == 3:
                            raise
                        print(f"[GDRIVE WARN] upload chunk {crange} retry {attempt+1}: {e}", flush=True)
                        time.sleep(2 ** attempt)
                offset = end + 1
        print(f"[GDRIVE UP] {name} ({size / (1024*1024):.1f} MB) -> folder {parent_id}", flush=True)


def run(cmd, cwd=None, check=True, env=None):
    print(f"\n>>> $ {cmd if isinstance(cmd, str) else ' '.join(cmd)}", flush=True)
    return subprocess.run(cmd, cwd=cwd, check=check, shell=isinstance(cmd, str), env=env)


def run_throttled(cmd, cwd=None):
    """Stream Remotion render output cleanly without flooding Jupyter buffers."""
    print(f"\n>>> $ {' '.join(cmd)}", flush=True)
    p = subprocess.Popen(
        cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1
    )
    last_print = 0.0
    assert p.stdout is not None
    for line in p.stdout:
        s = line.strip()
        if not s:
            continue
        is_frame = s.startswith("Rendered ") or s.startswith("Encoded ") or s.startswith("Stitching ")
        now = time.time()
        if not is_frame or (now - last_print >= 6.0):
            print(s, flush=True)
            last_print = now
    rc = p.wait()
    if rc != 0:
        raise subprocess.CalledProcessError(rc, cmd)


def setup_environment():
    t0 = time.time()
    print("=== [1/3] Setting up CJK Fonts + Node + Remotion 4.0.440 (NO rclone) ===", flush=True)

    run(
        "apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "
        "ffmpeg fontconfig fonts-noto-cjk fonts-jetbrains-mono "
        "libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 "
        "libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 "
        "|| true"
    )
    run("DEBIAN_FRONTEND=noninteractive apt-get install -y -qq libasound2t64 || DEBIAN_FRONTEND=noninteractive apt-get install -y -qq libasound2 || true")

    fontconf = """<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
  <alias><family>Songti SC</family><prefer><family>Noto Serif CJK SC</family></prefer></alias>
  <alias><family>STSong</family><prefer><family>Noto Serif CJK SC</family></prefer></alias>
  <alias><family>PingFang SC</family><prefer><family>Noto Sans CJK SC</family></prefer></alias>
  <alias><family>Hiragino Sans GB</family><prefer><family>Noto Sans CJK SC</family></prefer></alias>
  <alias><family>SF Mono</family><prefer><family>JetBrains Mono</family><family>DejaVu Sans Mono</family></prefer></alias>
  <alias><family>Menlo</family><prefer><family>JetBrains Mono</family><family>DejaVu Sans Mono</family></prefer></alias>
  <alias><family>sans-serif</family><prefer><family>Noto Sans CJK SC</family><family>DejaVu Sans</family></prefer></alias>
  <alias><family>serif</family><prefer><family>Noto Serif CJK SC</family><family>DejaVu Serif</family></prefer></alias>
</fontconfig>
"""
    Path("/etc/fonts/local.conf").write_text(fontconf, encoding="utf-8")
    run("fc-cache -f && fc-match 'Songti SC' && fc-match 'PingFang SC' && fc-match 'SF Mono'")

    node_ok = False
    if shutil.which("node"):
        ver = subprocess.check_output(["node", "-v"], text=True).strip()
        if int(ver.lstrip("v").split(".")[0]) >= 20:
            node_ok = True
    if not node_ok:
        run("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y -qq nodejs")

    WORK_DIR.mkdir(parents=True, exist_ok=True)
    remotion_bin = WORK_DIR / "node_modules/.bin/remotion"
    if not remotion_bin.exists():
        run(
            "npm init -y >/dev/null && npm install --no-audit --no-fund "
            "@remotion/cli@4.0.440 @remotion/renderer@4.0.440 remotion@4.0.440",
            cwd=str(WORK_DIR),
        )
        run([str(remotion_bin), "browser", "ensure"], cwd=str(WORK_DIR))

    (WORK_DIR / "fast_qc.mjs").write_text(FAST_QC_MJS, encoding="utf-8")
    ncpu = os.cpu_count() or 4
    run("free -h && df -h /tmp /dev/shm /content || true")
    print(f"=== Setup complete in {time.time() - t0:.1f}s | CPUs={ncpu} ===", flush=True)
    return remotion_bin, ncpu


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run_qc_for_job(job: dict, bundle_dir: Path, gd: GDriveClient, out_drive_path: str):
    ep = job["ep"]
    comp_id = job["compositionId"]
    keyframes = job["keyframes"]
    hold_a = job["holdA"]
    hold_b = job["holdB"]

    tmp_stills = Path(f"/tmp/qc_{ep}")
    if tmp_stills.exists():
        shutil.rmtree(tmp_stills)
    tmp_stills.mkdir(parents=True, exist_ok=True)

    kf_json = Path(f"/tmp/kf_{ep}.json")
    kf_json.write_text(json.dumps(keyframes), encoding="utf-8")

    print(f"\n=== [QC {ep}] Single-browser rendering {len(keyframes)} stills ({comp_id}) ===", flush=True)
    t0 = time.time()
    run(["node", str(WORK_DIR / "fast_qc.mjs"), str(bundle_dir), comp_id, str(kf_json), str(tmp_stills)], cwd=str(WORK_DIR))

    pA = tmp_stills / f"{hold_a}.png"
    pB = tmp_stills / f"{hold_b}.png"
    if pA.exists() and pB.exists():
        hA, hB = sha256_file(pA), sha256_file(pB)
        status = "PASS" if hA == hB else "FAIL"
        print(f"[QC {ep}] HOLD CHECK {hold_a}={hA[:16]} vs {hold_b}={hB[:16]} -> {status}", flush=True)

    tiles = keyframes[:24]
    tw, th = 360, 480
    rows = (len(tiles) + 5) // 6
    sheet = Image.new("RGB", (tw * 6, th * rows), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    for i, (_f, label) in enumerate(tiles):
        im = Image.open(tmp_stills / f"{label}.png").convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        x, y = (i % 6) * tw, (i // 6) * th
        sheet.paste(im, (x, y))
        draw.rectangle([x, y, x + tw, y + 24], fill=(18, 18, 22))
        draw.text((x + 8, y + 6), str(label), fill=(245, 242, 235))

    ep_out = OUT_DIR / "qc" / ep
    ep_out.mkdir(parents=True, exist_ok=True)
    sheet_path = ep_out / "contact-sheet.jpg"
    sheet.save(sheet_path, quality=88)
    shutil.rmtree(tmp_stills, ignore_errors=True)
    print(f"[QC {ep}] DONE in {time.time() - t0:.1f}s -> {sheet_path}", flush=True)
    if out_drive_path:
        qc_fid = gd.resolve_folder(f"{out_drive_path.rstrip('/')}/qc/{ep}", create=True)
        gd.upload_file(sheet_path, qc_fid, "contact-sheet.jpg", mime="image/jpeg")


def run_render_for_job(remotion_bin: Path, job: dict, bundle_dir: Path, ncpu: int, existing_mp4s: set[str], gd: GDriveClient, out_drive_path: str):
    ep = job["ep"]
    comp_id = job["compositionId"]
    mp4_name = job["mp4Name"]

    if mp4_name in existing_mp4s:
        print(f"\n=== [SKIP {ep}] {mp4_name} already exists on Drive ===", flush=True)
        return

    out_dir_mp4 = OUT_DIR / "out"
    out_dir_mp4.mkdir(parents=True, exist_ok=True)
    final_mp4 = out_dir_mp4 / mp4_name
    tmp_mp4 = Path(f"/tmp/{mp4_name}")

    conc = min(6, max(2, ncpu // 2))
    print(f"\n=== [RENDER {ep}] {comp_id} -> {mp4_name} (concurrency={conc}) ===", flush=True)
    t0 = time.time()

    cmd = [
        str(remotion_bin), "render", str(bundle_dir), comp_id, str(tmp_mp4),
        f"--concurrency={conc}",
        "--codec=h264", "--crf=17",
        "--audio-codec=aac", "--audio-bitrate=256k",
        "--log=info",
    ]
    run_throttled(cmd, cwd=str(WORK_DIR))

    probe = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration,size:stream=codec_name,width,height,r_frame_rate,sample_rate,channels",
            "-of", "default=noprint_wrappers=1", str(tmp_mp4),
        ],
        text=True,
    )
    print(f"=== [FFPROBE {ep}] ===\n{probe.strip()}", flush=True)
    dur = 180.0
    for line in probe.splitlines():
        if line.startswith("duration="):
            dur = float(line.split("=", 1)[1])
            break

    qc_dir = OUT_DIR / "qc" / ep
    qc_dir.mkdir(parents=True, exist_ok=True)
    tw, th = 360, 480
    sheet = Image.new("RGB", (tw * 4, th * 2), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    for i in range(8):
        ts = max(0.5, min(dur - 0.8, dur * (0.05 + 0.132 * i)))
        tmp_png = Path(f"/tmp/{ep}_v{i}.png")
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-ss", f"{ts:.2f}", "-i", str(tmp_mp4), "-frames:v", "1", str(tmp_png)],
            check=True,
        )
        im = Image.open(tmp_png).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        x, y = (i % 4) * tw, (i // 4) * th
        sheet.paste(im, (x, y))
        draw.rectangle([x, y, x + tw, y + 24], fill=(18, 18, 22))
        draw.text((x + 8, y + 6), f"{ep} t={ts:.1f}s", fill=(245, 242, 235))
        tmp_png.unlink(missing_ok=True)
    verify_jpg = qc_dir / "mp4_verify.jpg"
    sheet.save(verify_jpg, quality=88)

    shutil.move(str(tmp_mp4), str(final_mp4))
    size_mb = final_mp4.stat().st_size / (1024 * 1024)
    print(f"[RENDER {ep}] DONE in {time.time() - t0:.1f}s | {size_mb:.1f} MB | {dur:.2f}s", flush=True)

    if out_drive_path:
        out_fid = gd.resolve_folder(f"{out_drive_path.rstrip('/')}/out", create=True)
        gd.upload_file(final_mp4, out_fid, mp4_name, mime="video/mp4")
        qc_fid = gd.resolve_folder(f"{out_drive_path.rstrip('/')}/qc/{ep}", create=True)
        gd.upload_file(verify_jpg, qc_fid, "mp4_verify.jpg", mime="image/jpeg")
        final_mp4.unlink(missing_ok=True)


def strip_remote_prefix(p: str) -> str:
    return p.split(":", 1)[1] if ":" in p else p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["qc", "render", "both"], default="render")
    ap.add_argument("--manifest-name", default="manifest.json")
    ap.add_argument("--drive-input", required=True, help="Drive folder path e.g. lisan-bundles/ep13_15")
    ap.add_argument("--drive-output", default="", help="Drive output folder path e.g. lisan-renders/ep13_15")
    ap.add_argument("--creds", default="/tmp/_gd_creds.json")
    ap.add_argument("--episodes", default="", help="Comma-separated filter e.g. ep13,ep14,ep15")
    ap.add_argument("--keep-creds", action="store_true")
    args = ap.parse_args()

    creds_path = Path(args.creds)
    in_path = strip_remote_prefix(args.drive_input)
    out_path = strip_remote_prefix(args.drive_output) if args.drive_output else ""

    try:
        gd = GDriveClient(creds_path)
        print("=== [GDRIVE API] Pure-Python Drive v3 ready (NO rclone) ===", flush=True)

        staging = Path("/content/staging")
        staging.mkdir(parents=True, exist_ok=True)
        ep_filter = {e.strip() for e in args.episodes.split(",") if e.strip()} if args.episodes else None

        in_fid = gd.resolve_folder(in_path, create=False)
        in_files = gd.list_files(in_fid)

        needed = [args.manifest_name]
        if ep_filter:
            for e in sorted(ep_filter):
                needed.append(f"{e}_bundle.tar.gz")
        else:
            needed.extend(sorted(k for k in in_files if k.endswith("_bundle.tar.gz")))

        for fname in needed:
            meta = in_files.get(fname)
            if not meta:
                raise FileNotFoundError(f"Missing {fname} in Drive:{in_path}")
            exp_sz = int(meta["size"]) if "size" in meta else None
            t_dl = time.time()
            n = gd.download_file(meta["id"], staging / fname, expected_size=exp_sz)
            print(f"[GDRIVE DL] {fname} ({n / (1024*1024):.1f} MB) in {time.time()-t_dl:.1f}s", flush=True)

        existing_mp4s: set[str] = set()
        if out_path and args.mode in ("render", "both"):
            try:
                out_fid = gd.resolve_folder(f"{out_path.rstrip('/')}/out", create=True)
                for fname, meta in gd.list_files(out_fid).items():
                    if fname.endswith(".mp4") and int(meta.get("size", 0)) > 1024 * 1024:
                        existing_mp4s.add(fname)
            except Exception as e:
                print(f"[GDRIVE WARN] resume check skipped: {e}", flush=True)
            if existing_mp4s:
                print(f"=== Found already-rendered MP4s on Drive: {sorted(existing_mp4s)} ===", flush=True)

        manifest = json.loads((staging / args.manifest_name).read_text(encoding="utf-8"))
        jobs = [j for j in manifest["jobs"] if not ep_filter or j["ep"] in ep_filter]
        print(f"=== Planned {args.mode} jobs: {[j['ep'] for j in jobs]} ===", flush=True)

        remotion_bin, ncpu = setup_environment()
        OUT_DIR.mkdir(parents=True, exist_ok=True)
        bundles_root = Path("/content/bundles")
        bundles_root.mkdir(parents=True, exist_ok=True)

        for job in jobs:
            ep = job["ep"]
            tar_path = staging / job["bundleTar"]
            bdir = bundles_root / ep
            if bdir.exists():
                shutil.rmtree(bdir)
            bdir.mkdir(parents=True, exist_ok=True)
            run(["tar", "-xzf", str(tar_path), "-C", str(bdir)])

            if args.mode in ("qc", "both"):
                run_qc_for_job(job, bdir, gd, out_path)
            if args.mode in ("render", "both"):
                run_render_for_job(remotion_bin, job, bdir, ncpu, existing_mp4s, gd, out_path)
            shutil.rmtree(bdir, ignore_errors=True)

        print("\n=== ALL COLAB JOBS COMPLETED SUCCESSFULLY ===", flush=True)
    finally:
        if not args.keep_creds and creds_path.exists():
            creds_path.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
