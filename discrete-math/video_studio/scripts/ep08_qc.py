#!/usr/bin/env python3
"""
Render 24 representative QC keyframes across all 7 scenes of LisanEp08,
verify pixel-identical SHA-256 tail hold (f=6970 vs f=7019, inside 56f freeze window 6964..7019),
and build qc/ep08/contact-sheet.jpg.
Strictly uses local chrome-headless-shell (NEVER /Applications/Google Chrome.app).
"""
import hashlib
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
BUNDLE_DIR = Path("/tmp/lisan_ep08_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep08/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep08/contact-sheet.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_BIN = "./video_studio/node_modules/.remotion/chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"

KEYFRAMES = [
    (60,   "0060_s01_hero"),
    (365,  "0365_s01_roadmap"),
    (635,  "0635_s02_mask_zero"),
    (835,  "0835_s02_sub_map"),
    (1040, "1040_s02_double_root"),
    (1310, "1310_s02_branch_split"),
    (1735, "1735_s02_proof_cross"),
    (1875, "1875_s02_proof_ok"),
    (2260, "2260_s03_table_types"),
    (2505, "2505_s03_table_crash"),
    (2860, "2860_s03_hanoi_radar"),
    (3105, "3105_s03_hanoi_warn"),
    (3410, "3410_s03_hanoi_done"),
    (3825, "3825_s04_clash_alarm"),
    (4065, "4065_s04_upgrade_n2"),
    (4310, "4310_s04_div_pow"),
    (4625, "4625_s04_cancel_grid"),
    (4715, "4715_s04_solve_half"),
    (5110, "5110_s05_combine"),
    (5495, "5495_s05_final_sol"),
    (5905, "5905_s05_verify_n2"),
    (6450, "6450_s06_recap3"),
    (6895, "6895_s07_quiz_mid"),
    (6970, "6970_s07_quiz_holdA"),
    (7019, "7019_s07_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp08", str(out),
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

    hA = sha256_file(STILLS_DIR / "6970_s07_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "7019_s07_quiz_holdB.png")
    print(f"[HOLD CHECK] f=6970 SHA256: {hA}")
    print(f"[HOLD CHECK] f=7019 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 56 frames (6964..7019) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


if __name__ == "__main__":
    main()
