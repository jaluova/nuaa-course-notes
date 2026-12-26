#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP06: 无向树三道送分大题 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep06_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep06_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep06_timeline.json"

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
        "无向树是离散数学最稳的送分大题。<#0.22#>一句话记住什么是树：所有点连成一片，但绝不绕成圈。<#0.24#>只要攥紧黄金等式，边数 m 等于点数 n 减一，后面三道大题全是照步骤拿满分。",
    ),
    (
        "s02_tree_eq",
        "题型一：万能树叶方程，三十秒秒杀。<#0.20#>把 m 等于 n 减一塞进握手定理，立刻变成二乘 n 减一等于度数之和；树叶就是度数为一的端点。<#0.22#>看例题：树有三个四度点、两个三度点、两个二度点，其余全是树叶，求树叶数 x 和总点数 n。<#0.22#>总点数 n 等于七加 x，代入方程：二乘六加 x，等于十二加六加四加 x。<#0.20#>即十二加二 x 等于二十二加 x，秒出 x 等于十片树叶，总点数十七！",
    ),
    (
        "s03_kruskal",
        "题型二：克鲁斯卡尔最小生成树。<#0.20#>规则就三句：边权从小到大排，挑便宜的连，会成圈就划掉跳过，连满 n 减一条立刻收工！<#0.22#>看五点七边带权图，要选四条边。<#0.20#>先连边一和边二。<#0.20#>轮到边三，连 v 一和 v 三，瞬间围成三角形闭合圈，打叉跳过！<#0.22#>接着连边四和边五，都没成圈。<#0.20#>凑满四条边直接收官！边六、边七不用看，总权一加二加四加五等于十二！",
    ),
    (
        "s04_huffman_build",
        "题型三：哈夫曼最优二叉树。<#0.20#>每次挑池子里最小的两个数合并放回，直到合成一棵大树，最后左枝标零、右枝标一。<#0.22#>看五权值：二、三、五、七、十三。<#0.20#>二加三合出五；两个五合出十；七加十合出十七；最后十三加十七合出树根三十！<#0.22#>左零右一顺着树根往下读：十三是零，七是一零，五是一一零，二是一一一零，三是一一一一。<#0.22#>所有码都在叶子上，谁也不是别人的开头，所以叫前缀码，解码绝无歧义。",
    ),
    (
        "s05_huffman_weight",
        "算完树别急，必考树权 W 和节约率。<#0.20#>树权自带双校验：定义法，权值乘码长相加，十三乘一加七乘二加五乘三加二乘四加三乘四等于六十二。<#0.22#>秒算验算：所有合并内部节点相加，五加十加十七加三十，也是六十二！两数一致稳拿满分。<#0.22#>再算节约率：五个符号用等长码要三位，总长三乘三十等于九十；节约九十减六十二除以九十，约百分之三十一点一。<#0.20#>记住：左右对调编码会变，但最小树权永远唯一！",
    ),
    (
        "s06_recap",
        "考场三步照抄：<#0.18#>一算树叶，套二乘 n 减一等于度数之和，树叶度数是一。<#0.18#>二画克鲁斯卡尔，从小到大挑边、遇圈跳过、选满 n 减一条停。<#0.18#>三做哈夫曼，合最小两数、左零右一、内部节点相加验算。",
    ),
    (
        "s07_quiz",
        "最后三道阶梯题趁热练手。<#0.22#>第一题十秒心算树叶数，第二题练哈夫曼树权与编码，第三题专练等长编码节约率。<#0.24#>现在截屏试算，完整解析放评论区，算完来核对。",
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
    ("十三乘一加七乘二加五乘三加二乘四加三乘四等于六十二", "13×1 + 7×2 + 5×3 + 2×4 + 3×4 = 62"),
    ("十三乘一加七乘二加五乘三加二乘四加三乘四", "13×1 + 7×2 + 5×3 + 2×4 + 3×4"),
    ("五加十加十七加三十，也是六十二", "5 + 10 + 17 + 30 = 62"),
    ("五加十加十七加三十", "5 + 10 + 17 + 30"),
    ("九十减六十二除以九十", "(90 - 62) / 90"),
    ("约百分之三十一点一", "≈ 31.1%"),
    ("总长三乘三十等于九十", "总长 3 × 30 = 90"),
    ("三乘三十等于九十", "3 × 30 = 90"),
    ("总权一加二加四加五等于十二", "总权 1 + 2 + 4 + 5 = 12"),
    ("一加二加四加五等于十二", "1 + 2 + 4 + 5 = 12"),
    ("二乘六加 x，等于十二加六加四加 x", "2(6 + x) = 12 + 6 + 4 + x"),
    ("二乘六加 x", "2(6 + x)"),
    ("等于十二加六加四加 x", "= 12 + 6 + 4 + x"),
    ("即十二加二 x 等于二十二加 x", "即 12 + 2x = 22 + x"),
    ("十二加二 x 等于二十二加 x", "12 + 2x = 22 + x"),
    ("总点数 n 等于七加 x", "总点数 n = 7 + x"),
    ("x 等于十片树叶", "x = 10 片树叶"),
    ("总点数十七", "总点数 n = 17"),
    ("边数 m 等于点数 n 减一", "边数 m = 点数 n - 1"),
    ("m 等于 n 减一", "m = n - 1"),
    ("二乘 n 减一等于度数之和", " 2(n - 1) = ∑ d(v)"),
    ("连满 n 减一条", "连满 n - 1 条"),
    ("选满 n 减一条", "选满 n - 1 条"),
    ("克鲁斯卡尔", "Kruskal"),
    ("哈夫曼", "Huffman"),
    # Huffman merges
    ("二加三合出五", "2 + 3 = 5"),
    ("两个五合出十", "5 + 5 = 10"),
    ("七加十合出十七", "7 + 10 = 17"),
    ("最后十三加十七合出树根三十", "最后 13 + 17 = 30（树根）"),
    ("十三加十七合出树根三十", "13 + 17 = 30（树根）"),
    # Huffman prefix codes
    ("十三是零，七是一零，五是一一零，二是一一一零，三是一一一一", "13→0，7→10，5→110，2→1110，3→1111"),
    ("十三是零", "13→0"),
    ("七是一零", "7→10"),
    ("五是一一零", "5→110"),
    ("二是一一一零", "2→1110"),
    ("三是一一一一", "3→1111"),
    # Vertices & Kruskal edges
    ("v 一和 v 三", "v₁ 和 v₃"),
    ("五点七边", "5点7边"),
    ("要选四条边", "要选 4 条边"),
    ("凑满四条边", "凑满 4 条边"),
    ("先连边一和边二", "先连边 1 和边 2"),
    ("轮到边三", "轮到边 3"),
    ("接着连边四和边五", "接着连边 4 和边 5"),
    ("边六、边七", "边 6、边 7"),
    # Huffman labels
    ("五权值：二、三、五、七、十三", " 5 个权值：{2, 3, 5, 7, 13}"),
    ("二、三、五、七、十三", "2、3、5、7、13"),
    ("左枝标零、右枝标一", "左枝标 0、右枝标 1"),
    ("左零右一", "左 0 右 1 "),
    ("也是六十二", "也 = 62"),
    ("五个符号", "5 个符号"),
    ("要三位", "要 3 位"),
    # Degrees & general numbers
    ("度数为一的端点", "度数为 1 的端点"),
    ("树叶度数是一", "树叶度数 = 1"),
    ("三个四度点", "3 个 4 度点"),
    ("两个三度点", "2 个 3 度点"),
    ("两个二度点", "2 个 2 度点"),
    ("三十秒", "30秒"),
    ("十秒", "10秒"),
    ("三道大题", "3道大题"),
    ("三道阶梯题", "3道阶梯题"),
    ("题型一", "题型1"),
    ("题型二", "题型2"),
    ("题型三", "题型3"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("一算树叶", "① 算树叶"),
    ("二画Kruskal", "② 画 Kruskal"),
    ("三做Huffman", "③ 做 Huffman"),
    ("树权 W ", "树权 W(T) "),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    s = re.sub(r"(m = n - 1)([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"(Kruskal|Huffman)([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])(Kruskal|Huffman)", r"\1 \2", s)
    s = re.sub(r"(边 7)([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"(节约)\(", r"\1 (", s)
    s = s.replace("，≈", " ≈")
    s = re.sub(r"([₀₁₂₃₄₅₆₇₈₉])([\u4e00-\u9fff])", r"\1 \2", s)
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
