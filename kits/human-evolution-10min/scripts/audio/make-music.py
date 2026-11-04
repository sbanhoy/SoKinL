#!/usr/bin/env python3
"""Self-authored, deterministic, CC0 ambient-cinematic score + 7 SFX for
"TỪ VƯỢN ĐẾN NGƯỜI" (10-min Discovery-style documentary).

Everything is synthesised from scratch with numpy/scipy: no samples, no loops,
no third-party / AI music service, no vocals. Only fixed seeds + arithmetic.

Music (`assets/audio/music/bgm.wav`):
  * 48 kHz stereo, 62.0 BPM, 4/4, beat 0 == bar 1 == t 0.0 s, D minor.
  * chord bed Dm - Bb - F - C, one chord per bar (4-bar loop, 15.4839 s).
  * layers: low drone (D + A fifth) -> warm pad -> sparse piano -> air
    -> heartbeat (chapter 3-5 window only) -> swell before the outro.
  * length >= 610 s (default 612 s), fade in 4 s, fade out over the last 8 s.
  * deterministic: every random draw comes from np.random.default_rng(seed).

SFX (`assets/audio/sfx/*.wav`): whoosh 0.8 s, boom 1.8 s, riser 2.5 s,
page 0.6 s, tick 0.2 s, heartbeat 1.2 s, shimmer 1.5 s - 48 kHz stereo.

The script also measures real peak / integrated LUFS of what it wrote and
records it in the meta JSON next to the audio.

Usage (from the project root):
    ~/.agentvid/py/bin/python3 scripts/audio/make-music.py
    ~/.agentvid/py/bin/python3 scripts/audio/make-music.py --timeline data/timeline.json
    ~/.agentvid/py/bin/python3 scripts/audio/make-music.py --only sfx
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
from scipy.signal import butter, oaconvolve, sosfilt

# --------------------------------------------------------------------------- #
# constants
# --------------------------------------------------------------------------- #
SR = 48_000
BPM = 62.0
BEAT = 60.0 / BPM                      # 0.967741935... s
BAR = 4.0 * BEAT                       # 3.870967... s
SEED = 20_261_027
DURATION = 612.0                       # >= 610 s, the film is 600 s

A4 = 440.0
NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5,
        "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def freq(name: str) -> float:
    """'A4' / 'Bb2' / 'F#3' -> Hz."""
    i = 1
    while i < len(name) and name[i] in "#b":
        i += 1
    pitch, octave = name[:i], int(name[i:])
    return A4 * 2.0 ** ((NOTE[pitch] + (octave - 4) * 12 - 9) / 12.0)


# Dm - Bb - F - C, one chord per bar; voicings chosen for a warm low register.
CHORDS = {
    "Dm": ["D3", "F3", "A3", "D4"],
    "Bb": ["Bb2", "D3", "F3", "Bb3"],
    "F":  ["F2", "A2", "C3", "F3"],
    "C":  ["C3", "E3", "G3", "C4"],
}
ROOTS = {"Dm": ["D2", "A2"], "Bb": ["Bb1", "F2"], "F": ["F1", "C2"], "C": ["C2", "G2"]}
PROGRESSION = ["Dm", "Bb", "F", "C"]
D_MINOR_SCALE = ["D4", "E4", "F4", "G4", "A4", "Bb4", "C5", "D5", "F5", "A5"]

# Default segment timing: matches CONTENT-SPEC section 1 budget (600 s film).
DEFAULT_SECTIONS = [
    ("intro", 0.0, 15.0), ("title", 15.0, 43.0),
    ("ch1", 43.0, 111.0), ("ch2", 111.0, 181.0), ("ch3", 181.0, 255.0),
    ("ch4", 255.0, 333.0), ("ch5", 333.0, 411.0), ("ch6", 411.0, 484.0),
    ("ch7", 484.0, 552.0), ("outro", 552.0, 568.0), ("credits", 568.0, 600.0),
]

MUSIC_DIR = Path("assets/audio/music")
SFX_DIR = Path("assets/audio/sfx")


# --------------------------------------------------------------------------- #
# small dsp helpers
# --------------------------------------------------------------------------- #
def n_of(seconds: float) -> int:
    return int(round(seconds * SR))


def t_axis(seconds: float) -> np.ndarray:
    return np.arange(n_of(seconds), dtype=np.float64) / SR


def db_to_gain(db: float) -> float:
    return 10.0 ** (db / 20.0)


def gain_to_db(x: float) -> float:
    return 20.0 * math.log10(max(x, 1e-12))


def rms_db(x: np.ndarray) -> float:
    return 10.0 * math.log10(float(np.mean(np.square(x))) + 1e-20)


def peak_db(x: np.ndarray) -> float:
    return gain_to_db(float(np.max(np.abs(x))) + 1e-20)


def normalize_peak(x: np.ndarray, target_db: float) -> np.ndarray:
    p = float(np.max(np.abs(x)))
    if p < 1e-9:
        return x
    return x * (db_to_gain(target_db) / p)


def env_ar(n: int, attack: float, release: float, curve: float = 2.0) -> np.ndarray:
    """Smooth attack/release envelope (cosine-shaped, then exponential feel)."""
    a = max(1, min(n, n_of(attack)))
    r = max(1, min(n, n_of(release)))
    env = np.ones(n)
    attack_curve = np.linspace(0.0, 1.0, a) ** (1.0 / curve) if curve else np.linspace(0, 1, a)
    env[:a] = 0.5 - 0.5 * np.cos(np.pi * attack_curve)
    release_curve = np.linspace(1.0, 0.0, r)
    env[n - r:] *= (0.5 + 0.5 * np.cos(np.pi * (1.0 - release_curve)))
    return env


def env_exp(n: int, tau: float, attack: float = 0.004) -> np.ndarray:
    t = np.arange(n) / SR
    env = np.exp(-t / tau)
    a = max(2, min(n, n_of(attack)))
    env[:a] *= np.linspace(0.0, 1.0, a) ** 0.6
    return env


def lowpass(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    cutoff = min(cutoff, SR * 0.45)
    sos = butter(order, cutoff / (SR / 2.0), btype="low", output="sos")
    return sosfilt(sos, x)


def highpass(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    sos = butter(order, cutoff / (SR / 2.0), btype="high", output="sos")
    return sosfilt(sos, x)


def bandpass(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    lo = max(10.0, lo)
    hi = min(SR * 0.45, max(lo * 1.2, hi))
    sos = butter(order, [lo / (SR / 2.0), hi / (SR / 2.0)], btype="band", output="sos")
    return sosfilt(sos, x)


def soft_limit(x: np.ndarray, ceiling_db: float = -1.0) -> np.ndarray:
    """tanh knee only near the top, preserves level below ~-6 dBFS."""
    ceiling = db_to_gain(ceiling_db)
    return ceiling * np.tanh(x / ceiling)


def pan_gains(pan: float) -> tuple[float, float]:
    """equal-power pan, pan in [-1, 1]."""
    pan = max(-1.0, min(1.0, pan))
    angle = (pan + 1.0) * 0.25 * math.pi
    return math.cos(angle), math.sin(angle)


def add_mono(bus: np.ndarray, sig: np.ndarray, t: float, gain: float = 1.0, pan: float = 0.0) -> None:
    i = int(round(t * SR))
    if i >= bus.shape[1]:
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    seg = sig[: bus.shape[1] - i]
    if seg.size == 0:
        return
    gl, gr = pan_gains(pan)
    bus[0, i:i + seg.size] += seg * gain * gl
    bus[1, i:i + seg.size] += seg * gain * gr


def add_stereo(bus: np.ndarray, sig: np.ndarray, t: float, gain: float = 1.0) -> None:
    i = int(round(t * SR))
    if i >= bus.shape[1] or i < 0:
        return
    seg = sig[:, : bus.shape[1] - i]
    bus[:, i:i + seg.shape[1]] += seg * gain


def make_ir(rng: np.random.Generator, seconds: float = 2.6, rt60: float = 2.9,
            bright: float = 0.55) -> np.ndarray:
    """Stereo exponentially-decaying noise IR (decorrelated L/R)."""
    n = n_of(seconds)
    t = np.arange(n) / SR
    env = np.exp(-6.9078 * t / rt60)
    ir = np.empty((2, n))
    for ch in range(2):
        noise = rng.standard_normal(n)
        # darker as it decays: one-pole-ish lowpass whose cutoff drops
        noise = bandpass(noise, 120.0, 1200.0 + 7000.0 * bright)
        ir[ch] = noise * env
    ir[0, 0] += 0.5          # direct-ish early energy
    ir[1, 0] += 0.45
    for ch in range(2):
        ir[ch] /= np.max(np.abs(ir[ch])) + 1e-9
    return ir


def reverb(x_mono: np.ndarray, ir: np.ndarray, mix: float = 0.35) -> np.ndarray:
    """Overlap-add convolution reverb; returns stereo, level-matched to input."""
    dry = x_mono.astype(np.float32)
    wet = np.empty((2, dry.size), dtype=np.float32)
    for ch in range(2):
        wet[ch] = oaconvolve(dry, ir[ch].astype(np.float32), mode="full")[: dry.size]
    wet *= (rms_db(dry) - rms_db(wet.mean(axis=0))) * 0 + db_to_gain(rms_db(dry) - rms_db(wet.mean(axis=0)))
    out = np.empty((2, dry.size), dtype=np.float32)
    for ch in range(2):
        out[ch] = (1.0 - mix) * dry + mix * wet[ch]
    return out


# --------------------------------------------------------------------------- #
# voices / layers
# --------------------------------------------------------------------------- #
def drone_layer(n: int, rng: np.random.Generator) -> tuple[np.ndarray, np.ndarray]:
    """Low D drone + A fifth, slow breathing LFO, stereo spread. 48 kHz stereo."""
    t = np.arange(n) / SR
    out = np.zeros((2, n), dtype=np.float64)
    # D1/D2 root, A2 fifth - 3 detuned sines per channel for width
    specs = [("D2", 0.56), ("D1", 0.26), ("A2", 0.20)]
    for ch, detune in ((0, -0.07), (1, 0.07)):
        for name, amp in specs:
            f = freq(name) * (1.0 + detune / 100.0)
            phase = rng.uniform(0, 2 * math.pi)
            out[ch] += amp * np.sin(2 * math.pi * f * t + phase)
            out[ch] += amp * 0.18 * np.sin(2 * math.pi * f * 2 * t + phase * 1.7)
    # slow breathing: 3 phase-locked LFOs (0.021 Hz ~ 48 s)
    lfo = 0.78 + 0.22 * np.sin(2 * math.pi * 0.021 * t + 0.4)
    lfo2 = 0.85 + 0.15 * np.sin(2 * math.pi * 0.013 * t + 2.1)
    out *= (lfo * lfo2)[None, :]
    # sub rumble: filtered noise, very low, mono-ish
    rumble = lowpass(rng.standard_normal(n), 60.0, order=2) * 0.55
    out += rumble[None, :] * np.array([[0.9], [0.9]])
    out = lowpass(out, 160.0, order=2)
    return out.astype(np.float32), normalize_peak(out, -20.0)


def pad_bar(chord: str, dur: float, rng: np.random.Generator) -> np.ndarray:
    """Warm additive pad for one chord, mono, with slow attack/release baked by caller."""
    n = n_of(dur)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    notes = CHORDS[chord]
    for idx, name in enumerate(notes):
        f0 = freq(name)
        amp = 0.9 if idx == 0 else (0.72 if idx < 3 else 0.5)
        for voice, cents in enumerate((-5.0, 0.0, 5.5)):
            f = f0 * 2.0 ** (cents / 1200.0)
            phase = rng.uniform(0, 2 * math.pi)
            vgain = 0.72 if voice == 1 else 0.55
            # low fundamental + upper-octave doubling (a film pad lives in the mids;
            # the bare fundamental alone reads as mud on a 10-minute bed)
            sig += amp * 0.30 * vgain * (
                np.sin(2 * math.pi * f * t + phase)
                + 0.34 * np.sin(2 * math.pi * f * 2 * t + phase * 1.31)
                + 0.14 * np.sin(2 * math.pi * f * 3 * t + phase * 0.77)
            )
            sig += amp * 0.60 * vgain * (
                np.sin(2 * math.pi * f * 2 * t + phase * 0.61)
                + 0.38 * np.sin(2 * math.pi * f * 4 * t + phase * 1.13)
                + 0.15 * np.sin(2 * math.pi * f * 6 * t + phase * 0.37)
            )
    sig /= max(1e-9, np.max(np.abs(sig)))
    return lowpass(sig, 2900.0, order=2)


def piano_note(f0: float, dur: float, vel: float, rng: np.random.Generator) -> np.ndarray:
    """Felt-piano-ish note: additive partials, hammer noise, exponential decay."""
    n = n_of(dur)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    inharm = 1.0 + rng.uniform(-0.0004, 0.0004)
    partials = [(1, 1.00, 1.15), (2, 0.46, 0.72), (3, 0.22, 0.50), (4, 0.11, 0.34),
                (5, 0.06, 0.24), (6, 0.03, 0.18)]
    for h, amp, tau in partials:
        f = f0 * h * (inharm ** h)
        if f > SR * 0.42:
            continue
        sig += amp * np.exp(-t / (tau * 1.35)) * np.sin(2 * math.pi * f * t + rng.uniform(0, 6.28))
    # hammer: short bandpassed noise burst
    hammer = rng.standard_normal(n) * np.exp(-t / 0.012)
    hammer = bandpass(hammer, 800.0, 5200.0) * 0.10
    sig = sig * (0.35 + 0.65 * np.exp(-t / 0.9)) + hammer
    sig *= env_ar(n, 0.006, 0.05, curve=1.4)
    sig = lowpass(sig, 6200.0, order=2)
    sig *= vel
    sig /= max(1e-9, np.max(np.abs(sig)))
    return sig


def thump(vel: float, rng: np.random.Generator) -> np.ndarray:
    """Single heartbeat thump: pitch-dropping sine + soft click, ~0.30 s."""
    dur = 0.34
    n = n_of(dur)
    t = np.arange(n) / SR
    f = 66.0 * np.exp(-t / 0.10) + 34.0
    phase = 2 * math.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t / 0.085) * env_exp(n, 0.085, 0.006)
    click = lowpass(rng.standard_normal(n) * np.exp(-t / 0.008), 420.0) * 0.25
    sig = body + click
    sig = lowpass(sig, 220.0, order=2)
    sig *= vel
    return sig / max(1e-9, np.max(np.abs(sig)))


def swell(dur: float, rng: np.random.Generator, bright: float = 1.0) -> np.ndarray:
    """Rising noise/string swell, ~dur seconds, ends at full amplitude."""
    n = n_of(dur)
    t = np.arange(n) / SR
    rise = (t / dur) ** 2.2
    noise = rng.standard_normal(n)
    bands = [(80.0, 380.0, 0.55), (380.0, 1600.0, 0.75), (1600.0, 5200.0, 0.55 * bright)]
    sig = np.zeros(n)
    for lo, hi, amp in bands:
        band = bandpass(noise, lo, hi)
        sig += amp * band / (np.max(np.abs(band)) + 1e-9)
    # rising cluster of strings (D3 A3 D4 A4)
    for name, amp, ph in (("D3", 0.55, 0.0), ("A3", 0.4, 1.3), ("D4", 0.3, 2.2), ("A4", 0.18, 4.0)):
        f = freq(name) * (1.0 + 0.0015 * np.sin(2 * math.pi * 0.7 * t))
        sig += amp * 0.5 * np.sin(2 * math.pi * f * t + ph) * np.sin(2 * math.pi * 0.9 * t) ** 2
    sig *= rise
    sig *= env_ar(n, 0.03, 0.10, curve=1.2)
    sig = lowpass(sig, 6800.0, order=2)
    return sig / max(1e-9, np.max(np.abs(sig)))


def air_layer(n: int, rng: np.random.Generator) -> np.ndarray:
    """Very quiet filtered-noise room tone (stereo)."""
    out = np.empty((2, n), dtype=np.float32)
    for ch in range(2):
        noise = rng.standard_normal(n)
        noise = (bandpass(noise, 90.0, 1400.0) * 0.6
                 + bandpass(noise, 1400.0, 5200.0) * 0.20
                 + bandpass(noise, 5200.0, 11000.0) * 0.06)
        out[ch] = noise
    return out


# --------------------------------------------------------------------------- #
# music render
# --------------------------------------------------------------------------- #
def load_sections(timeline_path: Path | None) -> tuple[list[tuple[str, float, float]], float]:
    if timeline_path and timeline_path.exists():
        tl = json.loads(timeline_path.read_text(encoding="utf8"))
        fps = float(tl.get("fps", 30))
        segs = []
        for s in tl["segments"]:
            start = s["startFrame"] / fps
            end = (s["startFrame"] + s["durationFrames"]) / fps
            segs.append((s["id"], start, end))
        film_end = float(tl.get("totalSeconds", segs[-1][2]))
        return segs, film_end
    return list(DEFAULT_SECTIONS), 600.0


def chord_at(bar: int) -> str:
    return PROGRESSION[bar % 4]


def render_music(duration: float, sections: list[tuple[str, float, float]],
                 film_end: float, seed: int) -> dict:
    rng = np.random.default_rng(seed)
    n = n_of(duration)
    bars = int(math.ceil(duration / BAR)) + 1
    bus = np.zeros((2, n), dtype=np.float32)
    wet_mono = np.zeros(n, dtype=np.float32)      # sent to the convolution reverb

    sec = {name: (a, b) for name, a, b in sections}
    chap_start = {k: v[0] for k, v in sec.items()}
    title_start, title_end = sec.get("title", (15.0, 43.0))
    ch3_start = chap_start.get("ch3", sec.get("ch2", (181.0, 0))[1] if "ch2" in sec else 181.0)
    ch5_end = sec.get("ch5", (411.0, 0))[1] if "ch5" in sec else 411.0
    outro_start = chap_start.get("outro", film_end * 0.92)
    credits_start = chap_start.get("credits", film_end * 0.947)

    # ---- 1. drone: whole piece, dips under the title, breathes --------------
    drone, drone_norm = drone_layer(n, rng)
    add_stereo(bus, drone * 0.20, 0.0)

    # ---- 2. pad: one chord per bar, 4-bar loop, overlapping tails ----------
    pad_gain = np.ones(n, dtype=np.float32)
    for name, a, b in sections:
        i0, i1 = n_of(a), min(n, n_of(b))
        if name in ("intro",):
            pad_gain[i0:i1] = 0.55
        elif name in ("title",):
            pad_gain[i0:i1] = 0.80
        elif name == "outro":
            pad_gain[i0:i1] = 0.62
        elif name == "credits":
            pad_gain[i0:i1] = 0.45
        else:
            pad_gain[i0:i1] = 0.70
    pad_raw = np.zeros(n, dtype=np.float32)
    pad_start = 2.0
    for bar in range(bars):
        t0 = pad_start + bar * BAR
        if t0 >= duration:
            break
        dur = BAR + 1.6                       # overlap into the next bar
        chord = chord_at(bar)
        voice = pad_bar(chord, dur, rng)
        # per-bar humanisation + slow section amplitude
        vel = 0.72 + 0.28 * rng.random()
        i = n_of(t0)
        seg = voice[: n - i] * vel
        env = env_ar(seg.size, 1.3, 1.7, curve=2.2)
        pad_raw[i:i + seg.size] += (seg * env).astype(np.float32)
    pad_raw /= max(1e-9, float(np.max(np.abs(pad_raw))))
    pad_raw *= 0.9
    pad = lowpass(pad_raw, 4200.0, order=2).astype(np.float32)
    # low-frequency stereo width via tiny allpass-ish delays
    pad_l = pad
    pad_r = np.roll(pad, n_of(0.011))
    pad_r[: n_of(0.011)] = 0
    pad_l = pad * 0.85 + np.roll(pad, n_of(0.007)) * 0.15
    pad_l[: n_of(0.007)] = 0
    add_stereo(bus, np.stack([pad_l, pad_r]) * (0.30 * pad_gain), 0.0)
    wet_mono += pad_raw * 0.5

    # ---- 2b. glass: high chord tones, slow tremolo, adds air in 1-6 kHz -----
    glass = np.zeros(n, dtype=np.float32)
    for bar in range(bars):
        t0 = pad_start + bar * BAR
        if t0 >= duration:
            break
        chord = chord_at(bar)
        dur = BAR + 1.2
        nn = n_of(dur)
        tt = np.arange(nn) / SR
        chord_sig = np.zeros(nn)
        for j, name2 in enumerate(CHORDS[chord]):
            f2 = freq(name2)
            while f2 < 440.0:            # fold the voicing into the singing 440-1400 Hz zone
                f2 *= 2.0
            while f2 > 1400.0:
                f2 /= 2.0
            f2 *= 2.0 ** (rng.uniform(-3, 3) / 1200.0)
            ph = rng.uniform(0, 2 * math.pi)
            trem = 0.7 + 0.3 * np.sin(2 * math.pi * (0.11 + 0.03 * j) * tt + ph)
            chord_sig += (0.55 if j == 0 else 0.4) * np.sin(2 * math.pi * f2 * tt + ph) * trem
        chord_sig *= env_ar(nn, 1.6, 1.6, curve=2.0) * (0.75 + 0.25 * rng.random())
        i = n_of(t0)
        seg = chord_sig[: n - i]
        glass[i:i + seg.size] += seg.astype(np.float32)
    glass = lowpass(glass.astype(np.float64), 6200.0, order=2).astype(np.float32)
    glass /= max(1e-9, float(np.max(np.abs(glass))))
    glass_gain = np.interp(np.arange(n), [0, n_of(600), n], [0.5, 0.5, 0.35]).astype(np.float32)
    add_stereo(bus, np.stack([glass, np.roll(glass, n_of(0.013))]) * (0.16 * glass_gain), 0.0)

    # ---- 3. piano: sparse chord-tone / modal notes -------------------------
    def place_piano(time_s: float, note: str, vel: float, dur: float, pan: float) -> None:
        if time_s >= duration:
            return
        sig = piano_note(freq(note), dur, vel, rng)
        add_mono(bus, sig.astype(np.float32), time_s, 0.42 * vel, pan)
        n0 = n_of(time_s)
        m = min(n, n0 + sig.size)
        wet_mono[n0:m] += (sig[: m - n0] * 0.55).astype(np.float32)

    # title motif: D4 F4 A4 C5 | A4 F4 D4 - played twice, soft
    motif = [("D4", 0.0, 2.0), ("F4", 0.75, 2.0), ("A4", 1.5, 2.2), ("C5", 2.4, 2.6),
             ("A4", 1.0, 2.0), ("F4", 2.1, 2.0), ("D4", 2.9, 3.0)]
    for rep in range(2):
        base = title_start + rep * 2 * BAR + 0.35
        for j, (note, off, dur) in enumerate(motif):
            place_piano(base + off * BEAT, note, 0.42 + 0.05 * rng.random(), dur, -0.25 + 0.5 * (j % 2))
    # chapters: sparse notes every 2-3 bars, modal colour, wider stereo
    bar = int((title_end) / BAR) + 1
    while bar * BAR < outro_start:
        t0 = bar * BAR + (rng.random() * 0.4 - 0.2)
        if t0 > title_end + 4.0:
            chord = chord_at(bar)
            tone = CHORDS[chord][int(rng.integers(0, len(CHORDS[chord])))]
            # occasionally a modal step above for movement
            if rng.random() < 0.30:
                tone = D_MINOR_SCALE[int(rng.integers(0, len(D_MINOR_SCALE)))]
            place_piano(t0, tone, 0.26 + 0.14 * rng.random(), 2.6 + rng.random() * 1.4,
                        -0.6 + 1.2 * rng.random())
            if rng.random() < 0.38:           # occasional soft second voice a fifth above
                place_piano(t0 + BEAT * (0.5 + rng.random()), tone, 0.15 + 0.08 * rng.random(), 2.2,
                            -0.5 + 1.0 * rng.random())
        bar += 2 + int(rng.integers(0, 2))
    # outro: one held phrase, resolving home
    for j, (note, off) in enumerate((("D4", 0.0), ("F4", 0.55), ("A4", 1.2), ("D5", 2.1))):
        place_piano(outro_start + off * BEAT + 0.2, note, 0.36 - 0.03 * j, 3.4, -0.2 + 0.15 * j)
    # credits: one final low D
    place_piano(credits_start + 2.4, "D3", 0.30, 4.0, 0.0)
    place_piano(credits_start + 2.4 + 1.1 * BEAT, "A3", 0.22, 4.0, 0.2)

    # ---- 4. air / room tone ------------------------------------------------
    air = air_layer(n, rng)
    add_stereo(bus, normalize_peak(air, -34.0), 0.0)

    # ---- 5. heartbeat under ch3-ch5 ---------------------------------------
    hb_start = max(0.0, ch3_start)
    hb_end = min(duration, ch5_end)
    tpos = hb_start
    while tpos < hb_end:
        lub = thump(0.9, rng)
        dub = thump(0.62, rng)
        add_mono(bus, lub.astype(np.float32), tpos, 0.055, -0.12)
        add_mono(bus, dub.astype(np.float32), tpos + 0.235, 0.055, 0.12)
        wet_mono[n_of(tpos):min(n, n_of(tpos) + lub.size)] += lub[: max(0, min(n, n_of(tpos) + lub.size) - n_of(tpos))].astype(np.float32) * 0.12
        tpos += BEAT
    # fade the heartbeat in/out at the window edges
    i0, i1 = n_of(hb_start), min(n, n_of(hb_end))
    if i1 > i0:
        edge = min(n_of(6.0), (i1 - i0) // 2)
        if edge > 0:
            bus[:, i0:i0 + edge] *= np.linspace(0.0, 1.0, edge)[None, :] ** 0.7
            bus[:, i1 - edge:i1] *= np.linspace(1.0, 0.0, edge)[None, :] ** 0.7

    # ---- 6. swells: into ch1 (after title) and into the outro --------------
    for target, dur, gain in ((title_end, 4.0, 0.16), (outro_start, 9.0, 0.30)):
        if target - dur <= 0 or target > duration:
            continue
        sw = swell(dur, rng, bright=1.0 if target != title_end else 0.7)
        add_mono(bus, sw.astype(np.float32), target - dur, gain, 0.0)
        n0 = n_of(target - dur)
        wet_mono[n0:min(n, n0 + sw.size)] += sw[: max(0, min(n, n0 + sw.size) - n0)].astype(np.float32) * 0.18

    # ---- 7. convolution reverb on the wet bus ------------------------------
    ir = make_ir(rng, seconds=3.0, rt60=3.4, bright=0.6)
    wet = reverb(wet_mono, ir, mix=0.9)
    # keep the reverb well under the direct sound, and duck the reverb when dry is loud
    add_stereo(bus, wet * 0.55, 0.0)

    # ---- 8. global shape: fade in/out, gentle high-pass, soft limit --------
    t = np.arange(n) / SR
    fade_in = np.clip(t / 4.0, 0.0, 1.0) ** 1.5
    fade_out = np.clip((duration - t) / 8.0, 0.0, 1.0) ** 1.8
    bus *= (fade_in * fade_out)[None, :].astype(np.float32)
    for ch in range(2):
        bus[ch] = highpass(bus[ch].astype(np.float64), 24.0, order=2)
    # section gain trims: credits quieter, intro quieter, chapters steady
    trim = np.ones(n, dtype=np.float32)
    for name, a, b in sections:
        i0, i1 = n_of(a), min(n, n_of(b))
        if name == "intro":
            trim[i0:i1] *= 0.82
        elif name == "title":
            trim[i0:i1] *= 0.92
        elif name in ("outro", "credits"):
            trim[i0:i1] *= 0.80
    bus *= trim[None, :]
    bus = np.stack([soft_limit(bus[ch], -1.5) for ch in range(2)])
    bus = normalize_peak(bus, -6.0)
    return {"audio": bus.astype(np.float32), "bars": bars,
            "heartbeat": [hb_start, hb_end], "sections": sections}


# --------------------------------------------------------------------------- #
# sfx
# --------------------------------------------------------------------------- #
def sfx_whoosh(rng: np.random.Generator) -> np.ndarray:
    dur = 0.8
    n = n_of(dur)
    t = np.arange(n) / SR
    noise = rng.standard_normal((2, n))
    out = np.zeros((2, n))
    prog = t / dur
    for ch in range(2):
        low_b = bandpass(noise[ch], 110.0, 420.0)
        mid_b = bandpass(noise[ch], 420.0, 1900.0)
        hi_b = bandpass(noise[ch], 1900.0, 6800.0)
        # sweep feel: mid band peaks at 45 % of the clip, highs after
        env = np.sin(np.pi * np.clip(prog, 0, 1)) ** 1.6
        mid = mid_b * np.exp(-((prog - 0.45) ** 2) / 0.10)
        hi = hi_b * np.exp(-((prog - 0.60) ** 2) / 0.045)
        out[ch] = low_b * env * 0.5 + mid * 0.9 + hi * 0.35
    # stereo travel L -> R
    out[0] *= np.clip(1.15 - prog, 0.1, 1.0) ** 1.4
    out[1] *= np.clip(0.15 + prog, 0.1, 1.0) ** 1.4
    out *= env_ar(n, 0.04, 0.18, curve=1.6)[None, :]
    return normalize_peak(out, -4.0)


def sfx_boom(rng: np.random.Generator) -> np.ndarray:
    dur = 1.8
    n = n_of(dur)
    t = np.arange(n) / SR
    f = 62.0 * np.exp(-t / 0.42) + 27.0
    sub = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.55) * env_exp(n, 0.5, 0.006)
    click = lowpass(rng.standard_normal(n) * np.exp(-t / 0.02), 900.0) * 0.35
    body = bandpass(rng.standard_normal(n), 90.0, 700.0) * np.exp(-t / 0.16) * 0.5
    mono = sub * 1.0 + click + body
    mono = lowpass(mono, 1600.0, order=2)
    mono /= np.max(np.abs(mono)) + 1e-9
    ir = make_ir(rng, seconds=1.4, rt60=1.6, bright=0.3)
    out = reverb(mono, ir, mix=0.55)
    out *= env_ar(n, 0.005, 0.25, curve=1.2)[None, :]
    return normalize_peak(out, -3.0)


def sfx_riser(rng: np.random.Generator) -> np.ndarray:
    dur = 2.5
    n = n_of(dur)
    t = np.arange(n) / SR
    prog = t / dur
    noise = rng.standard_normal(n)
    sig = np.zeros(n)
    for lo, hi, amt in ((120.0, 500.0, 0.5), (500.0, 2200.0, 0.8), (2200.0, 7600.0, 0.6)):
        b = bandpass(noise, lo, hi)
        sig += amt * b / (np.max(np.abs(b)) + 1e-9) * prog ** 1.5
    # rising sine cluster
    for name, amp in (("D3", 0.5), ("A3", 0.35), ("D4", 0.3), ("A4", 0.2)):
        f = freq(name) * 2.0 ** (prog * 0.22)          # ~+2.5 semitones over the riser
        sig += amp * np.sin(2 * math.pi * f * t) * prog ** 2.0
    # accelerating ticks
    tick = _tick_click(rng)
    pos = 0.0
    interval = 0.16
    while pos < dur - 0.05:
        pos += interval * (0.90 - 0.5 * prog[int(min(n - 1, n_of(pos)))])
        i = n_of(pos)
        if i < n - tick.size:
            sig[i:i + tick.size] += tick * 0.25 * (0.3 + prog[i])
        interval = max(0.03, interval * 0.92)
    sig = highpass(sig, 90.0, order=2)
    sig *= env_ar(n, 0.05, 0.06, curve=1.0)
    out = np.stack([sig, np.roll(sig, n_of(0.006))])
    out[:, : n_of(0.006)] = sig[: n_of(0.006)]
    return normalize_peak(out, -5.0)


def _tick_click(rng: np.random.Generator) -> np.ndarray:
    n = n_of(0.05)
    t = np.arange(n) / SR
    sig = np.sin(2 * math.pi * 2400.0 * t) * np.exp(-t / 0.008)
    sig += bandpass(rng.standard_normal(n) * np.exp(-t / 0.003), 3000.0, 9000.0) * 0.7
    return sig / (np.max(np.abs(sig)) + 1e-9)


def sfx_page(rng: np.random.Generator) -> np.ndarray:
    dur = 0.6
    n = n_of(dur)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for ch in range(2):
        noise = rng.standard_normal(n)
        swish1 = bandpass(noise, 1300.0, 5600.0) * np.exp(-((t - 0.13) ** 2) / 0.006)
        swish2 = bandpass(noise, 900.0, 4200.0) * np.exp(-((t - 0.34) ** 2) / 0.010)
        crinkle = bandpass(rng.standard_normal(n), 2500.0, 7500.0) * (rng.random(n) < 0.004) * 1.4
        out[ch] = swish1 * 0.55 + swish2 * 0.75 + crinkle * 0.4
    out[0] *= 0.85
    out[1] *= 1.05
    out *= env_ar(n, 0.01, 0.12, curve=1.5)[None, :]
    return normalize_peak(out, -8.0)


def sfx_tick(rng: np.random.Generator) -> np.ndarray:
    n = n_of(0.2)
    sig = np.zeros(n)
    click = _tick_click(rng) * 0.6
    sig[: click.size] += click
    body = bandpass(rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * 0.03)), 1800.0, 6500.0) * 0.25
    sig += body
    sig *= env_ar(n, 0.002, 0.06, curve=1.0)
    return normalize_peak(np.stack([sig, np.roll(sig, 6)]), -9.0)


def sfx_heartbeat(rng: np.random.Generator) -> np.ndarray:
    dur = 1.2
    n = n_of(dur)
    out = np.zeros(n)
    for off, vel in ((0.0, 1.0), (0.33, 0.72), (0.62, 0.45)):
        th = thump(vel, rng)
        i = n_of(off)
        out[i:i + th.size] += th[: n - i] * 0.9
    ir = make_ir(rng, seconds=0.9, rt60=1.2, bright=0.25)
    st = reverb(out, ir, mix=0.35)
    st *= env_ar(n, 0.006, 0.3, curve=1.2)[None, :]
    return normalize_peak(st, -5.0)


def sfx_shimmer(rng: np.random.Generator) -> np.ndarray:
    dur = 1.5
    n = n_of(dur)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for ch, pan in ((0, -0.4), (1, 0.4)):
        sig = np.zeros(n)
        for i, (name, amp, tau) in enumerate((("D5", 0.5, 0.55), ("A5", 0.4, 0.45), ("D6", 0.3, 0.35),
                                              ("F6", 0.18, 0.28), ("A6", 0.12, 0.22), ("D7", 0.07, 0.16))):
            f = freq(name) * 2.0 ** (rng.uniform(-0.002, 0.002))
            ph = rng.uniform(0, 2 * math.pi) + i * 0.9
            sig += amp * np.sin(2 * math.pi * f * t + ph) * np.exp(-t / tau)
        sparkle = bandpass(rng.standard_normal(n), 4000.0, 12000.0) * np.exp(-t / 0.35) * 0.12
        sig = sig + sparkle
        sig *= env_ar(n, 0.01, 0.5, curve=1.4)
        out[ch] = sig
    out = highpass(out, 200.0, order=2)
    return normalize_peak(out, -7.0)


# --------------------------------------------------------------------------- #
# output + measurement
# --------------------------------------------------------------------------- #
def write_wav(path: Path, audio: np.ndarray, target_peak_db: float | None = None) -> None:
    """Write float stereo [-1,1] as 24-bit-friendly int16 PCM (peak headroom kept)."""
    a = np.asarray(audio, dtype=np.float64)
    if a.ndim == 1:
        a = np.stack([a, a])
    if target_peak_db is not None:
        a = normalize_peak(a, target_peak_db)
    a = np.clip(a, -1.0, 1.0).T
    pcm = np.round(a * 32767.0).astype(np.int16)
    path.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(str(path), SR, pcm)


def measure(path: Path) -> dict:
    """Real peak + integrated LUFS + LRA via ffmpeg loudnorm analysis."""
    cmd = ["/opt/homebrew/bin/ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
           "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
           "-f", "null", "-"]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    out = proc.stderr
    start = out.rfind("{")
    end = out.rfind("}")
    data = {}
    if start >= 0 and end > start:
        try:
            data = json.loads(out[start:end + 1])
        except json.JSONDecodeError:
            data = {}
    probe = subprocess.run(["/opt/homebrew/bin/ffprobe", "-v", "error", "-show_entries",
                            "format=duration", "-of", "json", str(path)], capture_output=True, text=True)
    dur = 0.0
    try:
        dur = float(json.loads(probe.stdout)["format"]["duration"])
    except Exception:
        pass
    return {
        "path": str(path),
        "durationSec": round(dur, 3),
        "peakDb": round(float(data.get("input_tp", 0.0)), 2) if data else None,
        "lufsIntegrated": round(float(data.get("input_i", 0.0)), 2) if data else None,
        "lra": round(float(data.get("input_lra", 0.0)), 2) if data else None,
        "threshold": round(float(data.get("input_thresh", 0.0)), 2) if data else None,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="CC0 ambient-cinematic music bed + SFX (numpy/scipy)")
    ap.add_argument("--duration", type=float, default=DURATION, help="music length in seconds (>= 610)")
    ap.add_argument("--seed", type=int, default=SEED)
    ap.add_argument("--timeline", type=Path, default=None,
                    help="optional data/timeline.json to place heartbeat/swell on real chapters")
    ap.add_argument("--only", choices=["music", "sfx", "all"], default="all")
    args = ap.parse_args()

    if args.duration < 610.0:
        raise SystemExit("music bed must be >= 610 s (the film is 600 s plus tail)")
    t_start = time.time()
    rng_master = np.random.default_rng(args.seed)

    sections, film_end = load_sections(args.timeline)
    print(f"score: {BPM:g} BPM, bar {BAR:.4f} s, {args.duration:g} s, seed {args.seed}, "
          f"{len(sections)} segments (source: {args.timeline if args.timeline else 'budget defaults'})")

    if args.only in ("music", "all"):
        # derive an independent RNG so music rendering does not depend on SFX order
        music_seed = int(rng_master.integers(0, 2 ** 31 - 1))
        res = render_music(args.duration, sections, film_end, music_seed)
        out = MUSIC_DIR / "bgm.wav"
        write_wav(out, res["audio"], target_peak_db=-6.0)
        meta = measure(out)
        meta.update({
            "engine": "numpy/scipy self-authored (CC0)", "seed": args.seed, "bpm": BPM,
            "barSeconds": round(BAR, 4), "key": "D minor", "progression": PROGRESSION,
            "fadeInSec": 4.0, "fadeOutSec": 8.0, "layers": ["drone", "pad", "piano", "air", "heartbeat", "swell", "reverb"],
            "heartbeatWindowSec": [round(res["heartbeat"][0], 2), round(res["heartbeat"][1], 2)],
            "sections": [{"id": s, "startSec": round(a, 2), "endSec": round(b, 2)} for s, a, b in sections],
            "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        })
        MUSIC_DIR.joinpath("bgm-meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf8")
        print(f"  music -> {out}  ({meta['durationSec']} s, peak {meta['peakDb']} dBTP, "
              f"{meta['lufsIntegrated']} LUFS, heartbeat {meta['heartbeatWindowSec']})")

    if args.only in ("sfx", "all"):
        makers = [("whoosh", sfx_whoosh), ("boom", sfx_boom), ("riser", sfx_riser),
                  ("page", sfx_page), ("tick", sfx_tick), ("heartbeat", sfx_heartbeat),
                  ("shimmer", sfx_shimmer)]
        sfx_meta = {}
        for name, fn in makers:
            sig = fn(np.random.default_rng(int(rng_master.integers(0, 2 ** 31 - 1))))
            path = SFX_DIR / f"{name}.wav"
            write_wav(path, sig, target_peak_db=-4.0 if name in ("whoosh", "boom", "riser") else -7.0)
            m = measure(path)
            sfx_meta[name] = m
            print(f"  sfx -> {path} ({m['durationSec']} s, {m['lufsIntegrated']} LUFS)")
        SFX_DIR.joinpath("sfx-meta.json").write_text(json.dumps(sfx_meta, ensure_ascii=False, indent=2), encoding="utf8")

    print(f"done in {time.time() - t_start:.1f} s")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
