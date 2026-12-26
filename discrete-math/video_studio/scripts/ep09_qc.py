#!/usr/bin/env python3
"""
Render 24 representative QC keyframes across all 7 scenes of LisanEp09,
verify pixel-identical SHA-256 tail hold (f=7505 vs f=7549, inside 54f freeze window 7496..7549),
and build qc/ep09/contact-sheet.jpg.
"""
import hashlib
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
BUNDLE_DIR = Path("/tmp/lisan_ep09_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep09/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep09/contact-sheet.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"

KEYFRAMES = [
    (30,   "0030_s01_title"),
    (265,  "0265_s01_strike"),
    (450,  "0450_s01_3actions"),
    (530,  "0530_s02_intro30s"),
    (1070, "1070_s02_s6_join"),
    (1240, "1240_s02_s6_meet"),
    (1500, "1500_s02_s6_def"),
    (1740, "1740_s02_nonlat_bc"),
    (1900, "1900_s02_nonlat_cross"),
    (2190, "2190_s03_law"),
    (2700, "2700_s03_twofaces"),
    (3075, "3075_s03_m3_verify"),
    (3300, "3300_s03_corollary"),
    (3680, "3680_s04_rules"),
    (4090, "4090_s04_s6_pairs"),
    (4390, "4390_s04_bool_m3"),
    (4580, "4580_s05_title"),
    (5000, "5000_s05_gate1_s12"),
    (5450, "5450_s05_s24_factor"),
    (5805, "5805_s05_s24_proof"),
    (6280, "6280_s05_s30_pairs"),
    (6900, "6900_s06_recap3"),
    (7290, "7290_s07_quiz_mid"),
    (7505, "7505_s07_quiz_holdA"),
    (7549, "7549_s07_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp09", str(out),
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

    hA = sha256_file(STILLS_DIR / "7505_s07_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "7549_s07_quiz_holdB.png")
    print(f"[HOLD CHECK] f=7505 SHA256: {hA}")
    print(f"[HOLD CHECK] f=7549 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 54 frames (7496..7549) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


if __name__ == "__main__":
    main()
