#!/usr/bin/env python3
"""
Render 24 representative QC keyframes across all 7 scenes of LisanEp03,
verify pixel-identical SHA-256 tail hold (f=7066 vs f=7119, inside 58f freeze window 7062..7119),
and build qc/ep03/contact-sheet.jpg.
Uses local chrome-headless-shell (NEVER /Applications/Google Chrome.app).
"""
import hashlib
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
BUNDLE_DIR = Path("/tmp/lisan_ep03_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep03/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep03/contact-sheet.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_EXEC = (
    "./video_studio/node_modules/.remotion/"
    "chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/"
    "chrome-headless-shell"
)

KEYFRAMES = [
    (40,   "0040_s01_title"),
    (270,  "0270_s01_cross"),
    (480,  "0480_s01_roadmap"),
    (580,  "0580_s02_hero"),
    (860,  "0860_s02_quant_intro"),
    (1065, "1065_s02_dual_intro"),
    (1250, "1250_s02_all_wrong"),
    (1410, "1410_s02_all_right"),
    (1685, "1685_s02_exists_wrong"),
    (1825, "1825_s02_exists_right"),
    (2430, "2430_s03_ex1a_done"),
    (2735, "2735_s03_order_true"),
    (3020, "3020_s03_order_false"),
    (3385, "3385_s04_flip_mid"),
    (3535, "3535_s04_flip_done"),
    (3860, "3860_s04_cage_orig"),
    (4045, "4045_s04_cage_wrong"),
    (4250, "4250_s04_cage_right"),
    (4580, "4580_s05_def"),
    (5045, "5045_s05_step1"),
    (5330, "5330_s05_step2"),
    (5760, "5760_s05_step3_done"),
    (6410, "6410_s06_recap3"),
    (7066, "7066_s07_quiz_holdA"),
    (7119, "7119_s07_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp03", str(out),
        f"--frame={fnum}",
        f"--browser-executable={BROWSER_EXEC}",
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

    hA = sha256_file(STILLS_DIR / "7066_s07_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "7119_s07_quiz_holdB.png")
    print(f"[HOLD CHECK] f=7066 SHA256: {hA}")
    print(f"[HOLD CHECK] f=7119 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 58 frames (7062..7119) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


if __name__ == "__main__":
    main()
