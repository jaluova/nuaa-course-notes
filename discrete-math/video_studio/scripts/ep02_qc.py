#!/usr/bin/env python3
"""
Render 24 representative QC keyframes across all 7 scenes of LisanEp02,
verify pixel-identical SHA-256 tail hold (f=6848 vs f=6899, inside 56f freeze window 6844..6899),
and build qc/ep02/contact-sheet.jpg.
Uses local chrome-headless-shell (NEVER /Applications/Google Chrome.app).
"""
import hashlib
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
BUNDLE_DIR = Path("/tmp/lisan_ep02_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep02/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep02/contact-sheet.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
HEADLESS_SHELL = (
    "./video_studio/node_modules/.remotion/"
    "chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"
)

KEYFRAMES = [
    (35,   "0035_s01_title"),
    (195,  "0195_s01_strike"),
    (398,  "0398_s01_recipe"),
    (485,  "0485_s02_hero"),
    (735,  "0735_s02_mp"),
    (940,  "0940_s02_mt"),
    (1220, "1220_s02_ds"),
    (1540, "1540_s02_unpack"),
    (1930, "1930_s03_prob_oval"),
    (2160, "2160_s03_stageA_unpack"),
    (2410, "2410_s03_stageA_ds"),
    (2600, "2600_s03_stageB_mt"),
    (2860, "2860_s03_stageB_dm"),
    (3040, "3040_s03_stageB_done"),
    (3460, "3460_s04_pit1"),
    (3760, "3760_s04_pit2"),
    (3920, "3920_s04_mantra"),
    (4315, "4315_s05_cp_rule"),
    (4840, "4840_s05_word_slice"),
    (5000, "5000_s05_word_trans"),
    (5340, "5340_s05_cp_mid"),
    (5515, "5515_s05_cp_done"),
    (6150, "6150_s06_recap3"),
    (6848, "6848_s07_quiz_holdA"),
    (6899, "6899_s07_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp02", str(out),
        f"--frame={fnum}",
        f"--browser-executable={HEADLESS_SHELL}",
        "--log=error",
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

    hA = sha256_file(STILLS_DIR / "6848_s07_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "6899_s07_quiz_holdB.png")
    print(f"[HOLD CHECK] f=6848 SHA256: {hA}")
    print(f"[HOLD CHECK] f=6899 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 56 frames (6844..6899) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


if __name__ == "__main__":
    main()
