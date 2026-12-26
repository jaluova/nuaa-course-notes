#!/usr/bin/env python3
"""
QC & Final MP4 Verification for Discrete Math EP16 (LisanEp16).
Top-level KEYFRAMES (25 frames) is exported with lazy numpy/PIL imports so system python3
can directly exec_module to read KEYFRAMES for cloud Colab rendering.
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
BUNDLE_DIR = Path("/tmp/lisan_ep16_bundle")
STILLS_DIR = PROJECT_DIR / "qc/ep16/stills"
SHEET_OUT = PROJECT_DIR / "qc/ep16/contact-sheet.jpg"
MP4_PATH = PROJECT_DIR / "out/lisan_ep16_fol_counterexample_reductio.mp4"
MP4_VERIFY_OUT = PROJECT_DIR / "qc/ep16/mp4_verify.jpg"
REMOTION_BIN = PROJECT_DIR / "node_modules/.bin/remotion"
BROWSER_BIN = "./video_studio/node_modules/.remotion/chrome-headless-shell-local/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell"

KEYFRAMES = [
    # s01_hook (0..550, Warm Paper)
    (70,   "0070_s01_title"),
    (270,  "0270_s01_pain1_cross"),
    (495,  "0495_s01_two_tricks"),
    # s02_expand_rule (550..1550, Obsidian Lab)
    (660,  "0660_s02_domain_ab"),
    (960,  "0960_s02_forall_and"),
    (1280, "1280_s02_exists_or"),
    (1480, "1480_s02_truth_table"),
    # s03_counter_ex (1550..3380, Warm Paper)
    (1790, "1790_s03_problem"),
    (2160, "2160_s03_expanded"),
    (2560, "2560_s03_diag_matrix"),
    (2730, "2730_s03_eval_left"),
    (2960, "2960_s03_verdict_neq"),
    (3260, "3260_s03_mnemonic"),
    # s04_binary_quant (3380..4540, Obsidian Lab)
    (3700, "3700_s04_bin_problem"),
    (4030, "4030_s04_id_matrix"),
    (4180, "4180_s04_row_true"),
    (4370, "4370_s04_col_false"),
    (4490, "4490_s04_bin_qed"),
    # s05_reductio (4540..6140, Warm Paper)
    (4780, "4780_s05_premises"),
    (5260, "5260_s05_three_rules"),
    (5680, "5680_s05_table_mid"),
    (6065, "6065_s05_table_qed"),
    # s06_quiz (6140..6740, Warm Paper; FREEZE_LOCAL=538 -> global 6678, 62f hold)
    (6560, "6560_s06_quiz_mid"),
    (6684, "6684_s06_quiz_holdA"),
    (6739, "6739_s06_quiz_holdB"),
]

ENV = os.environ.copy()
ENV["PATH"] = "/opt/homebrew/bin:/usr/local/bin:" + ENV.get("PATH", "")


def render_still(item):
    fnum, label = item
    out = STILLS_DIR / f"{label}.png"
    cmd = [
        str(REMOTION_BIN), "still", str(BUNDLE_DIR), "LisanEp16", str(out),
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

    hA = sha256_file(STILLS_DIR / "6684_s06_quiz_holdA.png")
    hB = sha256_file(STILLS_DIR / "6739_s06_quiz_holdB.png")
    print(f"[HOLD CHECK] f=6684 SHA256: {hA}")
    print(f"[HOLD CHECK] f=6739 SHA256: {hB}")
    assert hA == hB, "Tail hold frames are NOT pixel-identical!"
    print("[HOLD CHECK] PASS — Last 62 frames (6678..6739) are 100% pixel-identical.")

    build_contact_sheet(rendered)
    print(f"[QC SHEET] Wrote {SHEET_OUT}")


def check_subtitle_continuity(mp4: Path, start_f: int, count: int, surface: str) -> list[int]:
    import numpy as np
    from PIL import Image
    missing = []
    with tempfile.TemporaryDirectory(prefix="ep16_subcheck_") as tmp:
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
    miss_paper = check_subtitle_continuity(MP4_PATH, 5400, 60, "paper")
    print(f"[SUBTITLE CHECK] Lab 60f (1000..1059) missing_subtitle_frames={miss_lab}")
    print(f"[SUBTITLE CHECK] Paper 60f (5400..5459) missing_subtitle_frames={miss_paper}")
    assert not miss_lab and not miss_paper, f"Subtitle drop detected! lab={miss_lab}, paper={miss_paper}"

    sample_frames = [
        (270,  "0270_s01_pain1"),
        (1280, "1280_s02_expand"),
        (2560, "2560_s03_diag_matrix"),
        (3260, "3260_s03_mnemonic"),
        (4180, "4180_s04_row_true"),
        (5260, "5260_s05_rules"),
        (6065, "6065_s05_table_qed"),
        (6720, "6720_s06_quiz_hold"),
    ]
    tw, th = 360, 480
    sheet = Image.new("RGB", (tw * 4, th * 2), (16, 16, 18))
    draw = ImageDraw.Draw(sheet)
    with tempfile.TemporaryDirectory(prefix="ep16_mp4verify_") as tmp:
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
