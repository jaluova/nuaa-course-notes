#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP12:
《二部图判别与匹配：交错路径、对称差与 Hall 条件》 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep12_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep12_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep12_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20  # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10   # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18  # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 64  # >= 2.13s silent frozen hold for easy screenshot (>=45f)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "四名工程师配四个岗位，前三人先到先得挑走三岗，第四人只胜任已被占的岗，是不是就配不齐了？<#0.18#>根本不用推倒重来！只要拉一条换岗连锁路，把路上已选和未选边红灰互换，匹配数立刻加一！",
    ),
    (
        "s02_bipartite",
        "题型一：十秒判别二部图，口诀是黑白染色等于无奇圈。<#0.18#>二部图充要条件：不含任何奇数长圈，等价于用两种颜色给顶点染色，相连两点不同色。<#0.18#>看左图 A：四点环外挂一条边，金红交替染色零冲突，直接拆出 V 一和 V 二，是二部图！<#0.18#>看右图 B：含三角形奇圈，染到第三点同色相撞，朱红圈出长三奇圈，非二部图！",
    ),
    (
        "s03_augment_walk",
        "题型二核心大戏：手把手找可增广交错路径 P。<#0.18#>看这张四乘四二部图 G：当前匹配 M 是三条粗红实线，x 一配 y 一、x 二配 y 二、x 三配 y 三；其余五条细灰线是非匹配边。<#0.20#>慢动作三步找增广路！<#0.16#>第一步，圈出非饱和点，也就是没连红粗线的孤单点：左边 x 四，右边 y 四。<#0.20#>第二步，从 x 四出发，严格按走细线、退粗线交替推进：<#0.16#>x 四走细线到 y 一；<#0.16#>y 一退粗线到 x 一；<#0.16#>x 一走细线到 y 三；<#0.16#>y 三退粗线到 x 三；<#0.16#>x 三走细线，直达非饱和点 y 四！<#0.20#>数一下，共五条边，三细两粗，首尾都非饱和。<#0.18#>第三步贴上考场定义：起点和终点都非饱和的交错路径，就是可增广交错路径 P！",
    ),
    (
        "s04_sym_diff",
        "找到路怎么翻边？用对称差 M 撇等于 M 与 E P 的对称差，记死翻牌口诀！<#0.18#>在路径 P 上：原粗红变细灰，踢掉 x 一 y 一和 x 三 y 三；原细灰变粗红，纳入 x 四 y 一、x 一 y 三、x 三 y 四。<#0.18#>不在路径 P 上的边原封不动，保留 x 二 y 二！<#0.20#>看匹配数变化：从三变成三减二加三等于四，正好等于 V 一点数。<#0.18#>考场必答一句：M 撇饱和了 V 一全部四点，它是从 V 一到 V 二的完备匹配，也是最大匹配！",
    ),
    (
        "s05_hall_vs_t",
        "题型三必考辨析：霍尔条件与 t 条件。<#0.18#>先看 t 条件为何在图 G 上失效：它要求左边最小度数大于等于 t，右边最大度数小于等于 t。<#0.16#>算图 G：x 四度数为一，y 一度数为三，找不到满足的 t！<#0.18#>牢记：t 条件只是充分不必要条件，不满足它，绝不代表无完备匹配！<#0.20#>霍尔条件才是充要条件！翻译成人话：任挑 k 个人，候选岗位合集不少于 k 个。<#0.18#>一招秒两类题：正面看，图 G 已有完备匹配，必满足霍尔条件；<#0.18#>反例抓人多坑少：x 一、x 二、x 三只连 y 一、y 二两岗，二小于三违背霍尔条件，绝无完备匹配！",
    ),
    (
        "s06_quiz",
        "结尾三道阶梯题趁热练手。<#0.18#>第一题十秒判五点图是不是二部图；第二题口算对称差翻边；第三题辨析骑手派单中的霍尔与 t 条件。<#0.20#>现在截屏试算，完整解析与答案放在评论区！",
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
    ("用对称差 M 撇等于 M 与 E P 的对称差", "用对称差 M' = M ⊕ E(P)"),
    ("对称差 M 撇等于 M 与 E P 的对称差", "对称差 M' = M ⊕ E(P)"),
    ("从三变成三减二加三等于四", "从 3 变成 3 - 2 + 3 = 4"),
    ("正好等于 V 一点数", "正好等于 |V₁|"),
    ("大于等于 t", " ≥ t"),
    ("小于等于 t", " ≤ t"),
    ("二小于三", "2 < 3"),
    ("霍尔条件", "Hall 条件"),
    ("霍尔与 t 条件", "Hall 与 t 条件"),
    ("四乘四二部图", " 4×4 二部图"),
    ("M 撇", "M'"),
    ("V 一", "V₁"),
    ("V 二", "V₂"),
    ("x 一 y 一", "(x₁, y₁)"),
    ("x 二 y 二", "(x₂, y₂)"),
    ("x 三 y 三", "(x₃, y₃)"),
    ("x 四 y 一", "(x₄, y₁)"),
    ("x 一 y 三", "(x₁, y₃)"),
    ("x 三 y 四", "(x₃, y₄)"),
    ("x 一", "x₁"),
    ("x 二", "x₂"),
    ("x 三", "x₃"),
    ("x 四", "x₄"),
    ("y 一", "y₁"),
    ("y 二", "y₂"),
    ("y 三", "y₃"),
    ("y 四", "y₄"),
    ("度数为一", "度数 = 1"),
    ("度数为三", "度数 = 3"),
    ("立刻加一", "立刻 +1"),
    ("题型一", "题型1"),
    ("题型二", "题型2"),
    ("题型三", "题型3"),
    ("第一步", "第1步"),
    ("第二步", "第2步"),
    ("第三步", "第3步"),
    ("第一题十秒", "第1题：10秒"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("第三点", "第3点"),
    ("十秒", "10秒"),
    ("长三奇圈", "长3奇圈"),
    ("三道阶梯题", "3道阶梯题"),
    ("五点图", "5点图"),
    ("四点环", "4点环"),
    ("三细两粗", "3细2粗"),
    ("共五条边", "共5条边"),
    ("三条粗红实线", "3条粗红实线"),
    ("五条细灰线", "5条细灰线"),
    ("四名工程师", "4名工程师"),
    ("四个岗位", "4个岗位"),
    ("前三人", "前3人"),
    ("挑走三岗", "挑走3岗"),
    ("第四人", "第4人"),
    ("全部四点", "全部4点"),
    ("三步找增广路", "3步找增广路"),
    ("E P", "E(P)"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Clean spacing between math tokens and Chinese characters
    s = re.sub(r"([A-Za-z0-9'₁₂₃₄\)])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-z\(≥≤])", r"\1 \2", s)
    # Undo unwanted spaces inside natural Chinese+digit labels
    s = re.sub(r"(\d)\s+(秒|步|题|道|点|条|名|个|人|岗|细|粗|奇)", r"\1\2", s)
    s = re.sub(r"(题型|第|长|共|前|挑走|全部)\s+(\d)", r"\1\2", s)
    s = re.sub(r"(3细)\s+(2粗)", r"\1\2", s)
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
