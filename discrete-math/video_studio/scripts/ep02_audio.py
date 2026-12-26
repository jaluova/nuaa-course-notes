#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP02:
命题逻辑推理证明：盯紧单文字，一步步推到底 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep02_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep02_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep02_timeline.json"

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
        "背了十来条推理定律，一见证明大题还是不知第一步写啥？<#0.18#>别死背定律表！<#0.16#>考场九成的证明题，只靠三个触发器加一个借壳大招，像推多米诺骨牌一样一路推完。",
    ),
    (
        "s02_triggers",
        "动作一：三十秒记住三个高频触发器。<#0.16#>第一，正推，假言推理 M P：有 A 推 B，手里有 A，立刻撞出 B。<#0.16#>第二，倒推，拒取式 M T：有 A 推 B，手里有非 B，倒推出非 A。<#0.16#>第三，二选一排除，析取三段论 D S：有 A 或 B，手里有非 A，排除 A，只剩 B！<#0.18#>再补两个开包装：A 且 B 拆开单拿叫化简律；<#0.14#>非括号 A 且 B 送进否定号变非 A 或非 B，叫德摩根律。",
    ),
    (
        "s03_direct_proof",
        "直接上题型一，直接证明法。三条前提看着乱，结论要证非 w。<#0.18#>口诀只有一句：先找最孤单的单个字母，当第一张多米诺牌！<#0.18#>盯紧第一条，外面是且，立刻拆包：拿出单文字非 z，和括号里的非 y 或 z。<#0.20#>第一张牌非 z 出手，撞向非 y 或 z：排除 z，用 D S 吐出新单文字非 y。<#0.20#>拿着非 y 去撞第二条 x 推 y：否定后件，用 M T 倒推出非 x。<#0.20#>最后看第三条非括号非 x 且 w：用德摩根律送进否定号，翻成 x 或非 w。<#0.18#>拿手里的非 x 去排除 x，用 D S 落地得出非 w，一路推完！",
    ),
    (
        "s04_pitfall",
        "考场有两个错觉一犯就扣光，记住：下雨推地湿。<#0.16#>坑一，肯后谬误：有 A 推 B 和 B，绝不能推 A！地湿也可能是洒水车，打叉！<#0.18#>坑二，否前谬误：有 A 推 B 和非 A，绝不能推非 B！没下雨地照样湿，打叉！<#0.16#>口诀锁死：肯前推后，否后推前，反过来全错！",
    ),
    (
        "s05_cp_word",
        "动作二，结论带箭头怎么破？<#0.16#>只要结论长得像 C 推 D，立刻用 C P 附加前提法：把前件 C 借进前提，目标瘦身成只证 D！<#0.20#>看经典文字题：如果他是计科本科生或研究生，则学过 Python 且学过 C 加加；只要学过 Python 或 C 加加，就会编程。因此，如果他是计科本科生，就会编程。<#0.20#>第一步，先找因此切开前提与结论，设字母翻译：两条前提，要证 p 推 t。<#0.18#>第二步，C P 借壳入场，把 p 借进前提！<#0.16#>用附加律配出 p 或 q，M P 推出 r 且 s；<#0.16#>化简拿出 r，附加律配出 r 或 s，M P 拿下 t！<#0.16#>最后 C P 收官，写出 p 推 t。",
    ),
    (
        "s06_recap",
        "考场三步清单。<#0.14#>一、文字题找因此，切开前提和结论再设字母。<#0.14#>二、结论是 C 推 D，立刻 C P 借 C 进前提、转证 D。<#0.14#>三、死盯单文字触发 M P、M T、D S，避开肯后否前坑。",
    ),
    (
        "s07_quiz",
        "三道阶梯题趁热练手。<#0.18#>第一题，十秒防坑心算，分清拒取式和肯后谬误；<#0.16#>第二题，盯紧单文字直接证明；<#0.16#>第三题，用 C P 附加前提法一步步推到底。<#0.18#>现在截屏试算，完整步骤见评论区。",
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
    # Longest compound formulas first!
    ("非括号非 x 且 w", " ¬(¬x∧w) "),
    ("非括号 A 且 B", " ¬(A∧B) "),
    ("非 A 或非 B", " ¬A∨¬B "),
    ("非 y 或 z", " ¬y∨z "),
    ("x 或非 w", " x∨¬w "),
    ("A 推 B", " A→B "),
    ("x 推 y", " x→y "),
    ("C 推 D", " C→D "),
    ("p 推 t", " p→t "),
    ("A 或 B", " A∨B "),
    ("A 且 B", " A∧B "),
    ("p 或 q", " p∨q "),
    ("r 且 s", " r∧s "),
    ("r 或 s", " r∨s "),
    ("非 A", " ¬A "),
    ("非 B", " ¬B "),
    ("非 x", " ¬x "),
    ("非 y", " ¬y "),
    ("非 z", " ¬z "),
    ("非 w", " ¬w "),
    ("C 加加", "C++"),
    ("M P", "MP"),
    ("M T", "MT"),
    ("D S", "DS"),
    ("C P", "CP"),
    # Numbers & labels
    ("九成", "90%"),
    ("三十秒", "30秒"),
    ("十秒", "10秒"),
    ("三个触发器", "3个触发器"),
    ("三个高频触发器", "3个高频触发器"),
    ("一个借壳大招", "1个借壳大招"),
    ("两个开包装", "2个开包装"),
    ("两个错觉", "2个错觉"),
    ("下雨推地湿", "下雨→地湿"),
    ("找因此", "找“因此”"),
    ("第一，", "① "),
    ("第二，", "② "),
    ("第三，", "③ "),
    ("三条前提", "3条前提"),
    ("两条前提", "2条前提"),
    ("三道阶梯题", "3道阶梯题"),
    ("三步", "3步"),
    ("动作一", "动作1"),
    ("动作二", "动作2"),
    ("题型一", "题型1"),
    ("坑一", "坑1"),
    ("坑二", "坑2"),
    ("第一步", "第1步"),
    ("第二步", "第2步"),
    ("第一个", "第1个"),
    ("第二个", "第2个"),
    ("第三个", "第3个"),
    ("第一条", "第1条"),
    ("第二条", "第2条"),
    ("第三条", "第3条"),
    ("第一张", "第1张"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("一、文字题", "① 文字题"),
    ("二、结论是", "② 结论是"),
    ("三、死盯", "③ 死盯"),
    ("因此或所以", "“因此/所以”"),
    ("先找因此", "先找“因此”"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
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
