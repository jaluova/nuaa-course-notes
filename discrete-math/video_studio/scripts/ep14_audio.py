#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP14:
等价关系、商集划分与关系/函数矩阵计数 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep14_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep14_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep14_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20  # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10   # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18  # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 68  # >= 2.26s silent frozen hold for easy screenshot (>=50f)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "期末关系与计数两大失分王：<#0.18#>第一，划完等价类商集，还是算漏关系里的有序对总数；<#0.18#>第二，反对称关系和满射计数公式，死背一上考场就写混！<#0.18#>今天用切蛋糕加矩阵三分区，一眼看透，再也不背错！",
    ),
    (
        "s02_equiv_cake",
        "题型一，等价关系与商集划分。<#0.15#>集合 A 取一到八，x 减 y 能被三整除就有关联。<#0.15#>三行证等价：自反，x 减 x 得零；对称，差为三 k 则反差负三 k；传递，两式相加仍是三的倍数。<#0.16#>接着切蛋糕，按除三余数分成三块：一四七、二五八、三六，大小三、三、二。<#0.16#>秒算有序对总数：块内两两配对，跨块零对，三的平方加三的平方加二的平方，等于二十二！<#0.16#>顺记划分体检三条：每块非空无空集，两两互斥，并起来正好等于 A！",
    ),
    (
        "s03_matrix_zones",
        "题型二，关系矩阵三分区，告别死背六条公式。<#0.15#>拿三乘三矩阵打样，推 n 元通用公式。<#0.15#>先把矩阵染两区：主对角线共 n 格，非对角格子沿对角线两两配对，共二分之 n 乘 n 减一对。<#0.16#>开始填空：全部关系，n 平方格各选零或一，就是二的 n 平方次。<#0.15#>自反锁死对角线全一，反自反锁死全零，余下任填，都是二的 n 平方减 n 次。<#0.16#>对称关系：对角线任填，每对对称格只能填零零或一一两种，合起来就是二的二分之 n 乘 n 加一次！",
    ),
    (
        "s04_antisym",
        "全章最易背错的反对称关系，看这一幕永不翻车！<#0.16#>盯紧每对非对角对称格，列出四种组合：零零可以，一零可以，零一也可以，唯独一一撞车禁止！<#0.16#>所以每对非对角格，恰有三种合法填法。<#0.15#>主对角线 n 格依然各有两种，填零填一都不违背反对称。<#0.16#>乘起来，反对称关系数就是二的 n 次乘三的二分之 n 乘 n 减一次！<#0.16#>顺手秒杀既对称又反对称：对称格只能填零零一种，只剩对角线任选，就是二的 n 次！",
    ),
    (
        "s05_func_count",
        "题型三，有限集函数计数三连，四球三箱一眼看透。<#0.15#>设 A 有四个元素，B 有三个元素。<#0.15#>第一问，A 到 B 全部函数：四球各挑三箱，三的四次方等于八十一。<#0.16#>第二问，B 到 A 单射，一对一不撞箱：依次选四、三、二个位置，等于二十四。<#0.16#>第三问，A 到 B 满射，三箱一个不能空。<#0.15#>容斥扣空箱：全部八十一，减至少一箱空三乘二的四次方四十八，加回至少两箱空三乘一的四次方得三，算出三十六个满射！",
    ),
    (
        "s06_quiz",
        "结尾三道阶梯题，趁热检验手感。<#0.16#>第一题，十秒心算划分诱导的有序对总数；第二题，写出三元集对称与反对称个数；第三题，用容斥原理求满射个数。<#0.20#>现在截屏试算，完整解析放评论区！",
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
    ("切蛋糕加矩阵三分区", "「切蛋糕」加「矩阵三分区」"),
    ("三的平方加三的平方加二的平方，等于二十二", "3² + 3² + 2² = 22"),
    ("三的平方加三的平方加二的平方", "3² + 3² + 2²"),
    ("二的 n 次乘三的二分之 n 乘 n 减一次", "2ⁿ · 3^(n(n-1)/2)"),
    ("二的二分之 n 乘 n 加一次", "2^(n(n+1)/2)"),
    ("二的 n 平方减 n 次", "2^(n²-n)"),
    ("二的 n 平方次", "2^(n²)"),
    ("二的 n 次", "2ⁿ"),
    ("二分之 n 乘 n 减一对", "n(n-1)/2 对"),
    ("减至少一箱空三乘二的四次方四十八", "减至少 1 箱空 3×2⁴ = 48"),
    ("加回至少两箱空三乘一的四次方得三", "加回至少 2 箱空 3×1⁴ = 3"),
    ("三乘二的四次方四十八", "3×2⁴ = 48"),
    ("三乘一的四次方得三", "3×1⁴ = 3"),
    ("三的四次方等于八十一", "3⁴ = 81"),
    ("依次选四、三、二个位置，等于二十四", "依次选 4、3、2 个位置，共 24 个"),
    ("依次选四、三、二个位置", "依次选 4、3、2 个位置"),
    ("算出三十六个满射", "算出 36 个满射"),
    ("全部八十一", "全部 81"),
    ("一四七、二五八、三六", "{1,4,7}、{2,5,8}、{3,6}"),
    ("大小三、三、二", "大小 3、3、2"),
    ("集合 A 取一到八", "集合 A = {1..8}"),
    ("x 减 y 能被三整除", "3 | (x - y)"),
    ("x 减 x 得零", "x - x = 0"),
    ("差为三 k 则反差负三 k", "差 = 3k ⇒ 反差 = -3k"),
    ("仍是三的倍数", "仍是 3 的倍数"),
    ("按除三余数", "按除 3 余数"),
    ("跨块零对", "跨块 0 对"),
    ("三乘三矩阵", "3×3 矩阵"),
    ("n 平方格", "n² 格"),
    ("各选零或一", "各选 0 或 1"),
    ("锁死对角线全一", "锁死对角线全 1"),
    ("锁死全零", "锁死全 0"),
    ("只能填零零或一一两种", "只能填 (0,0) 或 (1,1) 两种"),
    ("只能填零零一种", "只能填 (0,0) 一种"),
    ("零零可以，一零可以，零一也可以", "(0,0)、(1,0)、(0,1) 都可以"),
    ("零零可以", "(0,0) ✓"),
    ("一零可以", "(1,0) ✓"),
    ("零一也可以", "(0,1) ✓"),
    ("唯独一一撞车禁止", "唯独 (1,1) 撞车禁止"),
    ("填零填一", "填 0 或 1"),
    ("四球三箱", "4 球 3 箱"),
    ("四球各挑三箱", "4 球各挑 3 箱"),
    ("三箱一个不能空", "3 箱一个不能空"),
    ("A 有四个元素，B 有三个元素", "|A| = 4，|B| = 3"),
    ("A 有四个元素", "|A| = 4"),
    ("B 有三个元素", "|B| = 3"),
    ("三元集", "3 元集"),
    ("题型一", "题型 1"),
    ("题型二", "题型 2"),
    ("题型三", "题型 3"),
    ("第一问", "第 1 问"),
    ("第二问", "第 2 问"),
    ("第三问", "第 3 问"),
    ("第一题", "第 1 题"),
    ("第二题", "第 2 题"),
    ("第三题", "第 3 题"),
    ("十秒", "10 秒"),
    ("三行证等价", "3 行证等价"),
    ("三道阶梯题", "3 道阶梯题"),
    ("六条公式", "6 条公式"),
    ("体检三条", "体检 3 条"),
    ("四种组合", "4 种组合"),
    ("三种合法填法", "3 种合法填法"),
    ("各有两种", "各有 2 种"),
    ("分成三块", "分成 3 块"),
    ("等于二十二", "= 22"),
    ("接着切蛋糕", "接着「切蛋糕」"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Clean spacing between math tokens and Chinese
    s = re.sub(r"([A-Za-z0-9²⁴ⁿ\)])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-z0-9\{\(])", r"\1 \2", s)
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
