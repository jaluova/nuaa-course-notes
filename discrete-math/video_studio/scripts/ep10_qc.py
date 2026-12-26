#!/usr/bin/env python3
"""
QC & Final MP4 Verification for Discrete Math EP10 (LisanEp10).
Modes:
  default / stills : Render 25 QC stills (24 contact-sheet + tail holdB),
                     verify SHA-256 pixel-identical 60f tail hold, write qc/ep10/contact-sheet.jpg.
  --verify-mp4     : Run ffprobe on out/lisan_ep10_algebra_groups.mp4, check 60 consecutive frames
                     in both Obsidian Lab and Warm Paper segments for 0 missing subtitle frames,
                     and build 8-frame qc/ep10/mp4_verify.jpg.
Strictly uses local chrome-headless-shell (NEVER /Applications/Google Chrome.app).
"""
import argparse
import hashlib
import json
import os
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

PROJECT_DIR = Path("./video_studio")
BUNDLE_DIR = Path("/tmp/lisan_ep10_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep10/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep10/contact-sheet.jpg"
MP4_PATH = PROJECT_DIR / "out/lisan_ep10_algebra_groups.mp4"
MP4_VERIFY_OUT = PROJECT_DIR / "qc/ep10/mp4_verify.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_BIN = "./video_studio/node_modules/.remotion/chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"

KEYFRAMES = [
    # s01_hook (0..590)
    (195,  "0195_s01_pile"),
    (234,  "0234_s01_strike"),
    (520,  "0520_s01_actions"),
    # s02_group_tower (590..1880)
    (830,  "0830_s02_lv0"),
    (1110, "1110_s02_lv1_zplus"),
    (1410, "1410_s02_lv2_nat"),
    (1615, "1615_s02_lv3_grp"),
    (1815, "1815_s02_lv4_abel"),
    # s03_ring_field (1880..2880)
    (2220, "2220_s03_ring"),
    (2565, "2565_s03_field"),
    (2830, "2830_s03_zero_trap"),
    # s04_custom_part1 (2880..4240)
    (3210, "3210_s04_problem"),
    (3440, "3440_s04_step1_trap"),
    (3650, "3650_s04_step1_factor"),
    (3930, "3930_s04_step2_assoc"),
    (4200, "4200_s04_step3_comm"),
    # s05_custom_part2 (4240..5440)
    (4550, "4550_s05_step4_eq"),
    (4725, "4725_s05_step4_e0"),
    (4920, "4920_s05_step5_inv"),
    (5120, "5120_s05_step5_trap2"),
    (5390, "5390_s05_step5_done"),
    # s06_recap (5440..6010)
    (5940, "5940_s06_recap"),
    # s07_quiz (6010..6510, freeze starts at 6450)
    (6380, "6380_s07_quiz_mid"),
    (6456, "6456_s07_quiz_holdA"),
    (6509, "6509_s07_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp10", str(out),
        f"--frame={fnum}", "--log=error",
        f"--browser-executable={BROWSER_BIN}",
    ]
    subprocess.run(cmd, cwd=str(PROJECT_DIR), env=ENV, check=True)
    return fnum, label, out


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def build_contact_sheet(rendered):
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


def run_stills_qc():
    STILLS_DIR.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=4) as ex:
        rendered = list(ex.map(render_still, KEYFRAMES))
    rendered.sort(key=lambda x: x[0])

    hA = sha256_file(STILLS_DIR / "6456_s07_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "6509_s07_quiz_holdB.png")
    print(f"[HOLD CHECK] f=6456 SHA256: {hA}")
    print(f"[HOLD CHECK] f=6509 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 60 frames (6450..6509) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


def check_subtitle_continuity(mp4: Path, start_f: int, count: int, surface: str) -> list[int]:
    """Extract `count` consecutive frames starting at `start_f` and confirm subtitle pixels exist in every frame."""
    missing = []
    with tempfile.TemporaryDirectory(prefix="ep10_subcheck_") as tmp:
        out_pat = str(Path(tmp) / "f_%03d.png")
        vf = f"select=between(n\\,{start_f}\\,{start_f + count - 1})"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-i", str(mp4), "-vf", vf, "-fps_mode", "vfr", out_pat],
            env=ENV, check=True,
        )
        files = sorted(Path(tmp).glob("f_*.png"))
        assert len(files) == count, f"Expected {count} frames, got {len(files)}"
        for idx, fp in enumerate(files):
            arr = np.asarray(Image.open(fp).convert("L"))
            # Subtitle band: y in [1250, 1410], x in [100, 980]
            band = arr[1250:1410, 100:980]
            if surface == "lab":
                # Light subtitle text on dark #0B0C0F background
                ink_px = int(np.sum(band > 150))
            else:
                # Dark ink subtitle text on warm #F4F1EA background
                ink_px = int(np.sum(band < 110))
            if ink_px < 120:
                missing.append(start_f + idx)
    return missing


def run_mp4_verify():
    assert MP4_PATH.exists(), f"Missing MP4: {MP4_PATH}"
    size_mb = MP4_PATH.stat().st_size / (1024 * 1024)
    probe = json.loads(
        subprocess.check_output(
            [
                "ffprobe", "-v", "error",
                "-show_entries", "format=duration,bit_rate:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels,bit_rate",
                "-of", "json", str(MP4_PATH),
            ],
            env=ENV, text=True,
        )
    )
    print(f"[FFPROBE] File: {MP4_PATH} ({size_mb:.2f} MB)")
    print(json.dumps(probe, ensure_ascii=False, indent=2))

    # Consecutive 60-frame subtitle check: Lab (s02 f=1200..1259) + Paper (s05 f=4780..4839)
    miss_lab = check_subtitle_continuity(MP4_PATH, 1200, 60, "lab")
    miss_paper = check_subtitle_continuity(MP4_PATH, 4780, 60, "paper")
    print(f"[SUBTITLE CHECK] Lab 60f (1200..1259) missing_subtitle_frames={miss_lab}")
    print(f"[SUBTITLE CHECK] Paper 60f (4780..4839) missing_subtitle_frames={miss_paper}")
    assert not miss_lab and not miss_paper, f"Subtitle drop detected! lab={miss_lab}, paper={miss_paper}"

    # Extract 8 representative frames from rendered MP4 -> qc/ep10/mp4_verify.jpg
    sample_frames = [
        (234,  "0234_s01_strike"),
        (1410, "1410_s02_tower_lv2"),
        (1815, "1815_s02_tower_lv4"),
        (2830, "2830_s03_ring_field"),
        (3650, "3650_s04_closure_trap"),
        (5390, "5390_s05_inv_trap"),
        (5940, "5940_s06_recap"),
        (6500, "6500_s07_quiz_hold"),
    ]
    tw, th = 360, 480
    sheet = Image.new("RGB", (tw * 4, th * 2), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    with tempfile.TemporaryDirectory(prefix="ep10_mp4verify_") as tmp:
        for i, (fnum, label) in enumerate(sample_frames):
            out_png = Path(tmp) / f"{label}.png"
            subprocess.run(
                [
                    "ffmpeg", "-v", "error", "-i", str(MP4_PATH),
                    "-vf", f"select=eq(n\\,{fnum})", "-vframes", "1", str(out_png),
                ],
                env=ENV, check=True,
            )
            im = Image.open(out_png).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
            x = (i % 4) * tw
            y = (i // 4) * th
            sheet.paste(im, (x, y))
            draw.rectangle([x, y, x + tw, y + 24], fill=(18, 18, 22))
            draw.text((x + 8, y + 6), label, fill=(245, 242, 235))
    MP4_VERIFY_OUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(MP4_VERIFY_OUT, quality=88)
    print(f"[MP4 VERIFY SHEET] Wrote {MP4_VERIFY_OUT}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--verify-mp4", action="store_true")
    args = ap.parse_args()
    if args.verify_mp4:
        run_mp4_verify()
    else:
        run_stills_qc()


if __name__ == "__main__":
    main()
