#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP03:
一阶逻辑：符号化防反铁律与前束范式三步法 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep03_audio/.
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
ENV_CANDIDATES = [
    Path("./video_studio/.env"),
]
SCRATCH_DIR = Path("/tmp/lisan_ep03_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep03_timeline.json"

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
        "一阶逻辑考场头号冤枉错：把“所有大学生都会编程”写成任意 x，S x 且 P x，当场打叉！<#0.20#>九成人都栽在这。<#0.18#>这集三分钟，彻底讲透符号化怎么配，前束范式怎么化。",
    ),
    (
        "s02_intuition",
        "动作一：全称配箭头，存在配且，为什么不能反？<#0.16#>倒 A 念任意，指所有；反 E 念存在，指至少有一个。<#0.16#>全总个体域，就是万物装一框，左边大学生，右边一只猫。<#0.18#>若把“所有大学生都会编程”写成且，连猫都被逼着当大学生，必假！必须配箭头：只要是大学生就会编程，猫不管。<#0.18#>反之，“有些大学生会编程”若误配箭头，一只猫让 S x 为假，蕴含自动为真，成废话！必须配且：挑出一个，既是大学生又会编程。",
    ),
    (
        "s03_symbolize",
        "题型一：自然语言翻译与量词顺序。<#0.16#>例一：并非所有会飞的动物都是鸟。A 是动物，F 会飞，B 是鸟。<#0.16#>顺语序：全称配箭头，最前加非号；它也等值于存在 x，是动物、会飞、且非鸟。<#0.20#>再看量词顺序：任意 x 存在 y，y 大于 x，每个正整数都有更大数，选 x 加一，真！<#0.16#>反写成存在 y 任意 x，y 大于 x，变成有个巨无霸数比谁都大，假！顺序绝不能换。",
    ),
    (
        "s04_neg_rename",
        "做前束范式前，先吃透两个必懂机关。<#0.18#>机关一：否定号穿量词，像一把翻转开关。<#0.18#>非号向右穿过任意 x，任意立刻翻成存在；穿过存在 x，存在立刻翻成任意。<#0.22#>机关二：为什么必须先换名？<#0.18#>看任意 x，F x 或 G x：左边 x 被量词管着，叫约束变元；右边 x 是自由的。<#0.20#>若直接把任意 x 提最前，右边自由的 x 就被误抓进笼子，直接打叉！<#0.18#>正确做法：先把左边约束的 x 改名 u，再提成任意 u，F u 或 G x。",
    ),
    (
        "s05_prenex",
        "动作二：前束范式三步法。<#0.16#>前束范式，就是把所有量词全赶到最前面排成一排，后面不留量词。<#0.18#>看经典重名题：任意 x F x，推存在 y，G x y 且非 H y。<#0.18#>第一步换名：左边约束 x 跟右边自由 x 撞名，把左边改成 u。<#0.18#>第二步消箭头再翻转：A 推 B 变非 A 或 B，非号穿过任意 u，翻成存在 u 非 F u。<#0.18#>第三步提最前：写成存在 u 存在 y，非 F u 或 G x y 且非 H y。互不干扰，写成存在 y 存在 u 也对，答案不唯一。",
    ),
    (
        "s06_recap",
        "考场三步照抄。<#0.15#>一符号化：全称配箭头、存在配且，量词顺序不乱换。<#0.15#>二查重名：前束范式第一步，撞名立刻换名。<#0.15#>三推量词：消箭头、非号穿量词翻转、量词全提前。",
    ),
    (
        "s07_quiz",
        "三道阶梯题趁热练手。<#0.18#>第一题，十秒心算否定推进；第二题，大学生编程符号化；第三题，重名蕴含化前束范式，想想第一步先做什么？<#0.20#>现在截屏试算，完整解析见评论区。",
    ),
]


