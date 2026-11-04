#!/usr/bin/env python3
"""Self-authored, deterministic, CC0 music bed + foley SFX for the farm-market demo.

Everything is synthesised from scratch with numpy/scipy (no samples, no API):
  * Karplus-Strong plucked strings  -> fingerpicked acoustic guitar, ukulele strums
  * additive sine/harmonic voices   -> warm pad, bamboo-flute-ish accents
  * shaped/filtered noise           -> shaker, paper foley
  * sine pitch sweeps + clicks      -> soft body-tap kick, wooden pop, stamp thud
  * synthetic impulse response      -> short room reverb (FFT convolution)
A gentle bus compressor + soft limiter then hit the requested loudness headroom.

Music: 96.0 BPM, 4/4, 20 bars = 50.0 s of arrangement + 1.6 s ring-out (51.6 s total).
  bars  1-4  ( 0.0-10.0 s)  sparse intro : fingerpicked guitar + soft pad
  bars  5-8  (10.0-20.0 s)  build        : + ukulele strums + shaker
  bars  9-16 (20.0-40.0 s)  drop         : + body-tap kick on beats 1 & 3, louder shaker,
                                           flute accents, denser guitar (8ths)
  bars 17-20 (40.0-50.0 s)  outro        : guitar only, fading

Usage (from the project root):
    python scripts-local/make-music.py             # music + all six SFX
    python scripts-local/make-music.py --only music
    python scripts-local/make-music.py --only sfx --debug

Outputs:
    assets/audio/music/bgm-raw.mp3                 320 kbps, 44.1 kHz stereo
    assets/audio/sfx/{page,pencil,pop,chime,swish,stamp}.mp3

Deterministic: every random draw comes from a seeded numpy Generator, so repeated
runs produce the same audio (byte-different MP3 only if the encoder changes).
"""

from __future__ import annotations

import argparse
import math
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

# --------------------------------------------------------------------------- #
# paths / constants
# --------------------------------------------------------------------------- #
ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "scripts-local"
TOOLS = SCRIPTS / "tools"
BUILD = SCRIPTS / ".build"
MUSIC_DIR = ROOT / "assets" / "audio" / "music"
SFX_DIR = ROOT / "assets" / "audio" / "sfx"

SR = 44100
BPM = 96.0
BEAT = 60.0 / BPM            # 0.625 s
BAR = 4.0 * BEAT             # 2.50 s
BARS = 20
ARRANGE_END = BARS * BAR     # 50.0 s
TAIL = 1.6                   # final chord ring-out
TOTAL = ARRANGE_END + TAIL   # 51.6 s
MUSIC_SEED = 20261022

MUSIC_MP3 = MUSIC_DIR / "bgm-raw.mp3"
SFX_SPEC = [("page", 0.7), ("pencil", 0.5), ("pop", 0.5), ("chime", 1.0), ("swish", 0.6), ("stamp", 0.5)]
SFX_SEED = 777001

PROGRESSION = ["C", "G", "Am", "F"] * 5      # one chord per bar, 4-bar cycle (20 bars)

# guitar voicings: [bass root, bass fifth, upper 1, upper 2]
CHORDS = {
    "C": {"guitar": [130.81, 196.00, 261.63, 329.63],
          "uke": [261.63, 329.63, 392.00, 523.25]},
    "G": {"guitar": [98.00, 146.83, 246.94, 392.00],
          "uke": [246.94, 293.66, 392.00, 493.88]},
    "Am": {"guitar": [110.00, 164.81, 220.00, 261.63],
           "uke": [220.00, 261.63, 329.63, 440.00]},
    "F": {"guitar": [87.31, 130.81, 174.61, 220.00],
          "uke": [220.00, 261.63, 349.23, 440.00]},
}


def log(msg: str = "") -> None:
    print(msg, flush=True)


def db(x: float) -> float:
    return 20.0 * math.log10(max(abs(x), 1e-12))


# --------------------------------------------------------------------------- #
# ffmpeg helpers (uses scripts-local/tools/bin wrappers when the machine's
# Homebrew ffmpeg is broken by a mismatched x265 ABI, see tools/README.md)
# --------------------------------------------------------------------------- #
def _tool(name: str) -> str:
    wrapped = TOOLS / "bin" / name
    return str(wrapped) if wrapped.exists() else name


FFMPEG = _tool("ffmpeg")
FFPROBE = _tool("ffprobe")


def run(args, check=True, capture=False):
    return subprocess.run([FFMPEG, "-hide_banner", "-v", "error", "-y", *map(str, args)],
                          check=check, capture_output=capture, text=True)


