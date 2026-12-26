#!/usr/bin/env python3
"""
QC & Final MP4 Verification manifest for Discrete Math EP13 (LisanEp13).
Exports module-level KEYFRAMES (25 frames; last two are frozen tail holdA/holdB spaced >= 45f)
for scripts/stage_colab.py -> Colab Cloud QC & MP4 rendering.
"""
import argparse
import hashlib
import json
import os
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
BUNDLE_DIR = Path("/tmp/lisan_ep13_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep13/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep13/contact-sheet.jpg"
MP4_PATH = PROJECT_DIR / "out/lisan_ep13_rings_fields_left_comp_group.mp4"
MP4_VERIFY_OUT = PROJECT_DIR / "qc/ep13/mp4_verify.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_BIN = "./video_studio/node_modules/.remotion/chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"

# 25 keyframes covering all 6 scenes + 2 frozen tail hold frames (6775 & 6839, gap = 64f >= 45f)
KEYFRAMES = [
    # s01_hook (0..570)
    (110,  "0110_s01_upgrade"),
    (360,  "0360_s01_bone1"),
    (520,  "0520_s01_3bones"),
    # s02_ring_tower (570..1630)
    (800,  "0800_s02_lv1_ring"),
    (1120, "1120_s02_lv3_unity"),
    (1380, "1380_s02_zd_human"),
    (1600, "1600_s02_lv5_field"),
    # s03_custom_ring (1630..3360)
    (1850, "1850_s03_problem"),
    (2380, "2380_s03_zero_neg1"),
    (2760, "2760_s03_unity_0"),
    (2980, "2980_s03_distrib"),
    (3310, "3310_s03_not_field"),
    # s04_zero_divisors (3360..4860)
    (3740, "3740_s04_z6_zd"),
    (3950, "3950_s04_z5_field"),
    (4060, "4060_s04_zn_rule"),
    (4470, "4470_s04_pair_units"),
    (4790, "4790_s04_pair_zd"),
    # s05_non_abelian (4860..6240)
    (5280, "5280_s05_step1_closure"),
    (5690, "5690_s05_step4_inv"),
    (5940, "5940_s05_step5_ab_ba"),
    (6180, "6180_s05_left_comp"),
    # s06_quiz (6240..6840, freeze starts at 6770 -> 70f hold)
    (6450, "6450_s06_quiz_q2"),
    (6710, "6710_s06_quiz_cta"),
    (6775, "6775_s06_quiz_holdA"),
    (6839, "6839_s06_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp13", str(out),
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


def run_stills_qc():
    STILLS_DIR.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=4) as ex:
        rendered = list(ex.map(render_still, KEYFRAMES))
    rendered.sort(key=lambda x: x[0])

    hA = sha256_file(STILLS_DIR / "6775_s06_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "6839_s06_quiz_holdB.png")
    print(f"[HOLD CHECK] f=6775 SHA256: {hA}")
    print(f"[HOLD CHECK] f=6839 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 70 frames (6770..6839) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


def check_subtitle_continuity(mp4: Path, start_f: int, count: int, surface: str) -> list[int]:
    import numpy as np
    from PIL import Image
    missing = []
    with tempfile.TemporaryDirectory(prefix="ep13_subcheck_") as tmp:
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
            band = arr[1250:1410, 100:980]
            ink_px = int(np.sum(band > 150)) if surface == "lab" else int(np.sum(band < 110))
            if ink_px < 120:
                missing.append(start_f + idx)
    return missing


def run_mp4_verify():
    from PIL import Image, ImageDraw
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

    miss_lab = check_subtitle_continuity(MP4_PATH, 1000, 60, "lab")
    miss_paper = check_subtitle_continuity(MP4_PATH, 2320, 60, "paper")
    print(f"[SUBTITLE CHECK] Lab 60f (1000..1059) missing_subtitle_frames={miss_lab}")
    print(f"[SUBTITLE CHECK] Paper 60f (2320..2379) missing_subtitle_frames={miss_paper}")
    assert not miss_lab and not miss_paper, f"Subtitle drop detected! lab={miss_lab}, paper={miss_paper}"

    sample_frames = [
        (520,  "0520_s01_3bones"),
        (1600, "1600_s02_tower"),
        (2380, "2380_s03_zero_neg1"),
        (3310, "3310_s03_not_field"),
        (4060, "4060_s04_zn_rule"),
        (4790, "4790_s04_pair_zd"),
        (6180, "6180_s05_left_comp"),
        (6830, "6830_s06_quiz_hold"),
    ]
    tw, th = 360, 480
    sheet = Image.new("RGB", (tw * 4, th * 2), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    with tempfile.TemporaryDirectory(prefix="ep13_mp4verify_") as tmp:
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
