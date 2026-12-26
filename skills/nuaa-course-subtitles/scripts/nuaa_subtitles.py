#!/usr/bin/env python3
"""Minimal CLI for extracting AI subtitles from NUAA Feitian Cloud Classroom (ft.nuaa.edu.cn).

Only one third-party dependency is required (for the `login` subcommand):
  pip install websockets

Supported browsers (zero Playwright / geckodriver needed):
  - Chromium family (CDP): Chrome, Edge, Brave, Arc, Vivaldi, Chromium
  - Gecko family (WebDriver BiDi): Zen Browser, Firefox

Subcommands:
  login      Scan NUAA SSO QR code in Chrome/Edge/Zen/Firefox and save session JWT
  courses    List current-semester courses (find teclId)
  list       List all recorded lectures in a course
  fetch      Batch-download AI subtitles as SRT and/or timestamped TXT (incremental)
  logout     Delete local session JWT (and optional remembered browser profiles)
"""
from __future__ import annotations

import argparse
import asyncio
from datetime import datetime, timedelta, timezone
import ipaddress
import json
import os
from pathlib import Path
import re
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import time
from typing import Any
import urllib.error
import urllib.parse
import urllib.request

VOD_UI_URL = "https://ft.nuaa.edu.cn/jy-application-vod-he-ui/"
VOD_API_BASE = "https://ft.nuaa.edu.cn/jy-application-vod-he"
SSO_BASE = "https://authserver.nuaa.edu.cn"
ALLOWED_HOSTS = frozenset({"ft.nuaa.edu.cn", "authserver.nuaa.edu.cn"})
UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
CST = timezone(timedelta(hours=8))


def default_state_path() -> Path:
    if os.name == "posix" and Path("/tmp").is_dir():
        return Path("/tmp/nuaa-subtitles-state.json")
    return Path(tempfile.gettempdir()) / "nuaa-subtitles-state.json"


def default_qr_path() -> Path:
    if os.name == "posix" and Path("/tmp").is_dir():
        return Path("/tmp/nuaa-qr.png")
    return Path(tempfile.gettempdir()) / "nuaa-qr.png"


def default_profiles_root() -> Path:
    if os.name == "nt":
        base = Path(os.environ.get("LOCALAPPDATA") or Path.home() / "AppData" / "Local")
        return base / "nuaa-subtitles" / "profiles"
    xdg = os.environ.get("XDG_CACHE_HOME")
    base = Path(xdg) if xdg else Path.home() / ".cache"
    return base / "nuaa-subtitles" / "profiles"


def now_cst_str() -> str:
    return datetime.now(CST).strftime("%Y-%m-%d %H:%M:%S")


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


# Bypass system/Clash proxies for campus domains and block unexpected redirects.
_DIRECT_OPENER = urllib.request.build_opener(
    urllib.request.ProxyHandler({}),
    _NoRedirect(),
)


def _guard_url(url: str) -> None:
    parts = urllib.parse.urlsplit(url)
    if parts.scheme != "https" or parts.hostname not in ALLOWED_HOSTS:
        raise ValueError(f"Blocked unexpected URL: {url}")
    for info in socket.getaddrinfo(parts.hostname, 443, proto=socket.IPPROTO_TCP):
        ip = ipaddress.ip_address(info[4][0])
        # Allow public IPs and campus RFC1918 private IPs; block loopback/link-local/etc.
        if (
            ip.is_loopback
            or ip.is_link_local
            or ip.is_multicast
            or ip.is_reserved
            or ip.is_unspecified
        ):
            raise ValueError(f"Blocked unsafe resolved IP: {ip}")


def _http_get_bytes(url: str, headers: dict[str, str] | None = None, timeout: int = 20) -> bytes:
    _guard_url(url)
    req_headers = {"User-Agent": UA}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, headers=req_headers)
    with _DIRECT_OPENER.open(req, timeout=timeout) as resp:
        return resp.read()


def _check_id(value: str, label: str = "id") -> str:
    text = str(value).strip()
    if not re.fullmatch(r"[0-9]{4,15}", text):
        raise SystemExit(f"Invalid {label} (expected 4-15 digits): {value}")
    return text


def _safe_filename(name: str) -> str:
    cleaned = re.sub(r'[<>:"/\\|?*\x00-\x1f]+', "_", name).strip(" ._")
    return cleaned or "unnamed"


def _resolve_state_path(raw: str | None) -> Path:
    if not raw:
        return default_state_path()
    if ".." in Path(raw).parts:
        raise SystemExit(f"Refusing state path containing '..': {raw}")
    return Path(raw).expanduser().resolve()


def load_state(state_path: Path) -> dict[str, Any]:
    if not state_path.exists():
        raise SystemExit(
            f"Session state not found: {state_path}\n"
            f"Run login first: python3 {Path(__file__).name} login"
        )
    data = json.loads(state_path.read_text(encoding="utf-8"))
    if not data.get("jwt"):
        raise SystemExit(f"Invalid session state file (missing jwt): {state_path}")
    return data


