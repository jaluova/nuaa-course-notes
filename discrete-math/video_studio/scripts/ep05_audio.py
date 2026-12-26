#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP05:
图论纯计算三件套：握手定理、邻接矩阵与 Dijkstra (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep05_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep05_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep05_timeline.json"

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
        "图论名词再多，这三个纯计算最稳拿分：握手定理、邻接矩阵和迪杰斯特拉。<#0.18#>先分清最常混题型：求起点到终点最短路用迪杰斯特拉；连成网总造价最省用最小生成树。",
    ),
    (
        "s02_handshake",
        "工具一：握手定理，三十秒拿下。<#0.16#>度数 d v 就是点连出的边数，m 是总边数。每画一条边，两头各加一度，所以总度数之和等于边数的两倍！<#0.18#>立刻带走两个结论：一，奇度顶点必为偶数个；二，自环两头接在同一点，一个自环算两度！<#0.20#>看例题：无向图十六条边，三个四度点、四个三度点，其余全是二度点，求总点数 n。<#0.16#>二乘十六等于三十二，等于十二加十二加二 k，秒出 k 等于四，总点数十一！",
    ),
    (
        "s03_matrix_al",
        "工具二：邻接矩阵 A 的 L 次方算通路和回路。<#0.16#>看三点有向图，有边填一、没边填零，写出邻接矩阵 A。<#0.18#>算 A 平方，盯紧第一行乘第三列：零乘一，加一乘一，加一乘零，等于一！<#0.16#>中间那一乘一，正好对应图上 v 一到 v 二再到 v 三，刚好走两步！<#0.18#>牢记三条读表铁律：A 的 L 次方第 i 行第 j 列，是从 v i 到 v j 的 L 步通路数；<#0.16#>全矩阵相加是通路总数，共五个；<#0.16#>主对角线之和叫矩阵的迹，是回到起点的回路总数，一加零加一等于两个！",
    ),
    (
        "s04_dijkstra",
        "工具三：迪杰斯特拉单源最短路。<#0.16#>P 标号是锁死的永久最短路，T 标号是待刷新的临时距离。每轮把最小 T 点锁成朱红永久点，再用它刷新邻居，绕路更短就改写！<#0.18#>看五点带权图，求 v 一到 v 五最短路。锁死 v 一等于零，邻居 v 二得二、v 三得六。<#0.16#>锁最小 v 二等于二，经 v 二去 v 三只要二加三等于五，比六短，改写成五！更新 v 四得九。<#0.16#>再锁 v 三等于五，经 v 三去 v 四只要五加一等于六，比九短，改写成六！更新 v 五得十。<#0.16#>再锁 v 四等于六，经 v 四去 v 五只要六加二等于八，比十短，改写成八！<#0.16#>最后锁死 v 五等于八，回溯朱红路径：v 一、v 二、v 三、v 四、v 五，总长八！",
    ),
    (
        "s05_pitfall",
        "考前排清三个高频坑！<#0.16#>第一，问回路数只加 A 的 L 次方主对角线，别把全矩阵全加了！<#0.16#>第二，算通路数用普通乘法，算可达矩阵才用布尔逻辑加。<#0.16#>第三，迪杰斯特拉只算非负边权，大题把标号表、路径和总长写全！",
    ),
    (
        "s06_recap",
        "考场三步照抄：<#0.15#>一算度数点数，套总度数等于二 m，自环算两度。<#0.15#>二算通路看 A 的 L 次方全和，算回路只看主对角线。<#0.15#>三求单源最短路走迪杰斯特拉，锁最小、刷邻居、回溯路径。",
    ),
    (
        "s07_quiz",
        "最后三道阶梯题趁热练手。<#0.18#>第一题十秒心算握手定理，第二题练邻接矩阵，第三题手推四点迪杰斯特拉。<#0.20#>现在截屏试算，完整解析放评论区，算完来核对。",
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
    ("v 一、v 二、v 三、v 四、v 五", "v₁ → v₂ → v₃ → v₄ → v₅"),
    ("v 一到 v 二再到 v 三", "v₁ → v₂ → v₃"),
    ("v 一到 v 五", "v₁ 到 v₅"),
    ("从 v i 到 v j", "从 vᵢ 到 vⱼ"),
    ("二乘十六等于三十二，等于十二加十二加二 k", "2×16 = 32 = 12 + 12 + 2k"),
    ("二乘十六等于三十二", "2×16 = 32"),
    ("等于十二加十二加二 k", "= 12 + 12 + 2k"),
    ("总点数十一", "总点数 n = 11"),
    ("秒出 k 等于四", "秒出 k = 4"),
    ("k 等于四", "k = 4"),
    ("零乘一，加一乘一，加一乘零，等于一", "0×1 + 1×1 + 1×0 = 1"),
    ("零乘一，加一乘一，加一乘零", "0×1 + 1×1 + 1×0"),
    ("零乘一", "0×1"),
    ("加一乘一", "+ 1×1"),
    ("加一乘零", "+ 1×0"),
    ("等于一！", "= 1！"),
    ("那一乘一", "那 1×1"),
    ("一加零加一等于两个", "1 + 0 + 1 = 2 个"),
    ("一加零加一", "1 + 0 + 1"),
    ("总度数等于二 m", "∑ d(v) = 2m"),
    ("总度数之和等于边数的两倍", "总度数 ∑ d(v) = 2m"),
    ("度数 d v ", "度数 d(v) "),
    ("A 的 L 次方", "A^l"),
    ("A 平方", "A²"),
    ("走 L 步", "走 l 步"),
    ("L 步通路", "l 步通路"),
    ("迪杰斯特拉", "Dijkstra"),
    # Dijkstra steps
    ("锁死 v 一等于零", "锁死 v₁ = 0"),
    ("邻居 v 二得二、v 三得六", "v₂ = 2，v₃ = 6"),
    ("邻居 v 二得二", "v₂ = 2"),
    ("v 三得六", "v₃ = 6"),
    ("锁最小 v 二等于二", "锁最小 v₂ = 2"),
    ("经 v 二去 v 三只要二加三等于五", "经 v₂ 到 v₃：2 + 3 = 5"),
    ("二加三等于五", "2 + 3 = 5"),
    ("比六短，改写成五", "比 6 短，改写为 5"),
    ("比六短", "比 6 短"),
    ("改写成五", "改写为 5"),
    ("更新 v 四得九", "更新 v₄ = 9"),
    ("再锁 v 三等于五", "再锁 v₃ = 5"),
    ("经 v 三去 v 四只要五加一等于六", "经 v₃ 到 v₄：5 + 1 = 6"),
    ("五加一等于六", "5 + 1 = 6"),
    ("比九短，改写成六", "比 9 短，改写为 6"),
    ("比九短", "比 9 短"),
    ("改写成六", "改写为 6"),
    ("更新 v 五得十", "更新 v₅ = 10"),
    ("再锁 v 四等于六", "再锁 v₄ = 6"),
    ("经 v 四去 v 五只要六加二等于八", "经 v₄ 到 v₅：6 + 2 = 8"),
    ("六加二等于八", "6 + 2 = 8"),
    ("比十短，改写成八", "比 10 短，改写为 8"),
    ("比十短", "比 10 短"),
    ("改写成八", "改写为 8"),
    ("锁死 v 五等于八", "锁死 v₅ = 8"),
    ("总长八", "总长 = 8"),
    # Vertices
    ("v 一", "v₁"),
    ("v 二", "v₂"),
    ("v 三", "v₃"),
    ("v 四", "v₄"),
    ("v 五", "v₅"),
    # Counts & numbers
    ("十六条边", "16 条边"),
    ("三个四度点", "3 个 4 度点"),
    ("四个三度点", "4 个 3 度点"),
    ("二度点", "2 度点"),
    ("一个自环算两度", "1 个自环算 2 度"),
    ("自环算两度", "自环算 2 度"),
    ("有边填一、没边填零", "有边填 1、没边填 0"),
    ("三点有向图", "3 点有向图"),
    ("五点带权图", "5 点带权图"),
    ("四点 Dijkstra", "4 点 Dijkstra"),
    ("四点迪杰斯特拉", "4 点 Dijkstra"),
    ("刚好走两步", "刚好走 2 步"),
    ("走两步", "走 2 步"),
    ("共五个", "共 5 条"),
    ("第一行乘第三列", "第 1 行 × 第 3 列"),
    ("三十秒", "30 秒"),
    ("十秒", "10 秒"),
    ("工具一", "工具 1"),
    ("工具二", "工具 2"),
    ("工具三", "工具 3"),
    ("第一题", "第 1 题"),
    ("第二题", "第 2 题"),
    ("第三题", "第 3 题"),
    ("一算度数点数", "① 算度数点数"),
    ("二算通路", "② 算通路"),
    ("三求单源最短路", "③ 求单源最短路"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    s = re.sub(r"(Dijkstra|A\^l|A²|∑)([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])(Dijkstra|A\^l|A²|∑)", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])(\d)", r"\1 \2", s)
    s = re.sub(r"(\d)([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([₀₁₂₃₄₅₆₇₈₉ᵢⱼ])([\u4e00-\u9fff])", r"\1 \2", s)
    s = s.replace("，+", " +").replace("，=", " =")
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
