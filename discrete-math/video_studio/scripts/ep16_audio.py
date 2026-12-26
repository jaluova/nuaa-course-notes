#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP16:
一阶逻辑造反例与归谬法推理 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep16_audio/.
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
ENV_PATH = PROJECT_DIR / ".env"
SCRATCH_DIR = Path("/tmp/lisan_ep16_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep16_timeline.json"

FPS = 30
WIDTH = 1080
HEIGHT = 1440
BPM = 90.0
FRAMES_PER_BEAT = 20  # 90 BPM @ 30fps => 20f/beat, 10f/half-beat
LEAD_IN_FRAMES = 10   # 0.333s editorial lead-in
MIN_TAIL_FRAMES = 18  # >= 0.60s settle tail
CLOSING_TAIL_FRAMES = 70  # >= 2.33s silent frozen hold for easy screenshot (>=55f)

TTS_MODEL = "speech-2.8-hd"
TTS_VOICE = "Chinese (Mandarin)_Gentleman"
TTS_SPEED = 1.00
TTS_PITCH = 0

SCENES = [
    (
        "s01_hook",
        "数理逻辑最容易丢分的两个反套路题型。<#0.18#>第一，给有限个体域证两个量词公式不等值，不知道怎么赋值；<#0.18#>第二，命题推理直接推卡壳，忘了用归谬法借力打力。<#0.18#>今天两招彻底打通！",
    ),
    (
        "s02_expand_rule",
        "先拿走底层钥匙：在有限个体域 D 等于 a、b 上消去量词。<#0.18#>全称量词任意 x 使 A x 成立，意思就是全都要，直接拆成合取：A a 且 A b。<#0.18#>存在量词存在 x 使 A x 成立，意思就是至少一个，直接拆成析取：A a 或 A b。<#0.18#>记住核心：只要个体域只有两个元素，一阶公式瞬间退化成高中就会算的命题真值表！",
    ),
    (
        "s03_counter_ex",
        "题型一：手把手造反例。<#0.14#>取 D 等于 a、b，证存在 x 使 P x 且 Q x，与存在 x P x 且存在 x Q x 不等值。<#0.14#>先展开：左式是 P a 且 Q a 或 P b 且 Q b；右式是 P a 或 P b 且 Q a 或 Q b。<#0.15#>祭出万能二乘二对角错位法！<#0.14#>令 P a 为一、P b 为零，Q a 为零、Q b 为一；对角亮红是一，副对角是零。<#0.14#>代值：左式是一且零或零且一，等于零为假；右式是一或零且零或一，等于一为真！<#0.14#>一真一假，不逻辑等值！<#0.14#>收句通杀口诀：存在对且、全称对或都拆不开，统统用对角错位一零、零一秒杀！",
    ),
    (
        "s04_binary_quant",
        "进阶秒杀：二元谓词换序反例。<#0.14#>在 D 等于零、一上，证任意 x 存在 y 满足 R x y，与存在 y 任意 x 满足 R x y 不等值。<#0.15#>直接取相等关系：R x y 就是 x 等于 y，矩阵刚好是单位阵！<#0.15#>左式说每行至少有一个一，人人都有自己，真值为一。<#0.15#>右式说存在某一列全为一，即有人等于所有人，真值为零！<#0.14#>一真一假，瞬间证毕！",
    ),
    (
        "s05_reductio",
        "题型二：归谬法推理满分模板。<#0.14#>已知前提 p 推 q、q 推 r、非 r 或 s、非 s，证结论非 p。<#0.15#>牢记三步铁律：一、结论取反当附加前提，这里非非 p 就是 p；二、多米诺推演撞出矛盾 A 且非 A；三、假设崩溃，原结论得证！<#0.15#>看规范九步证明表：<#0.12#>第一步附加前提 p，第二步 p 推 q，第三步假言推理得 q；<#0.12#>第四步 q 推 r，第五步假言推理得 r；<#0.12#>第六步非 r 或 s，第七步析取三段论得 s；<#0.12#>第八步前提非 s，第九步合取引入得 s 且非 s 矛盾！<#0.14#>假设崩溃，非 p 满分得证！",
    ),
    (
        "s06_quiz",
        "结尾三道阶梯题趁热练手。<#0.18#>第一题十秒展开全称量词，第二题用对角错位证明两个全称公式不等值，第三题用归谬法完成矛盾推理。<#0.20#>现在截屏试算，完整步骤和答案放评论区！",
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
    # Compound math phrases (longest first)
    ("存在 x 使 P x 且 Q x", "∃x(P(x) ∧ Q(x))"),
    ("存在 x P x 且存在 x Q x", "∃x P(x) ∧ ∃x Q(x)"),
    ("任意 x 存在 y 满足 R x y", "∀x∃y R(x,y)"),
    ("存在 y 任意 x 满足 R x y", "∃y∀x R(x,y)"),
    ("任意 x 使 A x 成立", "∀x A(x)"),
    ("存在 x 使 A x 成立", "∃x A(x)"),
    ("D 等于 a、b", "D = {a, b}"),
    ("D 等于零、一", "D = {0, 1}"),
    ("R x y 就是 x 等于 y", "R(x,y): x = y"),
    ("P a 且 Q a 或 P b 且 Q b", "(P(a)∧Q(a)) ∨ (P(b)∧Q(b))"),
    ("P a 或 P b 且 Q a 或 Q b", "(P(a)∨P(b)) ∧ (Q(a)∨Q(b))"),
    ("P a 且 Q a", "P(a) ∧ Q(a)"),
    ("P b 且 Q b", "P(b) ∧ Q(b)"),
    ("P a 或 P b", "P(a) ∨ P(b)"),
    ("Q a 或 Q b", "Q(a) ∨ Q(b)"),
    ("P a 等于一", "P(a) = 1"),
    ("P b 等于零", "P(b) = 0"),
    ("Q a 等于零", "Q(a) = 0"),
    ("Q b 等于一", "Q(b) = 1"),
    ("P a 为一", "P(a) = 1"),
    ("P b 为零", "P(b) = 0"),
    ("Q a 为零", "Q(a) = 0"),
    ("Q b 为一", "Q(b) = 1"),
    ("A a 且 A b", "A(a) ∧ A(b)"),
    ("A a 或 A b", "A(a) ∨ A(b)"),
    ("一且零或零且一", "(1∧0) ∨ (0∧1)"),
    ("一或零且零或一", "(1∨0) ∧ (0∨1)"),
    ("一零、零一", " 1,0 / 0,1 "),
    ("，等于零为假", " = 0（假）"),
    ("，等于一为真", " = 1（真）"),
    ("等于零为假", "= 0（假）"),
    ("等于一为真", "= 1（真）"),
    ("等于零", "= 0"),
    ("等于一", "= 1"),
    ("真值为一", "真值 = 1"),
    ("真值为零", "真值 = 0"),
    ("亮红是一", "亮红是 1"),
    ("副对角是零", "副对角是 0"),
    ("至少有一个一", "至少有一个 1"),
    ("全为一", "全为 1"),
    ("存在对且", "∃ 对 ∧"),
    ("全称对或", "∀ 对 ∨ "),
    ("二乘二", " 2×2 "),
    ("非非 p 就是 p", "¬(¬p) ≡ p"),
    ("A 且非 A", "A ∧ ¬A"),
    ("s 且非 s", "s ∧ ¬s"),
    ("非 r 或 s", "¬r ∨ s"),
    ("p 推 q", "p → q"),
    ("q 推 r", "q → r"),
    ("非 p", "¬p"),
    ("非 s", "¬s"),
    ("一、结论取反", "① 结论取反"),
    ("二、多米诺", "② 多米诺"),
    ("三、假设崩溃", "③ 假设崩溃"),
    ("题型一", "题型 1"),
    ("题型二", "题型 2"),
    ("第一步", "第1步"),
    ("第二步", "第2步"),
    ("第三步", "第3步"),
    ("第四步", "第4步"),
    ("第五步", "第5步"),
    ("第六步", "第6步"),
    ("第七步", "第7步"),
    ("第八步", "第8步"),
    ("第九步", "第9步"),
    ("九步证明表", "9步证明表"),
    ("三步铁律", "3步铁律"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("三道阶梯题", "3道阶梯题"),
    ("十秒", "10秒"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Clean spacing around math symbols & Chinese
    s = re.sub(r"([\u4e00-\u9fff])([∃∀¬\(])", r"\1 \2", s)
    s = re.sub(r"([\}01])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"(\d)\s+(步|题|道|个)", r"\1\2", s)
    s = re.sub(r"(\d)\s+(秒)(?!杀)", r"\1\2", s)
    s = re.sub(r"\s+([，。；：、！？（])", r"\1", s)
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
