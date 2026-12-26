#!/usr/bin/env python3
"""
Audio & Timeline builder for Discrete Math EP11:
《格的代数证明与有限布尔代数同构》 (3:4, 1080x1440, 30fps).
Uses MiniMax Domestic TTS (speech-2.8-hd, Chinese (Mandarin)_Gentleman, speed=1.00, pitch=0).
Intermediate audio & subtitle files are stored in /tmp/lisan_ep11_audio/.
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
SCRATCH_DIR = Path("/tmp/lisan_ep11_audio")
TIMELINE_OUT = PROJECT_DIR / "src/data/ep11_timeline.json"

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
        "看完哈斯图会判格，其实只打完半场！<#0.18#>期末压轴大题真正卡死人的，是两道硬骨头：格的抽象不等式证明，和有限布尔代数同构与子布尔代数检验。<#0.18#>别怕，这两道题其实只有两个固定动作：两头夹逼，和质因数开关！",
    ),
    (
        "s02_order_key",
        "动作一钥匙：两头夹逼。<#0.14#>格里三句等价式：a 小于等于 b，等价于 a 交 b 得 a，或 a 并 b 得 b；谁小下界留谁，谁大上界留谁！<#0.16#>由此得两条夹逼法：<#0.12#>往下夹：证 x 小于等于 y 交 z，只需证 x 小于等于 y 且 x 小于等于 z，因 y 交 z 是最大下界！<#0.14#>往上顶：证 x 并 y 小于等于 z，只需证 x 小于等于 z 且 y 小于等于 z，因 x 并 y 是最小上界！",
    ),
    (
        "s03_ineq_proof",
        "题型一，手写两道满分证明。<#0.14#>例一 A 保序性：已知 a 小于等于 b，c 小于等于 d，证 a 交 c 小于等于 b 交 d。<#0.14#>右边是交，用往下夹拆两行：<#0.12#>下界定义有 a 交 c 小于等于 a，传递得它小于等于 b；<#0.12#>同理 a 交 c 小于等于 c，传递得小于等于 d。<#0.12#>套往下夹直接得证，并运算对偶同理。<#0.16#>例一 B 分配不等式：证 a 交 b 并上 a 交 c，小于等于 a 交上 b 并 c。<#0.14#>左边是并，用往上顶拆两半：<#0.12#>因 a 小于等于 a，b 小于等于 b 并 c，套保序性秒得 a 交 b 小于等于右式；<#0.12#>同理 a 交 c 也小于等于右式。<#0.12#>套往上顶合并收笔！遇模不等式也是同套夹逼！",
    ),
    (
        "s04_iso_cube",
        "动作二，题型二：有限布尔代数同构。<#0.14#>看整除格 S 三十，三十等于二乘三乘五，共八个因子，交是最大公约数，并是最小公倍数，补元三十除以 x。<#0.16#>把二、三、五看成 a、b、c 三个开关，画三阶立方体：<#0.12#>底下一全关对应空集；二、三、五各开一灯；六、十、十五各开两灯；顶上三十全开对应全集 a b c。<#0.16#>三行证明必保运算：<#0.12#>一双射：唯一素因数分解保证八对八一一对应；<#0.12#>二保交并：公约数留共有开关对应交集，公倍数合并开关对应并集；<#0.12#>三保补：三十除以 x 反拨开关对应补集！<#0.14#>凡 k 个不同质数之积，全用此表秒写同构！",
    ),
    (
        "s05_sub_bool",
        "避坑：子布尔代数三项体检。<#0.12#>看 S 三十的两个四元子集：<#0.12#>B 一含一、二、十五、三十：首尾一和三十在，二与十五互补，交并全在内，打勾，是！<#0.14#>B 二含一、二、三、三十：虽也四个数，但二并三等于六出界，二补元十五也不在内，打叉！<#0.12#>三查清单：查零一与二的 k 次方、查补元成对、查交并封闭！",
    ),
    (
        "s06_quiz",
        "结尾三道阶梯题趁热练手。<#0.16#>第一题十秒求补元并体检子布尔代数，第二题用夹逼法证对偶分配不等式，第三题把开关表迁移到 S 一百零五。<#0.18#>现在截屏试算，完整解答放评论区！",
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


def run_tts(force: bool = False, only: set[str] | None = None):
    SCRATCH_DIR.mkdir(parents=True, exist_ok=True)
    targets = [(sid, txt) for sid, txt in SCENES if not only or sid in only]
    with ThreadPoolExecutor(max_workers=4) as ex:
        futs = [ex.submit(synthesize_scene, sid, txt, force) for sid, txt in targets]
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
    # Longest compound math phrases first
    ("a 交 b 并上 a 交 c", "(a ∧ b) ∨ (a ∧ c)"),
    ("a 交上 b 并 c", "a ∧ (b ∨ c)"),
    ("a 交 c 小于等于 b 交 d", "a ∧ c ≼ b ∧ d"),
    ("a 交 c 小于等于 a", "a ∧ c ≼ a"),
    ("a 交 c 小于等于 b", "a ∧ c ≼ b"),
    ("a 交 c 小于等于 c", "a ∧ c ≼ c"),
    ("a 交 c 小于等于 d", "a ∧ c ≼ d"),
    ("a 交 b 小于等于右式", "a ∧ b ≼ 右式"),
    ("a 交 c 也小于等于右式", "a ∧ c 也 ≼ 右式"),
    ("b 小于等于 b 并 c", "b ≼ b ∨ c"),
    ("x 小于等于 y 交 z", "x ≼ y ∧ z"),
    ("x 并 y 小于等于 z", "x ∨ y ≼ z"),
    ("x 小于等于 y", "x ≼ y"),
    ("x 小于等于 z", "x ≼ z"),
    ("y 小于等于 z", "y ≼ z"),
    ("a 交 b 得 a", "a ∧ b = a"),
    ("a 并 b 得 b", "a ∨ b = b"),
    ("a 小于等于 b", "a ≼ b"),
    ("a 小于等于 a", "a ≼ a"),
    ("c 小于等于 d", "c ≼ d"),
    ("y 交 z", "y ∧ z"),
    ("x 并 y", "x ∨ y"),
    ("小于等于", "≼"),
    ("S 一百零五", "S₁₀₅"),
    ("S 三十", "S₃₀"),
    ("三十等于二乘三乘五", "30 = 2 × 3 × 5"),
    ("三十除以 x", "30/x"),
    ("全集 a b c", "全集 {a, b, c}"),
    ("把二、三、五看成 a、b、c 三个开关", "把 2、3、5 看成 a、b、c 3个开关"),
    ("底下一全关", "底下 1 全关"),
    ("二、三、五各开一灯", "2、3、5 各开一灯"),
    ("六、十、十五各开两灯", "6、10、15 各开两灯"),
    ("顶上三十全开", "顶上 30 全开"),
    ("八个因子", "8个因子"),
    ("八对八", " 8 对 8"),
    ("三阶立方体", "3阶立方体"),
    ("B 一含一、二、十五、三十", "B₁ = {1, 2, 15, 30}"),
    ("B 二含一、二、三、三十", "B₂ = {1, 2, 3, 30}"),
    ("首尾一和三十在", "首尾 1 和 30 在"),
    ("二与十五互补", "2 与 15 互补"),
    ("二并三等于六", "2 ∨ 3 = 6"),
    ("二补元十五", "2 的补元 15"),
    ("查零一与二的 k 次方", "查 0, 1 与 2^k"),
    ("两个四元子集", "2个四元子集"),
    ("四个数", "4个数"),
    ("例一 A", "例1A"),
    ("例一 B", "例1B"),
    ("动作一", "动作1"),
    ("动作二", "动作2"),
    ("题型一", "题型1"),
    ("题型二", "题型2"),
    ("第一题", "第1题"),
    ("第二题", "第2题"),
    ("第三题", "第3题"),
    ("十秒", "10秒"),
    ("一双射：", "① 双射："),
    ("二保交并：", "② 保交并："),
    ("三保补：", "③ 保补："),
    ("三项体检", "3项体检"),
    ("三查清单", "3查清单"),
    ("三道阶梯题", "3道阶梯题"),
    ("三行证明", "3行证明"),
    ("两道满分证明", "2道满分证明"),
    ("两个固定动作", "2个固定动作"),
    ("两条夹逼法", "2条夹逼法"),
    ("两道硬骨头", "2道硬骨头"),
    ("三句等价式", "3句等价式"),
]


def normalize_display_text(text: str) -> str:
    s = text.strip()
    for src, dst in DISPLAY_REPLACEMENTS:
        s = s.replace(src, dst)
    # Clean spacing around math symbols & tokens
    s = re.sub(r"([0-9A-Za-z₀₁₂₃₄₅₆₇₈₉}k])([\u4e00-\u9fff])", r"\1 \2", s)
    s = re.sub(r"([\u4e00-\u9fff])([A-Za-z≼∧∨{])", r"\1 \2", s)
    s = re.sub(r"(补元|但|且)(\d)", r"\1 \2", s)
    # Undo spaces inside standard Chinese+digit labels
    s = re.sub(r"(\d)\s+(个|条|行|块|题|道|秒|项|查|阶|句|次)", r"\1\2", s)
    s = re.sub(r"(第|动作|题型|例)\s+(\d)", r"\1\2", s)
    s = re.sub(r"例1\s+([AB])", r"例1\1", s)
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
    ap.add_argument("--only", nargs="*", default=None)
    args = ap.parse_args()
    if args.cmd in ("all", "tts"):
        run_tts(force=args.force, only=set(args.only) if args.only else None)
    if args.cmd in ("all", "timeline"):
        build_timeline()


if __name__ == "__main__":
    main()
