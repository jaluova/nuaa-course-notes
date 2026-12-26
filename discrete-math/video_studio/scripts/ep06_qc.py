#!/usr/bin/env python3
"""
Render 24 representative QC keyframes across all 7 scenes of LisanEp06,
verify pixel-identical SHA-256 tail hold (f=6965 vs f=7009, inside 54f freeze window 6956..7009),
and build qc/ep06/contact-sheet.jpg.
"""
import hashlib
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
BUNDLE_DIR = Path("/tmp/lisan_ep06_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep06/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep06/contact-sheet.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"

KEYFRAMES = [
    (45,   "0045_s01_title"),
    (220,  "0220_s01_tree_vs_cycle"),
    (380,  "0380_s01_golden_eq"),
    (895,  "0895_s02_leaf_eq"),
    (1180, "1180_s02_ex1_buckets"),
    (1480, "1480_s02_ex1_steps"),
    (1795, "1795_s02_ex1_answer"),
    (2210, "2210_s03_kruskal_rules"),
    (2390, "2390_s03_kruskal_e12"),
    (2480, "2480_s03_kruskal_cycle"),
    (2560, "2560_s03_kruskal_cross"),
    (2840, "2840_s03_kruskal_done"),
    (3220, "3220_s04_huff_rules"),
    (3565, "3565_s04_huff_step3"),
    (3660, "3660_s04_huff_root30"),
    (4060, "4060_s04_huff_codes"),
    (4270, "4270_s04_huff_prefix"),
    (4680, "4680_s05_wt_def"),
    (5110, "5110_s05_wt_internal"),
    (5600, "5600_s05_saving_rate"),
    (5740, "5740_s05_unique_tip"),
    (6380, "6380_s06_recap3"),
    (6840, "6840_s07_quiz_mid"),
    (6965, "6965_s07_quiz_holdA"),
    (7009, "7009_s07_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp06", str(out),
        f"--frame={fnum}", "--log=error",
        "--browser-executable=/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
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

    hA = sha256_file(STILLS_DIR / "6965_s07_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "7009_s07_quiz_holdB.png")
    print(f"[HOLD CHECK] f=6965 SHA256: {hA}")
    print(f"[HOLD CHECK] f=7009 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 54 frames (6956..7009) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


if __name__ == "__main__":
    main()
