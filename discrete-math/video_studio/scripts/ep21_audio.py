#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP21:
有限群子群、元素阶与代数同态/同构证明 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep21_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep21_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep21_timeline.json"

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
        "代数系统最后三块高频考点：<#0.14#>有限群找子群总漏掉某个；同态、单满同态、同构总混淆；证满同态保单位元总忘写为何必须满射。<#0.14#>今天一次收官！",
    ),
    (
        "s02_order_subgroups",
        "题型一，有限群运算表、元素阶与拉格朗日找子群。<#0.12#>看模十乘法群 Z 十星，元素一、三、七、九。填四乘四表：单位元是一，三乘七模十得一，故三、七互逆，九自逆。<#0.12#>元素阶，即反复自乘首次回一的步数：一的阶是一；九平方八十一模十得一，阶是二；三经三、九、七、一，阶是四；七也是四。<#0.12#>拉格朗日找子群：群阶为四，子群阶必整除四，仅一、二、四。<#0.12#>一和四得平凡子群单元素一与整群；二阶子群含一配二阶元，只有九，验九乘九得一，三子群全收！",
    ),
    (
        "s03_group_laws",
        "顺手收下群公理两行必考证明，考场照抄。<#0.14#>一是穿脱鞋定理：a 星 b 的逆等于 b 逆星 a 逆。<#0.14#>直觉很简单：先穿袜再穿鞋，脱时必须先脱鞋再脱袜！<#0.14#>一行证毕：用结合律先把中间 b 与 b 逆消成 e，再消 a 得 e，对称方向同理！<#0.14#>二是左消去律：a 星 b 等于 a 星 c，两边左乘 a 逆，结合律立刻约掉 a，得 b 等于 c！",
    ),
    (
        "s04_homo_types",
        "题型二，同态四级辨析，盯紧一式：f 括号 a 星 b 等于 f a 圈 f b，人话就是先算再映等于先映再算！<#0.12#>满足即同态；加单射是单同态，加满射是满同态，既单又满即同构。<#0.12#>例 A：实数加到正实数乘，f x 等于 e 的 x 次方。<#0.12#>e 的 x 加 y 次方等于 e 的 x 次方乘 e 的 y 次方，保运算；单调递增单射，值域全正实数满射，同构！<#0.12#>例 B：整数加到模三加，g k 等于 k 模三。保运算且覆盖零、一、二满射，但 g 零等于 g 三非单射，仅满同态！",
    ),
    (
        "s05_onto_proof",
        "题型三，满同态保单位元与保逆元证明。<#0.12#>设 f 是 A 到 B 满同态，e A 是 A 单位元，证 f e A 等于 e B。<#0.12#>任取 b 属于 B；由满射性，存在 a 属于 A 使 f a 等于 b。<#0.12#>算 b 圈 f e A 等于 f a 圈 f e A，合并得 f 括号 a 星 e A，等于 f a 即 b，左乘同理！<#0.12#>为何必须满射？若不满射，像集外局外人 b 零无原像，f e A 管不到整个 B！<#0.12#>一行顺推保逆元：f a 圈 f a 逆等于 f e A 等于 e B，故 f a 逆等于 f a 的逆！",
    ),
    (
        "s06_quiz",
        "最后三道阶梯自测题。<#0.14#>第一题十秒写模六加法群中二和三的阶；第二题用拉格朗日找模六全部子群；第三题判整数映到偶数的二 k 属哪一级同态。<#0.14#>现在截屏试算，解析见评论区！",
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
    ("f 括号 a 星 b 等于 f a 圈 f b", "f(a * b) = f(a) ∘ f(b)"),
    ("f 括号 a 星 e A", "f(a * e_A)"),
    ("f a 圈 f a 逆等于 f e A 等于 e B", "f(a) ∘ f(a⁻¹) = f(e_A) = e_B"),
    ("f a 逆等于 f a 的逆", "f(a⁻¹) = [f(a)]⁻¹"),
    ("b 圈 f e A 等于 f a 圈 f e A", "b ∘ f(e_A) = f(a) ∘ f(e_A)"),
    ("b 圈 f e A", "b ∘ f(e_A)"),
    ("f a 圈 f e A", "f(a) ∘ f(e_A)"),
    ("f e A 等于 e B", "f(e_A) = e_B"),
    ("f e A", "f(e_A)"),
    ("f a 等于 b", "f(a) = b"),
    ("f a", "f(a)"),
    ("e A", "e_A"),
    ("e B", "e_B"),
    ("b 零", "b₀"),
    ("b 属于 B", "b ∈ B"),
    ("a 属于 A", "a ∈ A"),
    ("e 的 x 加 y 次方等于 e 的 x 次方乘 e 的 y 次方", "e^(x+y) = e^x · e^y"),
    ("f x 等于 e 的 x 次方", "f(x) = e^x"),
    ("g 零等于 g 三", "g(0) = g(3)"),
    ("g k 等于 k 模三", "g(k) = k mod 3"),
    ("a 星 b 的逆等于 b 逆星 a 逆", "(a * b)⁻¹ = b⁻¹ * a⁻¹"),
    ("b 与 b 逆", "b 与 b⁻¹"),
    ("左乘 a 逆", "左乘 a⁻¹"),
    ("a 星 b 等于 a 星 c", "a * b = a * c"),
    ("a 星 b", "a * b"),
    ("b 等于 c", "b = c"),
    ("模十乘法群 Z 十星", "模 10 乘法群 ℤ₁₀*"),
    ("元素一、三、七、九", "元素 {1, 3, 7, 9}"),
    ("填四乘四表", "填 4×4 运算表"),
    ("三乘七模十得一", "3×7 ≡ 1 (mod 10)"),
    ("三、七互逆", "3 与 7 互逆"),
    ("九自逆", "9 自逆"),
    ("单位元是一", "单位元是 1"),
    ("首次回一", "首次回 1"),
    ("一的阶是一", "|1| = 1"),
    ("九平方八十一模十得一", "9² = 81 ≡ 1 (mod 10)"),
    ("阶是二", "阶是 2"),
    ("三经三、九、七、一", "3 经 3, 9, 7, 1"),
    ("阶是四", "阶是 4"),
    ("七也是四", "|7| = 4"),
    ("群阶为四", "|G| = 4"),
    ("必整除四", "必整除 4"),
    ("仅一、二、四", "仅 1, 2, 4"),
    ("一和四得平凡子群单元素一与整群", "1 和 4 得平凡子群 {1} 与 ℤ₁₀*"),
    ("二阶子群含一配二阶元，只有九", "2阶子群含 1 配 2阶元，只有 9"),
    ("验九乘九得一", "验 9⊗9 = 1"),
    ("三子群全收", "3 个子群全收"),
    ("覆盖零、一、二", "覆盖 {0, 1, 2} "),
    ("模三加", "模 3 加法"),
    ("第一题十秒写模六加法群中二和三的阶", "第1题 10秒写 ℤ₆ 中 2 和 3 的阶"),
    ("第二题用拉格朗日找模六全部子群", "第2题用拉格朗日找 ℤ₆ 全部子群"),
    ("第三题判整数映到偶数的二 k 属哪一级同态", "第3题判整数映到偶数的 2k 属哪一级同态"),
    ("题型一", "题型1"),
    ("题型二", "题型2"),
    ("题型三", "题型3"),
    ("三块高频考点", "3块高频考点"),
    ("两行必考证明", "2行必考证明"),
    ("同态四级辨析", "同态4级辨析"),
    ("三道阶梯自测题", "3道阶梯自测题"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Clean spacing
    s = re.sub(r"([0-9A-Za-z⁻¹₀\)\}])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-zℤ0-9\{])", r"\1 \2", s)
    s = re.sub(r"(\d)\s+(级|步|题|道|秒|个|块|行|条|阶)", r"\1\2", s)
    s = re.sub(r"(第|题型|全部|最后|共)\s+(\d)", r"\1\2", s)
    s = re.sub(r"(同态|公理|阶梯)\s+(\d)", r"\1\2", s)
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
        if visual_cjk_len(normalize_display_text(p)) > 22.0 and "、" in p:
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