def write_wav(path: Path, x: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(path, SR, np.clip(x, -1.0, 1.0).astype(np.float32))


def decode_audio(path: Path) -> np.ndarray:
    raw = subprocess.run([FFMPEG, "-v", "error", "-i", str(path), "-f", "f32le",
                          "-ac", "2", "-ar", str(SR), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def measure(path: Path) -> dict:
    x = decode_audio(path)
    peak = float(np.max(np.abs(x))) if x.size else 0.0
    rms = float(np.sqrt(np.mean(np.square(x)))) if x.size else 0.0
    return {"dur": x.shape[0] / SR, "peak_db": db(peak), "rms_db": db(rms),
            "crest_db": db(peak) - db(rms)}


def encode_mp3(src_wav: Path, out_mp3: Path, *, af: str = "", target_peak_db: float = -6.0,
               bitrate: str = "320k", rounds: int = 4) -> dict:
    """Encode to CBR MP3, trimming the decoded sample peak onto target_peak_db."""
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    gain_db = 0.0
    m = {}
    for _ in range(rounds):
        chain = ",".join(p for p in (af, f"volume={gain_db:.3f}dB") if p) or "anull"
        run(["-i", src_wav, "-af", chain, "-ar", SR, "-ac", 2,
             "-c:a", "libmp3lame", "-b:a", bitrate, out_mp3])
        m = measure(out_mp3)
        delta = target_peak_db - m["peak_db"]
        if abs(delta) < 0.12:
            break
        gain_db += delta
    return m


# --------------------------------------------------------------------------- #
# DSP primitives
# --------------------------------------------------------------------------- #
def sos(kind: str, freq, order: int = 2):
    nyq = SR / 2.0
    if isinstance(freq, (list, tuple)):
        wn = [float(f) / nyq for f in freq]
    else:
        wn = float(freq) / nyq
    return butter(order, wn, btype=kind, output="sos")


def filt(x: np.ndarray, sos_coeff, axis: int = 0) -> np.ndarray:
    return sosfilt(sos_coeff, x, axis=axis)


def rbj(kind: str, f0: float, gain_db: float = 0.0, q: float = 0.7071):
    """RBJ biquad (low/high shelf or peaking) as a single sos section."""
    A = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * f0 / SR
    cw, sw = math.cos(w0), math.sin(w0)
    alpha = sw / (2.0 * q)
    if kind == "peaking":
        b0, b1, b2 = 1 + alpha * A, -2 * cw, 1 - alpha * A
        a0, a1, a2 = 1 + alpha / A, -2 * cw, 1 - alpha / A
    elif kind == "lowshelf":
        sq = 2.0 * math.sqrt(A) * alpha
        b0 = A * ((A + 1) - (A - 1) * cw + sq)
        b1 = 2 * A * ((A - 1) - (A + 1) * cw)
        b2 = A * ((A + 1) - (A - 1) * cw - sq)
        a0 = (A + 1) + (A - 1) * cw + sq
        a1 = -2 * ((A - 1) + (A + 1) * cw)
        a2 = (A + 1) + (A - 1) * cw - sq
    elif kind == "highshelf":
        sq = 2.0 * math.sqrt(A) * alpha
        b0 = A * ((A + 1) + (A - 1) * cw + sq)
        b1 = -2 * A * ((A - 1) + (A + 1) * cw)
        b2 = A * ((A + 1) + (A - 1) * cw - sq)
        a0 = (A + 1) - (A - 1) * cw + sq
        a1 = 2 * ((A - 1) - (A + 1) * cw)
        a2 = (A + 1) - (A - 1) * cw - sq
    else:
        raise ValueError(kind)
    return np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]])


def eq_tone(x: np.ndarray) -> np.ndarray:
    """Warm rustic bus tone: body, less boxy low-mid, a little air."""
    y = filt(x, rbj("lowshelf", 150.0, 3.0), axis=0)
    y = filt(y, rbj("peaking", 620.0, -2.5, 1.1), axis=0)
    y = filt(y, rbj("highshelf", 5200.0, 2.0), axis=0)
    return y


def peak_limit(x: np.ndarray, ceiling_db: float = -6.0, release_ms: float = 110.0) -> np.ndarray:
    """Instant-attack / smooth-release linked peak limiter (sample peak stays at ceiling)."""
    ceiling = 10.0 ** (ceiling_db / 20.0)
    level = np.max(np.abs(x), axis=1)
    target = np.minimum(1.0, ceiling / np.maximum(level, 1e-12))
    a_rel = math.exp(-1.0 / (release_ms * 0.001 * SR))
    gain = np.empty_like(target)
    g = 1.0
    for i in range(len(target)):
        t = target[i]
        g = t if t < g else a_rel * g + (1.0 - a_rel) * t
        gain[i] = g
    return x * gain[:, None]


def norm_peak(x: np.ndarray, peak: float = 1.0) -> np.ndarray:
    m = float(np.max(np.abs(x)))
    return x * (peak / m) if m > 1e-12 else x.copy()


def add(bus: np.ndarray, sig: np.ndarray, t: float, gain: float = 1.0, pan: float = 0.0) -> None:
    """Add a mono signal into a stereo bus at time t with equal-power panning."""
    i0 = int(round(t * SR))
    if i0 >= len(bus) or i0 + len(sig) <= 0:
        return
    if i0 < 0:
        sig = sig[-i0:]
        i0 = 0
    m = min(len(sig), len(bus) - i0)
    theta = (float(np.clip(pan, -1.0, 1.0)) + 1.0) * math.pi / 4.0
    bus[i0:i0 + m, 0] += sig[:m] * gain * math.cos(theta)
    bus[i0:i0 + m, 1] += sig[:m] * gain * math.sin(theta)


def add_stereo(bus: np.ndarray, sig: np.ndarray, t: float, gain: float = 1.0) -> None:
    i0 = int(round(t * SR))
    if i0 >= len(bus):
        return
    m = min(len(sig), len(bus) - i0)
    bus[i0:i0 + m] += sig[:m] * gain


