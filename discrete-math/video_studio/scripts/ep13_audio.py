#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP13:
双运算环与域、零因子与非阿贝尔群 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep13_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep13_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep13_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20  # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10   # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18  # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 68  # >= 2.27s silent frozen hold for easy screenshot (>=50f)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "单运算的群刚过关，一升级到双运算的环和域，期末代数压轴题就疯狂丢分。<#0.18#>今天一口气拆透三块硬骨头：<#0.14#>自定义双运算证含幺交换环，抓零因子与可逆元判域，还有五步拿下非阿贝尔群！",
    ),
    (
        "s02_ring_tower",
        "先用一张五级升级塔，看透环到域的晋级路线。<#0.16#>底线是环：加法先成阿贝尔群，乘法至少是半群，再加乘法对加法分配律。<#0.16#>乘法加交换律，升交换环；再有乘法幺元，升含幺交换环。<#0.18#>关键关卡来了：什么叫零因子？人话就是两个非零活人相乘，结果变成零元！<#0.16#>排掉零因子，升整环；最后每个非零元都有乘法逆元，满级成域！",
    ),
    (
        "s03_custom_ring",
        "题型一，在整数集上定义 a 圈加 b 等于 a 加 b 加一，a 圈乘 b 等于 a b 加 a 加 b，证它是含幺交换环但不是域。<#0.16#>先看圈加：封闭、结合、交换全成立。<#0.14#>考场头号陷阱！解 a 圈加零元等于 a，算出加法零元竟是负一，逆元负 a 减二，成阿贝尔群。<#0.16#>再看圈乘：同样封闭、结合、交换；解 a 圈乘幺元等于 a，算出乘法幺元反而是数字零！千万别把零和负一搞反。<#0.16#>接着验分配律，左右展开都是六项完全相等，故为含幺交换环。<#0.16#>为何不是域？取非零元一，解一圈乘 x 等于零，得 x 等于负二分之一，不是整数，无乘法逆元，不是域！",
    ),
    (
        "s04_zero_divisors",
        "题型二，抓零因子与可逆元秒判域。<#0.16#>先看模六：二乘三、四乘三都同余零，故二、三、四是零因子，仅一和五可逆，非域。<#0.14#>换成素数模五，无零因子、非零元全可逆，立刻成域！口诀：模 n 环是域，当且仅当 n 是素数。<#0.16#>再看实数对环，分量乘法等于 a c 逗号 b d，零元是零逗号零，幺元是一逗号一。<#0.14#>两分量都不为零才可逆，逆元各自取倒数；恰好一个分量为零，如 a 逗号零乘零逗号 b 等于零逗号零，全是零因子，必不是域！",
    ),
    (
        "s05_non_abelian",
        "题型三，五步证非阿贝尔群。<#0.14#>看上三角矩阵群 G，左上角 a 不为零，底行零一。<#0.14#>一封闭，乘积底行仍零一，左上角 a c 不为零；二结合，矩阵乘法天然成立。<#0.14#>三单位元，单位阵在 G 内；四逆元，左上角 a 分之一、右上角负 b 除以 a，验证属于 G。<#0.14#>五举反例：A 第一行二、一，B 第一行一、三，A 乘 B 右上角得七，B 乘 A 得四，不相等，证毕！<#0.14#>遇到一次函数左复合群，同一套五步，切记先算左边，再喂右边！",
    ),
    (
        "s06_quiz",
        "最后三道阶梯自测题。<#0.14#>第一题十秒找模八零因子与可逆元；第二题算自定义环里二的加、乘逆元；第三题秒判实数对环两个元素。<#0.16#>现在截屏试算，答案见评论区！",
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
    # Longest compound math phrases first
    ("a 圈加 b 等于 a 加 b 加一", "a ⊕ b = a + b + 1"),
    ("a 圈乘 b 等于 a b 加 a 加 b", "a ⊙ b = ab + a + b"),
    ("a 圈乘括号 b 圈加 c", "a ⊙ (b ⊕ c)"),
    ("解 a 圈加零元等于 a", "解 a ⊕ 0_R = a"),
    ("解 a 圈乘幺元等于 a", "解 a ⊙ 1_R = a"),
    ("解一圈乘 x 等于零", "解 1 ⊙ x = 0"),
    ("得 x 等于负二分之一", "得 x = -1/2"),
    ("逆元负 a 减二", "逆元 -a - 2"),
    ("加法零元竟是负一", "加法零元竟是 -1"),
    ("乘法幺元反而是数字零", "乘法幺元反而是 0"),
    ("千万别把零和负一搞反", "千万别把 0 和 -1 搞反"),
    ("取非零元一", "取非零元 1"),
    ("分量乘法等于 a c 逗号 b d", "分量乘法 = (ac, bd)"),
    ("零元是零逗号零", "零元 (0, 0)"),
    ("幺元是一逗号一", "幺元 (1, 1)"),
    ("如 a 逗号零乘零逗号 b 等于零逗号零", "如 (a, 0) ⊙ (0, b) = (0, 0)"),
    ("如 a 逗号零", "如 (a, 0)"),
    ("乘零逗号 b", "⊙ (0, b)"),
    ("等于零逗号零", "= (0, 0)"),
    ("二乘三、四乘三都同余零", "2·3、4·3 ≡ 0"),
    ("故二、三、四是零因子", "故 2, 3, 4 是零因子"),
    ("仅一和五可逆", "仅 1, 5 可逆"),
    ("模六", "ℤ₆"),
    ("素数模五", "素数 ℤ₅"),
    ("模 n 环", "ℤₙ"),
    ("模八零因子", "ℤ₈ 零因子"),
    ("左上角 a 不为零", "左上角 a ≠ 0"),
    ("左上角 a c 不为零", "左上角 ac ≠ 0"),
    ("左上角 a 分之一", "左上角 1/a"),
    ("右上角负 b 除以 a", "右上角 -b/a"),
    ("底行仍零一", "底行仍 (0, 1)"),
    ("底行零一", "底行 (0, 1)"),
    ("A 第一行二、一，B 第一行一、三", "A 第一行 (2, 1)，B 第一行 (1, 3)"),
    ("A 第一行二、一", "A 第一行 (2, 1)"),
    ("B 第一行一、三", "B 第一行 (1, 3)"),
    ("A 乘 B 右上角得七", "AB 右上角得 7"),
    ("B 乘 A 得四", "BA 得 4"),
    ("两分量都不为零", "两分量都 ≠ 0"),
    ("恰好一个分量为零", "恰好一个分量 = 0"),
    ("自定义环里二的加、乘逆元", "自定义环里 2 的加、乘逆元"),
    ("五步证非阿贝尔群", "5步证非阿贝尔群"),
    ("一封闭", "① 封闭"),
    ("二结合", "② 结合"),
    ("三单位元", "③ 单位元"),
    ("四逆元", "④ 逆元"),
    ("五举反例", "⑤ 举反例"),
    ("题型一", "题型1"),
    ("题型二", "题型2"),
    ("题型三", "题型3"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("五级升级塔", "5级升级塔"),
    ("五步模板", "5步模板"),
    ("五步拿下", "5步拿下"),
    ("同一套五步", "同一套5步"),
    ("三道阶梯自测题", "3道阶梯自测题"),
    ("三块硬骨头", "3块硬骨头"),
    ("十秒找", "10秒找"),
    ("六项完全相等", "6项完全相等"),
    ("0_R", "0ᵣ"),
    ("1_R", "1ᵣ"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Clean spacing between math tokens and Chinese characters
    s = re.sub(r"([0-9A-Za-zᵣ₅₆₈ₙ\)])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-zℤ∈≠⊙⊕\(])", r"\1 \2", s)
    s = re.sub(r"(\d)\s+(级|步|题|道|秒|个|块|项)", r"\1\2", s)
    s = re.sub(r"(第|题型|死守|一套)\s+(\d)", r"\1\2", s)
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
