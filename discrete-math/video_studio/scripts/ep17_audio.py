#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP17:
《关系矩阵左复合、五大性质与复合闭包》 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep17_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep17_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep17_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20  # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10   # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 22  # >= 0.73s settle tail
CLOSING_TAIL_FRAMES = 74  # >= 2.47s silent frozen hold (>= 55f required)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "二元关系大题，考场最易在三处栽跟头：<#0.14#>一，左复合 R 圈 S 方向写反；<#0.12#>二，五大性质漏反例，或混掉不自反与反自反；<#0.12#>三，s t R 和 t s R 傻傻分不清。<#0.14#>今天用三乘三小矩阵，一次讲透！",
    ),
    (
        "s02_left_comp",
        "题型一：布尔矩阵乘法秒算左复合。<#0.14#>集合 A 是一二三，R 含一到二、二到三、三到一，S 含一到一、二到一、三到二。<#0.14#>牢记方向铁律：先走左 R 到中转 y，再走右 S 到终点 z。<#0.14#>换成矩阵，刚好是 M R 布尔乘 M S，行点列，布尔加一加一还等于一！<#0.16#>第一行点三列得一零零，即一到一；第二行得零一零，即二到二；第三行得一零零，即三到一。<#0.14#>顺手记两招：R 平方就是矩阵自乘，得一到三、二到一、三到二；<#0.14#>逆关系 R 负一直接转置，二到一、三到二、一到三！",
    ),
    (
        "s03_five_props",
        "题型二：矩阵配有向图，五秒扫清五大性质。<#0.14#>看关系 R 一：一到一、一到二、二到二、二到三。<#0.14#>先扫主对角线：自反要全是一，缺三到三，否！<#0.12#>反自反要全是零，有一到一，也否！不自反绝不等于反自反。<#0.14#>再看镜像位：对称要完全镜像，有一到二没二到一，否！<#0.14#>反对称看有无双向箭头，全单向，是！<#0.14#>最后看传递：一到二、二到三连上了，却缺一到三，否！<#0.14#>考场铁律：判否必写具体反例有序对！",
    ),
    (
        "s04_st_vs_ts",
        "题型三：必考坑，s t R 等于 t s R 吗？<#0.16#>三点折线现场翻车：集合 a b c，R 只有 a 到 b 和 c 到 b 两条边。<#0.16#>左边算 s t R：没有两步通路，t R 原地不变；再对称补反边，只得到四对。<#0.16#>翻车了！冒出 a 到 b 再到 c，却缺捷径 a 到 c，对称把传递性破坏了！<#0.16#>右边算 t s R：先对称成双向链，再取传递闭包，一口气补齐 a c 往返和三个自环，占满全部九对！<#0.16#>四对比九对，结论刻进脑子：s t R 真包含于 t s R，两者一般不等！",
    ),
    (
        "s05_min_equiv",
        "黄金口诀：求包含 R 的最小等价关系，死守这个顺序！<#0.14#>先自反 r，补齐自环防孤立点；<#0.12#>再对称 s，单向变双向；<#0.12#>最后传递 t 封口，焊死等价类。<#0.14#>记牢公式 t s r R，无孤立点时等于 t s R。传递永远压轴，绝不被对称破坏！",
    ),
    (
        "s06_quiz",
        "三道阶梯自测题趁热练手。<#0.14#>第一题看对角线秒判自反与反自反；<#0.12#>第二题区分左复合 R 圈 S 与 S 圈 R；<#0.12#>第三题辨析复合闭包与最小等价关系。<#0.14#>现在截屏试算，解析放评论区！",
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
    ("s t R 真包含于 t s R", "s(t(R)) ⊊ t(s(R))"),
    ("s t R 等于 t s R", "s(t(R)) = t(s(R))"),
    ("s t R 和 t s R", "s(t(R)) 与 t(s(R))"),
    ("t s r R", "t(s(r(R)))"),
    ("s t R", "s(t(R))"),
    ("t s R", "t(s(R))"),
    ("t R", "t(R)"),
    ("M R 布尔乘 M S", "M_R ⊙ M_S"),
    ("M R 自乘", "M_R ⊙ M_R"),
    ("R 圈 S 与 S 圈 R", "R ∘ S 与 S ∘ R"),
    ("R 圈 S 和 S 圈 R", "R ∘ S 与 S ∘ R"),
    ("R 圈 S", "R ∘ S"),
    ("S 圈 R", "S ∘ R"),
    ("R 平方", "R²"),
    ("R 负一", "R⁻¹"),
    ("R 一", "R₁"),
    ("集合 A 是一二三", "集合 A = {1, 2, 3}"),
    ("集合 A 等于一二三", "集合 A = {1, 2, 3}"),
    ("集合 a b c", "集合 {a, b, c}"),
    ("三乘三", "3×3"),
    ("一加一还等于一", "1 + 1 = 1"),
    ("一加一还是等于一", "1 + 1 = 1"),
    ("一零零", "1 0 0"),
    ("零一零", "0 1 0"),
    ("a 到 b 再到 c", "a→b→c"),
    ("a 到 b", "⟨a,b⟩"),
    ("c 到 b", "⟨c,b⟩"),
    ("a 到 c", "⟨a,c⟩"),
    ("a c 往返", "a↔c 往返"),
    ("一到一", "⟨1,1⟩"),
    ("一到二", "⟨1,2⟩"),
    ("一到三", "⟨1,3⟩"),
    ("二到一", "⟨2,1⟩"),
    ("二到二", "⟨2,2⟩"),
    ("二到三", "⟨2,3⟩"),
    ("三到一", "⟨3,1⟩"),
    ("三到二", "⟨3,2⟩"),
    ("三到三", "⟨3,3⟩"),
    ("全是一", "全为 1"),
    ("全是零", "全为 0"),
    ("不自反绝不等于反自反", "不自反 ≠ 反自反"),
    ("四对比九对", "4 对 vs 9 对"),
    ("占满全部九对", "占满全部 9 对"),
    ("占满九对", "占满 9 对"),
    ("只得到四对", "只得到 4 对"),
    ("得四对", "得 4 对"),
    ("三个自环", "3 个自环"),
    ("三自环", "3 个自环"),
    ("两条边", "2 条边"),
    ("两步通路", "2 步通路"),
    ("题型一", "题型1"),
    ("题型二", "题型2"),
    ("题型三", "题型3"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("三道阶梯自测题", "3道阶梯自测题"),
    ("五秒扫清", "5秒扫清"),
    ("五大性质", "5大性质"),
    ("三处栽跟头", "3处栽跟头"),
    ("一，左复合", "① 左复合"),
    ("二，5大性质", "② 5大性质"),
    ("三，s(t(R))", "③ s(t(R))"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    s = s.replace("S 圈 R", "S ∘ R")
    s = re.sub(r"([A-Za-z0-9⁾⁻¹²₁⟩])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-z⟨∈⊊])", r"\1 \2", s)
    s = re.sub(r"(用|加|得|占满|全部|得到|在|无|和|缺)(\d)", r"\1 \2", s)
    # Undo spaces inside standard Chinese+digit labels
    s = re.sub(r"(\d)\s+(步|题|道|秒|个|对|条|处|大)", r"\1\2", s)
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