def save_state(state_path: Path, state: dict[str, Any]) -> None:
    state_path.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(state, ensure_ascii=False, indent=2)
    if os.name == "posix":
        fd = os.open(state_path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(payload)
    else:
        state_path.write_text(payload, encoding="utf-8")


def api_get(path_qs: str, state: dict[str, Any], timeout: int = 30) -> dict[str, Any]:
    if not path_qs.startswith("/v1/"):
        raise ValueError(f"Unexpected API path: {path_qs[:80]}")
    url = VOD_API_BASE + path_qs
    headers = {
        "jwt-token": state["jwt"],
        "tenantid": state.get("tenant", "RBAC"),
    }
    try:
        raw = _http_get_bytes(url, headers=headers, timeout=timeout)
    except urllib.error.HTTPError as exc:
        if exc.code == 401:
            raise SystemExit(
                "HTTP 401: Session expired. Please re-run `login` to scan the QR code again."
            ) from None
        raise SystemExit(f"API request failed (HTTP {exc.code}): {path_qs}") from None
    except urllib.error.URLError as exc:
        raise SystemExit(f"Network error calling {url}: {exc.reason}") from None
    return json.loads(raw.decode("utf-8"))


# ---------------------------------------------------------------------------
# Browser discovery (Chromium CDP + Gecko/Zen/Firefox WebDriver BiDi)
# ---------------------------------------------------------------------------


def _browser_candidates_by_alias() -> dict[str, list[str]]:
    if sys.platform == "darwin":
        return {
            "chrome": ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"],
            "edge": ["/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"],
            "brave": ["/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"],
            "arc": ["/Applications/Arc.app/Contents/MacOS/Arc"],
            "vivaldi": ["/Applications/Vivaldi.app/Contents/MacOS/Vivaldi"],
            "chromium": ["/Applications/Chromium.app/Contents/MacOS/Chromium"],
            "zen": [
                "/Applications/Zen.app/Contents/MacOS/zen",
                "/Applications/Zen Browser.app/Contents/MacOS/zen",
            ],
            "firefox": [
                "/Applications/Firefox.app/Contents/MacOS/firefox",
                "/Applications/Firefox Developer Edition.app/Contents/MacOS/firefox",
            ],
        }
    if os.name == "nt":
        roots = [
            os.environ.get("PROGRAMFILES", r"C:\Program Files"),
            os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)"),
            os.environ.get("LOCALAPPDATA", ""),
        ]

        def win_paths(*rels: str) -> list[str]:
            return [str(Path(r) / rel) for r in roots if r for rel in rels]

        return {
            "chrome": win_paths(r"Google\Chrome\Application\chrome.exe"),
            "edge": win_paths(r"Microsoft\Edge\Application\msedge.exe"),
            "brave": win_paths(r"BraveSoftware\Brave-Browser\Application\brave.exe"),
            "vivaldi": win_paths(r"Vivaldi\Application\vivaldi.exe"),
            "chromium": win_paths(r"Chromium\Application\chrome.exe"),
            "zen": win_paths(r"Zen Browser\zen.exe", r"Zen\zen.exe"),
            "firefox": win_paths(r"Mozilla Firefox\firefox.exe"),
        }
    return {
        "chrome": ["google-chrome", "google-chrome-stable"],
        "edge": ["microsoft-edge", "microsoft-edge-stable"],
        "brave": ["brave-browser", "brave"],
        "vivaldi": ["vivaldi"],
        "chromium": ["chromium", "chromium-browser"],
        "zen": ["zen-browser", "zen"],
        "firefox": ["firefox", "firefox-esr"],
    }


def _resolve_candidate(entry: str) -> str | None:
    p = Path(entry).expanduser()
    if p.exists() and p.is_file():
        return str(p)
    return shutil.which(entry)


def detect_browser_engine(binary_path: str) -> str:
    """Return 'gecko' for Zen/Firefox binaries, otherwise 'chromium'."""
    low = binary_path.lower()
    name = Path(binary_path).name.lower()
    if any(tok in name for tok in ("firefox", "zen", "librewolf", "waterfox")) or (
        "zen.app" in low or "zen browser" in low or "firefox.app" in low
    ):
        return "gecko"
    return "chromium"


def find_browser(explicit: str | None = None) -> tuple[str, str]:
    """Locate a supported browser binary and return (binary_path, engine)."""
    aliases = _browser_candidates_by_alias()

    requested = explicit or os.environ.get("NUAA_BROWSER") or os.environ.get("CHROME_BIN")
    if requested:
        key = requested.strip().lower()
        if key in aliases:
            for c in aliases[key]:
                resolved = _resolve_candidate(c)
                if resolved:
                    return resolved, detect_browser_engine(resolved)
            raise SystemExit(
                f"Browser '{requested}' was not found on this machine.\n"
                f"Pass the full binary path via --browser /path/to/binary."
            )
        resolved = _resolve_candidate(requested)
        if resolved:
            return resolved, detect_browser_engine(resolved)
        raise SystemExit(f"Browser binary not found: {requested}")

    for key in ("chrome", "edge", "brave", "arc", "vivaldi", "chromium", "zen", "firefox"):
        for c in aliases.get(key, []):
            resolved = _resolve_candidate(c)
            if resolved:
                return resolved, detect_browser_engine(resolved)

    raise SystemExit(
        "No supported browser (Chrome / Edge / Brave / Arc / Chromium / Zen / Firefox) found.\n"
        "Install one or pass --browser /path/to/browser (or set NUAA_BROWSER)."
    )


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def _is_png(data: bytes) -> bool:
    return data[:8] == b"\x89PNG\r\n\x1a\n"


def _landed(href: str) -> bool:
    return "ft.nuaa.edu.cn" in href and "authserver" not in href


def _terminate_browser(proc: subprocess.Popen[Any]) -> None:
    try:
        if os.name == "posix":
            os.killpg(os.getpgid(proc.pid), signal.SIGTERM)
        else:
            proc.terminate()
            proc.wait(timeout=5)
    except Exception:
        try:
            proc.kill()
        except Exception:
            pass


def _sso_get_text(path_qs: str) -> str:
    try:
        return _http_get_bytes(SSO_BASE + path_qs, timeout=12).decode("utf-8", errors="replace").strip()
    except Exception:
        return ""


