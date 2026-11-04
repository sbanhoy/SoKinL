#!/usr/bin/env python3
"""Build the 600.000 s stereo master mix (CONTRACTS §3.4).

    voice (timeline placement) + music bed (manual ducking) + SFX cues
    -> premix float32 -> loudnorm 2-pass -> assets/audio/mix/master.wav
       48 kHz stereo, exactly 600.000 s, -16 LUFS +/-1, TP <= -1.5 dBTP.

Ducking is done by hand (no sidechain plugin): music sits 18 dB under the
voice while someone speaks and comes up to 10 dB under the voice in the gaps,
with soft transitions (pre-duck 0.30 s, release 0.55 s, 0.35 s smoothing).

Also writes out/loudness.txt (loudnorm print_format json, pass 1 + final) and
assets/audio/mix/master-meta.json (real measured stem levels).

Usage:
    ~/.agentvid/py/bin/python3 scripts/audio/mix-master.py
    # dry run on the draft timeline:
    ~/.agentvid/py/bin/python3 scripts/audio/mix-master.py \
        --timeline data/timeline.draft.json --voice-dir assets/audio/voice/draft \
        --out assets/audio/mix/master.draft.wav --loudness-out out/loudness.draft.txt
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
import time
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import oaconvolve

ROOT = Path(__file__).resolve().parents[2]
SR = 48000
TARGET_SECONDS = 600.0
TARGET_SAMPLES = int(TARGET_SECONDS * SR)
TARGET_LUFS = -16.0
TARGET_TP = -1.7          # spec <= -1.5; keep 0.2 dB margin (Lead request)
TARGET_LRA = 11.0
FFMPEG = "/opt/homebrew/bin/ffmpeg"
FFPROBE = "/opt/homebrew/bin/ffprobe"

# mix targets, relative to the voice speech level
# measured on the master the music bed reads ~3 dB quieter than the nominal target
# (the bed has quiet intro/outro passages), so aim slightly hot to land at 18 dB.
MUSIC_UNDER_VOICE_DB = 15.0      # brief: music ends up 16-20 dB below the voice
MUSIC_IN_GAPS_DB = 7.0           # brief: music ends up ~-10 dB in speech-free passages
VOICE_SPEECH_RMS_DB = -20.0      # premix voice anchor (loudnorm fixes the rest)


def log(msg: str) -> None:
    print(f"[{time.strftime('%H:%M:%S')}] {msg}", flush=True)


def db(x: float) -> float:
    return 20.0 * math.log10(max(x, 1e-12))


def gain(dbv: float) -> float:
    return 10.0 ** (dbv / 20.0)


def rms(x: np.ndarray) -> float:
    return float(np.sqrt(np.mean(np.square(x, dtype=np.float64)) + 1e-20))


def rms_db(x: np.ndarray) -> float:
    return db(rms(x))


def read_wav(path: Path) -> tuple[np.ndarray, int]:
    sr, data = wavfile.read(str(path))
    if data.dtype == np.int16:
        data = data.astype(np.float32) / 32768.0
    elif data.dtype == np.int32:
        data = data.astype(np.float32) / 2147483648.0
    else:
        data = data.astype(np.float32)
    if data.ndim == 1:
        data = np.stack([data, data], axis=1)
    return data, sr


def to_stereo(x: np.ndarray) -> np.ndarray:
    if x.ndim == 1:
        return np.stack([x, x], axis=1)
    if x.shape[1] == 1:
        return np.repeat(x, 2, axis=1)
    return x[:, :2]


def write_wav_float(path: Path, x: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(str(path), SR, np.ascontiguousarray(x.astype(np.float32)))


def ffprobe_duration(path: Path) -> float:
    r = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration",
                        "-of", "json", str(path)], capture_output=True, text=True)
    return float(json.loads(r.stdout)["format"]["duration"])


def loudnorm_json(path: Path) -> dict:
    r = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-i", str(path),
                        "-af", f"loudnorm=I={TARGET_LUFS}:TP={TARGET_TP}:LRA={TARGET_LRA}:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True)
    txt = r.stderr
    start, end = txt.rfind("{"), txt.rfind("}")
    if start < 0 or end <= start:
        raise RuntimeError(f"loudnorm analysis failed for {path}")
    return json.loads(txt[start:end + 1])


def smooth_envelope(target_db: np.ndarray, window_sec: float = 0.35) -> np.ndarray:
    """Average the (dB) gain target with a Hann window to avoid steps."""
    n = int(window_sec * SR)
    if n < 3:
        return target_db
    win = np.hanning(n)
    win /= win.sum()
    return oaconvolve(target_db, win.astype(np.float32), mode="same")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--timeline", type=Path, default=ROOT / "data/timeline.json")
    ap.add_argument("--voice-dir", type=Path, default=ROOT / "assets/audio/voice")
    ap.add_argument("--music", type=Path, default=ROOT / "assets/audio/music/bgm.wav")
    ap.add_argument("--out", type=Path, default=ROOT / "assets/audio/mix/master.wav")
    ap.add_argument("--loudness-out", type=Path, default=ROOT / "out/loudness.txt")
    ap.add_argument("--keep-premix", action="store_true")
    args = ap.parse_args()

    t0 = time.time()
    timeline = json.loads(args.timeline.read_text(encoding="utf8"))
    fps = float(timeline.get("fps", FPS := 30))
    frames_per_sample = fps / SR
    total_frames = int(timeline.get("totalFrames", 18000))
    expected_samples = int(round(total_frames / fps * SR))
    if expected_samples != TARGET_SAMPLES:
        raise SystemExit(f"timeline does not sum to 600.000 s ({expected_samples} samples)")

    # ---- voice ------------------------------------------------------------
    voice = np.zeros(TARGET_SAMPLES, dtype=np.float32)
    intervals: list[tuple[int, int]] = []
    seg_meta = []
    for seg in timeline["segments"]:
        audio_file = seg.get("audioFile")
        if not audio_file:
            continue
        path = ROOT / audio_file
        if not path.exists():
            # tolerate a draft timeline that points at the master voice dir
            alt = args.voice_dir / Path(audio_file).name
            if alt.exists():
                path = alt
            else:
                raise SystemExit(f"missing segment voice file {path}")
        chunks, sr = read_wav(path)
        if sr != SR:
            raise SystemExit(f"{path}: {sr} Hz, expected {SR}")
        mono = chunks.mean(axis=1).astype(np.float32)
        start = int(round((seg["startFrame"] + seg.get("leadFrames", 0)) / fps * SR))
        end = min(TARGET_SAMPLES, start + mono.size)
        if start >= TARGET_SAMPLES:
            continue
        voice[start:end] += mono[: end - start]
        intervals.append((start, end))
        seg_meta.append({"id": seg["id"], "startSec": round(start / SR, 3),
                         "endSec": round(end / SR, 3), "durationSec": round((end - start) / SR, 3)})
    if not intervals:
        raise SystemExit("timeline has no voiced segments")
    speech = np.zeros(TARGET_SAMPLES, dtype=bool)
    for a, b in intervals:
        speech[a:b] = True
    v_rms = rms_db(voice[speech])
    voice_gain = gain(VOICE_SPEECH_RMS_DB - v_rms)
    voice *= voice_gain
    log(f"voice: {len(intervals)} segments, speech {speech.mean() * 100:.1f}% of the film, "
        f"raw {v_rms:.1f} dB RMS -> gain {db(voice_gain):+.1f} dB")

    # ---- music bed --------------------------------------------------------
    music, msr = read_wav(args.music)
    if msr != SR:
        raise SystemExit(f"music {msr} Hz, expected {SR}")
    if music.shape[0] < TARGET_SAMPLES:
        raise SystemExit(f"music bed too short: {music.shape[0] / SR:.1f} s < 600 s")
    music = to_stereo(music)[:TARGET_SAMPLES].copy()
    m_rms = rms_db(music)
    under_gain_db = VOICE_SPEECH_RMS_DB - MUSIC_UNDER_VOICE_DB - m_rms
    gap_gain_db = VOICE_SPEECH_RMS_DB - MUSIC_IN_GAPS_DB - m_rms
    log(f"music: raw {m_rms:.1f} dB RMS | under speech {db(gain(under_gain_db)):+.1f} dB, "
        f"gaps {db(gain(gap_gain_db)):+.1f} dB ({MUSIC_UNDER_VOICE_DB:.0f}/{MUSIC_IN_GAPS_DB:.0f} dB rel. voice)")

    # ducking envelope in dB then smoothed
    target_db = np.full(TARGET_SAMPLES, gap_gain_db, dtype=np.float32)
    pre = int(0.30 * SR)
    post = int(0.55 * SR)
    for a, b in intervals:
        target_db[max(0, a - pre):min(TARGET_SAMPLES, b + post)] = under_gain_db
    target_db = smooth_envelope(target_db, 0.35)
    duck = np.power(10.0, target_db.astype(np.float64) / 20.0).astype(np.float32)[:, None]
    # music fades from the timeline (fade in 3 s, fade out 5 s)
    fade_in = int(float(timeline.get("music", {}).get("fadeInSec", 3)) * SR)
    fade_out = int(float(timeline.get("music", {}).get("fadeOutSec", 5)) * SR)
    t = np.arange(TARGET_SAMPLES) / SR
    fade = np.ones(TARGET_SAMPLES, dtype=np.float32)
    if fade_in > 0:
        fade[:fade_in] *= np.linspace(0.0, 1.0, fade_in).astype(np.float32) ** 1.3
    if fade_out > 0:
        fade[-fade_out:] *= np.linspace(1.0, 0.0, fade_out).astype(np.float32) ** 1.5
    music_mix = music * duck * fade[:, None]

    # ---- sfx --------------------------------------------------------------
    sfx_bus = np.zeros((TARGET_SAMPLES, 2), dtype=np.float32)
    cue_meta = []
    for cue in timeline.get("sfx", []):
        path = ROOT / cue["file"]
        if not path.exists():
            log(f"  WARNING: missing sfx {path}, skipped")
            continue
        data, sr = read_wav(path)
        data = to_stereo(data)
        peak = float(np.max(np.abs(data))) + 1e-9
        g = gain(float(cue.get("gainDb", -12.0))) / peak
        start = int(round(float(cue["atSec"]) * SR))
        if start >= TARGET_SAMPLES:
            continue
        end = min(TARGET_SAMPLES, start + data.shape[0])
        sfx_bus[start:end] += data[: end - start] * g
        cue_meta.append({"file": cue["file"], "atSec": cue["atSec"], "gainDb": cue.get("gainDb")})
    log(f"sfx: {len(cue_meta)} cues placed")

    # ---- premix -----------------------------------------------------------
    premix = voice[:, None] + music_mix + sfx_bus
    peak = float(np.max(np.abs(premix)))
    if peak >= 0.999:
        log(f"premix peak {db(peak):+.2f} dBFS -> trimming  (premix should stay below 0)")
        premix *= 0.98 / peak
        peak = 0.98
    premix_db = db(peak)
    log(f"premix: peak {premix_db:+.2f} dBFS, duration {premix.shape[0] / SR:.4f} s")
    raw = args.out.with_name(args.out.stem + "-premix.wav")
    write_wav_float(raw, premix)
    log(f"premix -> {raw.relative_to(ROOT)} ({raw.stat().st_size / 1e6:.0f} MB)")

    # ---- loudnorm 2-pass --------------------------------------------------
    args.out.parent.mkdir(parents=True, exist_ok=True)
    pass1 = loudnorm_json(raw)
    log(f"loudnorm pass1: I={pass1['input_i']} LUFS, TP={pass1['input_tp']} dBTP, "
        f"LRA={pass1['input_lra']}, thresh={pass1['input_thresh']}")
    af = (f"loudnorm=I={TARGET_LUFS}:TP={TARGET_TP}:LRA={TARGET_LRA}"
          f":measured_I={pass1['input_i']}:measured_TP={pass1['input_tp']}"
          f":measured_LRA={pass1['input_lra']}:measured_thresh={pass1['input_thresh']}"
          f":offset={pass1['target_offset']}:linear=true:print_format=json")
    cmd = [FFMPEG, "-hide_banner", "-nostats", "-y", "-i", str(raw), "-af", af,
           "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s24le", str(args.out)]
    pass2 = subprocess.run(cmd, capture_output=True, text=True)
    txt = pass2.stderr
    s0, e0 = txt.rfind("{"), txt.rfind("}")
    pass2_data = json.loads(txt[s0:e0 + 1]) if s0 >= 0 and e0 > s0 else {}
    if pass2.returncode != 0:
        raise SystemExit(f"loudnorm pass2 failed:\n{txt[-3000:]}")
    if not args.keep_premix:
        raw.unlink(missing_ok=True)

    dur = ffprobe_duration(args.out)
    final = loudnorm_json(args.out)
    log(f"master -> {args.out.relative_to(ROOT)} ({dur:.4f} s, "
        f"{final['input_i']} LUFS, TP {final['input_tp']} dBTP)")

    # stem balance measurements on the premix (before loudnorm gain)
    voice_speech = voice[speech]
    m_under = rms_db(music_mix[speech].mean(axis=1))
    m_gaps = rms_db(music_mix[~speech].mean(axis=1))
    v_meas = rms_db(voice_speech)
    # master sample peak (24-bit) via ffmpeg volumedetect
    vd = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-i", str(args.out),
                         "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True)
    sample_peak = None
    for line in vd.stderr.splitlines():
        if "max_volume" in line:
            try:
                sample_peak = float(line.split("max_volume:")[1].replace("dB", "").strip())
            except Exception:
                pass
    report = {
        "target": {"integratedLufs": TARGET_LUFS, "truePeakDb": TARGET_TP, "lra": TARGET_LRA,
                   "durationSec": TARGET_SECONDS, "sampleRate": SR, "channels": 2},
        "durationSec": round(dur, 6),
        "samplerate": SR, "channels": 2,
        "loudnormPass1": pass1, "loudnormPass2": pass2_data,
        "final": {"input_i": final["input_i"], "input_tp": final["input_tp"],
                  "input_lra": final["input_lra"], "input_thresh": final["input_thresh"],
                  "target_offset": final["target_offset"]},
        "samplePeakDb": sample_peak,
        "stems": {
            "voiceSpeechRmsDb": round(v_meas, 2),
            "musicUnderSpeechRmsDb": round(m_under, 2),
            "musicInGapsRmsDb": round(m_gaps, 2),
            "musicUnderVoiceDb": round(v_meas - m_under, 2),
            "musicGapLiftDb": round(m_under - m_gaps, 2),
            "voiceGainDb": round(db(voice_gain), 2),
            "musicRawRmsDb": round(m_rms, 2),
            "premixPeakDb": round(premix_db, 2),
        },
        "segments": seg_meta,
        "music": {"file": str(args.music.relative_to(ROOT)), "underVoiceDb": MUSIC_UNDER_VOICE_DB,
                  "inGapsDb": MUSIC_IN_GAPS_DB, "fadeInSec": timeline.get("music", {}).get("fadeInSec"),
                  "fadeOutSec": timeline.get("music", {}).get("fadeOutSec")},
        "sfx": cue_meta,
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
    }
    args.loudness_out.parent.mkdir(parents=True, exist_ok=True)
    args.loudness_out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf8")
    meta_path = args.out.with_name(args.out.stem + "-meta.json")
    meta_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf8")
    log(f"loudness -> {args.loudness_out}, meta -> {meta_path}")
    log(f"stem balance: voice {v_meas:.1f} dB, music under voice {m_under:.1f} dB "
        f"({v_meas - m_under:.1f} dB below voice), gaps {m_gaps:.1f} dB; final I={final['input_i']} "
        f"TP={final['input_tp']}")
    print(f"MIX_READY file={args.out.relative_to(ROOT)} duration={dur:.4f} "
          f"lufs={final['input_i']} tp={final['input_tp']} "
          f"music_under_voice={v_meas - m_under:.1f}dB", flush=True)
    log(f"done in {time.time() - t0:.1f} s")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
