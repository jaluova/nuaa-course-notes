#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP15:
《嵌套容斥原理、函数左复合陷阱与集合证明模板》(3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep15_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep15_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep15_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20  # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10   # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18  # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 64  # >= 2.13s silent frozen hold for easy screenshot (>=50f)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "集合与函数这章，最容易栽在三个冤枉坑：<#0.16#>嵌套容斥少扣或多扣，函数左复合和高数反着算直接爆零，集合证明不知该用元素法还是恒等式。<#0.18#>今天一次给齐三套考场防坑模板！",
    ),
    (
        "s02_inc_exc",
        "题型一：容斥原理与嵌套变式。<#0.16#>一到二百一十里，设 A 三、A 五、A 七是三、五、七的倍数集。<#0.14#>文氏图基数：单圆七十、四十二、三十；两两交十四、十、六；三交是二。<#0.16#>第一问，全不被整除，一减一加一减：二百一十减一百四十二，加三十再减二，等于九十六。<#0.16#>第二问高频嵌套坑：能被三或五整除、但不能被七整除！<#0.14#>先把 A 三并 A 五涂亮，再把 A 七挖掉：九十八减十四，答案八十四！<#0.16#>顺口记牢：恰被两个整除，两两交相加后要减三倍三交集！",
    ),
    (
        "s03_left_comp",
        "题型二：函数左复合方向陷阱。<#0.16#>高数用右复合，离散数学用左复合：f 圈 g 作用在 x 上等于 g 括号 f x，先喂左边 f，再喂右边 g！<#0.16#>以 f x 等于三 x 加一、g x 等于 x 平方减二为例。<#0.14#>算 f 圈 g：x 先过 f 变三 x 加一，再进 g 得九 x 平方加六 x 减一。<#0.14#>算 g 圈 f：x 先过 g 变 x 平方减二，再进 f 得三 x 平方减五，顺序反了直接爆零！<#0.16#>速判双射与反函数：f 单射且满射，反函数是 x 减一除以三；g 一等于 g 负一不单射，负五无原像不满射，无反函数！",
    ),
    (
        "s04_set_elem",
        "题型三第一把钥匙：元素法。<#0.16#>见到笛卡尔积、幂集或包含关系，直接上元素法！<#0.14#>证 A 乘括号 B 并 C 等于 A 乘 B 并 A 乘 C，用任取元素加双向等价一镜到底：<#0.14#>有序对 x y 属于左式，等价于 x 属于 A 且 y 属于 B 并 C；拆成 x 属于 A 且 y 属于 B 或 y 属于 C；分配律展开，再收拢即属于右式，得证！<#0.16#>若证子集包含，把双向箭头改单向推出即可！",
    ),
    (
        "s05_set_alg",
        "第二把钥匙：恒等式演算法。<#0.16#>见到集合减号或对称差，黄金第一刀：立刻消减号！<#0.14#>X 减 Y 换成 X 交非 Y；对称差展开成 X 交非 Y 并非 X 交 Y。<#0.16#>三行秒证 A 并 B 减 C 等于 A 减 C 并 B 减 C：<#0.14#>先按差定义消减号得 A 并 B 交非 C；再用分配律拆成 A 交非 C 并 B 交非 C；最后还原减号得证，每行标依据，一分不扣！",
    ),
    (
        "s06_quiz",
        "结尾三道阶梯题趁热练手。<#0.16#>第一题十秒热身，算一到六十不被二和三整除的个数；<#0.16#>第二题按左复合防反求两次复合；<#0.16#>第三题用消减号模板化简集合差。<#0.18#>现在截屏试算，完整解析放评论区！",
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
    ("A 乘括号 B 并 C 等于 A 乘 B 并 A 乘 C", "A × (B ∪ C) = (A × B) ∪ (A × C)"),
    ("A 并 B 减 C 等于 A 减 C 并 B 减 C", "(A ∪ B) - C = (A - C) ∪ (B - C)"),
    ("X 交非 Y 并非 X 交 Y", "(X ∩ ~Y) ∪ (~X ∩ Y)"),
    ("A 交非 C 并 B 交非 C", "(A ∩ ~C) ∪ (B ∩ ~C)"),
    ("A 减 C 并 B 减 C", "(A - C) ∪ (B - C)"),
    ("A 并 B 交非 C", "(A ∪ B) ∩ ~C"),
    ("X 减 Y 换成 X 交非 Y", "X - Y 换成 X ∩ ~Y"),
    ("x 属于 A 且 y 属于 B 或 y 属于 C", "x ∈ A 且 (y ∈ B 或 y ∈ C)"),
    ("x 属于 A 且 y 属于 B 并 C", "x ∈ A 且 y ∈ B ∪ C"),
    ("有序对 x y", "有序对 ⟨x, y⟩"),
    ("f 圈 g 作用在 x 上等于 g 括号 f x", "(f ∘ g)(x) = g(f(x))"),
    ("f 圈 g 作用在 x 上", "(f ∘ g)(x)"),
    ("等于 g 括号 f x", "= g(f(x))"),
    ("f x 等于三 x 加一", "f(x) = 3x + 1"),
    ("g x 等于 x 平方减二", "g(x) = x² - 2"),
    ("九 x 平方加六 x 减一", "9x² + 6x - 1"),
    ("三 x 平方减五", "3x² - 5"),
    ("x 平方减二", "x² - 2"),
    ("三 x 加一", "3x + 1"),
    ("x 减一除以三", "(x - 1) / 3"),
    ("g 一等于 g 负一", "g(1) = g(-1)"),
    ("负五无原像", "-5 无原像"),
    ("算 f 圈 g", "算 f ∘ g"),
    ("算 g 圈 f", "算 g ∘ f"),
    ("一到二百一十里", "1 到 210 里"),
    ("是三、五、七的倍数集", "是 3、5、7 的倍数集"),
    ("A 三并 A 五", "A₃ ∪ A₅"),
    ("A 三、A 五、A 七", "A₃、A₅、A₇"),
    ("A 七", "A₇"),
    ("七十、四十二、三十", "70、42、30"),
    ("十四、十、六", "14、10、6"),
    ("三交是二", "三交是 2"),
    ("二百一十减一百四十二", "210 - 142"),
    ("加三十再减二", "+ 30 - 2"),
    ("等于九十六", "= 96"),
    ("能被三或五整除", "能被 3 或 5 整除"),
    ("但不能被七整除", "但不能被 7 整除"),
    ("九十八减十四", "98 - 14"),
    ("答案八十四", "答案 84"),
    ("减三倍三交集", "减 3 倍三交集"),
    ("一到六十不被二和三整除", "1 到 60 不被 2 和 3 整除"),
    ("题型一", "题型1"),
    ("题型二", "题型2"),
    ("题型三", "题型3"),
    ("第一问", "第1问"),
    ("第二问", "第2问"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("三道阶梯题", "3道阶梯题"),
    ("十秒热身", "10秒热身"),
    ("三套考场防坑模板", "3套考场防坑模板"),
    ("三个冤枉坑", "3个冤枉坑"),
    ("三行秒证", "3行秒证"),
    ("一分不扣", "1分不扣"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Clean spacing between math tokens / symbols and Chinese characters
    s = re.sub(r"([0-9A-Za-z²₃₅₇⟩)])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-z∈≠⟨])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])(\()", r"\1 \2", s)
    s = re.sub(r"(单圆|两两交|变|得|算|答案)(\d)", r"\1 \2", s)
    # Undo spaces inside standard Chinese+digit labels
    s = re.sub(r"(\d)\s+(级|步|题|道|秒|个|套|行|问|分|倍)", r"\1\2", s)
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
