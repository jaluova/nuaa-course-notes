#!/usr/bin/env python3
"""
QC & Final MP4 Verification manifest for Discrete Math EP21 (LisanEp21).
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
BUNDLE_DIR = Path("/tmp/lisan_ep21_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep21/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep21/contact-sheet.jpg"
MP4_PATH = PROJECT_DIR / "out/lisan_ep21_subgroups_order_homomorphism.mp4"
MP4_VERIFY_OUT = PROJECT_DIR / "qc/ep21/mp4_verify.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_BIN = "./video_studio/node_modules/.remotion/chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"

# 25 keyframes covering all 6 scenes + 2 frozen tail hold frames (6885 & 6949, gap = 64f >= 45f)
KEYFRAMES = [
    # s01_hook (0..480)
    (110,  "0110_s01_hook_p1"),
    (240,  "0240_s01_hook_p2"),
    (440,  "0440_s01_hook_all3"),
    # s02_order_subgroups (480..2200)
    (890,  "0890_s02_cayley_id"),
    (1040, "1040_s02_cayley_inv"),
    (1320, "1320_s02_order_9"),
    (1500, "1500_s02_orders_all4"),
    (1840, "1840_s02_lagrange_triv"),
    (2140, "2140_s02_subgroups_all3"),
    # s03_group_laws (2200..3230)
    (2620, "2620_s03_socks_shoes"),
    (2840, "2840_s03_shoes_proof"),
    (3180, "3180_s03_left_cancel"),
    # s04_homo_types (3230..4920)
    (3580, "3580_s04_comm_sq"),
    (3870, "3870_s04_4levels"),
    (4240, "4240_s04_exA_op"),
    (4450, "4450_s04_exA_iso"),
    (4810, "4810_s04_exB_crash"),
    (4880, "4880_s04_exB_epi"),
    # s05_onto_proof (4920..6310)
    (5360, "5360_s05_step2_onto"),
    (5680, "5680_s05_step3_qed"),
    (5900, "5900_s05_why_onto"),
    (6230, "6230_s05_inv_cor"),
    # s06_quiz (6310..6950, freeze starts at 6880 -> 70f hold)
    (6580, "6580_s06_quiz_q2"),
    (6885, "6885_s06_quiz_holdA"),
    (6949, "6949_s06_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp21", str(out),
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

    hA = sha256_file(STILLS_DIR / "6885_s06_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "6949_s06_quiz_holdB.png")
    print(f"[HOLD CHECK] f=6885 SHA256: {hA}")
    print(f"[HOLD CHECK] f=6949 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 70 frames (6880..6949) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


def check_subtitle_continuity(mp4: Path, start_f: int, count: int, surface: str) -> list[int]:
    import numpy as np
    from PIL import Image
    missing = []
    with tempfile.TemporaryDirectory(prefix="ep21_subcheck_") as tmp:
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

    miss_lab = check_subtitle_continuity(MP4_PATH, 1300, 60, "lab")
    miss_paper = check_subtitle_continuity(MP4_PATH, 5400, 60, "paper")
    print(f"[SUBTITLE CHECK] Lab 60f (1300..1359) missing_subtitle_frames={miss_lab}")
    print(f"[SUBTITLE CHECK] Paper 60f (5400..5459) missing_subtitle_frames={miss_paper}")
    assert not miss_lab and not miss_paper, f"Subtitle drop detected! lab={miss_lab}, paper={miss_paper}"

    sample_frames = [
        (440,  "0440_s01_hook"),
        (1040, "1040_s02_cayley"),
        (2140, "2140_s02_subgroups"),
        (3180, "3180_s03_group_laws"),
        (4450, "4450_s04_exA_iso"),
        (4880, "4880_s04_exB_epi"),
        (6230, "6230_s05_onto_proof"),
        (6930, "6930_s06_quiz_hold"),
    ]
    tw, th = 360, 480
    sheet = Image.new("RGB", (tw * 4, th * 2), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    with tempfile.TemporaryDirectory(prefix="ep21_mp4verify_") as tmp:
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
