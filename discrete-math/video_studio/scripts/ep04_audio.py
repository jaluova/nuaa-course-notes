#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP04:
二元关系：三大闭包补边法与哈斯图 8 元素双范围铁律 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep04_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep04_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep04_timeline.json"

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
        "二元关系这两问最爱丢分：求三大闭包，字母全混；<#0.18#>哈斯图找上确界，只在子集 B 里硬找，直接打叉。<#0.20#>记住两句话：闭包补最少边；哈斯图，四元看框内，四界看全图。",
    ),
    (
        "s02_closures",
        "动作一：三大闭包，就是给有向图打最省补丁。<#0.18#>有序对一二，就是一指向二的箭头。<#0.18#>看四点链一指二、二指三、三指四，右侧同步四乘四矩阵。<#0.20#>自反闭包 r R，口诀照镜子：四点全补自环，主对角线全变一。<#0.20#>对称闭包 s R，口诀双行道：单箭头补返程，矩阵沿对角线对称补一。<#0.20#>传递闭包 t R，口诀抄捷径：能多步到达的补直达边，补出一指三、二指四和一指四，右上角三个一补齐。",
    ),
    (
        "s03_closure_pitfall",
        "传递闭包九成人会漏一个大坑：来回走，会补出自环！<#0.22#>看极简反例：集合一、二、三，只有一指二、二指一，两点互指。<#0.22#>别以为原样就够传递，直接写两个有序对就扣光！<#0.22#>走两步试试：一到二再回一，绕回自己，必补自环一一；二到一再回二，必补自环二二。<#0.20#>孤立点三不动，所以 t R 共四个有序对，自环绝对不能漏。",
    ),
    (
        "s04_hasse_draw",
        "再看整除偏序集 S 十二。<#0.18#>S 十二是十二的全部正因数，一、二、三、四、六、十二；竖线即能整除，谁整除谁就向上连。<#0.20#>全部连线太乱，三步瘦身变哈斯图。<#0.18#>第一步，删光全部自环。<#0.18#>第二步，删能绕道的传递边：一经二到四，擦掉一到四，五条跨层边全清空。<#0.18#>第三步，默认向上连，省掉箭头。<#0.18#>四层六点落成：底一，二层二、三，三层四、六，顶十二。",
    ),
    (
        "s05_eight_elements",
        "动作二，全片高光：哈斯图八元素的双范围铁律。<#0.18#>复用 S 十二，朱红虚线框住子集 B：二、三、四、六。<#0.20#>铁律一：极小、极大、最小、最大四元，只准在框内 B 里找。<#0.18#>框底二和三是极小元，平起平坐，无最小元；框顶四和六是极大元，无最大元。<#0.20#>铁律二：上界、下界、上确界 L U B、下确界 G L B 四界，必须跳出框去全图 A 里找。<#0.18#>盖住 B 的只有顶上十二，上界及 L U B 都是十二；被 B 盖住的只有底下一，下界及 G L B 都是一。<#0.20#>为什么无最大元却有上确界？最大元必须住 B 里面，上界可以住 B 外面！",
    ),
    (
        "s06_recap",
        "考场三步照抄。<#0.16#>一求闭包：r 补自环，s 补返程，t 补捷径，双向边别漏自环。<#0.16#>二画哈斯图：去自环、去传递边、向上连。<#0.16#>三找八元素：四元盯框内 B，四界看全图 A。",
    ),
    (
        "s07_quiz",
        "三道阶梯题趁热练手。<#0.18#>第一题，十秒心算防自环坑；第二题，手写三大闭包；第三题，升级 S 二十四，注意上界不止一个。<#0.20#>现在截屏试算，完整解析见评论区。",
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
    # Closures & ordered pairs
    ("有序对一二", "有序对 ⟨1,2⟩"),
    ("一指向二的箭头", " 1→2 的箭头"),
    ("一指二、二指三、三指四", "1→2→3→4"),
    ("一指二、二指一", " 1→2、2→1"),
    ("一指三、二指四和一指四", " ⟨1,3⟩、⟨2,4⟩ 和 ⟨1,4⟩"),
    ("一指三、二指四", " ⟨1,3⟩、⟨2,4⟩"),
    ("和一指四", "和 ⟨1,4⟩"),
    ("自环一一", "自环 ⟨1,1⟩"),
    ("自环二二", "自环 ⟨2,2⟩"),
    ("一到二再回一", "1→2→1"),
    ("二到一再回二", "2→1→2"),
    ("孤立点三", "孤立点 3 "),
    ("r R", "r(R)"),
    ("s R", "s(R)"),
    ("t R", "t(R)"),
    ("四乘四", " 4×4 "),
    ("四点链", "4点链 "),
    ("四点全补", "4点全补"),
    ("全变一", "全变 1"),
    ("对称补一", "对称补 1"),
    ("三个一", "3个 1 "),
    ("四个有序对", "4个有序对"),
    ("两个有序对", "2个有序对"),
    ("九成人", "90%的人"),
    # S_12 & S_24 & Hasse
    ("S 二十四", "S₂₄"),
    ("S 十二", "S₁₂"),
    ("十二的全部正因数", "12 的全部正因数"),
    ("一、二、三、四、六、十二", "1、2、3、4、6、12"),
    ("集合一、二、三", "集合 {1,2,3}"),
    ("二、三、四、六", "2、3、4、6"),
    ("一经二到四", "1→2→4"),
    ("擦掉一到四", "擦掉 1→4"),
    ("五条跨层边", "5条跨层边"),
    ("四层六点", "4层6点"),
    ("底一", "底 1"),
    ("二层二、三", "二层 2、3"),
    ("三层四、六", "三层 4、6"),
    ("顶十二", "顶 12"),
    # 8 special elements
    ("L U B", "lub"),
    ("G L B", "glb"),
    ("都是十二", "都是 12"),
    ("顶上十二", "顶上 12"),
    ("底下一", "底下 1"),
    ("都是一", "都是 1"),
    ("框底二和三", "框底 2 和 3 "),
    ("框顶四和六", "框顶 4 和 6 "),
    ("八元素", "8元素"),
    # Step numbers & counts
    ("动作一", "动作1"),
    ("动作二", "动作2"),
    ("铁律一", "铁律1"),
    ("铁律二", "铁律2"),
    ("第一步", "第1步"),
    ("第二步", "第2步"),
    ("第三步", "第3步"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("十秒", "10秒"),
    ("三道阶梯题", "3道阶梯题"),
    ("三步", "3步"),
    ("一求闭包", "① 求闭包"),
    ("二画哈斯图", "② 画哈斯图"),
    ("三找8元素", "③ 找8元素"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Add subtle space between subscript symbols or digits and following CJK where needed
    s = re.sub(r"([₀₁₂₃₄₅₆₇₈₉ₙ])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"(是)(12 )", r"\1 \2", s)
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