# --------------------------------------------------------------------------- #
# instruments
# --------------------------------------------------------------------------- #
def ks_pluck(freq: float, ring: float, rng: np.random.Generator, *, bright: float = 0.55,
             pick: float = 0.16, t60: float | None = None, vel: float = 1.0) -> np.ndarray:
    """Karplus-Strong plucked string, vectorised block-wise, resampled to exact pitch."""
    D = max(2, int(round(SR / freq - 0.5)))
    f_ks = SR / (D + 0.5)
    step = f_ks / freq
    n_ks = int((ring + 0.05) * SR * step) + D + 2
    # excitation: one-pole lowpassed noise, velocity-dependent brightness
    noise = rng.uniform(-1.0, 1.0, D)
    cutoff = 700.0 + 5600.0 * float(np.clip(bright, 0.05, 1.0))
    a = math.exp(-2.0 * math.pi * cutoff / SR)
    exc = np.empty(D)
    prev = 0.0
    for i in range(D):
        prev = (1.0 - a) * noise[i] + a * prev
        exc[i] = prev
    p = max(1, int(round(pick * D)))            # pluck-position comb filter
    exc = exc - np.roll(exc, p)
    exc = norm_peak(exc, 1.0)
    if t60 is None:                             # low strings ring longer
        t60 = float(np.clip(2.6 * (220.0 / freq) ** 0.4, 0.8, 3.6))
    g = 10.0 ** (-3.0 * (D + 0.5) / (SR * t60))
    n_blocks = int(math.ceil(n_ks / D)) + 1
    out = np.zeros(n_blocks * D)
    out[:D] = exc
    for k in range(1, n_blocks):
        a0 = (k - 1) * D
        prev_blk = out[a0:a0 + D]
        prev1 = np.empty(D)
        prev1[0] = out[a0 - 1] if a0 > 0 else 0.0
        prev1[1:] = prev_blk[:-1]
        out[k * D:(k + 1) * D] = g * (0.5 * prev_blk + 0.5 * prev1)
    n_out = int(ring * SR)
    pos = np.arange(n_out) * step
    y = np.interp(pos, np.arange(len(out)), out, right=0.0)
    # pick grip click (helps the transient read on a beat grid and sounds real)
    n_click = int(min(0.004, ring * 0.02) * SR)
    if n_click > 2:
        tc = np.arange(n_click) / SR
        click = filt(rng.normal(0.0, 1.0, n_click), sos("highpass", 2400.0))
        y[:n_click] += click * np.exp(-tc / 0.0012) * 0.16
    return norm_peak(y, vel)


def uke_strum(freqs, direction: str, rng: np.random.Generator, vel: float, ring: float = 0.85) -> np.ndarray:
    order = list(freqs) if direction == "D" else list(reversed(freqs))
    parts = []
    for i, f in enumerate(order):
        if i:
            at = (i * rng.uniform(0.0035, 0.0075))
        else:
            at = 0.0
        note = ks_pluck(f, ring, rng, bright=0.85, pick=0.11,
                        t60=float(np.clip(0.5 + 260.0 / f, 0.35, 0.85)),
                        vel=vel * rng.uniform(0.85, 1.06))
        parts.append((at, note))
    n = int(max(at + len(note) / SR for at, note in parts) * SR) + 1
    out = np.zeros(n)
    for at, note in parts:
        i0 = int(round(at * SR))
        m = min(len(note), n - i0)
        out[i0:i0 + m] += note[:m]
    return out


def pad_chord(freqs, dur: float, rng: np.random.Generator, *, attack: float = 0.5,
              release: float = 0.9, level: float = 0.12) -> np.ndarray:
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / max(attack, 1e-3))
    rel = np.clip((t - dur) / max(release, 1e-3), 0.0, 1.0)
    env *= 0.5 * (1.0 + np.cos(np.pi * rel))
    left = np.zeros(n)
    right = np.zeros(n)
    for j, f in enumerate(freqs):
        amp = 1.0 if j == 0 else 0.7
        for cents, target in ((-2.8, left), (2.8, right)):
            ff = f * 2.0 ** (cents / 1200.0)
            w = (np.sin(2 * np.pi * ff * t)
                 + 0.22 * np.sin(2 * np.pi * 2.0 * ff * t)
                 + 0.07 * np.sin(2 * np.pi * 3.0 * ff * t))
            trem = 1.0 + 0.05 * np.sin(2 * np.pi * 0.17 * t + rng.uniform(0.0, 2 * np.pi))
            target += amp * w * trem
    left = filt(left, sos("lowpass", 1000.0)) * env
    right = filt(right, sos("lowpass", 1000.0)) * env
    pk = max(float(np.max(np.abs(left))), float(np.max(np.abs(right))), 1e-9)
    return np.stack([left / pk, right / pk], axis=1) * level


def shaker(rng: np.random.Generator, vel: float, tone: float = 1.0) -> np.ndarray:
    n = int(0.10 * SR)
    t = np.arange(n) / SR
    white = rng.normal(0.0, 1.0, n)
    hi = filt(white, sos("bandpass", [4200.0, 11000.0]))
    lo = filt(white, sos("bandpass", [1400.0, 4200.0]))
    env = (1.0 - np.exp(-t / 0.0011)) * np.exp(-t / (0.026 * tone))
    sig = hi * env + 0.4 * lo * np.exp(-t / 0.016)
    return norm_peak(sig, 0.5) * vel


def body_tap(rng: np.random.Generator, vel: float) -> np.ndarray:
    """Soft kick / hand-on-body tap: sine pitch sweep 112 -> 46 Hz + knock + click."""
    n = int(0.26 * SR)
    t = np.arange(n) / SR
    f = 46.0 + 66.0 * np.exp(-t / 0.030)
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t / 0.085)
    knock = 0.45 * np.sin(2 * np.pi * 178.0 * t) * np.exp(-t / 0.040)
    click = filt(rng.normal(0.0, 1.0, n), sos("bandpass", [900.0, 5000.0])) * np.exp(-t / 0.0025)
    sig = body + knock + 0.55 * click
    n_atk = max(2, int(0.0015 * SR))
    sig[:n_atk] *= np.linspace(0.0, 1.0, n_atk)
    return norm_peak(sig, 1.0) * vel


