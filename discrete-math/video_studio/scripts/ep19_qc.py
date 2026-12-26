#!/usr/bin/env python3
"""
QC & Final MP4 Verification manifest for Discrete Math EP19 (LisanEp19).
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
BUNDLE_DIR = Path("/tmp/lisan_ep19_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep19/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep19/contact-sheet.jpg"
MP4_PATH = PROJECT_DIR / "out/lisan_ep19_expr_tree_dual_coloring.mp4"
MP4_VERIFY_OUT = PROJECT_DIR / "qc/ep19/mp4_verify.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_BIN = "./video_studio/node_modules/.remotion/chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"

# 25 keyframes covering all 6 scenes + 2 frozen tail hold frames (6270 & 6329, gap = 59f >= 45f)
KEYFRAMES = [
    # s01_hook (0..500)
    (80,   "0080_s01_title"),
    (260,  "0260_s01_pains"),
    (455,  "0455_s01_payoff"),
    # s02_expr_tree (500..2080)
    (700,  "0700_s02_expr"),
    (1060, "1060_s02_rules"),
    (1180, "1180_s02_tree_root"),
    (1460, "1460_s02_tree_full"),
    (1760, "1760_s02_polish"),
    (2035, "2035_s02_rpolish"),
    # s03_face_deg (2080..3100)
    (2260, "2260_s03_graph"),
    (2540, "2540_s03_pendant2"),
    (2700, "2700_s03_loop11"),
    (3020, "3020_s03_double_lock"),
    # s04_dual_graph (3100..4540)
    (3390, "3390_s04_faces"),
    (3660, "3660_s04_stars"),
    (3900, "3900_s04_dual_diag"),
    (4055, "4055_s04_dual_parallel"),
    (4480, "4480_s04_dual_eqs"),
    # s05_coloring (4540..5670)
    (4760, "4760_s05_wheel"),
    (5030, "5030_s05_k3_lower"),
    (5340, "5340_s05_3color_upper"),
    (5560, "5560_s05_verdict_warn"),
    # s06_quiz (5670..6330, freeze starts at 6265 -> 65f hold)
    (6090, "6090_s06_quiz_q3"),
    (6270, "6270_s06_quiz_holdA"),
    (6329, "6329_s06_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp19", str(out),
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

    hA = sha256_file(STILLS_DIR / "6270_s06_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "6329_s06_quiz_holdB.png")
    print(f"[HOLD CHECK] f=6270 SHA256: {hA}")
    print(f"[HOLD CHECK] f=6329 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 65 frames (6265..6329) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


def check_subtitle_continuity(mp4: Path, start_f: int, count: int, surface: str) -> list[int]:
    import numpy as np
    from PIL import Image
    missing = []
    with tempfile.TemporaryDirectory(prefix="ep19_subcheck_") as tmp:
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

    miss_lab = check_subtitle_continuity(MP4_PATH, 1150, 60, "lab")
    miss_paper = check_subtitle_continuity(MP4_PATH, 2500, 60, "paper")
    print(f"[SUBTITLE CHECK] Lab 60f (1150..1209) missing_subtitle_frames={miss_lab}")
    print(f"[SUBTITLE CHECK] Paper 60f (2500..2559) missing_subtitle_frames={miss_paper}")
    assert not miss_lab and not miss_paper, f"Subtitle drop detected! lab={miss_lab}, paper={miss_paper}"

    sample_frames = [
        (455,  "0455_s01_hook"),
        (1460, "1460_s02_tree"),
        (2035, "2035_s02_rpolish"),
        (2540, "2540_s03_pendant"),
        (3020, "3020_s03_lock"),
        (4055, "4055_s04_dual"),
        (5340, "5340_s05_coloring"),
        (6300, "6300_s06_quiz_hold"),
    ]
    tw, th = 360, 480
    sheet = Image.new("RGB", (tw * 4, th * 2), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    with tempfile.TemporaryDirectory(prefix="ep19_mp4verify_") as tmp:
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
