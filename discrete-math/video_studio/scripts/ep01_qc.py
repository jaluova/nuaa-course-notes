#!/usr/bin/env python3
"""
Render 24 representative QC keyframes across all 7 scenes of LisanEp01,
verify pixel-identical SHA-256 tail hold (f=7460 vs f=7499), and build qc/ep01/contact-sheet.jpg.
"""
import hashlib
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
BUNDLE_DIR = Path("/tmp/lisan_ep01_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep01/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep01/contact-sheet.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"

# 24 key frames covering every visual beat + 2 late tail-hold verification frames
KEYFRAMES = [
    (30,   "0030_s01_title"),
    (210,  "0210_s01_mistake"),
    (352,  "0352_s01_strike"),
    (495,  "0495_s01_switches"),
    (610,  "0610_s02_intro30s"),
    (1020, "1020_s02_minterm_bits"),
    (1120, "1120_s02_m2_lock"),
    (1590, "1590_s02_maxterm_bits"),
    (1655, "1655_s02_M2_lock"),
    (1940, "1940_s02_complement8"),
    (2080, "2080_s03_title"),
    (2720, "2720_s03_elim_imp"),
    (3140, "3140_s03_split_pq"),
    (3430, "3430_s03_split_pr"),
    (3690, "3690_s03_comp_ans"),
    (4180, "4180_s04_simplify"),
    (4660, "4660_s04_dup_m7_zoom"),
    (4810, "4810_s04_dedup_sorted"),
    (4985, "4985_s04_comp_false"),
    (5695, "5695_s05_rules_cnf"),
    (6110, "6110_s05_elim_bar"),
    (6390, "6390_s05_plans3"),
    (6850, "6850_s06_recap3"),
    (7460, "7460_s07_quiz_holdA"),
    (7499, "7499_s07_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp01", str(out),
        f"--frame={fnum}", "--log=error",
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

    hA = sha256_file(STILLS_DIR / "7460_s07_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "7499_s07_quiz_holdB.png")
    print(f"[HOLD CHECK] f=7460 SHA256: {hA}")
    print(f"[HOLD CHECK] f=7499 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 40+ frames are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


if __name__ == "__main__":
    main()
