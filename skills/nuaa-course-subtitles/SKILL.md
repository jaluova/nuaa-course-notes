---
name: nuaa-course-subtitles
description: >-
  Lightweight AI subtitle extractor for NUAA Feitian Cloud Classroom (ft.nuaa.edu.cn).
  Use when the user wants to batch-download or incrementally sync course subtitles (SRT/TXT)
  from ft.nuaa.edu.cn without Playwright or Obsidian overhead — e.g. "拉一下我的课程字幕",
  "下载这门课的所有字幕", "帮我查一下老师课上说什么时候考试/交作业".
---

# NUAA Course Subtitles (Lightweight)

Minimal, single-script AI subtitle extractor for NUAA's Feitian Cloud Classroom (`ft.nuaa.edu.cn`).

- **No Playwright, no geckodriver, no PyCryptodome, no FFmpeg** — only `websockets` (for `login`) + Python 3.10+ stdlib.
- **Broad browser support** — works with Chromium-based browsers (**Chrome, Edge, Brave, Arc, Vivaldi, Chromium** via CDP) and Gecko-based browsers (**Zen Browser, Firefox** via W3C WebDriver BiDi).
- **No passwords stored** — opens an isolated browser window for NUAA SSO QR scan, grabs the `jwt-token`, closes the browser immediately, and calls the VOD JSON APIs directly.
- **Incremental sync** — skips already-downloaded lectures, retries previously missing subtitles, and keeps a `manifest.json`.

Assume commands run from this skill root (`skills/nuaa-course-subtitles/`), or pass the full path to [nuaa_subtitles.py](./scripts/nuaa_subtitles.py).

## Prerequisites

- Python 3.10+
- Any supported browser installed locally: Chrome, Edge, Brave, Arc, Vivaldi, Chromium, **Zen Browser**, or **Firefox**
- Install the single dependency:

```bash
python3 -m pip install -r requirements.txt
```

## Workflow

### 1. QR Login (once per session)

Tell the user a browser window will pop up so they can scan the NUAA SSO QR code on their phone:

```bash
# Desktop (recommended): auto-detects installed browser and shows QR in window
python3 scripts/nuaa_subtitles.py login

# Switch browser explicitly (chrome / edge / brave / arc / chromium / zen / firefox, or full path)
python3 scripts/nuaa_subtitles.py login --browser zen
python3 scripts/nuaa_subtitles.py login --browser firefox

# Optional: remember SSO browser profile on your personal machine to reduce repeated QR scans
python3 scripts/nuaa_subtitles.py login --remember

# Remote / headless environment: saves QR PNG to /tmp/nuaa-qr.png (prints QR_PNG_PATH=...)
python3 scripts/nuaa_subtitles.py login --headless
```

You can also set `NUAA_BROWSER=zen` (or any browser alias/path) as a default environment variable.
For another account (e.g., helping a classmate), pass an isolated `--state /tmp/other-state.json` and **do not** use `--remember` so sessions never mix.

### 2. List Courses / Lectures

```bash
# List all courses in the current semester (optional keyword filter)
python3 scripts/nuaa_subtitles.py courses
python3 scripts/nuaa-subtitles.py courses 操作系统

# List all recorded lectures of a course
python3 scripts/nuaa_subtitles.py list <teclId>
```

### 3. Batch-Fetch Subtitles

```bash
# Fetch all courses in the current semester (SRT with UTF-8 BOM, incremental)
python3 scripts/nuaa_subtitles.py fetch --all -o ./subtitles

# Fetch specific course(s) by keyword or teclId
python3 scripts/nuaa_subtitles.py fetch --course 操作系统 --course 计算机网络 -o ./subtitles
python3 scripts/nuaa_subtitles.py fetch --tecl-id 118467 -o ./subtitles --format both

# Fetch a single lecture directly by courseId
python3 scripts/nuaa_subtitles.py fetch --lesson 1547370 -o ./subtitles

# One-shot: reuse valid JWT (or login if expired) + fetch + auto-delete JWT
python3 scripts/nuaa_subtitles.py fetch --all -o ./subtitles --login --clean-state

# Personal machine convenience: reuse valid JWT or remembered browser profile
python3 scripts/nuaa_subtitles.py fetch --all -o ./subtitles --browser zen --remember
```

Supported `--format` values:
- `srt` (default): standard `.srt` subtitles (`utf-8-sig`, compatible with macOS & Windows players/editors)
- `txt`: compact `[MM:SS-MM:SS] text` lines (token-efficient for LLM reading)
- `both`: writes both `.srt` and `.txt`

### 4. Clean Up Session State

```bash
# Remove temporary JWT state file
python3 scripts/nuaa_subtitles.py logout

# Remove both JWT state file AND remembered browser profiles (~/.cache/nuaa-subtitles/profiles)
python3 scripts/nuaa_subtitles.py logout --all
```

## Output Structure

```text
<output-dir>/
├── manifest.json                      # Per-course / per-lecture sync status & timestamps
└── <课程名>/
    ├── 2026-09-03_08-55-00.srt
    ├── 2026-09-07_08-55-00.srt
    └── ...
```

## Platform Facts & Troubleshooting

- **API endpoints** (all under `https://ft.nuaa.edu.cn/jy-application-vod-he`, authenticated via `jwt-token` + `tenantid: RBAC`):
  - `GET /v1/group_subject_vod_list` — student's current-semester courses (`teclId`)
  - `GET /v1/subject_vod_list?teclIds=<teclId>%20%20%20%20%20%20` — lectures of a course (`id`, `courBeginTime`, `vodStatus`)
  - `GET /v1/course_vod_subtitle?courseId=<courseId>` — plaintext `courseId`, returns `[{bg, ed, res}]` in milliseconds
- **Proxy safety**: requests to `*.nuaa.edu.cn` bypass system/Clash proxies automatically (`ProxyHandler({})`) to avoid fake-IP SSL errors.
- **Missing subtitles (`no_subtitle`)**: platform AI transcription typically lags 1–3 days behind recording, and some recordings never receive AI subtitles. Re-running `fetch` automatically skips finished files and retries missing ones.
- **HTTP 401**: session JWT expired — re-run `login` (or `fetch --login`).
- **Browser not found**: pass `--browser <name|path>` (e.g. `--browser zen`, `--browser edge`) or set `NUAA_BROWSER`.
- **ASR disclaimer**: when answering student questions (deadlines, exam scope, roll calls) from extracted subtitles, cite the lecture date/time and remind the user that AI transcription may contain homophone errors (especially for names and formulas).

## Security & Login Memory Trade-offs

- **Default mode (ephemeral, recommended on shared machines)**: uses a fresh temporary browser profile deleted immediately on exit; only a short-lived `ft.nuaa.edu.cn` JWT (`0600` permission) is saved until `logout` / `--clean-state`. That JWT only accesses VOD endpoints (cannot touch grades, email, or campus card) and expires on the server after a few hours.
- **Opt-in `--remember` mode (personal machines only)**: persists a dedicated browser profile under `~/.cache/nuaa-subtitles/profiles/<engine>` (`0700` permission). Because it may store NUAA CAS (`authserver.nuaa.edu.cn`) session cookies (`CASTGC`) while valid, **never** sync/commit that directory, never enable `--remember` on shared computers or when fetching for another student, and run `logout --all` whenever you want a clean wipe.
- Never print, log, or commit the contents of the state file (`jwt-token`).
- Never share or upload downloaded course materials publicly; use for personal study only.