def _validate_jwt(candidates: list[str]) -> str | None:
    url = VOD_API_BASE + "/v1/group_subject_vod_list?page.pageIndex=1&page.pageSize=1"
    for jwt in candidates:
        try:
            _http_get_bytes(
                url,
                headers={"jwt-token": jwt, "tenantid": "RBAC"},
                timeout=10,
            )
            return jwt
        except Exception:
            continue
    return None


def _extract_jwt_candidates(storage_json: str | None) -> list[str]:
    try:
        store = json.loads(storage_json or "{}")
    except Exception:
        return []
    return [
        v
        for k, v in store.items()
        if k.endswith("_STORAGE_KEY_JWT_TOKEN") and isinstance(v, str) and len(v) > 50
    ]


class _BrowserSession:
    """Minimal unified JS evaluation interface over CDP (Chromium) or WebDriver BiDi (Zen/Firefox)."""

    def __init__(self, ws: Any, engine: str, bidi_context: str | None = None) -> None:
        self.ws = ws
        self.engine = engine
        self.bidi_context = bidi_context
        self._msg_id = 10

    async def _send_recv(self, method: str, params: dict[str, Any]) -> dict[str, Any]:
        mid = self._msg_id
        self._msg_id += 1
        await self.ws.send(json.dumps({"id": mid, "method": method, "params": params}))
        while True:
            msg = json.loads(await self.ws.recv())
            if msg.get("id") == mid:
                return msg

    async def eval(self, expr: str) -> Any:
        if self.engine == "gecko":
            resp = await self._send_recv(
                "script.evaluate",
                {
                    "expression": expr,
                    "target": {"context": self.bidi_context},
                    "awaitPromise": False,
                },
            )
            if resp.get("type") != "success":
                return None
            return resp.get("result", {}).get("result", {}).get("value")

        resp = await self._send_recv(
            "Runtime.evaluate",
            {"expression": expr, "returnByValue": True},
        )
        return resp.get("result", {}).get("result", {}).get("value")

    async def navigate(self, url: str) -> None:
        if self.engine == "gecko":
            await self._send_recv(
                "browsingContext.navigate",
                {"context": self.bidi_context, "url": url, "wait": "none"},
            )
        else:
            await self.eval(f"location.href = {json.dumps(url)}")


async def _connect_cdp(port: int, websockets_mod: Any, timeout: int = 60) -> _BrowserSession:
    deadline = time.time() + timeout
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    page: dict[str, Any] | None = None
    while time.time() < deadline:
        try:
            raw = opener.open(f"http://127.0.0.1:{port}/json/list", timeout=3).read()
            targets = json.loads(raw.decode("utf-8"))
            pages = [t for t in targets if t.get("type") == "page"]
            good = [t for t in pages if (t.get("url") or "").startswith(("http://", "https://"))]
            if good:
                page = good[0]
                break
            non_internal = [t for t in pages if not (t.get("url") or "").startswith("chrome://")]
            if non_internal:
                page = non_internal[0]
                break
        except Exception:
            pass
        await asyncio.sleep(0.8)
    if not page:
        raise RuntimeError("Timed out waiting for Chromium CDP target.")
    ws = await websockets_mod.connect(page["webSocketDebuggerUrl"], max_size=32 * 1024 * 1024)
    return _BrowserSession(ws, engine="chromium")


async def _connect_bidi(port: int, websockets_mod: Any, timeout: int = 60) -> _BrowserSession:
    deadline = time.time() + timeout
    ws = None
    while time.time() < deadline:
        try:
            ws = await websockets_mod.connect(
                f"ws://127.0.0.1:{port}/session",
                max_size=32 * 1024 * 1024,
                open_timeout=2,
            )
            break
        except Exception:
            await asyncio.sleep(0.6)
    if ws is None:
        raise RuntimeError("Timed out waiting for Zen/Firefox WebDriver BiDi endpoint.")

    sess = _BrowserSession(ws, engine="gecko")
    await sess._send_recv("session.new", {"capabilities": {}})
    tree = await sess._send_recv("browsingContext.getTree", {})
    contexts = tree.get("result", {}).get("contexts") or []
    if not contexts:
        raise RuntimeError("No browsing context available in Zen/Firefox.")
    sess.bidi_context = contexts[0]["context"]
    await sess.navigate(VOD_UI_URL)
    return sess


