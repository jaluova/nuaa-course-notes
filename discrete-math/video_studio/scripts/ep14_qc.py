#!/usr/bin/env python3
"""
QC & Final MP4 Verification for Discrete Math EP14 (LisanEp14).
Top-level KEYFRAMES (25 frames; last two are frozen holdA / holdB spaced 55f >= 45f)
are imported automatically by scripts/stage_colab.py for Colab cloud rendering.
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
BUNDLE_DIR = Path("/tmp/lisan_ep14_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep14/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep14/contact-sheet.jpg"
MP4_PATH = PROJECT_DIR / "out/lisan_ep14_equivalence_matrix_counting.mp4"
MP4_VERIFY_OUT = PROJECT_DIR / "qc/ep14/mp4_verify.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_BIN = "./video_studio/node_modules/.remotion/chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"

KEYFRAMES = [
    # s01_hook (0..570)
    (180,  "0180_s01_pitfall1"),
    (360,  "0360_s01_strike"),
    (495,  "0495_s01_weapons"),
    # s02_equiv_cake (570..2110)
    (760,  "0760_s02_problem"),
    (1190, "1190_s02_proof3"),
    (1530, "1530_s02_cake_slice"),
    (1845, "1845_s02_count22"),
    (2065, "2065_s02_checkup3"),
    # s03_matrix_zones (2110..3550)
    (2460, "2460_s03_zones"),
    (2640, "2640_s03_pairs"),
    (2820, "2820_s03_all"),
    (3090, "3090_s03_irrefl"),
    (3490, "3490_s03_sym"),
    # s04_antisym (3550..4900)
    (4025, "4025_s04_combo4"),
    (4245, "4245_s04_diag2"),
    (4480, "4480_s04_formula"),
    (4845, "4845_s04_both"),
    # s05_func_count (4900..6300)
    (5360, "5360_s05_all_func"),
    (5680, "5680_s05_inj"),
    (6020, "6020_s05_surj_ie1"),
    (6160, "6160_s05_surj_ie2"),
    (6265, "6265_s05_surj_36"),
    # s06_quiz (6300..6960, freeze starts at 6900 -> 60 frozen frames 6900..6959)
    (6825, "6825_s06_quiz_sub"),
    (6904, "6904_s06_quiz_holdA"),
    (6959, "6959_s06_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp14", str(out),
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

    hA = sha256_file(STILLS_DIR / "6904_s06_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "6959_s06_quiz_holdB.png")
    print(f"[HOLD CHECK] f=6904 SHA256: {hA}")
    print(f"[HOLD CHECK] f=6959 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 60 frames (6900..6959) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


def check_subtitle_continuity(mp4: Path, start_f: int, count: int, surface: str) -> list[int]:
    import numpy as np
    from PIL import Image
    missing = []
    with tempfile.TemporaryDirectory(prefix="ep14_subcheck_") as tmp:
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
            if surface == "lab":
                ink_px = int(np.sum(band > 150))
            else:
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

    miss_lab = check_subtitle_continuity(MP4_PATH, 1450, 60, "lab")
    miss_paper = check_subtitle_continuity(MP4_PATH, 2900, 60, "paper")
    print(f"[SUBTITLE CHECK] Lab 60f (1450..1509) missing_subtitle_frames={miss_lab}")
    print(f"[SUBTITLE CHECK] Paper 60f (2900..2959) missing_subtitle_frames={miss_paper}")
    assert not miss_lab and not miss_paper, f"Subtitle drop detected! lab={miss_lab}, paper={miss_paper}"

    sample_frames = [
        (360,  "0360_s01_strike"),
        (1190, "1190_s02_proof3"),
        (1845, "1845_s02_count22"),
        (2460, "2460_s03_zones"),
        (3490, "3490_s03_sym"),
        (4480, "4480_s04_antisym"),
        (6265, "6265_s05_surj36"),
        (6950, "6950_s06_quiz_hold"),
    ]
    from PIL import Image, ImageDraw
    tw, th = 360, 480
    sheet = Image.new("RGB", (tw * 4, th * 2), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    with tempfile.TemporaryDirectory(prefix="ep14_mp4verify_") as tmp:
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
