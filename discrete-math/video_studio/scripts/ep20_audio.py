#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP20:
隔板法不定方程、铺砖递推建模与非线性换元 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep20_audio/.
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
ENV_PATH = PROJECT_DIR / ".env"
SCRATCH_DIR = Path("/tmp/lisan_ep20_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep20_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20       # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10        # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18       # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 72   # >= 2.40s silent frozen hold (>= 55 frozen frames)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "组合与递推三大压轴题：<#0.14#>不定方程带上下界就晕；<#0.12#>铺砖题列不出递推；<#0.12#>递推冒出平方项，特征方程失效！<#0.16#>今天三招：预支扣反面、盯尾砖、一招换元，全打通！",
    ),
    (
        "s02_stars_bars",
        "题型一：不定方程三级跳，母题 x 一加 x 二加 x 三等于十。<#0.14#>第一级非负解：十球分三堆插两板，C 十二取二等于六十六。<#0.16#>第二级带下界：x 一大于等于二，x 二大于等于一，x 三大于等于零。<#0.14#>先预支再分！给 x 一预支二、x 二预支一，换元后剩七球非负分，C 九取二等于三十六。<#0.16#>第三级卡上界：x 二小于等于四，即 y 二小于等于三。<#0.14#>总解减违约反面！违约是 y 二大于等于四，再预支四球剩三球，违约数 C 五取二等于十。<#0.14#>三十六减十等于二十六，搞定！",
    ),
    (
        "s03_tiling_model",
        "题型二：铺砖递推建模。一乘一灰砖一色，一乘二红金双色，铺满一乘 n 走廊。<#0.14#>口诀：盯紧最后一格！<#0.14#>情况 A：末尾贴一乘一灰砖，一色，前面剩 n 减一格，有 a n 减一种。<#0.14#>情况 B：末尾贴一乘二长砖，两色，前面剩 n 减二格，有二倍 a n 减二种。<#0.16#>相加得 a n 等于 a n 减一加二倍 a n 减二。<#0.14#>初值 a 一等于一，a 二等于一加二等于三。<#0.16#>特征方程 r 平方减 r 减二等于零，根为二和负一。<#0.14#>代初值得通项，验算一、三、五，零误差！",
    ),
    (
        "s04_nonlinear_sub",
        "题型三：非线性递推换元。母题：b n 平方减四倍 b n 减一平方加三倍 b n 减二平方等于零，b n 大于零，初值根号二和二。<#0.16#>第一步换元线性化：令 c n 等于 b n 平方，立刻变线性递推，初值 c 零等于二，c 一等于四。<#0.16#>第二步特征方程：r 平方减四 r 加三等于零，根为一和三。<#0.14#>代初值解得 c n 等于一加三的 n 次方。<#0.16#>第三步防忘开根还原！因 b n 大于零，得 b n 等于根号下一加三的 n 次方，验算前三项全中！",
    ),
    (
        "s05_cheat_sheet",
        "考场三招速查卡：<#0.14#>一、换元三件套：遇平方令 c n 等于 b n 平方；遇乘积取对数 ln b n；遇倒数分式取 b n 分之一。<#0.16#>二、隔板法：下界先预支，上界扣违约反面。<#0.16#>三、应用建模：盯紧最后一步，分类相加，初值数准！",
    ),
    (
        "s06_quiz",
        "结尾三道阶梯题：<#0.14#>第一题十秒热身，求 x 一加 x 二加 x 三等于六的正整数解。<#0.14#>第二题铺砖建模，一乘一三色、一乘二一色，写递推式和初值。<#0.14#>第三题换元，由 b n 平方等于四倍 b n 减一平方求通项。<#0.16#>现在截屏试算，答案见评论区！",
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
    # Longest compound math expressions first
    ("b n 平方减四倍 b n 减一平方加三倍 b n 减二平方等于零", "bₙ² - 4bₙ₋₁² + 3bₙ₋₂² = 0"),
    ("c n 减四倍 c n 减一加三倍 c n 减二等于零", "cₙ - 4cₙ₋₁ + 3cₙ₋₂ = 0"),
    ("a n 等于二的 n 加一次方加负一的 n 次方，除以三", "aₙ = (2ⁿ⁺¹ + (-1)ⁿ) / 3"),
    ("a n 等于 a n 减一加二倍 a n 减二", "aₙ = aₙ₋₁ + 2aₙ₋₂"),
    ("b n 平方等于四倍 b n 减一平方", "bₙ² = 4bₙ₋₁²"),
    ("r 平方减四 r 加三等于零", "r² - 4r + 3 = 0"),
    ("r 平方减 r 减二等于零", "r² - r - 2 = 0"),
    ("b n 等于根号下一加三的 n 次方", "bₙ = √(1 + 3ⁿ)"),
    ("c n 等于 A 加 B 乘三的 n 次方", "cₙ = A + B·3ⁿ"),
    ("c n 等于一加三的 n 次方", "cₙ = 1 + 3ⁿ"),
    ("c n 等于 b n 平方", "cₙ = bₙ²"),
    ("取对数 ln b n", "取对数 cₙ = ln bₙ"),
    ("取 b n 分之一", "取 cₙ = 1/bₙ"),
    ("x 一加 x 二加 x 三等于十", "x₁ + x₂ + x₃ = 10"),
    ("x 一加 x 二加 x 三等于六", "x₁ + x₂ + x₃ = 6"),
    ("y 一等于 x 一减二", "y₁ = x₁ - 2"),
    ("y 二等于 x 二减一", "y₂ = x₂ - 1"),
    ("y 三等于 x 三", "y₃ = x₃"),
    ("x 一大于等于二", "x₁ ≥ 2"),
    ("x 二大于等于一", "x₂ ≥ 1"),
    ("x 三大于等于零", "x₃ ≥ 0"),
    ("x 二小于等于四", "x₂ ≤ 4"),
    ("y 二小于等于三", "y₂ ≤ 3"),
    ("y 二大于等于四", "y₂ ≥ 4"),
    ("C 十二取二等于六十六", "C(12, 2) = 66"),
    ("C 九取二等于三十六", "C(9, 2) = 36"),
    ("违约数 C 五取二等于十", "违约数 C(5, 2) = 10"),
    ("三十六减十等于二十六", "36 - 10 = 26"),
    ("a 二等于一加二等于三", "a₂ = 1 + 2 = 3"),
    ("a 一等于一", "a₁ = 1"),
    ("a 二等于三", "a₂ = 3"),
    ("初值根号二和二", "初值 b₀ = √2, b₁ = 2"),
    ("二倍 a n 减二种", "2aₙ₋₂ 种"),
    ("a n 减一种", "aₙ₋₁ 种"),
    ("n 大于等于三", "n ≥ 3"),
    ("n 减一格", "n - 1 格"),
    ("n 减二格", "n - 2 格"),
    ("一乘一灰砖", "1×1 灰砖"),
    ("一乘二红金双色", "1×2 红/金双色"),
    ("一乘二长砖", "1×2 长砖"),
    ("一乘一三色", "1×1 三色"),
    ("一乘二一色", "1×2 一色"),
    ("一乘 n 走廊", "1×n 走廊"),
    ("根为二和负一", "根 r₁ = 2, r₂ = -1"),
    ("根为一和三", "根 r₁ = 1, r₂ = 3"),
    ("验算一、三、五", "验算 1, 3, 5"),
    ("b n 大于零", "bₙ > 0"),
    ("b 零等于根号二", "b₀ = √2"),
    ("b 一等于二", "b₁ = 2"),
    ("c 零等于二", "c₀ = 2"),
    ("c 一等于四", "c₁ = 4"),
    ("A 等于一、B 等于一", "A = 1, B = 1"),
    ("给 x 一预支二", "给 x₁ 预支 2"),
    ("x 二预支一", "x₂ 预支 1"),
    ("再预支四球剩三球", "再预支 4 球剩 3 球"),
    ("再预支四球只剩三球", "再预支 4 球只剩 3 球"),
    ("剩七球", "剩 7 球"),
    ("十球分三堆插两板", "10球分 3堆插 2板"),
    ("题型一", "题型1"),
    ("题型二", "题型2"),
    ("题型三", "题型3"),
    ("第一级", "第1级"),
    ("第二级", "第2级"),
    ("第三级", "第3级"),
    ("第一步", "第1步"),
    ("第二步", "第2步"),
    ("第三步", "第3步"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("十秒热身", "10秒热身"),
    ("三道阶梯题", "3道阶梯题"),
    ("三级跳", "3级跳"),
    ("一、", "① "),
    ("二、", "② "),
    ("三、", "③ "),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    s = re.sub(r"([0-9A-Za-zⁿ⁺¹²ₙ₋₁₂₃√])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-z0-9≥≤√])", r"\1 \2", s)
    s = re.sub(r"(\d)\s+(级|步|题|道|秒|个|格|球|堆|块|板|位|种|项|招)", r"\1\2", s)
    s = re.sub(r"(第|题型)\s+(\d)", r"\1\2", s)
    s = re.sub(r"\s+([，。；：、！？])", r"\1", s)
    s = re.sub(r"([，。；：、！？])\s+", r"\1", s)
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

    # Protect special multi-clause expressions that contain a comma before splitting
    protected = stripped
    protected_tokens = [
        ("a n 等于二的 n 加一次方加负一的 n 次方，除以三", "__TOK_AN_CLOSED__"),
    ]
    for src, tok in protected_tokens:
        protected = protected.replace(src, tok)

    parts = [p for p in re.split(r"(?<=[，。；：？！])", protected) if p.strip()]
    restored = []
    for p in parts:
        rp = p
        for src, tok in protected_tokens:
            rp = rp.replace(tok, src)
        restored.append(rp)
    parts = restored

    expanded = []
    for p in parts:
        if visual_cjk_len(normalize_display_text(p)) > 21.0 and "、" in p:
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
            f"  {sc['id']:18s} | {sc['startFrame']:4d}-{sc['endFrame']:4d} ({sc['durationFrames']:4d}f, "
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