def load_env():
    env = {}
    env_path = next((p for p in ENV_CANDIDATES if p.exists()), None)
    if env_path is None:
        raise FileNotFoundError(f"No MiniMax env file found in {ENV_CANDIDATES}")
    for line in env_path.read_text(encoding="utf-8").splitlines():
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
    # S01 & S02 quantifiers & connectives
    ("任意 x，S x 且 P x", " ∀x (S(x) ∧ P(x))"),
    ("S x 且 P x", "S(x) ∧ P(x)"),
    ("前件 S x 为假", "前件 S(x) 为假"),
    ("S x", "S(x)"),
    ("P x", "P(x)"),
    ("倒 A 念任意", "∀ 念“任意”"),
    ("反 E 念存在", "∃ 念“存在”"),
    ("全称配箭头，存在配且", "全称配 →，存在配 ∧"),
    ("全称配箭头、存在配且", "全称配 →、存在配 ∧"),
    ("全称配箭头", "全称配 →"),
    ("配箭头", "配 →"),
    ("写成且", "写成 ∧"),
    ("配且", "配 ∧"),
    ("九成人", "90%的人"),
    ("这集三分钟", "这集 3 分钟"),
    ("三分钟", "3 分钟"),
    # S03 symbolization & order
    ("例一", "例 1"),
    ("任意 x 存在 y，y 大于 x", "∀x ∃y (y > x)"),
    ("存在 y 任意 x，y 大于 x", "∃y ∀x (y > x)"),
    ("选 x 加一", "选 y = x + 1"),
    ("y 等于 x 加一", " y = x + 1 "),
    ("存在 x", "∃x"),
    ("任意 x", "∀x"),
    ("任意 u", "∀u"),
    ("存在 u", "∃u"),
    ("存在 y", "∃y"),
    # S04 & S05 formulas
    ("∀x，F x 或 G x", "∀x F(x) ∨ G(x)"),
    ("∀u，F u 或 G x", "∀u (F(u) ∨ G(x))"),
    ("∀x F x，推∃y，G x y 且非 H y", "∀x F(x) → ∃y (G(x,y) ∧ ¬H(y))"),
    ("∀x F x", "∀x F(x)"),
    ("推∃y", " → ∃y"),
    ("非 F u 或 G x y 且非 H y", "¬F(u) ∨ (G(x,y) ∧ ¬H(y))"),
    ("G x y 且非 H y", "G(x,y) ∧ ¬H(y)"),
    ("∃u 非 F u", "∃u ¬F(u)"),
    ("A 推 B 变非 A 或 B", "A → B 变 ¬A ∨ B"),
    ("最前加非号", "最前加 ¬"),
    ("非号穿过", "¬ 穿过"),
    ("非号向右穿过", "¬ 向右穿过"),
    ("非号穿量词", "¬ 穿量词"),
    ("非号", "¬"),
    ("消箭头", "消 →"),
    ("F x", "F(x)"),
    ("G x", "G(x)"),
    ("F u", "F(u)"),
    ("H y", "H(y)"),
    # Numbers & steps
    ("动作一", "动作 1"),
    ("动作二", "动作 2"),
    ("题型一", "题型 1"),
    ("机关一", "机关 1"),
    ("机关二", "机关 2"),
    ("第一步", "第 1 步"),
    ("第二步", "第 2 步"),
    ("第三步", "第 3 步"),
    ("第一题", "第 1 题"),
    ("第二题", "第 2 题"),
    ("第三题", "第 3 题"),
    ("十秒", "10 秒"),
    ("三道阶梯题", "3 道阶梯题"),
    ("一符号化", "① 符号化"),
    ("二查重名", "② 查重名"),
    ("三推量词", "③ 推量词"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Add subtle space between CJK and leading quantifier/negation symbols, and after → before CJK
    s = re.sub(r"([\u4e00-\u9fff])([∀∃¬])", r"\1 \2", s)
    s = re.sub(r"(→)([\u4e00-\u9fff])", r"\1 \2", s)
    # Clean spaces around Chinese punctuation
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

    # Protect formula phrases containing internal Chinese comma from being split mid-formula
    protected = stripped
    formula_guards = [
        ("任意 x，S x 且 P x", "任意 x§S x 且 P x"),
        ("任意 x 存在 y，y 大于 x", "任意 x 存在 y§y 大于 x"),
        ("存在 y 任意 x，y 大于 x", "存在 y 任意 x§y 大于 x"),
        ("任意 x，F x 或 G x", "任意 x§F x 或 G x"),
        ("任意 u，F u 或 G x", "任意 u§F u 或 G x"),
        ("任意 x F x，推存在 y，G x y 且非 H y", "任意 x F x§推存在 y§G x y 且非 H y"),
    ]
    for src, dst in formula_guards:
        protected = protected.replace(src, dst)

    parts = [p.replace("§", "，") for p in re.split(r"(?<=[，。；：？！])", protected) if p.strip()]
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
            f"  {sc['id']:20s} | {sc['startFrame']:4d}-{sc['endFrame']:4d} ({sc['durationFrames']:4d}f, "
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
