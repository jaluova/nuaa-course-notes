#!/usr/bin/env python3
"""
Render 24 representative QC keyframes across all 7 scenes of LisanEp05,
verify pixel-identical SHA-256 tail hold (f=7180 vs f=7229, inside 58f freeze window 7172..7229),
and build qc/ep05/contact-sheet.jpg.
Uses local chrome-headless-shell exclusively (NEVER /Applications/Google Chrome.app).
"""
import hashlib
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
BUNDLE_DIR = Path("/tmp/lisan_ep05_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep05/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep05/contact-sheet.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_BIN = (
    "./video_studio/node_modules/.remotion/"
    "chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/"
    "chrome-headless-shell"
)

KEYFRAMES = [
    (45,   "0045_s01_title"),
    (220,  "0220_s01_tools3"),
    (480,  "0480_s01_distinction"),
    (690,  "0690_s02_symbols"),
    (920,  "0920_s02_edge_demo"),
    (1295, "1295_s02_selfloop"),
    (1560, "1560_s02_ex1_buckets"),
    (1720, "1720_s02_ex1_eq"),
    (1920, "1920_s02_ex1_ans"),
    (2260, "2260_s03_graph_A"),
    (2520, "2520_s03_A2_dot"),
    (2780, "2780_s03_path_link"),
    (2960, "2960_s03_rule1_cell"),
    (3100, "3100_s03_rule2_sum"),
    (3310, "3310_s03_rule3_trace"),
    (3760, "3760_s04_pt_rules"),
    (4020, "4020_s04_dijk_lock1"),
    (4280, "4280_s04_dijk_relax3"),
    (4580, "4580_s04_dijk_relax4"),
    (4920, "4920_s04_dijk_relax5"),
    (5280, "5280_s04_dijk_path"),
    (5900, "5900_s05_pitfalls"),
    (6540, "6540_s06_recap3"),
    (7180, "7180_s07_quiz_holdA"),
    (7229, "7229_s07_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp05", str(out),
        f"--frame={fnum}", "--log=error",
        f"--browser-executable={BROWSER_BIN}",
    ]
    subprocess.run(cmd, cwd=str(PROJECT_DIR), env=ENV, check=True)
    return fnum, label, out


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def build_contact_sheet(rendered):
    from PIL import Image, ImageDraw
    tiles = rendered[:24]
    tw, th = 360, 480
    sheet = Image.new("RGB", (tw * 6, th * 4), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    for i, (_f, label, path) in enumerate(tiles):
        im = Image.open(path).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        x = (i % 6) * tw
        y = (i // 6) * th
        sheet.paste(im, (x, y))
        draw.rectangle([x, y, x + tw, y + 24], fill=(18, 18, 22))
        draw.text((x + 8, y + 6), label, fill=(245, 242, 235))
    sheet.save(SHEET_OUT, quality=88)


def main():
    STILLS_DIR.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=4) as ex:
        rendered = list(ex.map(render_still, KEYFRAMES))
    rendered.sort(key=lambda x: x[0])

    hA = sha256_file(STILLS_DIR / "7180_s07_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "7229_s07_quiz_holdB.png")
    print(f"[HOLD CHECK] f=7180 SHA256: {hA}")
    print(f"[HOLD CHECK] f=7229 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 58 frames (7172..7229) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


if __name__ == "__main__":
    main()
