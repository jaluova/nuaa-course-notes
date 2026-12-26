#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP01: 主析取与主合取范式 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
"""
import argparse
import json
import math
import re
import subprocess
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PROJECT_DIR = Path("./video_studio")
ENV_PATH = Path("~/teacher/mayuan/collage-demo/.env")
SCRATCH_DIR = Path(
    "~/.gemini/antigravity/brain/1497a905-85f5-4328-87fb-9148892da370/scratch/ep01_audio"
)
TIMELINE_OUT = PROJECT_DIR / "src/data/ep01_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20  # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10   # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18  # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 54  # 1.80s pure silent frozen hold for easy screenshot (>35 frames)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "离散数学一到主析取、主合取范式，很多人背了十遍口诀还是写反。<#0.28#>非 p 到底记零还是记一？外面用且还是用或？<#0.28#>其实根本不用死背。<#0.22#>三个命题只有八种真假组合，你只要看懂这八个开关。",
    ),
    (
        "s02_intuition",
        "先用三十秒看透本质。<#0.26#>极小项里面全是且，比如非 p 且 q 且非 r。<#0.28#>想让它成真，每一项都必须是真。<#0.24#>所以非 p 记零，q 记一，非 r 记零，二进制零一零，就是小 m 二。<#0.30#>反过来，极大项里面全是或，比如 p 或非 q 或 r。<#0.28#>想让它成假，每一项都必须是假。<#0.24#>所以 p 记零，非 q 记一，r 记零，还是零一零，这是大 M 二。<#0.30#>不用背口诀：极小项盯成真，极大项盯成假。<#0.24#>零到七这八个坑位，两套范式刚好互为补集。",
    ),
    (
        "s03_method1",
        "搞懂密码，直接上期末必考题型一：给公式，求两个主范式。<#0.30#>看这道经典题：括号非 p 推 q，且括号 p 推 r。<#0.28#>第一步，见箭头就消蕴含。<#0.24#>非 p 推 q 变成 p 或 q，p 推 r 变成非 p 或 r。<#0.28#>现在已经是合取套析取，顺手先求主合取。<#0.28#>第二步，缺谁补谁。<#0.24#>前面 p 或 q 缺 r，裂成带 r 和带非 r 两项，读出零零零和零零一，就是大 M 零、大 M 一。<#0.28#>后面非 p 或 r 缺 q，裂开读出一零零和一一零，就是大 M 四、大 M 六。<#0.28#>第三步最爽：八个坑位去掉零一四六，剩下的二三五七，直接写出主析取范式。",
    ),
    (
        "s04_pitfall",
        "换个方向也一样，但这里藏着考场头号扣分坑。<#0.28#>看括号 p 推非 q，再推 r。<#0.26#>消掉蕴含再用德摩根，化简成 p 且 q，或 r。<#0.28#>这次是析取套合取，顺手先求主析取。<#0.26#>p 且 q 缺 r，裂出小 m 六、小 m 七；<#0.26#>单独一个 r 缺 p 和 q，裂出一、三、五、七四项。<#0.28#>盯紧这里：小 m 七出现了两次，必须按幂等律去重，再按从小到大排好。<#0.28#>最后零到七取补集，零、二、四就是主合取，也是全部成假赋值。",
    ),
    (
        "s05_app",
        "再看期末最爱考的题型二：文字情境选人题。<#0.28#>甲、乙、丙三人派一到两人出差，同时满足三个条件。<#0.26#>先把文字翻译成公式：甲去则乙去，丙去则乙不去，乙不去则甲或丙去。<#0.28#>全部消掉蕴含，立刻变成三个析取式相且。<#0.28#>这时候别硬算，把八种派法排成一排，逐条划掉违规项。<#0.26#>第一条划掉四和五，第二条划掉三和七，第三条划掉零。<#0.28#>全场只剩下一、二、六三个活口。<#0.26#>翻译回人话：只派丙、只派乙，或者派甲和乙，三种方案一秒出全。",
    ),
    (
        "s06_recap",
        "考场做主范式，就锁死这三步。<#0.26#>先消蕴含，哪个顺手先求哪个。<#0.26#>再补缺项，去重并升序排列。<#0.26#>最后零到七取补集，直接秒出另一半。",
    ),
    (
        "s07_quiz",
        "趁热打铁，给你留三道阶梯练习题。<#0.26#>第一题十秒就能心算，第二题是期末标准计算，第三题是派人值班应用题。<#0.28#>现在截屏动笔算一下，完整步骤和答案我放在评论区，写完直接来核对。",
    ),
]


def load_env():
    env = {}
    for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def synthesize_scene(scene_id: str, text: str, force: bool = False):
    out_mp3 = SCRATCH_DIR / f"{scene_id}.mp3"
    out_sub = SCRATCH_DIR / f"{scene_id}.subtitles.json"
    if not force and out_mp3.exists() and out_mp3.stat().st_size > 1000 and out_sub.exists():
        return {"scene": scene_id, "cached": True, "mp3": str(out_mp3), "sub": str(out_sub)}

    env = load_env()
    key = env["MINIMAX_API_KEY"]
    base = env.get("MINIMAX_BASE_URL", "https://api.minimaxi.com").rstrip("/")

    payload = {
        "model": TTS_MODEL,
        "text": text,
        "stream": False,
        "subtitle_enable": True,
        "voice_setting": {
            "voice_id": TTS_VOICE,
            "speed": TTS_SPEED,
            "vol": 1.0,
            "pitch": TTS_PITCH,
        },
        "audio_setting": {
            "sample_rate": 32000,
            "bitrate": 128000,
            "format": "mp3",
            "channel": 1,
        },
    }

    req = urllib.request.Request(
        f"{base}/v1/t2a_v2",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        res = json.loads(resp.read().decode("utf-8"))

    br = res.get("base_resp", {})
    if br.get("status_code") != 0:
        raise RuntimeError(f"MiniMax TTS error ({scene_id}): {br}")

    data = res["data"]
    SCRATCH_DIR.mkdir(parents=True, exist_ok=True)
    out_mp3.write_bytes(bytes.fromhex(data["audio"]))

    if data.get("subtitle_file"):
        with urllib.request.urlopen(data["subtitle_file"], timeout=45) as sr:
            out_sub.write_bytes(sr.read())

    dur_ms = (res.get("extra_info") or {}).get("audio_length", 0)
    return {
        "scene": scene_id,
        "cached": False,
        "mp3": str(out_mp3),
        "sub": str(out_sub) if out_sub.exists() else None,
        "dur_ms": dur_ms,
    }


def run_tts(force: bool = False):
    SCRATCH_DIR.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=4) as ex:
        futs = [ex.submit(synthesize_scene, sid, txt, force) for sid, txt in SCENES]
        for f in futs:
            r = f.result()
            print("[TTS]", json.dumps(r, ensure_ascii=False))


def ffprobe_duration(path: Path) -> float:
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "json", str(path),
    ]
    out = subprocess.check_output(cmd, text=True)
    return round(float(json.loads(out)["format"]["duration"]), 4)


DISPLAY_REPLACEMENTS = [
    ("括号非 p 推 q，且括号 p 推 r", "(¬p→q) ∧ (p→r)"),
    ("括号 p 推非 q，再推 r", "(p→¬q) → r"),
    ("非 p 且 q 且非 r", "¬p ∧ q ∧ ¬r"),
    ("p 或非 q 或 r", "p ∨ ¬q ∨ r"),
    ("非 p 推 q", "¬p → q"),
    ("p 推 r", "p → r"),
    ("p 或 q", "p ∨ q"),
    ("非 p 或 r", "¬p ∨ r"),
    ("p 且 q，或 r", "(p ∧ q) ∨ r"),
    ("p 且 q", "p ∧ q"),
    ("带非 r 两项", "带 ¬r 两项"),
    ("带非 r", "带 ¬r"),
    ("带 r ", "带 r "),
    ("非 p ", "¬p "),
    ("非 q ", "¬q "),
    ("非 r", "¬r"),
    ("非 p", "¬p"),
    ("非 q", "¬q"),
    ("小 m 二", "m₂"),
    ("大 M 二", "M₂"),
    ("大 M 零", "M₀"),
    ("大 M 一", "M₁"),
    ("大 M 四", "M₄"),
    ("大 M 六", "M₆"),
    ("小 m 六", "m₆"),
    ("小 m 七", "m₇"),
    ("零零零", "000"),
    ("零零一", "001"),
    ("零一零", "010"),
    ("一零零", "100"),
    ("一一零", "110"),
    ("零一四六", "0、1、4、6"),
    ("二三五七", "2、3、5、7"),
    ("一、三、五、七四项", "1、3、5、7 四项"),
    ("零、二、四", "0、2、4"),
    ("一、二、六三个活口", "1、2、6 三个活口"),
    ("零到七", "0–7"),
    ("一到两人", "1–2人"),
    ("三十秒", "30秒"),
    ("十秒", "10秒"),
    ("十遍", "10遍"),
    ("八种", "8种"),
    ("八个", "8个"),
    ("三个条件", "3个条件"),
    ("三个析取式", "3个析取式"),
    ("三个命题", "3个命题"),
    ("三道", "3道"),
    ("三种", "3种"),
    ("这三步", "这3步"),
    ("两次", "2次"),
    ("记零", "记0"),
    ("记一", "记1"),
    ("划掉四和五", "划掉4、5"),
    ("划掉三和七", "划掉3、7"),
    ("划掉零", "划掉0"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("题型一", "题型1"),
    ("题型二", "题型2"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    s = re.sub(r"\s{2,}", " ", s)
    s = s.rstrip("，。；、：")
    return s.strip()


def visual_cjk_len(text: str) -> float:
    return sum(0.55 if ord(ch) < 128 else 1.0 for ch in text)


def spoken_weight(raw_spoken: str) -> float:
    w = 0.0
    for ch in raw_spoken:
        if ch == "、":
            w += 1.8
        elif ch in "，；：":
            w += 1.3
        elif ch in "。？！":
            w += 2.0
        elif ch.isspace():
            pass
        elif ch.isascii():
            w += 1.2
        else:
            w += 1.0
    return max(w, 1.0)


def detect_silences_ms(mp3_path: Path) -> list[tuple[float, float]]:
    cmd = [
        "ffmpeg", "-hide_banner", "-i", str(mp3_path),
        "-af", "silencedetect=noise=-32dB:d=0.14",
        "-f", "null", "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=True)
    silences = []
    cur_start = None
    for line in proc.stderr.splitlines():
        m1 = re.search(r"silence_start:\s*([\d.]+)", line)
        if m1:
            cur_start = float(m1.group(1)) * 1000.0
        m2 = re.search(r"silence_end:\s*([\d.]+)", line)
        if m2 and cur_start is not None:
            silences.append((cur_start, float(m2.group(1)) * 1000.0))
            cur_start = None
    return silences


def split_raw_segment_clauses(raw_text: str) -> list[str]:
    stripped = raw_text.strip()
    disp = normalize_display_text(stripped)
    if visual_cjk_len(disp) <= 18.5:
        return [stripped]

    parts = [p for p in re.split(r"(?<=[，。；：？！])", stripped) if p.strip()]
    if len(parts) <= 1:
        return [stripped]

    merged = []
    for p in parts:
        if not merged:
            merged.append(p)
            continue
        prev = merged[-1]
        cand = prev + p
        prev_disp = normalize_display_text(prev)
        p_disp = normalize_display_text(p)
        cand_disp = normalize_display_text(cand)
        if prev.rstrip().endswith(("。", "；", "？")):
            merged.append(p)
        elif visual_cjk_len(cand_disp) <= 16.5 and not (
            visual_cjk_len(prev_disp) >= 8 and visual_cjk_len(p_disp) >= 8
        ):
            merged[-1] = cand
        else:
            merged.append(p)
    return merged


def allocate_clause_times(raw_clauses, seg_start_ms, seg_end_ms, silences_ms):
    if len(raw_clauses) == 1:
        return [(raw_clauses[0], seg_start_ms, seg_end_ms)]

    weights = [spoken_weight(c) for c in raw_clauses]
    total_w = sum(weights)
    dur = seg_end_ms - seg_start_ms
    bounds = [seg_start_ms]
    acc = 0.0
    for w in weights[:-1]:
        acc += w
        bounds.append(seg_start_ms + dur * (acc / total_w))
    bounds.append(seg_end_ms)

    mids = [
        (0.5 * (a + b), b - a)
        for a, b in silences_ms
        if a > seg_start_ms + 200.0 and b < seg_end_ms - 200.0
    ]
    used_mids = set()
    for i in range(1, len(bounds) - 1):
        est = bounds[i]
        lo = bounds[i - 1] + 320.0
        hi = bounds[i + 1] - 320.0
        best = None
        best_score = 620.0
        for m, sdur in mids:
            if m in used_mids or m < lo or m > hi:
                continue
            d = abs(m - est)
            if d > 620.0:
                continue
            score = d - 0.6 * sdur
            if score < best_score:
                best_score = score
                best = m
        if best is not None:
            bounds[i] = best
            used_mids.add(best)

    return [(raw_clauses[i], bounds[i], bounds[i + 1]) for i in range(len(raw_clauses))]


def snap_half_beat(frames: int) -> int:
    half_beat = FRAMES_PER_BEAT // 2
    return math.ceil(frames / half_beat) * half_beat


def build_timeline():
    TIMELINE_OUT.parent.mkdir(parents=True, exist_ok=True)
    scenes_out = []
    cursor_frame = 0
    audio_offset_ms = round(LEAD_IN_FRAMES * 1000.0 / FPS)

    for scene_id, _script_text in SCENES:
        mp3_path = SCRATCH_DIR / f"{scene_id}.mp3"
        sub_path = SCRATCH_DIR / f"{scene_id}.subtitles.json"
        if not mp3_path.exists() or not sub_path.exists():
            raise FileNotFoundError(f"Missing TTS output for {scene_id}")

        audio_dur_sec = ffprobe_duration(mp3_path)
        audio_frames = math.ceil(audio_dur_sec * FPS)
        is_closing = scene_id == "s07_quiz"
        min_tail = CLOSING_TAIL_FRAMES if is_closing else MIN_TAIL_FRAMES
        dur_frames = snap_half_beat(LEAD_IN_FRAMES + audio_frames + min_tail)
        tail_frames = dur_frames - LEAD_IN_FRAMES - audio_frames

        start_frame = cursor_frame
        end_frame = cursor_frame + dur_frames
        cursor_frame = end_frame

        raw_subs = json.loads(sub_path.read_text(encoding="utf-8"))
        silences = detect_silences_ms(mp3_path)

        subtitles_out = []
        for seg in raw_subs:
            t0 = float(seg["time_begin"])
            t1 = float(seg["time_end"])
            raw_clauses = split_raw_segment_clauses(seg["text"])
            timed = allocate_clause_times(raw_clauses, t0, t1, silences)
            for raw_clause, c0, c1 in timed:
                clean_text = normalize_display_text(raw_clause)
                if not clean_text:
                    continue
                s_ms = int(round(audio_offset_ms + c0))
                e_ms = int(round(audio_offset_ms + c1))
                l_sf = int(round(s_ms * FPS / 1000.0))
                l_ef = int(round(e_ms * FPS / 1000.0))
                if l_ef <= l_sf:
                    l_ef = l_sf + 1
                subtitles_out.append({
                    "text": clean_text,
                    "startMs": s_ms,
                    "endMs": e_ms,
                    "localStartFrame": l_sf,
                    "localEndFrame": l_ef,
                    "globalStartFrame": start_frame + l_sf,
                    "globalEndFrame": start_frame + l_ef,
                })

        for i in range(1, len(subtitles_out)):
            prev = subtitles_out[i - 1]
            cur = subtitles_out[i]
            if cur["localStartFrame"] < prev["localEndFrame"]:
                cur["localStartFrame"] = prev["localEndFrame"]
                cur["globalStartFrame"] = start_frame + cur["localStartFrame"]
                cur["startMs"] = max(cur["startMs"], prev["endMs"])

        scenes_out.append({
            "id": scene_id,
            "start": round(start_frame / FPS, 4),
            "end": round(end_frame / FPS, 4),
            "startFrame": start_frame,
            "endFrame": end_frame,
            "durationFrames": dur_frames,
            "audioOffsetFrames": LEAD_IN_FRAMES,
            "audioOffsetMs": audio_offset_ms,
            "audioDurationSec": audio_dur_sec,
            "tailFrames": tail_frames,
            "tailSec": round(tail_frames / FPS, 4),
            "audioPath": str(mp3_path),
            "subtitles": subtitles_out,
        })

    total_frames = cursor_frame
    timeline = {
        "fps": FPS,
        "width": WIDTH,
        "height": HEIGHT,
        "bpm": BPM,
        "framesPerBeat": FRAMES_PER_BEAT,
        "totalFrames": total_frames,
        "totalDuration": round(total_frames / FPS, 4),
        "tts": {
            "provider": "MiniMax Domestic",
            "model": TTS_MODEL,
            "voiceId": TTS_VOICE,
            "speed": TTS_SPEED,
            "pitch": TTS_PITCH,
        },
        "scenes": scenes_out,
    }
    TIMELINE_OUT.write_text(json.dumps(timeline, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[TIMELINE] Total: {total_frames} frames ({total_frames / FPS:.2f}s)")
    for sc in scenes_out:
        print(
            f"  {sc['id']:14s} | {sc['startFrame']:4d}-{sc['endFrame']:4d} ({sc['durationFrames']:3d}f, "
            f"{sc['durationFrames']/FPS:5.2f}s) | audio={sc['audioDurationSec']:5.2f}s | subs={len(sc['subtitles']):2d}"
        )
        for sub in sc["subtitles"]:
            print(f"      [{sub['localStartFrame']:4d}-{sub['localEndFrame']:4d}] {sub['text']}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", nargs="?", default="all", choices=["all", "tts", "timeline"])
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()
    if args.cmd in ("all", "tts"):
        run_tts(force=args.force)
    if args.cmd in ("all", "timeline"):
        build_timeline()


if __name__ == "__main__":
    main()