def flute_note(freq: float, dur: float, rng: np.random.Generator, vel: float = 0.7) -> np.ndarray:
    rel = 0.14
    n = int((dur + rel) * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.045)
    rf = np.clip((t - dur) / rel, 0.0, 1.0)
    env *= 0.5 * (1.0 + np.cos(np.pi * rf))
    vib_depth = 0.0045 * np.clip((t - 0.12) / 0.18, 0.0, 1.0)
    vib = 1.0 + vib_depth * np.sin(2 * np.pi * 5.1 * t + rng.uniform(0.0, 2 * np.pi))
    phase = 2 * np.pi * freq * np.cumsum(vib) / SR
    tone = np.sin(phase) + 0.16 * np.sin(2.0 * phase) + 0.045 * np.sin(3.0 * phase)
    breath = filt(rng.normal(0.0, 1.0, n), sos("bandpass", [1600.0, 5200.0])) * 0.15
    n_chiff = int(0.030 * SR)
    chiff = filt(rng.normal(0.0, 1.0, n_chiff), sos("bandpass", [2000.0, 7000.0]))
    chiff *= np.exp(-np.arange(n_chiff) / SR / 0.006) * 0.22
    sig = (tone + breath) * env
    sig[:n_chiff] += chiff
    return norm_peak(sig, vel)


