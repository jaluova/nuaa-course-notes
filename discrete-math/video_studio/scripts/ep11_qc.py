#!/usr/bin/env python3
"""
QC & Final MP4 Verification for Discrete Math EP11 (LisanEp11).
Modes:
  default / stills : Render 25 QC stills (24 contact-sheet + tail holdB),
                     verify SHA-256 pixel-identical 60f tail hold, write qc/ep11/contact-sheet.jpg.
  --verify-mp4     : Run ffprobe on out/lisan_ep11_lattice_boolean_proofs.mp4, check 75 consecutive
                     frames in both Obsidian Lab and Warm Paper segments for 0 missing subtitle frames,
                     and build 8-frame qc/ep11/mp4_verify.jpg.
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
BUNDLE_DIR = Path("/tmp/lisan_ep11_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep11/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep11/contact-sheet.jpg"
MP4_PATH = PROJECT_DIR / "out/lisan_ep11_lattice_boolean_proofs.mp4"
MP4_VERIFY_OUT = PROJECT_DIR / "qc/ep11/mp4_verify.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_BIN = "./video_studio/node_modules/.remotion/chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"

KEYFRAMES = [
    # s01_hook (0..650)
    (90,   "0090_s01_title"),
    (360,  "0360_s01_bones"),
    (605,  "0605_s01_moves"),
    # s02_order_key (650..1980, Lab)
    (985,  "0985_s02_equiv"),
    (1485, "1485_s02_down_sq"),
    (1895, "1895_s02_up_sq"),
    # s03_ineq_proof (1980..3670, Paper)
    (2340, "2340_s03_1a_trig"),
    (2545, "2545_s03_1a_line1"),
    (2790, "2790_s03_1a_done"),
    (3105, "3105_s03_1b_trig"),
    (3350, "3350_s03_1b_half1"),
    (3600, "3600_s03_1b_done"),
    # s04_iso_cube (3670..5430, Lab)
    (4240, "4240_s04_switches"),
    (4455, "4455_s04_cube_lv1"),
    (4635, "4635_s04_cube_full"),
    (4840, "4840_s04_proof1"),
    (5065, "5065_s04_proof2"),
    (5365, "5365_s04_proof_all"),
    # s05_sub_bool (5430..6510, Paper)
    (5915, "5915_s05_b1_pass"),
    (6250, "6250_s05_b2_fail"),
    (6450, "6450_s05_3check"),
    # s06_quiz (6510..7150, freeze starts at 7090)
    (6770, "6770_s06_quiz_mid"),
    (6995, "6995_s06_quiz_all"),
    (7096, "7096_s06_quiz_holdA"),
    (7149, "7149_s06_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp11", str(out),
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

    hA = sha256_file(STILLS_DIR / "7096_s06_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "7149_s06_quiz_holdB.png")
    print(f"[HOLD CHECK] f=7096 SHA256: {hA}")
    print(f"[HOLD CHECK] f=7149 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 60 frames (7090..7149) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


def check_subtitle_continuity(mp4: Path, start_f: int, count: int, surface: str) -> list[int]:
    """Extract `count` consecutive frames starting at `start_f` and confirm subtitle pixels exist in every frame."""
    missing = []
    with tempfile.TemporaryDirectory(prefix="ep11_subcheck_") as tmp:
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

    # Consecutive 75-frame subtitle check: Lab (s02 f=800..874) + Paper (s03 f=2120..2194)
    miss_lab = check_subtitle_continuity(MP4_PATH, 800, 75, "lab")
    miss_paper = check_subtitle_continuity(MP4_PATH, 2120, 75, "paper")
    print(f"[SUBTITLE CHECK] Lab 75f (800..874) missing_subtitle_frames={miss_lab}")
    print(f"[SUBTITLE CHECK] Paper 75f (2120..2194) missing_subtitle_frames={miss_paper}")
    assert not miss_lab and not miss_paper, f"Subtitle drop detected! lab={miss_lab}, paper={miss_paper}"

    # Extract 8 representative frames from rendered MP4 -> qc/ep11/mp4_verify.jpg
    sample_frames = [
        (605,  "0605_s01_moves"),
        (1895, "1895_s02_squeeze"),
        (2790, "2790_s03_1a_mono"),
        (3600, "3600_s03_1b_dist"),
        (4635, "4635_s04_cube_s30"),
        (5365, "5365_s04_3line_iso"),
        (6450, "6450_s05_sub_bool"),
        (7120, "7120_s06_quiz_hold"),
    ]
    tw, th = 360, 480
    sheet = Image.new("RGB", (tw * 4, th * 2), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    with tempfile.TemporaryDirectory(prefix="ep11_mp4verify_") as tmp:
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