async def _headless_qr_loop(sess: _BrowserSession, qr_path: Path, timeout: int) -> None:
    def fetch_qr_png(token: str) -> None:
        png = _http_get_bytes(f"{SSO_BASE}/authserver/qrCode/getCode?uuid={token}", timeout=15)
        if not _is_png(png):
            raise RuntimeError("QR endpoint returned non-PNG data; retry login.")
        qr_path.parent.mkdir(parents=True, exist_ok=True)
        qr_path.write_bytes(png)
        print(f"QR_PNG_PATH={qr_path}", flush=True)

    async def page_token() -> str | None:
        for _ in range(10):
            await asyncio.sleep(1)
            try:
                val = await sess.eval("document.getElementById('uuid')?.value || ''")
                if val:
                    return str(val)
            except Exception:
                continue
        return None

    async def wait_landed() -> bool:
        for _ in range(20):
            await asyncio.sleep(2)
            try:
                href = str(await sess.eval("location.href") or "")
            except Exception:
                continue
            if _landed(href):
                return True
            if "authserver" not in href:
                break
        return False

    async def manual_submit(token: str) -> bool:
        for attempt in range(3):
            try:
                await sess.eval("location.reload()")
            except Exception:
                pass
            form_ready = False
            for _ in range(20):
                await asyncio.sleep(1)
                try:
                    href = str(await sess.eval("location.href") or "")
                    if _landed(href):
                        return True
                    if await sess.eval("!!document.getElementById('qrLoginForm')"):
                        form_ready = True
                        break
                except Exception:
                    continue
            if not form_ready:
                continue
            submitted = await sess.eval(
                f"""(() => {{
                  const f = document.getElementById('qrLoginForm');
                  const inp = f && f.querySelector('#uuid');
                  if (!inp) return false;
                  try {{
                    if (typeof service !== 'undefined' && service) {{
                      f.action = f.getAttribute('action').split('?')[0]
                               + '?display=qrLogin&service=' + encodeURIComponent(service);
                    }}
                  }} catch (e) {{}}
                  inp.value = {json.dumps(token)};
                  f.submit();
                  return true;
                }})()"""
            )
            if not submitted:
                raise RuntimeError("Missing #uuid input in #qrLoginForm.")
            print(f"QR confirmed, submitted form (attempt {attempt + 1})...", flush=True)
            if await wait_landed():
                return True
        return False

    token: str | None = None
    page_flow = False
    for _ in range(10):
        try:
            ready = bool(
                await sess.eval("typeof getQrCode==='function' && !!document.getElementById('uuid')")
            )
        except Exception:
            ready = False
        if not ready:
            await asyncio.sleep(1)
            continue
        try:
            await sess.eval("window.QR_LOGIN_ENABLED=1; getQrCode();")
            token = await page_token()
        except Exception:
            token = None
        if token:
            fetch_qr_png(token)
            page_flow = True
            print("QR code ready (page flow). Please scan and confirm on your phone.", flush=True)
        break

    if not token:
        token = _sso_get_text(f"/authserver/qrCode/getToken?ts={int(time.time() * 1000)}")
        if not token or token.startswith("{"):
            raise RuntimeError(f"Failed to fetch QR token: {token[:100]}")
        fetch_qr_png(token)
        print("QR code ready (API flow). Please scan and confirm on your phone.", flush=True)

    deadline = time.time() + timeout
    last_status = None
    while time.time() < deadline:
        await asyncio.sleep(2)
        status = _sso_get_text(
            f"/authserver/qrCode/getStatus.htl?ts={int(time.time() * 1000)}&uuid={token}"
        )
        if status and status != last_status:
            print(f"Scan status: {status}", flush=True)
            last_status = status
        if status == "3":  # expired
            if page_flow:
                try:
                    await sess.eval("refresh()")
                except Exception:
                    pass
                fresh = await page_token()
                if fresh and fresh != token:
                    token = fresh
                    fetch_qr_png(token)
                else:
                    page_flow = False
                    token = _sso_get_text(f"/authserver/qrCode/getToken?ts={int(time.time() * 1000)}")
                    fetch_qr_png(token)
            else:
                token = _sso_get_text(f"/authserver/qrCode/getToken?ts={int(time.time() * 1000)}")
                fetch_qr_png(token)
            last_status = None
        elif status == "1":  # confirmed
            if page_flow:
                print("QR confirmed, waiting for browser redirect...", flush=True)
                if await wait_landed():
                    return
                page_flow = False
            if not await manual_submit(token):
                raise RuntimeError("Login form bounced back; QR token may have expired.")
            return
    raise RuntimeError(f"Headless QR login timed out after {timeout}s.")


def _prepare_profile_dir(engine: str, remember: bool, custom_profile: str | None) -> tuple[Path, bool]:
    """Return (profile_dir, should_cleanup)."""
    if custom_profile:
        if ".." in Path(custom_profile).parts:
            raise SystemExit(f"Refusing profile path containing '..': {custom_profile}")
        p = Path(custom_profile).expanduser().resolve()
        p.mkdir(parents=True, exist_ok=True)
        if os.name == "posix":
            os.chmod(p, 0o700)
        return p, False
    if remember:
        p = default_profiles_root() / engine
        p.mkdir(parents=True, exist_ok=True)
        if os.name == "posix":
            os.chmod(p.parent, 0o700)
            os.chmod(p, 0o700)
        return p, False
    return Path(tempfile.mkdtemp(prefix="nuaa-sub-prof-")), True


def _write_gecko_user_js(profile_dir: Path) -> None:
    prefs = (
        'user_pref("remote.active-protocols", 1);\n'
        'user_pref("zen.welcome-screen.seen", true);\n'
        'user_pref("browser.shell.checkDefaultBrowser", false);\n'
        'user_pref("browser.startup.homepage_override.mstone", "ignore");\n'
        'user_pref("datareporting.policy.dataSubmissionEnabled", false);\n'
    )
    (profile_dir / "user.js").write_text(prefs, encoding="utf-8")


