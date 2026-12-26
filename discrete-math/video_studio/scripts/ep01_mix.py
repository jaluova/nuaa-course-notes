#!/usr/bin/env python3
"""
Studio-Grade 48kHz Stereo Master Mixer for Discrete Math EP01 (3:4, 1080x1440, 30fps).
Combines:
  1. MiniMax speech-2.8-hd Gentleman narration (broadcast conditioned & leveled)
  2. 2-Act 90 BPM Minimalist Editorial BGM (Warm Felt-Piano/Rhodes <-> Obsidian Lab Pulse)
  3. Verified Freesound CC0 Foley SFX locked to ep01_choreography.json
  4. Two-pass ffmpeg loudnorm (-14.0 LUFS, TP <= -1.5 dBTP) -> public/audio/ep01_soundtrack.mp3
"""
import json
import math
import re
import subprocess
import wave
from pathlib import Path
import numpy as np

PROJECT_DIR = Path("./video_studio")
TIMELINE_PATH = PROJECT_DIR / "src/data/ep01_timeline.json"
CHOREO_PATH = PROJECT_DIR / "src/data/ep01_choreography.json"
SFX_DIR = PROJECT_DIR / "public/audio/sfx"
STEMS_DIR = Path(
    "~/.gemini/antigravity/brain/1497a905-85f5-4328-87fb-9148892da370/scratch/ep01_audio/stems"
)
OUT_MP3 = PROJECT_DIR / "public/audio/ep01_soundtrack.mp3"

SR = 48000
FPS = 30
BPM = 90.0
BEAT_SEC = 60.0 / BPM


