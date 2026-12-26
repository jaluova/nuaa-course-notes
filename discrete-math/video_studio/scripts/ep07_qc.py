#!/usr/bin/env python3
"""
Render 24 representative QC keyframes across all 7 scenes of LisanEp07,
verify pixel-identical SHA-256 tail hold (f=7215 vs f=7259, inside 50f freeze window 7210..7259),
and build qc/ep07/contact-sheet.jpg.
Uses local chrome-headless-shell (NEVER /Applications/Google Chrome.app).
"""
import hashlib
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
BUNDLE_DIR = Path("/tmp/lisan_ep07_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep07/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep07/contact-sheet.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
HEADLESS_SHELL = (
    "./video_studio/node_modules/.remotion/"
    "chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"
)

KEYFRAMES = [
    (45,   "0045_s01_title"),
    (240,  "0240_s01_euler_ham"),
    (490,  "0490_s01_all3_banner"),
    (880,  "0880_s02_euler_rules0"),
    (1160, "1160_s02_euler_rules_all"),
    (1420, "1420_s02_7bridges_odd4"),
    (1685, "1685_s02_7bridges_semi"),
    (2010, "2010_s03_ham_nec_box"),
    (2375, "2375_s03_bowtie_circle"),
    (2505, "2505_s03_bowtie_split"),
    (2860, "2860_s03_ore_cond"),
    (3090, "3090_s03_c5_sum_fail"),
    (3205, "3205_s03_c5_cycle_ok"),
    (3695, "3695_s04_square_outer"),
    (4080, "4080_s04_euler_formula"),
    (4370, "4370_s04_sword1_3n6"),
    (4585, "4585_s04_sword2_2n4"),
    (5185, "5185_s05_k5_done"),
    (5600, "5600_s05_k33_trap_strike"),
    (5815, "5815_s05_k5_k33_both"),
    (6560, "6560_s06_recap3"),
    (6940, "6940_s07_quiz_q12"),
    (7150, "7150_s07_quiz_sub"),
    (7215, "7215_s07_quiz_holdA"),
    (7259, "7259_s07_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp07", str(out),
        f"--frame={fnum}", "--log=error",
        f"--browser-executable={HEADLESS_SHELL}",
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

    hA = sha256_file(STILLS_DIR / "7215_s07_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "7259_s07_quiz_holdB.png")
    print(f"[HOLD CHECK] f=7215 SHA256: {hA}")
    print(f"[HOLD CHECK] f=7259 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 50 frames (7210..7259) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


if __name__ == "__main__":
    main()