async def run_login(
    state_path: Path,
    *,
    headless: bool = False,
    qr_path: Path | None = None,
    browser_spec: str | None = None,
    timeout: int = 600,
    remember: bool = False,
    profile_dir_arg: str | None = None,
    keep_profile: bool = False,
) -> dict[str, Any]:
    try:
        import websockets
    except ImportError:
        raise SystemExit(
            "Missing dependency 'websockets' (only required for `login`).\n"
            "Install with: python3 -m pip install websockets"
        ) from None

    browser, engine = find_browser(browser_spec)
    profile_dir, auto_cleanup = _prepare_profile_dir(engine, remember, profile_dir_arg)
    port = _free_port()
    log_path = Path(tempfile.gettempdir()) / "nuaa-subtitles-browser.log"

    if engine == "gecko":
        _write_gecko_user_js(profile_dir)
        browser_args = [
            browser,
            "-no-remote",
            "-profile",
            str(profile_dir),
            f"--remote-debugging-port={port}",
        ]
        if headless:
            browser_args.append("--headless")
    else:
        browser_args = [
            browser,
            f"--user-data-dir={profile_dir}",
            "--no-first-run",
            "--no-default-browser-check",
            f"--remote-debugging-port={port}",
        ]
        if headless:
            browser_args += ["--headless=new", "--disable-gpu", f"--user-agent={UA}", VOD_UI_URL]
        else:
            browser_args += ["--new-window", "--window-size=1180,860", VOD_UI_URL]

    popen_kwargs: dict[str, Any] = {}
    if os.name == "posix":
        popen_kwargs["start_new_session"] = True

    with open(log_path, "ab") as logf:
        proc = subprocess.Popen(browser_args, stdout=logf, stderr=logf, **popen_kwargs)

    mode_label = "headless" if headless else "visible"
    persist_label = "persistent" if not auto_cleanup else "ephemeral"
    print(
        f"Launched {mode_label} {Path(browser).name} ({engine}, {persist_label}, pid={proc.pid}).",
        flush=True,
    )

    sess: _BrowserSession | None = None
    try:
        if engine == "gecko":
            sess = await _connect_bidi(port, websockets)
        else:
            sess = await _connect_cdp(port, websockets)

        href = ""
        redirected = False
        already_authenticated = False
        for tick in range(25):
            await asyncio.sleep(1)
            try:
                href = str(await sess.eval("location.href") or "")
            except Exception:
                continue
            if "authserver.nuaa.edu.cn" in href:
                redirected = True
                break
            # Fast-path when reusing a persistent profile that already has a valid JWT/CAS session.
            if tick >= 3 and _landed(href):
                try:
                    raw_ss = await sess.eval("JSON.stringify(sessionStorage)")
                except Exception:
                    raw_ss = None
                if _validate_jwt(_extract_jwt_candidates(raw_ss)):
                    already_authenticated = True
                    break

        if already_authenticated:
            print("Reused saved browser session (no QR scan needed).", flush=True)
        elif not headless:
            if redirected:
                shown = False
                for _ in range(20):
                    try:
                        ready = bool(
                            await sess.eval(
                                "typeof getQrCode==='function' && !!document.getElementById('uuid')"
                            )
                        )
                    except Exception:
                        ready = False
                    if ready:
                        try:
                            await sess.eval("window.QR_LOGIN_ENABLED=1; getQrCode();")
                            shown = True
                        except Exception:
                            pass
                        break
                    await asyncio.sleep(1)
                if shown:
                    print("QR code displayed in browser window. Scan and confirm on your phone.", flush=True)
                else:
                    print("Please complete NUAA login in the opened browser window.", flush=True)
            else:
                print("Waiting for ft.nuaa.edu.cn session...", flush=True)

            deadline = time.time() + timeout
            while time.time() < deadline:
                await asyncio.sleep(1.5)
                try:
                    href = str(await sess.eval("location.href") or "")
                except Exception:
                    continue
                if _landed(href):
                    break
            if not _landed(href):
                raise RuntimeError(f"Login timed out after {timeout}s.")
        else:
            if redirected:
                await _headless_qr_loop(sess, qr_path or default_qr_path(), timeout)
                for _ in range(45):
                    await asyncio.sleep(2)
                    try:
                        href = str(await sess.eval("location.href") or "")
                    except Exception:
                        continue
                    if _landed(href):
                        break
                if not _landed(href):
                    raise RuntimeError("Login did not redirect back to ft.nuaa.edu.cn.")

        # Poll sessionStorage (with localStorage fallback) until SPA writes a working JWT.
        jwt: str | None = None
        for attempt in range(30):
            for expr in (
                "JSON.stringify(sessionStorage)",
                "JSON.stringify(Object.assign({}, sessionStorage, localStorage))",
            ):
                try:
                    raw_store = await sess.eval(expr)
                except Exception:
                    raw_store = None
                jwt = _validate_jwt(_extract_jwt_candidates(raw_store))
                if jwt:
                    break
            if jwt:
                break
            if attempt == 3:
                try:
                    await sess.navigate(VOD_UI_URL)
                except Exception:
                    pass
            await asyncio.sleep(2)

        if not jwt:
            raise RuntimeError(
                "Logged in, but could not obtain a valid JWT from sessionStorage within 60s."
            )

        state = {
            "jwt": jwt,
            "tenant": "RBAC",
            "created_at": now_cst_str(),
        }
        save_state(state_path, state)
        print(f"Login succeeded. State saved to: {state_path}", flush=True)
        return state
    finally:
        if sess is not None:
            try:
                await sess.ws.close()
            except Exception:
                pass
        if not keep_profile:
            _terminate_browser(proc)
            if auto_cleanup:
                shutil.rmtree(profile_dir, ignore_errors=True)


def try_reuse_state(state_path: Path) -> dict[str, Any] | None:
    """Return existing state if its JWT is still accepted by ft.nuaa.edu.cn."""
    if not state_path.exists():
        return None
    try:
        state = json.loads(state_path.read_text(encoding="utf-8"))
        jwt = state.get("jwt")
        if isinstance(jwt, str) and _validate_jwt([jwt]):
            return state
    except Exception:
        return None
    return None


# ---------------------------------------------------------------------------
# VOD Subtitle API helpers
# ---------------------------------------------------------------------------


def fetch_courses(state: dict[str, Any]) -> list[dict[str, Any]]:
    data = api_get("/v1/group_subject_vod_list?page.pageIndex=1&page.pageSize=1000", state)
    return (data.get("data") or {}).get("records") or []


