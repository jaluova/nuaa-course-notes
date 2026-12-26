#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP10:
代数系统与群环域：一张升级塔 + 证群 5 步模板 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep10_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep10_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep10_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20  # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10   # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18  # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 64  # >= 2.13s silent frozen hold for easy screenshot (>=40f)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "代数系统、半群、独异点、群、阿贝尔群、环、域。<#0.20#>名词看着吓人，其实全在同一条升级打怪线上：每多满足一条规矩，就升一级！<#0.18#>今天用一张升级塔，加一套五步证群模板，彻底搞定！",
    ),
    (
        "s02_group_tower",
        "动作一：三十秒看懂群的四级升级塔。<#0.16#>零级代数系统，只看封闭：任意两数算完，没跑出集合。<#0.16#>加结合律，先算前或后都一样，升一级叫半群；正整数加法没有零，就停在这。<#0.18#>加单位元 e，谁跟它算都不变，比如零，升二级叫独异点；自然数加法没负数，卡在这！<#0.18#>再加每个元素有逆元，能算回 e，升三级，正式成群！<#0.16#>最后加交换律，升四级阿贝尔群；全体整数配加法，满级通关！",
    ),
    (
        "s03_ring_field",
        "顺手二十五秒，分清双运算的环和域。<#0.16#>环要求加法阿贝尔群，乘法半群，加分配律；比如整数集，乘法没有分数倒数，只是环。<#0.18#>域再升一格：加法阿贝尔群，去掉零后乘法也是阿贝尔群，加分配律，比如有理数和实数。<#0.18#>盯紧唯一坑点：乘法为何必须去零？因为零乘任何数都是零，没有乘法逆元！",
    ),
    (
        "s04_custom_part1",
        "动作二：压轴大题，自定义运算证群，死守五步模板。<#0.16#>在实数去掉负一上，定义 a 星 b 等于 a 加 b 加 a b，证它是阿贝尔群。<#0.18#>第一步证封闭性，九成同学会忘写！<#0.16#>要证 a 和 b 不等于负一时，a 星 b 也不等于负一。<#0.16#>巧招是整体加一：a 星 b 加一，刚好拆成 a 加一乘 b 加一；两项都不为零，所以结果不等于负一，落在 S 内！<#0.18#>第二步结合律，左右展开完全对称，都等于七项之和，打勾。<#0.16#>第三步交换律，a 加 b 加 a b 等于 b 加 a 加 b a，过关！",
    ),
    (
        "s05_custom_part2",
        "后两步最易扣分：列方程求幺求逆，绝不靠猜！<#0.16#>第四步求单位元 e：列方程 a 星 e 等于 a，化简得 e 乘一加 a 等于零。<#0.16#>因为一加 a 不为零，立刻解出 e 等于零，且零属于 S！<#0.18#>第五步求逆元：列方程 a 星 x 等于零，解出 a 的逆元等于负 a 除以一加 a。<#0.20#>盯紧第二个漏分点！千万别直接收笔，必须验证它属于 S，也就是不等于负一。<#0.16#>若等于负一，会推出零等于负一，矛盾！五步齐全，满分落袋！",
    ),
    (
        "s06_recap",
        "考场三步照抄：<#0.14#>一按封、结、幺、逆、交逐格认级别。<#0.14#>二辨环域，看乘法去零后能不能成阿贝尔群。<#0.14#>三证自定义群，死守五步，绝不漏封闭性和逆元归属！",
    ),
    (
        "s07_quiz",
        "结尾三道阶梯题趁热练手。<#0.18#>第一题十秒心算升级塔，第二题列方程求幺求逆，第三题辨析环与域。<#0.20#>现在截屏试算，完整解析放评论区！",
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
    # Longest / compound math phrases first
    ("a 加 b 加 a b 等于 b 加 a 加 b a", "a + b + ab = b + a + ba"),
    ("a 星 b 等于 a 加 b 加 a b", "a * b = a + b + ab"),
    ("a 的逆元等于负 a 除以一加 a", "a⁻¹ = -a / (1 + a)"),
    ("x 乘一加 a 等于负 a", "x(1 + a) = -a"),
    ("e 乘一加 a 等于零", "e(1 + a) = 0"),
    ("a 星 e 等于 a", "a * e = a"),
    ("a 星 x 等于零", "a * x = 0"),
    ("a 星 b 加一", "a * b + 1"),
    ("a 加一乘 b 加一", "(a + 1)(b + 1)"),
    ("a 星 b 也不等于负一", "a * b ≠ -1"),
    ("a 和 b 不等于负一时", "a, b ≠ -1 时"),
    ("结果不等于负一", "结果 ≠ -1"),
    ("a 不等于负一", "a ≠ -1"),
    ("一加 a 不为零", "1 + a ≠ 0"),
    ("若等于负一", "若 = -1"),
    ("推出零等于负一", "推出 0 = -1"),
    ("不等于负一", "≠ -1"),
    ("去掉负一", "去掉 -1"),
    ("e 等于零", "e = 0"),
    ("且零属于 S", "且 0 ∈ S"),
    ("属于 S", " ∈ S"),
    ("两项都不为零", "两项都 ≠ 0"),
    ("去掉零后", "去掉 0 后"),
    ("去零后", "去 0 后"),
    ("必须去零", "必须去 0"),
    ("零乘任何数都是零", "0 乘任何数都是 0"),
    ("比如零", "比如 0"),
    ("没有零", "没有 0"),
    ("动作一", "动作1"),
    ("动作二", "动作2"),
    ("三十秒", "30秒"),
    ("二十五秒", "25秒"),
    ("十秒", "10秒"),
    ("零级", "0级"),
    ("升一级", "升1级"),
    ("升二级", "升2级"),
    ("升三级", "升3级"),
    ("升四级", "升4级"),
    ("四级升级塔", "4级升级塔"),
    ("五步证群模板", "5步证群模板"),
    ("五步模板", "5步模板"),
    ("死守五步", "死守5步"),
    ("五步齐全", "5步齐全"),
    ("第一步", "第1步"),
    ("第二步", "第2步"),
    ("第三步", "第3步"),
    ("第四步", "第4步"),
    ("第五步", "第5步"),
    ("第二个漏分点", "第2个漏分点"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("三道阶梯题", "3道阶梯题"),
    ("一按封、结、幺、逆、交", "① 按封、结、幺、逆、交"),
    ("二辨环域", "② 辨环域"),
    ("三证自定义群", "③ 证自定义群"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Clean spacing between math tokens / symbols and Chinese characters
    s = re.sub(r"([0-9A-Za-z⁻¹])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-z∈≠])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])(0)(?=\s|$|[，。；！？乘])", r"\1 \2", s)
    s = re.sub(r"(因为)(\d)", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])(\()", r"\1 \2", s)
    # Undo spaces inside standard Chinese+digit labels
    s = re.sub(r"(\d)\s+(级|步|题|道|秒|个)", r"\1\2", s)
    s = re.sub(r"(第|动作|升|升到|死守)\s+(\d)", r"\1\2", s)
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

    parts = [p for p in re.split(r"(?<=[，。；：？！])", stripped) if p.strip()]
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