def make_ir(rng: np.random.Generator, seconds: float = 1.6, rt60: float = 1.5) -> np.ndarray:
    """Synthetic stereo room impulse response: decaying noise + early reflections."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    env = np.exp(-6.9078 * t / rt60)
    irs = []
    for _ in range(2):
        x = rng.normal(0.0, 1.0, n) * env
        for _ in range(7):
            d = int(rng.uniform(0.005, 0.040) * SR)
            if d < n:
                x[d] += rng.uniform(0.2, 0.7) * (0.4 + 0.6 * math.exp(-t[d] / 0.02))
        x = filt(x, sos("lowpass", 5200.0))
        x = filt(x, sos("highpass", 90.0))
        x = x / (math.sqrt(float(np.sum(x * x))) + 1e-12)
        irs.append(x)
    return np.stack(irs, axis=1)


# --------------------------------------------------------------------------- #
# music
# --------------------------------------------------------------------------- #
def section_gain(n: int) -> np.ndarray:
    """Macro-dynamics per section: intro < build < drop, outro handled by fade."""
    times = [0.0, 9.85, 10.15, 19.85, 20.15, 39.85, 40.15, ARRANGE_END]
    gains = [0.70, 0.70, 0.92, 0.92, 1.32, 1.32, 0.92, 0.92]
    t = np.arange(n) / SR
    return np.interp(t, times, gains)


def classic_guitar_pattern(bar_i: int) -> tuple[list, str, float]:
    """(slot, tone index, velocity) list + section + ring length for one bar."""
    if bar_i < 4:      # sparse intro: quarter-note arpeggio
        return [(0, 0, 0.78), (2, 2, 0.62), (4, 1, 0.70), (6, 3, 0.58)], "intro", 2.4
    if bar_i < 8:      # build: six picked notes
        return [(0, 0, 0.80), (2, 2, 0.64), (3, 3, 0.56), (4, 1, 0.74),
                (5, 2, 0.60), (6, 3, 0.56)], "build", 1.9
    if bar_i < 16:     # drop: full fingerpicked 8ths
        return [(0, 0, 0.84), (1, 2, 0.64), (2, 3, 0.66), (3, 2, 0.58),
                (4, 1, 0.80), (5, 2, 0.62), (6, 3, 0.64), (7, 2, 0.56)], "drop", 1.35
    # calm outro: sparse, long ring
    return [(0, 0, 0.64), (2, 2, 0.50), (4, 1, 0.56), (6, 3, 0.46)], "outro", 2.8


def render_music() -> dict:
    rng = np.random.default_rng(MUSIC_SEED)
    n = int(TOTAL * SR)

    gtr = np.zeros((n, 2))
    uke = np.zeros((n, 2))
    pad = np.zeros((n, 2))
    perc = np.zeros((n, 2))
    flute = np.zeros((n, 2))

    # ---- guitar (bars 1-20) -------------------------------------------------
    tone_pan = [-0.18, -0.05, 0.10, 0.24]
    for bar_i, chord_name in enumerate(PROGRESSION):
        pattern, section, ring = classic_guitar_pattern(bar_i)
        tones = CHORDS[chord_name]["guitar"]
        for slot, tone_idx, vel in pattern:
            t0 = bar_i * BAR + slot * BEAT / 2.0
            jitter = rng.uniform(-0.010, 0.010) if slot else rng.uniform(-0.004, 0.004)
            v = vel * rng.uniform(0.93, 1.07) * (0.95 if slot % 2 else 1.0)
            note = ks_pluck(tones[tone_idx], ring, rng,
                            bright=0.44 + 0.16 * rng.random(),
                            pick=0.13 + 0.10 * rng.random(), vel=v)
            pan = tone_pan[tone_idx] + rng.uniform(-0.04, 0.04)
            add(gtr, note, max(0.0, t0 + jitter), 1.0, pan)
    # final tonic (C) strum rings out into the tail
    for i, f in enumerate([130.81, 196.00, 261.63, 329.63, 392.00]):
        note = ks_pluck(f, 3.0, rng, bright=0.5, pick=0.15, t60=3.2, vel=0.62)
        add(gtr, note, ARRANGE_END + i * 0.012, 1.0, -0.14 + i * 0.10)

    # ---- ukulele (bars 5-16) ------------------------------------------------
    uke_pat = {
        "build": [(0, "D", 0.72), (2, "D", 0.55), (3, "U", 0.42), (4, "D", 0.66), (6, "D", 0.52)],
        "drop": [(0, "D", 0.80), (1, "U", 0.46), (2, "D", 0.60), (3, "U", 0.44),
                 (4, "D", 0.74), (5, "U", 0.46), (6, "D", 0.62), (7, "U", 0.48)],
    }
    for bar_i in range(4, 16):
        section = "build" if bar_i < 8 else "drop"
        tones = CHORDS[PROGRESSION[bar_i]]["uke"]
        for slot, direction, vel in uke_pat[section]:
            t0 = bar_i * BAR + slot * BEAT / 2.0 + rng.uniform(-0.007, 0.007)
            strum = uke_strum(tones, direction, rng, vel, ring=0.8 if section == "build" else 0.85)
            add(uke, strum, max(0.0, t0), 1.0 if section == "build" else 1.3,
                0.24 + rng.uniform(-0.05, 0.05))

    # ---- shaker (bars 5-16) + body-tap kick (bars 9-16) ---------------------
    shake_build = [0.52, 0.30, 0.62, 0.34, 0.54, 0.30, 0.58, 0.36]
    shake_drop = [0.78, 0.44, 0.66, 0.48, 0.74, 0.44, 0.62, 0.50]
    for bar_i in range(4, 16):
        section = "build" if bar_i < 8 else "drop"
        pat = shake_build if section == "build" else shake_drop
        gain = 0.55 if section == "build" else 1.3
        for slot, vel in enumerate(pat):
            t0 = bar_i * BAR + slot * BEAT / 2.0 + rng.uniform(-0.006, 0.006)
            cresc = 1.0 + (0.30 * slot / 8.0 if (section == "build" and bar_i == 7) else 0.0)
            add(perc, shaker(rng, vel * rng.uniform(0.90, 1.08) * cresc, tone=rng.uniform(0.9, 1.1)),
                max(0.0, t0), gain * 0.55, 0.30 + rng.uniform(-0.06, 0.06))
    for bar_i in range(8, 16):
        for slot, vel in ((0, 1.0), (4, 0.86)):      # beats 1 and 3
            t0 = bar_i * BAR + slot * BEAT / 2.0 + rng.uniform(-0.002, 0.002)
            add(perc, body_tap(rng, vel * rng.uniform(0.95, 1.05)), max(0.0, t0), 0.64, 0.0)

    # ---- pad (bars 1-16) ----------------------------------------------------
    for bar_i in range(16):
        section = "intro" if bar_i < 4 else "build" if bar_i < 8 else "drop"
        level = {"intro": 0.15, "build": 0.12, "drop": 0.10}[section]
        chord = CHORDS[PROGRESSION[bar_i]]["guitar"][:3]
        p = pad_chord(chord, BAR, rng, attack=0.55 if section != "drop" else 0.30,
                      release=0.8, level=level)
        add_stereo(pad, p, bar_i * BAR, 1.0)

    # ---- flute accents (drop bars 9-10, 13-14, 16) --------------------------
    flute_notes = [
        (8, 0.00, 659.25, 1.00, 0.72), (8, 1.00, 783.99, 0.75, 0.68),
        (8, 2.00, 880.00, 1.25, 0.76), (8, 3.50, 783.99, 0.50, 0.62),
        (9, 0.00, 659.25, 1.50, 0.72), (9, 1.50, 587.33, 0.75, 0.66),
        (9, 2.50, 523.25, 1.50, 0.70),
        (12, 0.00, 783.99, 1.00, 0.70), (12, 1.00, 659.25, 1.00, 0.68),
        (12, 2.00, 587.33, 2.00, 0.72),
        (13, 0.00, 493.88, 2.00, 0.66), (13, 2.00, 587.33, 1.00, 0.68),
        (13, 3.00, 659.25, 1.00, 0.70),
        (15, 0.00, 440.00, 2.00, 0.62), (15, 2.00, 523.25, 2.00, 0.64),
    ]
    for bar_i, beat_off, f, dur_beats, vel in flute_notes:
        t0 = bar_i * BAR + beat_off * BEAT + rng.uniform(-0.008, 0.008)
        add(flute, flute_note(f, dur_beats * BEAT, rng, vel), max(0.0, t0), 1.0, -0.18)

    # ---- mix ----------------------------------------------------------------
    sg = section_gain(n)[:, None]
    gtr_mix, uke_mix, pad_mix = gtr * sg, uke * sg, pad * sg
    perc_mix, flute_mix = perc * sg, flute * sg

    # gentle tape-ish saturation: evens out pluck transients, adds warmth
    gtr_mix = np.tanh(1.5 * gtr_mix) / 1.5
    uke_mix = np.tanh(1.8 * uke_mix) / 1.8

    dry = (gtr_mix * 0.52 + uke_mix * 0.155 + pad_mix * 0.60
           + perc_mix * 1.0 + flute_mix * 0.115)

    send = gtr_mix * 0.95 + uke_mix * 0.75 + pad_mix * 0.55 + flute_mix * 0.60 + perc_mix * 0.20
    ir = make_ir(rng)
    wet = np.stack([fftconvolve(send[:, 0], ir[:, 0])[:n],
                    fftconvolve(send[:, 1], ir[:, 1])[:n]], axis=1) * 0.30
    mix = dry + wet

    # bus tone + rumble/top cleanup
    mix = filt(mix, sos("highpass", 30.0), axis=0)
    mix = filt(mix, sos("lowpass", 15500.0), axis=0)
    mix = eq_tone(mix)

    # fade in / out (outro fade starts late in bar 19, ends after the ring-out)
    t = np.arange(n) / SR
    n_in = int(0.004 * SR)
    mix[:n_in] *= np.linspace(0.0, 1.0, n_in)[:, None]
    fade_start, fade_end = 47.0, TOTAL - 0.1
    m = t > fade_start
    u = np.clip((t[m] - fade_start) / (fade_end - fade_start), 0.0, 1.0)
    mix[m] *= (0.5 * (1.0 + np.cos(np.pi * u)))[:, None]

    # master loudness: bus limiter, then drive to the requested peak -6 / RMS -18 headroom.
    # MP3 encoding costs ~0.7 dB RMS vs the premaster, so aim a little hot here.
    mix = mix / float(np.max(np.abs(mix)))
    target_rms_db = -17.65
    best = None
    for gain_db in np.arange(0.0, 16.01, 0.25):
        y = peak_limit(mix * 10.0 ** (gain_db / 20.0), ceiling_db=-6.0, release_ms=110.0)
        rdb = db(float(np.sqrt(np.mean(np.square(y)))))
        if best is None or abs(rdb - target_rms_db) < abs(best[0] - target_rms_db):
            best = (rdb, y, gain_db)
        if rdb > target_rms_db + 1.0:
            break
    if best is None:
        raise SystemExit("could not reach the loudness target")
    _, mix, drive_db = best
    log(f"  master drive {drive_db:+.2f} dB -> RMS {db(float(np.sqrt(np.mean(np.square(mix))))):6.2f} dBFS  "
        f"peak {db(float(np.max(np.abs(mix)))):6.2f} dBFS  "
        f"crest {db(float(np.max(np.abs(mix)))) - db(float(np.sqrt(np.mean(np.square(mix))))):5.2f} dB")

    for name, a, b in (("intro", 0.0, 10.0), ("build", 10.0, 20.0),
                       ("drop", 20.0, 40.0), ("outro", 40.0, 50.0)):
        seg = mix[int(a * SR):int(b * SR)]
        log(f"    section {name:5s} RMS {db(float(np.sqrt(np.mean(np.square(seg))))):6.2f} dBFS")

    BUILD.mkdir(parents=True, exist_ok=True)
    premaster = BUILD / "music-premaster.wav"
    write_wav(premaster, mix)
    MUSIC_DIR.mkdir(parents=True, exist_ok=True)
    m = encode_mp3(premaster, MUSIC_MP3, target_peak_db=-6.0, bitrate="320k")
    log(f"  -> {MUSIC_MP3.relative_to(ROOT)}  {m['dur']:.2f}s  peak {m['peak_db']:.2f} dBFS  "
        f"RMS {m['rms_db']:.2f} dBFS  crest {m['crest_db']:.2f} dB")
    if not (50.0 <= m["dur"] <= 56.0):
        raise SystemExit(f"music duration {m['dur']:.2f}s outside the 50-56 s window")
    for target, label in ((-6.0, "peak"), (-18.0, "RMS")):
        val = m["peak_db"] if label == "peak" else m["rms_db"]
        if abs(val - target) > 1.0:
            log(f"  warning: {label} {val:.1f} dBFS is off the requested target")
    return {"music": m}


def bus_compress(x: np.ndarray, *, threshold_db: float = -24.0, ratio: float = 3.0,
                 attack_ms: float = 12.0, release_ms: float = 200.0, knee_db: float = 6.0) -> np.ndarray:
    """Linked-channel feed-forward bus compressor with a soft knee (dB domain)."""
    level = np.max(np.abs(x), axis=1)
    a_att = math.exp(-1.0 / (attack_ms * 0.001 * SR))
    a_rel = math.exp(-1.0 / (release_ms * 0.001 * SR))
    env = np.empty_like(level)
    e = 0.0
    for i in range(len(level)):
        v = level[i]
        e = (a_att * e + (1.0 - a_att) * v) if v > e else (a_rel * e + (1.0 - a_rel) * v)
        env[i] = e
    lvl_db = 20.0 * np.log10(np.maximum(env, 1e-9))
    over = lvl_db - threshold_db
    gr = np.zeros_like(over)
    knee = np.abs(over) < knee_db / 2.0
    gr[knee] = ((over[knee] + knee_db / 2.0) ** 2) / (2.0 * knee_db) * (1.0 - 1.0 / ratio)
    gr[over >= knee_db / 2.0] = over[over >= knee_db / 2.0] * (1.0 - 1.0 / ratio)
    gain = 10.0 ** (-gr / 20.0)
    y = x * gain[:, None]
    # soft limiter: shave residual peaks without hard clipping
    ceiling = 0.5
    y = ceiling * np.tanh(y / ceiling)
    return y


# --------------------------------------------------------------------------- #
# foley SFX
# --------------------------------------------------------------------------- #
def child_rngs(rng: np.random.Generator, count: int) -> list[np.random.Generator]:
    return [np.random.default_rng(int(rng.integers(1, 2 ** 31 - 1))) for _ in range(count)]


def sfx_page(rng: np.random.Generator) -> np.ndarray:
    """Soft paper page turn, close mic, 0.7 s."""
    dur = 0.7
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for ch, r in enumerate(child_rngs(rng, 2)):
        white = r.normal(0.0, 1.0, n)
        # page lift: soft low body 0.00-0.22 s
        lift = filt(white, sos("bandpass", [250.0, 1400.0], order=2))
        lift_env = np.exp(-((t - 0.12) / 0.09) ** 2)
        # main turn whoosh: air 0.08-0.55 s
        air = filt(white, sos("bandpass", [1100.0, 4800.0], order=2))
        air_env = np.exp(-((t - 0.30) / 0.13) ** 2)
        # airy high crinkle layer with flutter
        hiss = filt(white, sos("bandpass", [3500.0, 10000.0], order=2))
        flutter = 0.55 + 0.45 * np.sin(2 * np.pi * r.uniform(28.0, 42.0) * t + r.uniform(0, 6.28))
        hiss_env = np.exp(-((t - 0.26) / 0.16) ** 2) * flutter
        # flap / settle thud
        flap = filt(white, sos("bandpass", [130.0, 420.0], order=2))
        flap_env = np.exp(-((t - 0.50) / 0.05) ** 2)
        # crinkle grains
        grains = np.zeros(n)
        for _ in range(16):
            at = r.uniform(0.05, 0.56)
            gl = int(r.uniform(0.006, 0.018) * SR)
            if gl < 4:
                continue
            gt = np.arange(gl) / SR
            g = filt(r.normal(0.0, 1.0, gl), sos("bandpass", [2800.0, 9500.0], order=2))
            g = norm_peak(g, r.uniform(0.25, 0.95)) * np.exp(-gt / r.uniform(0.002, 0.006))
            i0 = int(at * SR)
            m = min(gl, n - i0)
            grains[i0:i0 + m] += g[:m]
        sig = (0.65 * lift * lift_env + 0.85 * air * air_env + 0.30 * hiss * hiss_env
               + 0.45 * flap * flap_env + 0.55 * grains)
        out[:, ch] = sig
    out = filt(out, sos("highpass", 90.0), axis=0)
    out = filt(out, sos("lowpass", 13000.0), axis=0)
    return norm_peak(out, 1.0)


def sfx_pencil(rng: np.random.Generator) -> np.ndarray:
    """Quick pencil scribble on paper with a final tick, 0.5 s."""
    dur = 0.5
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for ch, r in enumerate(child_rngs(rng, 2)):
        white = r.normal(0.0, 1.0, n)
        scratch = filt(white, sos("bandpass", [1700.0, 6800.0], order=2))
        # irregular hand pressure modulation ~11 Hz
        mod = filt(r.normal(0.0, 1.0, n), sos("lowpass", 12.0))
        mod = 0.60 + 0.40 * norm_peak(mod, 1.0)
        body_env = np.clip(t / 0.035, 0, 1) * np.clip((0.44 - t) / 0.09, 0, 1)
        sig = scratch * mod * body_env
        # paper bed
        bed = filt(white, sos("bandpass", [300.0, 1400.0], order=2))
        sig += 0.10 * bed * np.clip((0.46 - t) / 0.46, 0, 1)
        # discrete ticks
        for k in range(7):
            at = r.uniform(0.02, 0.42) if k < 6 else 0.445
            tl = int(r.uniform(0.008, 0.024) * SR)
            gt = np.arange(tl) / SR
            tick = filt(r.normal(0.0, 1.0, tl), sos("bandpass", [2600.0, 9000.0], order=2))
            tick = norm_peak(tick, 0.9 if k == 6 else r.uniform(0.25, 0.7))
            tick *= np.exp(-gt / r.uniform(0.0025, 0.005))
            i0 = int(at * SR)
            m = min(tl, n - i0)
            sig[i0:i0 + m] += tick[:m]
        out[:, ch] = sig
    out = filt(out, sos("highpass", 220.0), axis=0)
    out = filt(out, sos("lowpass", 12000.0), axis=0)
    return norm_peak(out, 1.0)


def sfx_pop(rng: np.random.Generator) -> np.ndarray:
    """Soft wooden pop: a warm pock + low body, 0.5 s."""
    dur = 0.5
    n = int(dur * SR)
    out = np.zeros((n, 2))
    r = child_rngs(rng, 1)[0]
    t0 = 0.02
    n_ev = int(0.24 * SR)
    tt = np.arange(n_ev) / SR
    f = 330.0 + 560.0 * np.exp(-tt / 0.016)          # 890 -> 330 Hz pop
    ph = 2 * np.pi * np.cumsum(f) / SR
    click = filt(r.normal(0.0, 1.0, n_ev), sos("bandpass", [1200.0, 6500.0], order=2)) * np.exp(-tt / 0.0022)
    pop = (np.sin(ph) * np.exp(-tt / 0.045)
           + 0.32 * np.sin(2 * np.pi * 205.0 * tt) * np.exp(-tt / 0.055)
           + 0.28 * np.sin(2 * np.pi * 620.0 * tt) * np.exp(-tt / 0.022)
           + 0.55 * click)
    i0 = int(t0 * SR)
    out[i0:i0 + n_ev, 0] += pop
    out[i0:i0 + n_ev, 1] += pop
    # tiny low body thump
    n_th = int(0.12 * SR)
    th = np.arange(n_th) / SR
    thump = np.sin(2 * np.pi * 155.0 * th) * np.exp(-th / 0.025) * 0.35
    i1 = int(t0 * SR)
    out[i1:i1 + n_th, 0] += thump
    out[i1:i1 + n_th, 1] += thump
    out = filt(out, sos("highpass", 70.0), axis=0)
    out = filt(out, sos("lowpass", 11000.0), axis=0)
    return norm_peak(out, 1.0)


def sfx_chime(rng: np.random.Generator) -> np.ndarray:
    """Warm two-note glockenspiel chime (F5 -> A5), 1.0 s."""
    dur = 1.0
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    partials = [(1.0, 1.00, 0.55), (2.0, 0.34, 0.35), (2.76, 0.42, 0.22),
                (4.10, 0.16, 0.12), (5.43, 0.09, 0.07)]
    notes = [(0.0, 698.46, -0.10, 1.00), (0.34, 880.00, 0.14, 0.86)]
    for t0, f0, pan, gain in notes:
        for ratio, amp, dec in partials:
            f = f0 * ratio * (1.0 + rng.uniform(-0.0004, 0.0004))
            phase = 2 * np.pi * f * t + rng.uniform(0.0, 2 * np.pi)
            env = np.where(t >= t0,
                           (1.0 - np.exp(-np.maximum(t - t0, 0.0) / 0.004))
                           * np.exp(-np.maximum(t - t0, 0.0) / dec), 0.0)
            sig = amp * gain * np.sin(phase) * env
            th = (pan + 1.0) * math.pi / 4.0
            out[:, 0] += sig * math.cos(th)
            out[:, 1] += sig * math.sin(th)
    # short warm room tail
    for ch, r in enumerate(child_rngs(rng, 2)):
        ir = r.normal(0.0, 1.0, int(0.35 * SR)) * np.exp(-np.arange(int(0.35 * SR)) / SR / 0.09)
        ir = filt(ir, sos("lowpass", 4000.0))
        ir /= (math.sqrt(float(np.sum(ir * ir))) + 1e-12)
        out[:, ch] += fftconvolve(out[:, ch], ir)[:n] * 0.22
    tail = np.clip((dur - t) / 0.09, 0.0, 1.0)
    out *= tail[:, None]
    out = filt(out, sos("lowpass", 7000.0), axis=0)
    return norm_peak(out, 1.0)


def sfx_swish(rng: np.random.Generator) -> np.ndarray:
    """Light paper swish, airy transition, 0.6 s."""
    dur = 0.6
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    bands = [(500.0, 1500.0, 0.17, 0.55), (1500.0, 3500.0, 0.26, 0.70),
             (3500.0, 8000.0, 0.33, 0.80), (8000.0, 14000.0, 0.22, 0.85)]
    for ch, r in enumerate(child_rngs(rng, 2)):
        white = r.normal(0.0, 1.0, n)
        sig = np.zeros(n)
        for lo, hi, amp, centre in bands:
            band = filt(white, sos("bandpass", [lo, hi], order=2))
            env = np.exp(-((t - centre * dur) / (0.42 * dur)) ** 2)
            sig += amp * band * env
        out[:, ch] = sig
    out = filt(out, sos("highpass", 180.0), axis=0)
    out = filt(out, sos("lowpass", 14500.0), axis=0)
    return norm_peak(out, 1.0)


def sfx_stamp(rng: np.random.Generator) -> np.ndarray:
    """Rubber stamp pressed firmly on paper: one dull thud, close mic, 0.5 s."""
    dur = 0.5
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    t0 = 0.035
    n_ev = int(0.30 * SR)
    tt = np.arange(n_ev) / SR
    r = child_rngs(rng, 1)[0]
    # dull low thud 95 -> 55 Hz + wood/rubber body
    f = 55.0 + 42.0 * np.exp(-tt / 0.030)
    ph = 2 * np.pi * np.cumsum(f) / SR
    thud = np.sin(ph) * np.exp(-tt / 0.075)
    body = 0.45 * np.sin(2 * np.pi * 158.0 * tt) * np.exp(-tt / 0.045)
    # paper slap at impact
    slap = filt(r.normal(0.0, 1.0, n_ev), sos("bandpass", [700.0, 4200.0], order=2)) * np.exp(-tt / 0.006)
    # rubber squish
    squish = filt(r.normal(0.0, 1.0, n_ev), sos("bandpass", [230.0, 900.0], order=2)) * np.exp(-tt / 0.030)
    ev = thud + body + 0.5 * slap + 0.35 * squish
    i0 = int(t0 * SR)
    m = min(n_ev, n - i0)
    out[i0:i0 + m, 0] += ev[:m]
    out[i0:i0 + m, 1] += ev[:m]
    # paper recoil a beat later
    n_rc = int(0.16 * SR)
    tr = np.arange(n_rc) / SR
    recoil = (filt(r.normal(0.0, 1.0, n_rc), sos("bandpass", [500.0, 3000.0], order=2))
              * np.exp(-tr / 0.012) * 0.16)
    i1 = int((t0 + 0.115) * SR)
    m = min(n_rc, n - i1)
    out[i1:i1 + m, 0] += recoil[:m]
    out[i1:i1 + m, 1] += recoil[:m]
    out = filt(out, sos("highpass", 45.0), axis=0)
    out = filt(out, sos("lowpass", 6500.0), axis=0)
    return norm_peak(out, 1.0)


SFX_FUNCS = {"page": sfx_page, "pencil": sfx_pencil, "pop": sfx_pop,
             "chime": sfx_chime, "swish": sfx_swish, "stamp": sfx_stamp}


def render_sfx() -> dict:
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    BUILD.mkdir(parents=True, exist_ok=True)
    results = {}
    log("  SFX:")
    for idx, (name, dur) in enumerate(SFX_SPEC):
        rng = np.random.default_rng(SFX_SEED + idx * 1000)
        sig = SFX_FUNCS[name](rng)
        want = int(round(dur * SR))
        if len(sig) != want:
            fixed = np.zeros((want, 2))
            m = min(want, len(sig))
            fixed[:m] = sig[:m]
            sig = fixed
        sig = norm_peak(sig, 10.0 ** (-6.5 / 20.0))     # leave room for mp3 overshoot
        wav = BUILD / f"{name}.wav"
        write_wav(wav, sig)
        mp3 = SFX_DIR / f"{name}.mp3"
        m = encode_mp3(wav, mp3, target_peak_db=-6.0, bitrate="320k", rounds=3)
        results[name] = m
        log(f"    {name:6s} {m['dur']:.3f}s  peak {m['peak_db']:5.2f} dBFS  RMS {m['rms_db']:6.2f} dBFS")
    return results


# --------------------------------------------------------------------------- #
# main
# --------------------------------------------------------------------------- #
def main() -> int:
    ap = argparse.ArgumentParser(description="Deterministic CC0 music bed + foley SFX generator")
    ap.add_argument("--only", choices=("music", "sfx", "all"), default="all")
    ap.add_argument("--debug", action="store_true", help="print extra level diagnostics")
    args = ap.parse_args()

    log(f"make-music.py  {BPM:.1f} BPM  {BAR:.2f}s/bar  {BARS} bars  total {TOTAL:.2f}s")
    if args.only in ("music", "all"):
        log(f"music -> {MUSIC_MP3.relative_to(ROOT)}")
        render_music()
    if args.only in ("sfx", "all"):
        render_sfx()
    log("done.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
