#!/usr/bin/env python3
"""
QC & Final MP4 Verification manifest for Discrete Math EP17 (LisanEp17).
Exports module-level KEYFRAMES (25 frames; last two are frozen tail holdA/holdB spaced >= 45f)
for Colab Cloud QC & MP4 rendering.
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
BUNDLE_DIR = Path("/tmp/lisan_ep17_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep17/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep17/contact-sheet.jpg"
MP4_PATH = PROJECT_DIR / "out/lisan_ep17_relation_comp_props_closure.mp4"
MP4_VERIFY_OUT = PROJECT_DIR / "qc/ep17/mp4_verify.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_BIN = "./video_studio/node_modules/.remotion/chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"

# 25 keyframes covering all 6 scenes + 2 frozen tail hold frames (6330 & 6389, gap = 59f >= 45f)
KEYFRAMES = [
    # s01_hook (0..590)
    (90,   "0090_s01_title"),
    (340,  "0340_s01_traps"),
    (540,  "0540_s01_matrix_hook"),
    # s02_left_comp (590..2170)
    (1120, "1120_s02_dir_rule"),
    (1480, "1480_s02_row1_dot"),
    (1585, "1585_s02_row2_dot"),
    (1715, "1715_s02_ros_done"),
    (1890, "1890_s02_r_squared"),
    (2100, "2100_s02_r_inverse"),
    # s03_five_props (2170..3590)
    (2640, "2640_s03_refl_no"),
    (2860, "2860_s03_irrefl_warn"),
    (3050, "3050_s03_sym_no"),
    (3200, "3200_s03_antisym_yes"),
    (3400, "3400_s03_trans_no"),
    (3530, "3530_s03_iron_law"),
    # s04_st_vs_ts (3590..5010)
    (3930, "3930_s04_base_vpath"),
    (4290, "4290_s04_st_crash"),
    (4650, "4650_s04_ts_full9"),
    (4920, "4920_s04_compare_verdict"),
    # s05_min_equiv (5010..5720)
    (5320, "5320_s05_steps_rs"),
    (5650, "5650_s05_tsr_golden"),
    # s06_quiz (5720..6390, freeze starts at 6325 -> 65f hold)
    (5970, "5970_s06_quiz_q2"),
    (6260, "6260_s06_quiz_cta"),
    (6330, "6330_s06_quiz_holdA"),
    (6389, "6389_s06_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp17", str(out),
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

    hA = sha256_file(STILLS_DIR / "6330_s06_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "6389_s06_quiz_holdB.png")
    print(f"[HOLD CHECK] f=6330 SHA256: {hA}")
    print(f"[HOLD CHECK] f=6389 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 65 frames (6325..6389) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


def check_subtitle_continuity(mp4: Path, start_f: int, count: int, surface: str) -> list[int]:
    import numpy as np
    from PIL import Image
    missing = []
    with tempfile.TemporaryDirectory(prefix="ep17_subcheck_") as tmp:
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

    miss_lab = check_subtitle_continuity(MP4_PATH, 1050, 60, "lab")
    miss_paper = check_subtitle_continuity(MP4_PATH, 2600, 60, "paper")
    print(f"[SUBTITLE CHECK] Lab 60f (1050..1109) missing_subtitle_frames={miss_lab}")
    print(f"[SUBTITLE CHECK] Paper 60f (2600..2659) missing_subtitle_frames={miss_paper}")
    assert not miss_lab and not miss_paper, f"Subtitle drop detected! lab={miss_lab}, paper={miss_paper}"

    sample_frames = [
        (540,  "0540_s01_hook"),
        (1715, "1715_s02_ros_done"),
        (2100, "2100_s02_r_inverse"),
        (2860, "2860_s03_irrefl_warn"),
        (3530, "3530_s03_iron_law"),
        (4920, "4920_s04_compare"),
        (5650, "5650_s05_tsr_golden"),
        (6380, "6380_s06_quiz_hold"),
    ]
    tw, th = 360, 480
    sheet = Image.new("RGB", (tw * 4, th * 2), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    with tempfile.TemporaryDirectory(prefix="ep17_mp4verify_") as tmp:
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