def fetch_lectures(tecl_id: str, state: dict[str, Any]) -> list[dict[str, Any]]:
    tid = _check_id(tecl_id, "teclId")
    qs = (
        f"/v1/subject_vod_list?page.pageIndex=1&page.pageSize=1000"
        f"&teclIds={tid}%20%20%20%20%20%20"
        f"&page.orders%5B0%5D.asc=true&page.orders%5B0%5D.field=courBeginTime"
    )
    data = api_get(qs, state)
    return (data.get("data") or {}).get("records") or []


def fetch_subtitle_entries(course_id: str, state: dict[str, Any]) -> list[dict[str, Any]]:
    cid = _check_id(course_id, "courseId")
    data = api_get(f"/v1/course_vod_subtitle?courseId={cid}", state)
    entries = data.get("data") or []
    entries.sort(key=lambda e: int(e.get("bg") or 0))
    return entries


def ms_to_srt_ts(ms: Any) -> str:
    total_ms = max(0, int(ms or 0))
    h, rem = divmod(total_ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, ms_part = divmod(rem, 1_000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms_part:03d}"


def ms_to_short_ts(ms: Any) -> str:
    total_s = max(0, int(ms or 0)) // 1000
    h, rem = divmod(total_s, 3600)
    m, s = divmod(rem, 60)
    return f"{h:02d}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


def format_srt(entries: list[dict[str, Any]]) -> str:
    blocks: list[str] = []
    idx = 1
    for e in entries:
        text = str(e.get("res") or "").strip()
        if not text:
            continue
        blocks.append(f"{idx}\n{ms_to_srt_ts(e.get('bg'))} --> {ms_to_srt_ts(e.get('ed'))}\n{text}\n")
        idx += 1
    return "\n".join(blocks)


def format_txt(entries: list[dict[str, Any]]) -> str:
    lines: list[str] = []
    for e in entries:
        text = str(e.get("res") or "").strip()
        if not text:
            continue
        lines.append(f"[{ms_to_short_ts(e.get('bg'))}-{ms_to_short_ts(e.get('ed'))}] {text}")
    return "\n".join(lines) + ("\n" if lines else "")


def write_subtitle_files(
    entries: list[dict[str, Any]],
    out_dir: Path,
    stem: str,
    fmt: str,
) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    written: list[Path] = []
    if fmt in ("srt", "both"):
        srt_path = out_dir / f"{stem}.srt"
        srt_path.write_text(format_srt(entries), encoding="utf-8-sig")
        written.append(srt_path)
    if fmt in ("txt", "both"):
        txt_path = out_dir / f"{stem}.txt"
        txt_path.write_text(format_txt(entries), encoding="utf-8")
        written.append(txt_path)
    return written


def _lecture_stem(lecture: dict[str, Any]) -> str:
    begin = str(lecture.get("courBeginTime") or "").strip()
    if len(begin) >= 19:
        return f"{begin[:10]}_{begin[11:19].replace(':', '-')}"
    return str(lecture.get("id") or "lecture")


def _expected_files_exist(out_dir: Path, stem: str, fmt: str) -> bool:
    if fmt == "srt":
        return (out_dir / f"{stem}.srt").exists()
    if fmt == "txt":
        return (out_dir / f"{stem}.txt").exists()
    return (out_dir / f"{stem}.srt").exists() and (out_dir / f"{stem}.txt").exists()


# ---------------------------------------------------------------------------
# Subcommand handlers
# ---------------------------------------------------------------------------


def cmd_login(args: argparse.Namespace) -> int:
    state_path = _resolve_state_path(args.state)
    if not args.force:
        reused = try_reuse_state(state_path)
        if reused:
            print(f"Existing session is still valid ({state_path}); skipping login. Use --force to re-login.")
            return 0
    qr_path = Path(args.qr_out).expanduser().resolve() if args.qr_out else default_qr_path()
    asyncio.run(
        run_login(
            state_path,
            headless=args.headless,
            qr_path=qr_path,
            browser_spec=args.browser,
            timeout=args.timeout,
            remember=args.remember,
            profile_dir_arg=args.profile_dir,
            keep_profile=args.keep_profile,
        )
    )
    return 0


def cmd_courses(args: argparse.Namespace) -> int:
    state = load_state(_resolve_state_path(args.state))
    records = fetch_courses(state)
    if not records:
        raise SystemExit("No courses returned (session may have expired; re-run `login`).")

    if args.keyword:
        kw = args.keyword.lower()
        records = [
            r
            for r in records
            if kw in (r.get("subjName") or "").lower()
            or kw in (r.get("teclName") or "").lower()
        ]
        if not records:
            raise SystemExit(f"No course matching '{args.keyword}'.")

    if args.json:
        print(json.dumps(records, ensure_ascii=False, indent=2))
        return 0

    for r in records:
        teachers = ", ".join(r.get("teacNames") or [])
        print(
            f"teclId={r['teclId']} | {r.get('subjName')} | {teachers} | "
            f"class={r.get('teclName')} | lectures={r.get('courTimes')}"
        )
    return 0


def cmd_list(args: argparse.Namespace) -> int:
    state = load_state(_resolve_state_path(args.state))
    records = fetch_lectures(args.tecl_id, state)
    if args.json:
        print(json.dumps(records, ensure_ascii=False, indent=2))
        return 0
    for r in records:
        teachers = ", ".join(r.get("teacNames") or [])
        print(
            f"courseId={r['id']} | {r.get('courBeginTime')} ~ {r.get('courEndTime')} | "
            f"{teachers} | vodStatus={r.get('vodStatus')}"
        )
    print(f"Total: {len(records)} lecture(s)")
    return 0


def cmd_fetch(args: argparse.Namespace) -> int:
    state_path = _resolve_state_path(args.state)
    out_root = Path(args.output).expanduser().resolve()

    if args.login or args.remember:
        reused = try_reuse_state(state_path)
        if reused:
            print(f"Reusing valid session from: {state_path}", flush=True)
            state = reused
        else:
            state = asyncio.run(
                run_login(
                    state_path,
                    headless=args.headless,
                    browser_spec=args.browser,
                    timeout=args.timeout,
                    remember=args.remember,
                    profile_dir_arg=args.profile_dir,
                )
            )
    else:
        state = load_state(state_path)

    try:
        # Mode 1: Single lesson by courseId
        if args.lesson:
            cid = _check_id(args.lesson, "courseId")
            entries = fetch_subtitle_entries(cid, state)
            if not entries:
                raise SystemExit(
                    f"courseId={cid}: no AI subtitle available on the platform yet."
                )
            written = write_subtitle_files(entries, out_root, cid, args.format)
            span_min = (int(entries[-1].get("ed") or 0) - int(entries[0].get("bg") or 0)) / 60000
            for p in written:
                print(f"Saved {len(entries)} lines (~{span_min:.0f} min) -> {p}")
            return 0

        # Mode 2: Course batch fetch (--all / --course / --tecl-id)
        if not (args.all or args.course or args.tecl_id):
            raise SystemExit(
                "Specify at least one target: --all, --course <keyword>, --tecl-id <id>, or --lesson <courseId>."
            )

        selected: list[dict[str, Any]] = []
        seen_tids: set[str] = set()

        if args.all or args.course:
            all_courses = fetch_courses(state)
            if not all_courses:
                raise SystemExit("No courses returned (session may have expired).")
            for c in all_courses:
                tid = str(c["teclId"])
                if args.all:
                    if tid not in seen_tids:
                        selected.append(c)
                        seen_tids.add(tid)
                else:
                    subj = (c.get("subjName") or "").lower()
                    cls_name = (c.get("teclName") or "").lower()
                    if any(kw.lower() in subj or kw.lower() in cls_name for kw in args.course):
                        if tid not in seen_tids:
                            selected.append(c)
                            seen_tids.add(tid)

        for tid_raw in args.tecl_id or []:
            tid = _check_id(tid_raw, "teclId")
            if tid not in seen_tids:
                selected.append({"teclId": int(tid), "subjName": None, "teacNames": []})
                seen_tids.add(tid)

        if not selected:
            raise SystemExit("No matching courses found.")

        manifest_path = out_root / "manifest.json"
        existing_manifest: dict[str, Any] = {}
        if manifest_path.exists():
            try:
                existing_manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            except Exception:
                existing_manifest = {}
        manifest_by_tid: dict[str, dict[str, Any]] = {
            str(c.get("teclId")): c for c in existing_manifest.get("courses") or []
        }

        total_fetched = 0
        total_skipped = 0
        total_missing = 0

        for course in selected:
            tid = str(course["teclId"])
            lectures = fetch_lectures(tid, state)
            course_name = course.get("subjName") or (
                lectures[0].get("subjName") if lectures else f"course_{tid}"
            )
            teachers = course.get("teacNames") or (
                lectures[0].get("teacNames") if lectures else []
            )
            course_dir = out_root / _safe_filename(course_name)
            prev_course = manifest_by_tid.get(tid) or {}
            prev_by_cid = {
                str(l.get("courseId")): l for l in prev_course.get("lectures") or []
            }

            used_stems: set[str] = set()
            lecture_records: list[dict[str, Any]] = []
            c_fetched = c_skipped = c_missing = 0

            for lec in lectures:
                cid = str(lec["id"])
                stem = _lecture_stem(lec)
                if stem in used_stems:
                    stem = f"{stem}_{cid}"
                used_stems.add(stem)

                rec: dict[str, Any] = {
                    "courseId": lec["id"],
                    "begin": lec.get("courBeginTime") or "",
                    "end": lec.get("courEndTime") or "",
                    "teachers": lec.get("teacNames") or [],
                    "vodStatus": lec.get("vodStatus"),
                }

                if not args.overwrite and _expected_files_exist(course_dir, stem, args.format):
                    prev = prev_by_cid.get(cid) or {}
                    rec["status"] = "ok"
                    rec["entries"] = prev.get("entries")
                    rec["minutes"] = prev.get("minutes")
                    rec["file"] = f"{course_dir.name}/{stem}.{'txt' if args.format == 'txt' else 'srt'}"
                    c_skipped += 1
                    lecture_records.append(rec)
                    continue

                if args.delay > 0:
                    time.sleep(args.delay)

                entries = fetch_subtitle_entries(cid, state)
                if entries:
                    written = write_subtitle_files(entries, course_dir, stem, args.format)
                    span_min = round(
                        (int(entries[-1].get("ed") or 0) - int(entries[0].get("bg") or 0)) / 60000,
                        1,
                    )
                    rec.update(
                        {
                            "status": "ok",
                            "entries": len(entries),
                            "minutes": span_min,
                            "file": f"{course_dir.name}/{written[0].name}",
                        }
                    )
                    c_fetched += 1
                else:
                    rec["status"] = "no_subtitle"
                    c_missing += 1

                lecture_records.append(rec)

            manifest_by_tid[tid] = {
                "teclId": int(tid),
                "course": course_name,
                "teachers": teachers,
                "lectures": lecture_records,
            }
            total_fetched += c_fetched
            total_skipped += c_skipped
            total_missing += c_missing
            print(
                f"[{course_name}] total={len(lectures)} | "
                f"new={c_fetched} | skipped={c_skipped} | no_subtitle={c_missing}",
                flush=True,
            )

        out_root.mkdir(parents=True, exist_ok=True)
        manifest = {
            "updated_at": now_cst_str(),
            "courses": sorted(manifest_by_tid.values(), key=lambda c: str(c.get("course", ""))),
        }
        manifest_path.write_text(
            json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(
            f"\nDone: new={total_fetched}, skipped={total_skipped}, no_subtitle={total_missing}. "
            f"Manifest: {manifest_path}"
        )
        return 0
    finally:
        if args.clean_state and state_path.exists():
            state_path.unlink(missing_ok=True)
            print(f"Removed temporary state file: {state_path}")


def cmd_logout(args: argparse.Namespace) -> int:
    state_path = _resolve_state_path(args.state)
    if state_path.exists():
        state_path.unlink()
        print(f"Removed state file: {state_path}")
    else:
        print(f"State file already absent: {state_path}")

    if args.all:
        profiles = default_profiles_root()
        if profiles.exists():
            shutil.rmtree(profiles, ignore_errors=True)
            print(f"Removed remembered browser profiles: {profiles}")
        else:
            print(f"No remembered browser profiles found: {profiles}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="nuaa_subtitles.py",
        description="Minimal AI subtitle extractor for NUAA Feitian Cloud Classroom (ft.nuaa.edu.cn).",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    # login
    p_login = sub.add_parser("login", help="Scan NUAA SSO QR code and save session JWT")
    p_login.add_argument("--state", help="Custom path for state JSON (default: temp dir)")
    p_login.add_argument("--headless", action="store_true", help="Headless mode (saves QR PNG)")
    p_login.add_argument("--headed", action="store_true", help="Visible browser window (default)")
    p_login.add_argument("--qr-out", help="QR PNG output path in --headless mode")
    p_login.add_argument(
        "--browser",
        "--chrome",
        dest="browser",
        help="Browser name (chrome/edge/brave/arc/chromium/zen/firefox) or binary path",
    )
    p_login.add_argument(
        "--remember",
        action="store_true",
        help="Persist browser profile under ~/.cache/nuaa-subtitles/profiles to reuse SSO session",
    )
    p_login.add_argument("--profile-dir", help="Custom persistent browser profile directory")
    p_login.add_argument("--force", action="store_true", help="Force re-login even if saved JWT is still valid")
    p_login.add_argument("--timeout", type=int, default=600, help="Login timeout in seconds")
    p_login.add_argument("--keep-profile", action="store_true", help="Keep temp profile for debugging")
    p_login.set_defaults(func=cmd_login)

    # courses
    p_courses = sub.add_parser("courses", help="List current-semester courses and teclId")
    p_courses.add_argument("keyword", nargs="?", default="", help="Optional course name filter")
    p_courses.add_argument("--state", help="Path to state JSON")
    p_courses.add_argument("--json", action="store_true", help="Print raw JSON")
    p_courses.set_defaults(func=cmd_courses)

    # list
    p_list = sub.add_parser("list", help="List all recorded lectures of a course")
    p_list.add_argument("tecl_id", help="Course teclId (from `courses` or URL id= parameter)")
    p_list.add_argument("--state", help="Path to state JSON")
    p_list.add_argument("--json", action="store_true", help="Print raw JSON")
    p_list.set_defaults(func=cmd_list)

    # fetch
    p_fetch = sub.add_parser("fetch", help="Batch-fetch AI subtitles into SRT / TXT")
    p_fetch.add_argument("--all", action="store_true", help="Fetch all courses in current semester")
    p_fetch.add_argument("--course", action="append", help="Course name keyword (repeatable)")
    p_fetch.add_argument("--tecl-id", action="append", help="Course teclId (repeatable)")
    p_fetch.add_argument("--lesson", help="Fetch a single lecture by courseId")
    p_fetch.add_argument("-o", "--output", default="./subtitles", help="Output directory (default: ./subtitles)")
    p_fetch.add_argument("--format", choices=("srt", "txt", "both"), default="srt", help="Output format (default: srt)")
    p_fetch.add_argument("--overwrite", action="store_true", help="Re-download existing subtitle files")
    p_fetch.add_argument("--delay", type=float, default=0.2, help="Delay between requests in seconds (default: 0.2)")
    p_fetch.add_argument("--state", help="Path to state JSON")
    p_fetch.add_argument("--login", action="store_true", help="Reuse valid JWT or run QR login before fetching")
    p_fetch.add_argument("--remember", action="store_true", help="Implies --login and persists browser profile")
    p_fetch.add_argument("--profile-dir", help="Custom persistent browser profile directory")
    p_fetch.add_argument("--headless", action="store_true", help="Use headless mode with --login")
    p_fetch.add_argument(
        "--browser",
        "--chrome",
        dest="browser",
        help="Browser name (chrome/edge/brave/arc/chromium/zen/firefox) or binary path",
    )
    p_fetch.add_argument("--timeout", type=int, default=600, help="Login timeout in seconds (with --login)")
    p_fetch.add_argument("--clean-state", action="store_true", help="Delete state file after fetching")
    p_fetch.set_defaults(func=cmd_fetch)

    # logout
    p_logout = sub.add_parser("logout", help="Delete temporary session state (use --all to also clear profiles)")
    p_logout.add_argument("--state", help="Path to state JSON")
    p_logout.add_argument("--all", action="store_true", help="Also delete remembered browser profiles")
    p_logout.set_defaults(func=cmd_logout)

    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
