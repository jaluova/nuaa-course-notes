#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP09: 格与布尔代数 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep09_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep09_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep09_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20  # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10   # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18  # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 56  # >= 1.86s silent frozen hold for easy screenshot (>=40f)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "一到格与布尔代数，光看名词就劝退：偏序格、最小上界、有补分配格。<#0.24#>别被吓住，考场九成的题，只需三个极简动作：找汇合点、认两张脸、拆质因数。",
    ),
    (
        "s02_lattice",
        "动作一：三十秒看懂什么是格。<#0.22#>画最简单的四点图 S 六，就是六的全部正因数，一、二、三、六，能整除就往上连线。<#0.24#>挑二和三：往上走，最近唯一汇合点是六，最小公倍数，记作二并三；<#0.24#>往下走，最近唯一分叉点是一，最大公约数，记作二交三。<#0.24#>一句话：任意两点往上都有唯一最近汇合点、往下都有唯一最近分叉点，就是格。<#0.24#>看五点反例：顶上 d 和 e 往下找分叉点，撞上平起平坐的 b 和 c，谁也管不了谁，没有唯一最近的，打叉，不是格。",
    ),
    (
        "s03_distributive",
        "动作二：怎么一眼判分配格？<#0.22#>和小学乘法分配律一样，就是把交拆进并里。<#0.24#>考场不用硬算，记住秒杀定理：只要图里不藏着这两张脸，就一定是分配格。<#0.24#>左脸钻石格 M 三，中间 b、c、d 并排站；右脸五角格 N 五，左 b，右 c、d 一上一下。<#0.24#>拿 M 三验一行：b 交上 c 并 d，等于 b 交 e 得 b；<#0.22#>拆开算，b 交 c 并上 b 交 d，等于 a 并 a 得 a，不等，打叉。<#0.24#>送分推论：两张脸至少五个点，所以少于五点或一条直线的格，闭着眼都是分配格。",
    ),
    (
        "s04_complement",
        "再看补元和布尔代数。<#0.22#>先认清最底下的地板零，和最顶上的天花板一。<#0.22#>两点互为补元，只看两条：相交落地板，相并冲天花板。<#0.24#>回到熟透的 S 六，地板是一，天花板是六。<#0.22#>二和三，最大公约数是一，最小公倍数是六，互为补元；一和六也互为补元。<#0.24#>每个点都有搭档，就是有补格。<#0.24#>结论：布尔代数等于分配格加有补格。钻石格 M 三有补但不分配，所以不是布尔代数。",
    ),
    (
        "s05_exam_sn",
        "最后看期末最高频大题：秒判整除格 S n 是不是布尔代数，两道关卡。<#0.24#>第一关数个数：元素数必须是二的 k 次方，二、四、八、十六。<#0.22#>S 十二共六个因数，不是二的幂，一秒打叉。<#0.26#>第二关防头号大坑：拆质因数，看有没有重复质因子！<#0.24#>S 二十四共八个因子，刚好二的三次方，直接写是就全扣光。<#0.24#>拆开是二的三次方乘三，质因子二重复了。<#0.22#>验二有没有补元：互素只能选奇数一或三，但最小公倍数是二和六，冲不到天花板二十四，二没补元，不是！<#0.26#>看 S 三十，拆成二乘三乘五，无重复质因子。<#0.22#>补元直接算三十除以 x：一配三十、二配十五、三配十、五配六，全员配齐，打勾，是布尔代数！",
    ),
    (
        "s06_recap",
        "考场直接照抄三步：<#0.20#>一判格，看任意两点有无唯一最近汇合点与分叉点。<#0.20#>二判分配格，少于五点直接是，否则看有无 M 三、N 五。<#0.20#>三判整除格，拆质因数，无重复就是，有重复就用该质数证无补元。",
    ),
    (
        "s07_quiz",
        "三道阶梯题趁热练手。<#0.22#>第一题十秒心算，第二题拆质因数秒判，第三题专治二的幂防坑。<#0.24#>现在截屏试算，完整解析放评论区，写完来核对。",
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
    ("b 交上 c 并 d，等于 b 交 e 得 b", "b ∧ (c ∨ d) = b ∧ e = b"),
    ("b 交 c 并上 b 交 d，等于 a 并 a 得 a", "(b ∧ c) ∨ (b ∧ d) = a ∨ a = a"),
    ("b 交上 c 并 d", "b ∧ (c ∨ d)"),
    ("等于 b 交 e 得 b", "= b ∧ e = b"),
    ("b 交 c 并上 b 交 d", "(b ∧ c) ∨ (b ∧ d)"),
    ("等于 a 并 a 得 a", "= a ∨ a = a"),
    ("一配三十、二配十五、三配十、五配六", "1↔30、2↔15、3↔10、5↔6"),
    ("二乘三乘五", " 2 × 3 × 5"),
    ("二的三次方乘三", " 2³ × 3"),
    ("二的三次方", " 2³"),
    ("二的 k 次方", " 2ᵏ"),
    ("二的幂", " 2ᵏ "),
    ("三十除以 x", " 30/x"),
    ("S 二十四", "S₂₄"),
    ("S 十二", "S₁₂"),
    ("S 三十", "S₃₀"),
    ("S 六", "S₆"),
    ("S n", "Sₙ"),
    ("M 三", "M₃"),
    ("N 五", "N₅"),
    ("记作二并三", "记作 2 ∨ 3"),
    ("记作二交三", "记作 2 ∧ 3"),
    ("一、二、三、六", "1、2、3、6"),
    ("二、四、八、十六", "2、4、8、16"),
    ("六的全部正因数", "6 的全部正因数"),
    ("挑二和三", "挑 2 和 3"),
    ("汇合点是六", "汇合点是 6"),
    ("分叉点是一", "分叉点是 1"),
    ("地板零", "地板 0"),
    ("天花板一", "天花板 1"),
    ("地板是一", "地板是 1"),
    ("天花板是六", "天花板是 6"),
    ("天花板二十四", "天花板 24"),
    ("二和三，最大公约数是一", "2 和 3，最大公约数是 1"),
    ("最小公倍数是六", "最小公倍数是 6"),
    ("最小公倍数是二和六", "最小公倍数是 2 和 6"),
    ("一和六也互为补元", "1 和 6 也互为补元"),
    ("质因子二重复了", "质因子 2 重复了"),
    ("验二有没有补元", "验 2 有没有补元"),
    ("奇数一或三", "奇数 1 或 3"),
    ("二没补元", "2 没补元"),
    ("共六个因数", "共 6 个因数"),
    ("共八个因子", "共 8 个因子"),
    ("三十秒", "30秒"),
    ("十秒", "10秒"),
    ("四点图", "4点图"),
    ("五点反例", "5点反例"),
    ("五个点", "5个点"),
    ("少于五点", "少于5点"),
    ("三个极简动作", "3个极简动作"),
    ("三道阶梯题", "3道阶梯题"),
    ("三步", "3步"),
    ("九成", "90%"),
    ("动作一", "动作1"),
    ("动作二", "动作2"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("第一关", "第1关"),
    ("第二关", "第2关"),
    ("一判格", "① 判格"),
    ("二判分配格", "② 判分配格"),
    ("三判整除格", "③ 判整除格"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Add subtle space between subscript symbols and following CJK characters
    s = re.sub(r"([₀₁₂₃₄₅₆₇₈₉ₙ])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"(就是)6 ", r"\1 6 ", s)
    # Clean spaces around Chinese punctuation and symbols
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
    # Further split any extra-long single clause on '、' if > 21 visual CJK chars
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
            f"  {sc['id']:16s} | {sc['startFrame']:4d}-{sc['endFrame']:4d} ({sc['durationFrames']:4d}f, "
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
