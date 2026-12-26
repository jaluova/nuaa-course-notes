#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP08:
常系数线性递推方程：重根、撞车升阶与最后代初值 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep08_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep08_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep08_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20  # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10   # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18  # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 58  # >= 1.93s silent frozen hold for easy screenshot (>=40f)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "常系数线性递推方程，看着吓人，其实固定三步：<#0.20#>一求齐次通解，二设非齐次特解，三合体后最后代初值。<#0.22#>今天用这一道母题，四分钟帮你彻底打通！",
    ),
    (
        "s02_homog",
        "第一步：求齐次通解，就是先把等号右边捂住当成零。<#0.20#>把 H n 换 x 平方、H n 减一换 x、H n 减二换一，得特征方程 x 平方减四 x 加四等于零，解出二重根 q 等于二。<#0.22#>两根不等，写 c 一 q 一的 n 次方加 c 二 q 二的 n 次方；二重根括号里必须乘 n。<#0.22#>不乘行不行？不乘就会合并成 c 乘二的 n 次方，代初值 H 零等于零得 c 等于零，代 H 一等于一却得二 c 等于一，当场矛盾！<#0.20#>补上 n，立刻解出 H n 等于 n 乘二的 n 减一次方！",
    ),
    (
        "s03_nonhomog_hanoi",
        "第二步：设非齐次特解，只盯撞没撞车。<#0.20#>只背两类右边：常数或多项式，查一是不是特征根；指数型 c 乘贝塔的 n 次方，查贝塔是不是特征根。<#0.20#>没撞照常设，撞上 e 重根立刻左乘 n 的 e 次方！<#0.22#>汉诺塔热身：T n 减二倍 T n 减一等于一，T 一等于一。<#0.18#>特征根 q 等于二，跟一没撞车，齐次通解 c 乘二的 n 次方；设特解常数 P，代入得 P 等于负一。<#0.20#>注意：绝不能第一步就代初值！先合体成 c 乘二的 n 次方减一，再代 T 一等于一算出 c 等于一，得 T n 等于二的 n 次方减一！",
    ),
    (
        "s04_collision",
        "回到开场母题，高能来了：右边等于二的 n 次方！<#0.20#>刚才算过齐次二重根 q 等于二，右边底数贝塔也是二，正面撞车二重根！<#0.22#>原本设 A 乘二的 n 次方，撞了二重必须左乘 n 平方，设特解 H 星 n 等于 A n 平方乘二的 n 次方。<#0.22#>代入原方程，两边同除以二的 n 减二次方，化简成四 A n 平方减八 A 乘 n 减一的平方，加四 A 乘 n 减二的平方，等于四。<#0.20#>展开后 n 平方项和 n 项全部抵消，只剩八 A 等于四，秒出 A 等于二分之一！",
    ),
    (
        "s05_finish_verify",
        "最后一步：合体，再代初值。<#0.18#>齐次加特解，全解是 c 一加 c 二 n 乘二的 n 次方，加二分之一 n 平方乘二的 n 次方。<#0.20#>最后代初值：n 等于零得 c 一等于零；n 等于一得二 c 二加一等于一，所以 c 二等于零。<#0.20#>化简得 H n 等于 n 平方乘二的 n 减一次方。<#0.20#>考场花十秒代 n 等于二验算：递推算四减零加四等于八，通项算二的平方乘二也是八，满分锁死！",
    ),
    (
        "s06_recap",
        "考场三步照抄：<#0.16#>一求齐次根，e 重根括号乘到 n 的 e 减一次方。<#0.16#>二设特解查撞车，撞 e 重立刻左乘 n 的 e 次方。<#0.16#>三先合体再代初值，代 n 等于二验算！",
    ),
    (
        "s07_quiz",
        "结尾三道阶梯题趁热练手。<#0.18#>第一题十秒心算重根，第二题练撞车设特解，第三题完整求解。<#0.22#>现在截屏试算，完整解析放评论区！",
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
    ("c 一加 c 二 n 乘二的 n 次方，加二分之一 n 平方乘二的 n 次方", "(c₁ + c₂n)·2ⁿ + (1/2)n²·2ⁿ"),
    ("c 一加 c 二 n 乘二的 n 次方", "(c₁ + c₂n)·2ⁿ"),
    ("加二分之一 n 平方乘二的 n 次方", "+ (1/2)n²·2ⁿ"),
    ("c 一 q 一的 n 次方加 c 二 q 二的 n 次方", "c₁q₁ⁿ + c₂q₂ⁿ"),
    ("四 A n 平方减八 A 乘 n 减一的平方，加四 A 乘 n 减二的平方，等于四", "4An² - 8A(n-1)² + 4A(n-2)² = 4"),
    ("四 A n 平方减八 A 乘 n 减一的平方", "4An² - 8A(n-1)²"),
    ("加四 A 乘 n 减二的平方，等于四", "+ 4A(n-2)² = 4"),
    ("加四 A 乘 n 减二的平方", "+ 4A(n-2)²"),
    ("H 星 n 等于 A n 平方乘二的 n 次方", "H*(n) = An²·2ⁿ"),
    ("A n 平方乘二的 n 次方", "An²·2ⁿ"),
    ("A 乘二的 n 次方", "A·2ⁿ"),
    ("H n 等于 n 平方乘二的 n 减一次方", "H(n) = n²·2ⁿ⁻¹"),
    ("H n 等于 n 乘二的 n 减一次方", "H(n) = n·2ⁿ⁻¹"),
    ("n 平方乘二的 n 减一次方", "n²·2ⁿ⁻¹"),
    ("n 乘二的 n 减一次方", "n·2ⁿ⁻¹"),
    ("T n 减二倍 T n 减一等于一，T 一等于一", "T(n) - 2T(n-1) = 1，T(1) = 1"),
    ("T n 减二倍 T n 减一等于一", "T(n) - 2T(n-1) = 1"),
    ("T n 等于二的 n 次方减一", "T(n) = 2ⁿ - 1"),
    ("c 乘二的 n 次方减一", "c·2ⁿ - 1"),
    ("c 乘二的 n 次方", "c·2ⁿ"),
    ("x 平方减四 x 加四等于零", "x² - 4x + 4 = 0"),
    ("P 减二 P 等于一", "P - 2P = 1"),
    ("P 等于负一", "P = -1"),
    ("二的 n 减二次方", "2ⁿ⁻²"),
    ("右边等于二的 n 次方", "右边 = 2ⁿ"),
    ("二的 n 次方", "2ⁿ"),
    ("n 的 e 减一次方", "nᵉ⁻¹"),
    ("n 的 e 次方", "nᵉ"),
    ("c 乘贝塔的 n 次方", "c·βⁿ"),
    ("底数贝塔也是二", "底数 β = 2"),
    ("查贝塔是不是特征根", "查 β 是不是特征根"),
    ("底数贝塔", "底数 β"),
    ("H n 换 x 平方", "H(n) → x²"),
    ("H n 减一换 x", "H(n-1) → x"),
    ("H n 减二换一", "H(n-2) → 1"),
    ("H 零等于零", "H(0) = 0"),
    ("H 一等于一", "H(1) = 1"),
    ("T 一等于一", "T(1) = 1"),
    ("二 c 二加一等于一", "2c₂ + 1 = 1"),
    ("二 c 等于一", "2c = 1"),
    ("c 一等于零", "c₁ = 0"),
    ("c 二等于二分之一", "c₂ = 1/2"),
    ("c 二等于零", "c₂ = 0"),
    ("c 等于零", "c = 0"),
    ("c 等于一", "c = 1"),
    ("八 A 等于四", "8A = 4"),
    ("A 等于二分之一", "A = 1/2"),
    ("q 等于二", "q = 2"),
    ("e 等于二", "e = 2"),
    ("n 等于零", "n = 0"),
    ("n 等于一", "n = 1"),
    ("n 等于二", "n = 2"),
    ("四减零加四等于八", "4 - 0 + 4 = 8"),
    ("二的平方乘二也是八", "2² × 2 = 8"),
    ("n 平方项", "n² 项"),
    ("左乘 n 平方", "左乘 n²"),
    ("等于四", "= 4"),
    ("当成零", "当成 0"),
    ("查一是不是特征根", "查 1 是不是特征根"),
    ("跟一没撞车", "跟 1 没撞车"),
    ("一求齐次通解", "① 求齐次通解"),
    ("二设非齐次特解", "② 设非齐次特解"),
    ("三合体后", "③ 合体后"),
    ("一求齐次根", "① 求齐次根"),
    ("二设特解查撞车", "② 设特解查撞车"),
    ("三先合体", "③ 先合体"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("三道阶梯题", "3道阶梯题"),
    ("十秒", "10秒"),
    ("四分钟", "4分钟"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Clean spacing between math tokens and Chinese characters
    s = re.sub(r"([0-9A-Za-zⁿ⁻¹²ᵉβ])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-zβ])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])(\()", r"\1 \2", s)
    # Undo spaces inside standard Chinese+digit labels like 第1题, 3道, 10秒, 4分钟
    s = re.sub(r"(\d)\s+(题|道|秒|分钟)", r"\1\2", s)
    s = re.sub(r"(第)\s+(\d)", r"\1\2", s)
    # Ensure spacing after '算' / '得' / '成' before digits
    s = re.sub(r"(算|得|成|剩|除以)(\d)", r"\1 \2", s)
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