def write_wav_stereo(path: Path, left: np.ndarray, right: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    n = min(len(left), len(right))
    stereo = np.clip(np.stack([left[:n], right[:n]], axis=1), -0.999, 0.999)
    pcm = np.round(stereo * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def read_sfx_wav_mono_48k(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as wf:
        ch = wf.getnchannels()
        raw = wf.readframes(wf.getnframes())
    arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        arr = arr.reshape(-1, ch).mean(axis=1)
    return arr


def decode_mp3_voice_conditioned(mp3_path: Path) -> np.ndarray:
    af = (
        "highpass=f=75,"
        "equalizer=f=230:t=q:w=1.2:g=-1.2,"
        "equalizer=f=3200:t=q:w=1.1:g=1.8,"
        "highshelf=f=9500:g=1.0,"
        "acompressor=threshold=-20dB:ratio=2.0:attack=10:release=110:makeup=1.4"
    )
    cmd = ["ffmpeg", "-v", "error", "-i", str(mp3_path), "-af", af, "-ar", str(SR), "-ac", "1", "-f", "f32le", "pipe:1"]
    res = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(res.stdout, dtype=np.float32).copy()


def add_mono_to_stereo(L: np.ndarray, R: np.ndarray, sig: np.ndarray, start_sec: float, pan: float = 0.0) -> None:
    i0 = int(round(start_sec * SR))
    if i0 >= len(L) or i0 + len(sig) <= 0:
        return
    a = max(0, i0)
    b = min(len(L), i0 + len(sig))
    sa = a - i0
    sb = sa + (b - a)
    pan_c = max(-1.0, min(1.0, float(pan)))
    L[a:b] += sig[sa:sb] * math.sqrt(0.5 * (1.0 - pan_c))
    R[a:b] += sig[sa:sb] * math.sqrt(0.5 * (1.0 + pan_c))


def bandpass_noise(rng: np.random.Generator, n: int, low_hz: float, high_hz: float) -> np.ndarray:
    white = rng.normal(0.0, 1.0, n)
    spec = np.fft.rfft(white)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    mask = ((freqs >= low_hz) & (freqs <= high_hz)).astype(np.float32)
    win = np.hanning(9).astype(np.float32)
    mask = np.convolve(mask, win / win.sum(), mode="same")
    out = np.fft.irfft(spec * mask, n=n).astype(np.float32)
    return out / (float(np.max(np.abs(out))) + 1e-6)


def apply_fft_voice_pocket(sig: np.ndarray, center_hz: float = 1850.0, width_hz: float = 950.0, cut_db: float = -3.0) -> np.ndarray:
    n = len(sig)
    spec = np.fft.rfft(sig)
    freqs = np.fft.rfftfreq(n, 1.0 / SR)
    gauss = np.exp(-0.5 * ((freqs - center_hz) / width_hz) ** 2)
    sub_roll = np.clip((freqs - 24.0) / 14.0, 0.0, 1.0)
    gain = (10.0 ** ((cut_db * gauss) / 20.0)) * sub_roll
    return np.fft.irfft(spec * gain, n=n).astype(np.float32)


def add_warm_room_shimmer(L: np.ndarray, R: np.ndarray, wet: float = 0.14) -> tuple[np.ndarray, np.ndarray]:
    n = len(L)
    wet_L = np.zeros(n, dtype=np.float32)
    wet_R = np.zeros(n, dtype=np.float32)
    for delay_s, g, cross in [(0.023, 0.42, True), (0.037, 0.34, False), (0.059, 0.24, True), (0.083, 0.16, False)]:
        d = int(round(delay_s * SR))
        if d < n:
            if cross:
                wet_L[d:] += R[:-d] * g
                wet_R[d:] += L[:-d] * g
            else:
                wet_L[d:] += L[:-d] * g
                wet_R[d:] += R[:-d] * g
    k = np.hanning(19).astype(np.float32)
    k /= k.sum()
    return L + np.convolve(wet_L, k, mode="same") * wet, R + np.convolve(wet_R, k, mode="same") * wet


def build_narration_stem(timeline: dict, total_samples: int) -> np.ndarray:
    vo = np.zeros(total_samples, dtype=np.float32)
    target_active_rms = 10.0 ** (-17.5 / 20.0)
    for sc in timeline["scenes"]:
        clip = decode_mp3_voice_conditioned(Path(sc["audioPath"]))
        clip_peak = float(np.max(np.abs(clip))) + 1e-9
        active = clip[np.abs(clip) > clip_peak * 0.025]
        active_rms = float(np.sqrt(np.mean(active ** 2))) if len(active) > 0 else float(np.sqrt(np.mean(clip ** 2)))
        gain = max(0.65, min(2.4, target_active_rms / (active_rms + 1e-9)))
        clip *= gain
        fi = min(len(clip), int(SR * 0.003))
        fo = min(len(clip), int(SR * 0.016))
        if fi > 1:
            clip[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
        if fo > 1:
            clip[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
        start_sec = (sc["startFrame"] + sc["audioOffsetFrames"]) / FPS
        i0 = int(round(start_sec * SR))
        a, b = max(0, i0), min(total_samples, i0 + len(clip))
        if b > a:
            vo[a:b] += clip[: b - a]
    vo_peak = float(np.max(np.abs(vo))) + 1e-9
    if vo_peak > 0.78:
        vo *= 0.78 / vo_peak
    return vo


def compute_voice_duck_envelope(vo_mono: np.ndarray, duck_floor: float = 0.42) -> np.ndarray:
    block = 96
    n = len(vo_mono)
    nb = (n + block - 1) // block
    padded = np.pad(vo_mono, (0, nb * block - n))
    rms_blocks = np.sqrt(np.mean(padded.reshape(nb, block) ** 2, axis=1))
    lookahead = 9
    rms_drive = np.maximum(rms_blocks, np.concatenate([rms_blocks[lookahead:], np.zeros(lookahead, dtype=np.float32)]))
    env = np.zeros(nb, dtype=np.float32)
    a_att, a_rel, cur = math.exp(-0.002 / 0.032), math.exp(-0.002 / 0.270), 0.0
    for i in range(nb):
        x = float(rms_drive[i])
        cur = (a_att * cur + (1.0 - a_att) * x) if x > cur else (a_rel * cur + (1.0 - a_rel) * x)
        env[i] = cur
    activity = np.clip((env - 0.008) / 0.052, 0.0, 1.0)
    activity = activity * activity * (3.0 - 2.0 * activity)
    gain_blocks = 1.0 - (1.0 - duck_floor) * activity
    sk = np.hanning(25).astype(np.float32)
    sk /= sk.sum()
    gain_blocks = np.convolve(gain_blocks, sk, mode="same")
    return np.interp(np.linspace(0, nb - 1, n, dtype=np.float32), np.arange(nb, dtype=np.float32), gain_blocks).astype(np.float32)


def felt_piano_note(freq: float, dur: float, amp: float, rng: np.random.Generator) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    att = np.minimum(1.0, t / 0.018) ** 1.3
    sig = (
        0.74 * np.sin(2.0 * np.pi * freq * t) * att * np.exp(-t * 0.95)
        + 0.14 * np.sin(2.0 * np.pi * (freq * 1.0014) * t + 0.3) * att * np.exp(-t * 0.95)
        + 0.16 * np.sin(2.0 * np.pi * (freq * 2.0) * t) * att * np.exp(-t * 2.2)
    )
    hn = min(n, int(SR * 0.024))
    sig[:hn] += bandpass_noise(rng, hn, 180, 620) * np.exp(-t[:hn] * 130.0) * 0.05
    fo = min(n, int(SR * 0.045))
    if fo > 1:
        sig[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
    return (sig * amp).astype(np.float32)


def rhodes_note(freq: float, dur: float, amp: float) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    att = np.minimum(1.0, t / 0.010)
    sig = (
        np.sin(2.0 * np.pi * freq * t) * np.exp(-t * 2.2) * 0.82
        + np.sin(2.0 * np.pi * (freq * 2.0) * t) * np.exp(-t * 4.0) * 0.15
        + np.sin(2.0 * np.pi * (freq * 4.0) * t) * np.exp(-t * 24.0) * 0.07
    ) * att
    fo = min(n, int(SR * 0.030))
    if fo > 1:
        sig[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
    return (sig * amp).astype(np.float32)


def analog_sub_bass(freq: float, dur: float, amp: float) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False, dtype=np.float32)
    att = np.minimum(1.0, t / 0.007)
    sig = (
        0.78 * np.sin(2.0 * np.pi * freq * t) * att * np.exp(-t * 7.0)
        + 0.25 * np.sin(2.0 * np.pi * (freq * 2.0) * t) * att * np.exp(-t * 16.0)
    )
    fo = min(n, int(SR * 0.018))
    if fo > 1:
        sig[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
    return (sig * amp).astype(np.float32)


def build_bgm_stem(total_samples: int, vo_mono: np.ndarray, lab_ranges_frames: list, final_hold_frame: int) -> tuple[np.ndarray, np.ndarray]:
    rng = np.random.default_rng(20261211)
    paper_L = np.zeros(total_samples, dtype=np.float32)
    paper_R = np.zeros(total_samples, dtype=np.float32)
    lab_L = np.zeros(total_samples, dtype=np.float32)
    lab_R = np.zeros(total_samples, dtype=np.float32)

    # Warm Paper progression (Cmaj9 -> Am9 -> Fmaj7 -> G6)
    chords = [
        [261.63, 329.63, 392.00, 493.88, 587.33],
        [220.00, 261.63, 329.63, 392.00, 493.88],
        [174.61, 261.63, 329.63, 349.23, 440.00],
        [196.00, 246.94, 329.63, 392.00, 440.00],
    ]
    bass_roots = [130.81, 110.00, 87.31, 98.00]
    lab_roots = [65.41, 55.00, 58.27, 65.41]

    bar_sec = BEAT_SEC * 4.0
    total_sec = total_samples / SR
    n_bars = int(math.ceil(total_sec / bar_sec))

    # Crisp subtle hi-hat tick for Lab groove
    ht = np.linspace(0.0, 0.045, int(SR * 0.045), endpoint=False, dtype=np.float32)
    hihat = bandpass_noise(rng, len(ht), 6500, 12500) * np.exp(-ht * 72.0) * 0.042

    for bar in range(n_bars):
        t_bar = bar * bar_sec
        if t_bar >= (final_hold_frame / FPS):
            break
        ci = bar % len(chords)
        chord = chords[ci]
        # Felt piano chord on beat 1
        for k, freq in enumerate(chord):
            note = felt_piano_note(freq, bar_sec * 0.96, 0.044, rng)
            add_mono_to_stereo(paper_L, paper_R, note, t_bar + k * 0.018, pan=-0.22 + k * 0.11)
        # Soft bass root
        add_mono_to_stereo(paper_L, paper_R, felt_piano_note(bass_roots[ci], bar_sec * 0.92, 0.055, rng), t_bar, pan=0.0)
        # Gentle Rhodes eighth arpeggio on beats 2, 3, 4
        for step, ni in [(1.0, 1), (2.0, 2), (2.5, 3), (3.5, 4)]:
            t_note = t_bar + step * BEAT_SEC
            if t_note < (final_hold_frame / FPS):
                add_mono_to_stereo(paper_L, paper_R, rhodes_note(chord[ni], BEAT_SEC * 0.85, 0.024), t_note, pan=0.18 if step % 2 else -0.18)

        # Obsidian Lab restrained analytical pulse
        root = lab_roots[ci]
        for beat in range(4):
            tb = t_bar + beat * BEAT_SEC
            if tb >= (final_hold_frame / FPS):
                break
            add_mono_to_stereo(lab_L, lab_R, analog_sub_bass(root if beat in (0, 2) else root * 1.5, BEAT_SEC * 0.45, 0.088), tb, pan=0.0)
            add_mono_to_stereo(lab_L, lab_R, hihat, tb + 0.5 * BEAT_SEC, pan=0.14 if beat % 2 else -0.14)
            if beat in (1, 3):
                add_mono_to_stereo(lab_L, lab_R, rhodes_note(chord[beat % 3] * 0.5, BEAT_SEC * 0.5, 0.022), tb, pan=-0.12 if beat == 1 else 0.12)

    paper_L, paper_R = add_warm_room_shimmer(paper_L, paper_R, wet=0.15)

    # Smooth Paper <-> Lab crossfade mask
    mask = np.zeros(total_samples, dtype=np.float32)
    for f0, f1 in lab_ranges_frames:
        a = int(round((f0 / FPS) * SR))
        b = int(round((f1 / FPS) * SR))
        mask[max(0, a) : min(total_samples, b)] = 1.0
    win_n = int(SR * 0.40) | 1
    ker = np.hanning(win_n).astype(np.float32)
    ker /= ker.sum()
    mask = np.convolve(mask, ker, mode="same").astype(np.float32)

    bgm_L = paper_L * (1.0 - mask) + lab_L * mask
    bgm_R = paper_R * (1.0 - mask) + lab_R * mask

    bgm_L = apply_fft_voice_pocket(bgm_L)
    bgm_R = apply_fft_voice_pocket(bgm_R)

    bgm_gain = 1.28
    bgm_L *= bgm_gain
    bgm_R *= bgm_gain

    duck = compute_voice_duck_envelope(vo_mono, duck_floor=0.40)
    bgm_L *= duck
    bgm_R *= duck

    fi = int(SR * 0.25)
    bgm_L[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32) ** 1.3
    bgm_R[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32) ** 1.3

    # Graceful fade to pure silence before the frozen hold tail
    f_fade_start = int(round(((final_hold_frame - 66) / FPS) * SR))
    f_full_zero = int(round(((final_hold_frame + 12) / FPS) * SR))
    fade_env = np.ones(total_samples, dtype=np.float32)
    n1 = max(1, f_full_zero - f_fade_start)
    u = np.linspace(0.0, 1.0, n1, dtype=np.float32)
    fade_env[f_fade_start:f_full_zero] = (0.5 * (1.0 + np.cos(np.pi * u))) ** 1.5
    fade_env[f_full_zero:] = 0.0
    bgm_L *= fade_env
    bgm_R *= fade_env
    return bgm_L, bgm_R


def build_sfx_stem(choreo: dict, total_samples: int, vo_mono: np.ndarray, final_hold_frame: int) -> tuple[np.ndarray, np.ndarray]:
    clips = {}
    for wav_path in SFX_DIR.glob("*.wav"):
        clips[wav_path.stem] = read_sfx_wav_mono_48k(wav_path)
    sfx_L = np.zeros(total_samples, dtype=np.float32)
    sfx_R = np.zeros(total_samples, dtype=np.float32)
    for idx, ev in enumerate(choreo["audioEventMap"]):
        sig = clips[ev["sfxId"]].copy()
        vol = float(ev["vol"]) * 1.35
        if ev["sfxId"] in ("keystroke", "mech_tick"):
            vol *= 1.0 + 0.03 * math.sin(idx * 2.17)
        add_mono_to_stereo(sfx_L, sfx_R, sig * vol, int(ev["globalFrame"]) / FPS, pan=float(ev["pan"]))
    subtle_duck = compute_voice_duck_envelope(vo_mono, duck_floor=0.88)
    sfx_L *= subtle_duck
    sfx_R *= subtle_duck
    cut_end = int(round(((final_hold_frame + 4) / FPS) * SR))
    sfx_L[cut_end:] = 0.0
    sfx_R[cut_end:] = 0.0
    return sfx_L, sfx_R


def master_two_pass_loudnorm(raw_wav: Path, out_mp3: Path, exact_duration_sec: float) -> None:
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    p1 = subprocess.run(
        ["ffmpeg", "-y", "-i", str(raw_wav), "-af", "loudnorm=I=-14.0:TP=-1.9:LRA=8:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    stats = json.loads(m.group(0))
    ln_filter = (
        f"loudnorm=I=-14.0:TP=-1.9:LRA=8:linear=true:"
        f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}"
    )
    master_wav = STEMS_DIR / "ep01_master.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(raw_wav),
         "-af", f"{ln_filter},aresample=48000,apad,atrim=0:{exact_duration_sec:.6f}",
         "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(master_wav)],
        check=True,
    )
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(master_wav),
         "-ar", str(SR), "-ac", "2", "-c:a", "libmp3lame", "-b:a", "256k", str(out_mp3)],
        check=True,
    )


def main() -> None:
    timeline = json.loads(TIMELINE_PATH.read_text(encoding="utf-8"))
    choreo = json.loads(CHOREO_PATH.read_text(encoding="utf-8"))
    total_frames = int(timeline["totalFrames"])
    total_sec = total_frames / FPS
    total_samples = int(round(total_sec * SR))
    final_hold_frame = int(choreo["finalHoldGlobalFrame"])

    STEMS_DIR.mkdir(parents=True, exist_ok=True)
    vo_mono = build_narration_stem(timeline, total_samples)
    bgm_L, bgm_R = build_bgm_stem(total_samples, vo_mono, choreo["labRangesFrames"], final_hold_frame)
    sfx_L, sfx_R = build_sfx_stem(choreo, total_samples, vo_mono, final_hold_frame)

    mix_L = vo_mono + bgm_L + sfx_L
    mix_R = vo_mono + bgm_R + sfx_R
    raw_peak = float(max(np.max(np.abs(mix_L)), np.max(np.abs(mix_R))))
    if raw_peak > 0.88:
        mix_L = np.tanh(mix_L / raw_peak * 0.92) * 0.88
        mix_R = np.tanh(mix_R / raw_peak * 0.92) * 0.88
    raw_wav = STEMS_DIR / "ep01_mix_raw.wav"
    write_wav_stereo(raw_wav, mix_L, mix_R)
    master_two_pass_loudnorm(raw_wav, OUT_MP3, total_sec)

    p = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(OUT_MP3), "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    m_i = re.search(r"I:\s*([-\d.]+)\s*LUFS", p.stderr)
    m_tp = re.search(r"Peak:\s*([-\d.]+)\s*dBFS", p.stderr)
    print(f"[MIX DONE] {OUT_MP3} | {total_frames}f ({total_sec:.2f}s) | I={m_i.group(1) if m_i else '?'} LUFS | TP={m_tp.group(1) if m_tp else '?'} dBTP")


if __name__ == "__main__":
    main()
