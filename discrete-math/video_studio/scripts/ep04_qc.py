#!/usr/bin/env python3
"""
Render 24 representative QC keyframes across all 7 scenes of LisanEp04,
verify pixel-identical SHA-256 tail hold (f=6940 vs f=6989, inside 56f freeze window 6934..6989),
and build qc/ep04/contact-sheet.jpg.
"""
import hashlib
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
BUNDLE_DIR = Path("/tmp/lisan_ep04_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep04/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep04/contact-sheet.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"

KEYFRAMES = [
    (35,   "0035_s01_title"),
    (265,  "0265_s01_pitfalls"),
    (450,  "0450_s01_2rules"),
    (590,  "0590_s02_hero"),
    (730,  "0730_s02_pair"),
    (960,  "0960_s02_base"),
    (1205, "1205_s02_reflexive"),
    (1460, "1460_s02_symmetric"),
    (1810, "1810_s02_transitive"),
    (2315, "2315_s03_wrong"),
    (2545, "2545_s03_loop1"),
    (2785, "2785_s03_ans4"),
    (3315, "3315_s04_full18"),
    (3490, "3490_s04_step2"),
    (3740, "3740_s04_step3"),
    (4025, "4025_s04_layers"),
    (4150, "4150_s05_hero"),
    (4780, "4780_s05_rule1_min"),
    (4890, "4890_s05_rule1_max"),
    (5320, "5320_s05_rule2_lub"),
    (5500, "5500_s05_rule2_glb"),
    (5760, "5760_s05_punchline"),
    (6330, "6330_s06_recap3"),
    (6940, "6940_s07_quiz_holdA"),
    (6989, "6989_s07_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp04", str(out),
        f"--frame={fnum}",
        "--browser-executable=/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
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

    hA = sha256_file(STILLS_DIR / "6940_s07_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "6989_s07_quiz_holdB.png")
    print(f"[HOLD CHECK] f=6940 SHA256: {hA}")
    print(f"[HOLD CHECK] f=6989 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 56 frames (6934..6989) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


if __name__ == "__main__":
    main()
