#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP07: 特殊图三大必考判别 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep07_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep07_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep07_timeline.json"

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
        "一秒切开三类特殊图！<#0.18#>欧拉图看边，一笔画走遍每条边；哈密顿图看点，走遍每个城市不回头；平面图看交叉，画在纸上边不打架。<#0.20#>这章最稳拿分，全是一看就判、反证就得分的固定模板。",
    ),
    (
        "s02_euler",
        "判别一：欧拉图与半欧拉图，只数奇度点！<#0.18#>连通无向图里，只数度数为奇数的点有几个。<#0.16#>零个奇点是欧拉图，一笔画完能回起点；<#0.16#>恰两个奇点是半欧拉图，能一笔画完，必从一个奇点出发、停在另一个奇点；<#0.16#>其余四个、六个一律不是！<#0.20#>看左图七桥简化图，度数三、三、三、五，四个奇点全亮红圈，打叉不是！<#0.20#>右图加一条边，把两个三度点拉成四度，只剩两个奇点，立刻变成半欧拉图！",
    ),
    (
        "s03_hamilton",
        "判别二：哈密顿图，证不是和证是，千万别用反！<#0.18#>证不是用删点裂块法，这是必要条件：删掉 k 个点，若剩下的连通块数 p 大于 k，就绝不是哈密顿图。<#0.16#>想想大圆圈，剪掉 k 个点最多断成 k 段。<#0.20#>看五点领结图：删掉中间一点，当场裂成两块，二大于一，直接判不是！<#0.20#>证是用度数和法，即奥尔充分条件：简单图点数 n 大于等于三，任意不相邻两点度数和大于等于 n，必是哈密顿图。<#0.20#>防坑警告：不满足度数和不能判不是！五边形圈 C 五每点度二，二加二等于四小于五，但它自己就是哈密顿圈！",
    ),
    (
        "s04_planar_euler",
        "判别三：平面图欧拉公式与两个必背不等式。<#0.18#>看最简四点图，正方形加一条对角线：点数四、边数五。<#0.16#>面数 r 是几？里面两个三角形，别忘图外无穷大区域也算一个面，所以 r 等于三！<#0.18#>四减五加三等于二，这就是连通平面图欧拉公式：n 减 m 加 r 等于二；若有 k 个连通块，右边等于 k 加一。<#0.20#>每个面至少三条边，代进边数与面度数之和，两行推出：一般简单连通平面图，m 小于等于三 n 减六；<#0.18#>不含三角形时每面至少四条边，收紧为 m 小于等于二 n 减四！",
    ),
    (
        "s05_k5_k33",
        "期末压轴：反证法秒证 K 五和 K 三三非平面！<#0.18#>左栏 K 五，五个点两两相连。假设是平面图，点数五、边数十；代入三 n 减六得九，十小于等于九矛盾打叉，非平面！<#0.20#>右栏 K 三三，左右各三点互相连满的二部图，点数六、边数九。<#0.18#>注意：傻套三 n 减六得十二，推不出矛盾！<#0.18#>因为二部图绝对没有三角形，改套二 n 减四得八，九小于等于八矛盾打叉，非平面证毕！",
    ),
    (
        "s06_recap",
        "考场三步清单：<#0.16#>一查欧拉数奇点，零个欧拉、两个半欧拉。<#0.16#>二判哈密顿别反用，裂块 p 大于 k 证不是，度数和大于等于 n 证是。<#0.16#>三套平面图，记 n 减 m 加 r 等于二含外部面，有三角形用三 n 减六，无三角形用二 n 减四。",
    ),
    (
        "s07_quiz",
        "最后三道阶梯题趁热练手。<#0.18#>第一题十秒心算 K 四和 K 五谁是欧拉图；第二题套欧拉公式算面数；第三题专防不含三角形大坑。<#0.20#>现在截屏试算，完整解析放评论区。",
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
    ("m 小于等于三 n 减六", "m ≤ 3n - 6"),
    ("m 小于等于二 n 减四", "m ≤ 2n - 4"),
    ("三 n 减六得九", "3n - 6 = 9"),
    ("三 n 减六得十二", "3n - 6 = 12"),
    ("二 n 减四得八", "2n - 4 = 8"),
    ("三 n 减六", "3n - 6"),
    ("二 n 减四", "2n - 4"),
    ("n 减 m 加 r 等于二", "n - m + r = 2"),
    ("四减五加三等于二", "4 - 5 + 3 = 2"),
    ("右边等于 k 加一", "右边 = k + 1"),
    ("十小于等于九", "10 ≤ 9"),
    ("九小于等于八", "9 ≤ 8"),
    ("二加二等于四小于五", "2 + 2 = 4 < 5"),
    ("二大于一", "2 > 1"),
    ("连通块数 p 大于 k", "连通块数 p(G - V₁) > k"),
    ("裂块 p 大于 k", "裂块 p(G - V₁) > k"),
    ("p 大于 k", "p(G - V₁) > k"),
    ("度数和大于等于 n", "d(u) + d(v) ≥ n"),
    ("点数 n 大于等于三", "点数 n ≥ 3"),
    ("点数四、边数五", "点数 n = 4，边数 m = 5"),
    ("点数五、边数十", "点数 n = 5，边数 m = 10"),
    ("点数六、边数九", "点数 n = 6，边数 m = 9"),
    ("所以 r 等于三", "所以 r = 3"),
    ("每点度二", "每点度 = 2"),
    ("奥尔充分条件", "Ore 充分条件"),
    # Graph names
    ("K 三三", "K₃,₃"),
    ("K 五", "K₅"),
    ("K 四", "K₄"),
    ("C 五", "C₅"),
    # Counts & degrees
    ("三、三、三、五", "3, 3, 3, 5"),
    ("零个奇点", "0 个奇点"),
    ("恰两个奇点", "恰 2 个奇点"),
    ("只剩两个奇点", "只剩 2 个奇点"),
    ("四个奇点", "4 个奇点"),
    ("零个欧拉", "0 个欧拉"),
    ("两个半欧拉", "2 个半欧拉"),
    ("其余四个、六个", "其余 4 个、6 个"),
    ("两个三度点拉成四度", "2 个 3 度点拉成 4 度"),
    ("加一条边", "加 1 条边"),
    ("五点领结图", "5 点领结图"),
    ("中间一点", "中间 1 个点"),
    ("裂成两块", "裂成 2 块"),
    ("四点图", "4 点图"),
    ("一条对角线", "1 条对角线"),
    ("两个三角形", "2 个三角形"),
    ("也算一个面", "也算 1 个面"),
    ("至少三条边", "至少 3 条边"),
    ("至少四条边", "至少 4 条边"),
    ("五个点", "5 个点"),
    ("左右各三点", "左右各 3 点"),
    ("十秒心算", "10 秒心算"),
    ("三道阶梯题", "3 道阶梯题"),
    ("判别一", "判别 1"),
    ("判别二", "判别 2"),
    ("判别三", "判别 3"),
    ("第一题", "第 1 题"),
    ("第二题", "第 2 题"),
    ("第三题", "第 3 题"),
    ("一查欧拉", "① 查欧拉"),
    ("二判哈密顿", "② 判哈密顿"),
    ("三套平面图", "③ 套平面图"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Add breathing spaces between CJK and math symbols / digits
    s = re.sub(r"([\u4e00-\u9fff])([0-9A-Za-z])", r"\1 \2", s)
    s = re.sub(r"([0-9A-Za-z₅₄₃])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"(\))([\u4e00-\u9fff])", r"\1 \2", s)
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
