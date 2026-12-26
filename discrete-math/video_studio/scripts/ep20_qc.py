#!/usr/bin/env python3
"""
QC & Final MP4 Verification for Discrete Math EP20 (LisanEp20).
Exports top-level KEYFRAMES (25 frames; last two are tail-hold holdA/holdB >= 45f apart)
for automated staging by scripts/stage_colab.py.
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
BUNDLE_DIR = Path("/tmp/lisan_ep20_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep20/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep20/contact-sheet.jpg"
MP4_PATH = PROJECT_DIR / "out/lisan_ep20_stars_bars_tiling_nonlinear_rec.mp4"
MP4_VERIFY_OUT = PROJECT_DIR / "qc/ep20/mp4_verify.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_BIN = "./video_studio/node_modules/.remotion/chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"

# 25 QC frames (first 24 form 6x4 contact sheet; last 2 are tail-hold comparison frames, gap = 57f >= 45f)
KEYFRAMES = [
    # s01_hook (0..520)
    (125,  "0125_s01_trap1"),
    (255,  "0255_s01_trap3"),
    (470,  "0470_s01_payoff"),
    # s02_stars_bars (520..2040)
    (760,  "0760_s02_l1_balls"),
    (850,  "0850_s02_l1_ans66"),
    (1210, "1210_s02_l2_prealloc"),
    (1430, "1430_s02_l2_ans36"),
    (1750, "1750_s02_l3_viol"),
    (1980, "1980_s02_l3_ans26"),
    # s03_tiling_model (2040..3610)
    (2260, "2260_s03_tiles_intro"),
    (2375, "2375_s03_mantra"),
    (2540, "2540_s03_caseA"),
    (2810, "2810_s03_caseB"),
    (2980, "2980_s03_recurrence"),
    (3290, "3290_s03_init_char"),
    (3540, "3540_s03_closed_check"),
    # s04_nonlinear_sub (3610..5020)
    (3900, "3900_s04_problem"),
    (4240, "4240_s04_step1_sub"),
    (4560, "4560_s04_step2_char"),
    (4945, "4945_s04_step3_sqrt"),
    # s05_cheat_sheet (5020..5830)
    (5400, "5400_s05_sub_trio"),
    (5560, "5560_s05_stars_rules"),
    (5775, "5775_s05_all3_done"),
    # s06_quiz (5830..6610, freeze starts at 6546 -> 64 frozen frames 6546..6609)
    (6552, "6552_s06_quiz_holdA"),
    (6609, "6609_s06_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp20", str(out),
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

    hold_a_lbl = KEYFRAMES[-2][1]
    hold_b_lbl = KEYFRAMES[-1][1]
    hA = sha256_file(STILLS_DIR / f"{hold_a_lbl}.png")
    hB = sha256_file(STILLS_DIR / f"{hold_b_lbl}.png")
    print(f"[HOLD CHECK] {hold_a_lbl} SHA256: {hA}")
    print(f"[HOLD CHECK] {hold_b_lbl} SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 64 frames (6546..6609) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


def check_subtitle_continuity(mp4: Path, start_f: int, count: int, surface: str) -> list[int]:
    import numpy as np
    from PIL import Image
    missing = []
    with tempfile.TemporaryDirectory(prefix="ep20_subcheck_") as tmp:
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

    miss_lab = check_subtitle_continuity(MP4_PATH, 1180, 60, "lab")
    miss_paper = check_subtitle_continuity(MP4_PATH, 2500, 60, "paper")
    print(f"[SUBTITLE CHECK] Lab 60f (1180..1239) missing={miss_lab}")
    print(f"[SUBTITLE CHECK] Paper 60f (2500..2559) missing={miss_paper}")
    assert not miss_lab and not miss_paper, f"Subtitle drop detected! lab={miss_lab}, paper={miss_paper}"

    sample_frames = [
        (470,  "0470_s01_hook"),
        (1430, "1430_s02_l2_36"),
        (1980, "1980_s02_l3_26"),
        (2980, "2980_s03_rec"),
        (3540, "3540_s03_closed"),
        (4945, "4945_s04_sqrt"),
        (5775, "5775_s05_cheat"),
        (6590, "6590_s06_quiz_hold"),
    ]
    tw, th = 360, 480
    sheet = Image.new("RGB", (tw * 4, th * 2), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    with tempfile.TemporaryDirectory(prefix="ep20_mp4verify_") as tmp:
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
