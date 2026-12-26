#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP18:
集合等势、双射构造与可数/不可数集 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep18_audio/.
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
ENV_PATH = Path("./video_studio/.env")
SCRATCH_DIR = Path("/tmp/lisan_ep18_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep18_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20      # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10       # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18      # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 70  # >= 2.33s silent frozen hold for easy screenshot (>=55f)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "为什么自然数和全体整数一样多？<#0.16#>短短一段零到一里的点，又为何根本数不完？<#0.18#>今天用折返拉链、线性拉伸、加基数三档表，一次打通集合等势与可数集大题！",
    ),
    (
        "s02_zipper_bijection",
        "题型一：可数集双射，证自然数集 N 等势于整数集 Z。<#0.15#>自然数含零排队：零、一、二、三、四、五、六；怎么铺满正负双向数轴？<#0.15#>用折返拉链：零对零，一去正一，二返负一，三去正二，四返负二，五去正三，六返负三！<#0.18#>翻译成分段公式：n 为偶数，f n 等于负二分之 n；n 为奇数，f n 等于二分之 n 加一。<#0.16#>考场两步拿全分：一证单射，偶支小于等于零严格递减，奇支大于零严格递增，互不相交；<#0.16#>二证满射，k 小于等于零取 n 等于负二 k，k 大于零取 n 等于二 k 减一，精准打回 k。双射打勾！",
    ),
    (
        "s03_interval_stretch",
        "题型二：开区间线性双射，证开区间零到一等势于开区间三到十一。<#0.15#>把零到一当橡皮筋：先拉长八倍，再右移三格，左端零对三，右端一对十一！<#0.18#>记死通用公式：g x 等于 a 加括号 b 减 a 乘 x；代入三和十一，得 g x 等于三加八 x。<#0.16#>考场两行收尾：单射，三加八 x 一等于三加八 x 二，推出 x 一等于 x 二；<#0.15#>满射，任取 y 属于三到十一，取 x 等于八分之 y 减三，落在零到一内且 g x 等于 y。双射拿下！",
    ),
    (
        "s04_three_tiers",
        "题型三：集合基数三档秒判表！<#0.15#>第一档有穷集，属于可数集。比如 x 平方减九等于零的实数解，只有负三和三，基数等于二。<#0.18#>第二档可数无穷，也是可数集，基数阿列夫零。记住 N、Z、Q 及有限笛卡尔积，比如 Z 乘 N；<#0.15#>用蛇形对角线斜着串起网格，照样排成一队！<#0.18#>第三档不可数，基数阿列夫，即二的阿列夫零次方。认准两类：任意非退化实数区间，如闭区间零到一、三到十一与实数 R；<#0.15#>以及幂集 P N。记住康托尔定理：取幂集基数必严格变大，立刻跳级不可数！",
    ),
    (
        "s05_pitfalls",
        "考场三大高频坑！<#0.15#>坑一：看清自然数 N 含不含零，含零写分段双射别漏 f 零。<#0.16#>坑二：可数集包含有穷集加可数无穷，别把有穷集误判成不可数。<#0.16#>坑三：区间开闭不改基数，开区间零到一、闭区间零到一与实数 R，全都是不可数阿列夫！",
    ),
    (
        "s06_quiz",
        "结尾三道阶梯题趁热练手。<#0.18#>第一题十秒热身，把零到一拉到负二到六；<#0.16#>第二题在含零自然数下，造一个到非负偶数的双射；<#0.16#>第三题用三档表，秒判三个集合谁可数、谁不可数。<#0.20#>现在截屏试算，完整解析放评论区！",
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
    endpoint = base if base.endswith("/t2a_v2") else f"{base}/v1/t2a_v2"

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
        endpoint,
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
    # Longest / compound mathematical expressions first
    ("g x 等于 a 加括号 b 减 a 乘 x", "g(x) = a + (b - a)x"),
    ("三加八 x 一等于三加八 x 二", "3 + 8x₁ = 3 + 8x₂"),
    ("推出 x 一等于 x 二", "推出 x₁ = x₂"),
    ("取 x 等于八分之 y 减三", "取 x = (y - 3) / 8"),
    ("g x 等于三加八 x", "g(x) = 3 + 8x"),
    ("且 g x 等于 y", "且 g(x) = y"),
    ("f n 等于负二分之 n", "f(n) = -n / 2"),
    ("f n 等于二分之 n 加一", "f(n) = (n + 1) / 2"),
    ("k 小于等于零取 n 等于负二 k", "k ≤ 0 取 n = -2k"),
    ("k 大于零取 n 等于二 k 减一", "k > 0 取 n = 2k - 1"),
    ("偶支小于等于零严格递减", "偶支 ≤ 0 严格递减"),
    ("奇支大于零严格递增", "奇支 > 0 严格递增"),
    ("x 平方减九等于零", "x² - 9 = 0"),
    ("基数阿列夫，即二的阿列夫零次方", "基数 ℵ = 2^(ℵ₀)"),
    ("即二的阿列夫零次方", "即 2^(ℵ₀)"),
    ("基数阿列夫零", "基数 ℵ₀"),
    ("基数阿列夫", "基数 ℵ"),
    ("不可数阿列夫", "不可数 ℵ"),
    ("自然数集 N 等势于整数集 Z", "自然数集 ℕ ≈ 整数集 ℤ"),
    ("开区间零到一等势于开区间三到十一", "(0, 1) ≈ (3, 11)"),
    ("闭区间零到一", "[0, 1]"),
    ("开区间零到一", "(0, 1)"),
    ("开区间三到十一", "(3, 11)"),
    ("三到十一与实数 R", "(3, 11) 与实数 ℝ"),
    ("把零到一当橡皮筋", "把 (0, 1) 当橡皮筋"),
    ("把零到一拉到负二到六", "把 (0, 1) 拉到 (-2, 6)"),
    ("短短一段零到一里的点", "短短一段 (0, 1) 里的点"),
    ("落在零到一内", "落在 (0, 1) 内"),
    ("任取 y 属于三到十一", "任取 y ∈ (3, 11)"),
    ("代入三和十一", "代入 a=3, b=11"),
    ("左端零对三，右端一对十一", "左端 0→3，右端 1→11"),
    ("左端零对三", "左端 0→3"),
    ("右端一对十一", "右端 1→11"),
    ("先拉长八倍", "先拉长 8 倍"),
    ("再右移三格", "再右移 3 格"),
    ("幂集 P N", "幂集 P(ℕ)"),
    ("Z 乘 N", "ℤ × ℕ"),
    ("记住 N、Z、Q", "记住 ℕ、ℤ、ℚ"),
    ("自然数 N 含不含零", "自然数 ℕ 含不含 0"),
    ("自然数含零排队", "自然数含 0 排队"),
    ("含零写分段双射别漏 f 零", "含 0 写分段双射别漏 f(0)"),
    ("别漏 f 零", "别漏 f(0)"),
    ("含零时", "含 0 时"),
    ("在含零自然数下", "在含 0 自然数下"),
    ("与实数 R", "与实数 ℝ"),
    ("实数 R", "实数 ℝ"),
    ("零、一、二、三、四、五、六", "0, 1, 2, 3, 4, 5, 6"),
    ("零对零，一去正一，二返负一", "0→0, 1→1, 2→-1"),
    ("三去正二，四返负二", "3→2, 4→-2"),
    ("五去正三，六返负三", "5→3, 6→-3"),
    ("只有负三和三", "只有 -3 和 3"),
    ("基数等于二", "基数 = 2"),
    ("题型一", "题型1"),
    ("题型二", "题型2"),
    ("题型三", "题型3"),
    ("一证单射", "① 证单射"),
    ("二证满射", "② 证满射"),
    ("第一档", "第1档"),
    ("第二档", "第2档"),
    ("第三档", "第3档"),
    ("坑一", "坑1"),
    ("坑二", "坑2"),
    ("坑三", "坑3"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("十秒热身", "10秒热身"),
    ("三道阶梯题", "3道阶梯题"),
    ("三大高频坑", "3大高频坑"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Spacing polish
    s = re.sub(r"([0-9A-Za-zℕℤℚℝℵ₀₁₂⁾\)\]])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-zℕℤℚℝℵ∈≤>\(\[])", r"\1 \2", s)
    s = re.sub(r"(\d)\s+(步|档|题|道|秒|倍|格|大)", r"\1\2", s)
    s = re.sub(r"(第|题型|坑)\s+(\d)", r"\1\2", s)
    s = re.sub(r"\s+([，。；：、！？）])", r"\1", s)
    s = re.sub(r"([，。；：、！？（])\s+", r"\1", s)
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
    if visual_cjk_len(disp) <= 19.5:
        return [stripped]

    parts = [p for p in re.split(r"(?<=[，。；：？！])", stripped) if p.strip()]
    expanded = []
    for p in parts:
        if visual_cjk_len(normalize_display_text(p)) > 22.0 and "、" in p:
            subparts = [sp for sp in re.split(r"(?<=、)", p) if sp.strip()]
            expanded.extend(subparts)
        else:
            expanded.append(p)
    parts = expanded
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
        if prev.rstrip().endswith(("。", "；", "？", "！")):
            merged.append(p)
        elif visual_cjk_len(cand_disp) <= 18.0 and not (
            visual_cjk_len(prev_disp) >= 8.5 and visual_cjk_len(p_disp) >= 8.5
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
        is_closing = scene_id == "s06_quiz"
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
            f"  {sc['id']:22s} | {sc['startFrame']:4d}-{sc['endFrame']:4d} ({sc['durationFrames']:4d}f, "
            f"{sc['durationFrames']/FPS:5.2f}s) | audio={sc['audioDurationSec']:5.2f}s | tail={sc['tailFrames']:2d}f | subs={len(sc['subtitles']):2d}"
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
