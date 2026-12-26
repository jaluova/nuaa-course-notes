#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP19:
表达式树（波兰/逆波兰式）、对偶图与点着色 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep19_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep19_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep19_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20      # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10       # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18      # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 70  # >= 2.33s silent frozen hold for easy screenshot (>=55f)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "图论卷里最爱拼盘出三道送分小题，却最易丢分。<#0.14#>波兰式总写反顺序，平面图数自环悬挂边、画对偶图老漏边，点着色只涂色不证下界直接扣一半！<#0.16#>今天一集全补齐！",
    ),
    (
        "s02_expr_tree",
        "题型一：表达式树秒出波兰和逆波兰式。<#0.14#>看母题：括号 a 加 b 乘 c，除以括号 d 减 e。<#0.16#>建树唯一口诀：最后算的放树根，运算符做分支、字母做树叶，被减数和被除数必须放左子树！<#0.16#>这里最后算除号，所以除号当树根；<#0.12#>左子树画加号，左挂 a，右接乘号挂 b、c；<#0.12#>右子树画减号，左挂 d、右挂 e。<#0.16#>两遍扫描直接出答案：<#0.12#>前序根左右，波兰式：除、加、a、乘、b、c、减、d、e。<#0.14#>后序左右根，逆波兰式：a、b、c、乘、加、d、e、减、除，括号彻底消失！",
    ),
    (
        "s03_face_deg",
        "画对偶图前，先扫清面次数两大坑。<#0.14#>看四点五边的平面图，带一条悬挂边和一个自环。<#0.14#>悬挂边也就是割边，两侧都是同一外部面；沿边界绕一圈，正反走两趟，所以算二度！<#0.16#>自环内部围出一个一度小面，外部面再贡献一度。<#0.14#>立刻用黄金双锁验算：面次数之和一加三加六等于十，正好二倍边数；欧拉公式四减五加三等于二，零失误！",
    ),
    (
        "s04_dual_graph",
        "题型二：手把手画对偶图 G 星。<#0.14#>母题是四边形加对角线：四点五边，三个面 R 一、R 二和外部面 R 零。<#0.16#>第一步面里点星：三个面各放一颗星，别漏外部面 R 零！<#0.16#>第二步跨边连虚线：原图每条边穿一条虚线，接通两侧面的星。<#0.12#>对角线连出 v 一星到 v 二星；左右外框各穿两条，连成通向 v 零星的两组平行边。<#0.16#>第三步核对三大等式：对偶点数等于面数三，边数等于原边数五，度数等于面次数三、三、四！<#0.14#>记住：对偶图允许有平行边和自环！",
    ),
    (
        "s05_coloring",
        "题型三：求点着色数，必须用两步夹逼法。<#0.14#>母题是五点轮图 W 四：中心 v 零连着外圈四点。<#0.16#>第一步定下界：圈出三角形，三点两两相邻必须不同色，故色数大于等于三！<#0.16#>第二步给方案定上界：中心 v 零涂朱红，外圈偶圈交替涂金色和纸白，合法三着色成立，故色数小于等于三。<#0.14#>上下夹逼，稳得色数等于三！<#0.14#>切记：只涂色不证为何两色不够，考场必扣证明分！",
    ),
    (
        "s06_quiz",
        "最后三道阶梯自测题趁热练手。<#0.16#>第一题十秒热身，写出波兰式和逆波兰式；<#0.14#>第二题用欧拉公式速算对偶图点数和边数；<#0.14#>第三题夹逼求五阶奇圈的点着色数。<#0.18#>现在截屏试算，完整解析放评论区！",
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
    ("除、加、a、乘、b、c、减、d、e", "÷ + a × b c − d e"),
    ("a、b、c、乘、加、d、e、减、除", "a b c × + d e − ÷"),
    ("括号 a 加 b 乘 c，除以括号 d 减 e", "(a + b × c) ÷ (d − e)"),
    ("括号 a 加 b 乘 c", "(a + b × c)"),
    ("除以括号 d 减 e", "÷ (d − e)"),
    ("一加三加六等于十", " 1 + 3 + 6 = 10"),
    ("正好二倍边数", "正好等于 2m"),
    ("欧拉公式四减五加三等于二", "欧拉公式 4 − 5 + 3 = 2"),
    ("对偶点数等于面数三", "对偶点数 n* = r = 3"),
    ("边数等于原边数五", "边数 m* = m = 5"),
    ("度数等于面次数三、三、四", "度数 = 面次数 3、3、4"),
    ("色数大于等于三", " χ(W₄) ≥ 3"),
    ("色数小于等于三", " χ(W₄) ≤ 3"),
    ("色数等于三", " χ(W₄) = 3"),
    ("对偶图 G 星", "对偶图 G*"),
    ("五点轮图 W 四", "5点轮图 W₄"),
    ("轮图 W 四", "轮图 W₄"),
    ("五阶奇圈", "5阶奇圈 C₅"),
    ("v 一星", "v₁*"),
    ("v 二星", "v₂*"),
    ("v 零星", "v₀*"),
    ("v 零", "v₀"),
    ("R 一", "R₁"),
    ("R 二", "R₂"),
    ("R 零", "R₀"),
    ("算二度", "算 2 度"),
    ("一个一度小面", "一个 1 度小面"),
    ("再贡献一度", "再贡献 1 度"),
    ("四点五边", "4点5边"),
    ("合法三着色", "合法 3-着色"),
    ("两色不够", " 2 色不够"),
    ("题型一", "题型1"),
    ("题型二", "题型2"),
    ("题型三", "题型3"),
    ("第一步", "第1步"),
    ("第二步", "第2步"),
    ("第三步", "第3步"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("十秒热身", "10秒热身"),
    ("三道阶梯自测题", "3道阶梯自测题"),
    ("三道送分小题", "3道送分小题"),
    ("两大坑", "2大坑"),
    ("两步夹逼法", "2步夹逼法"),
    ("三大等式", "3大等式"),
    ("三个面", "3个面"),
    ("两遍扫描", "2遍扫描"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    s = re.sub(r"([A-Za-z0-9*₀₁₂₃₄₅])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-zχ])", r"\1 \2", s)
    # Undo spaces inside compact Chinese+digit labels
    s = re.sub(r"(\d)\s+(点|边|个|道|步|题|大|遍|秒|阶)", r"\1\2", s)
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
            w += 1.6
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
    if visual_cjk_len(disp) <= 19.5:
        return [stripped]

    # Do not split inside the formula "括号 a 加 b 乘 c，除以括号 d 减 e"
    protected = stripped.replace("括号 a 加 b 乘 c，除以括号 d 减 e", "括号 a 加 b 乘 c__COMMA__除以括号 d 减 e")
    parts = [p.replace("__COMMA__", "，") for p in re.split(r"(?<=[，。；：？！])", protected) if p.strip()]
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
        elif visual_cjk_len(cand_disp) <= 18.0 and not (
            visual_cjk_len(prev_disp) >= 9 and visual_cjk_len(p_disp) >= 9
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
