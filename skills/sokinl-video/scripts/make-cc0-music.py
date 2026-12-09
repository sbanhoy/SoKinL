#!/usr/bin/env python3
"""Self-authored, deterministic, CC0 cinematic hip-hop music bed + 9 comic SFX.

Everything is synthesised from scratch with numpy/scipy. No samples, no loops,
no presets, no third-party AI music service, no vocals. The only inputs are
fixed seeds and arithmetic.

Music (music/bgm-raw.mp3):
  * 110.0 BPM, 4/4, beat 0 == downbeat of bar 1 == t = 0.0 s exactly.
  * bars 1-8    intro : filtered pad/sparse, soft filtered kick, vinyl, scratches
  * bars 9-16   build : kick+snare+hats+808 enter, brass stabs, riser, snare roll,
                        one beat of total silence right before the drop
  * bar 17      DROP  : t = 16 bars * 4 beats * 60/110 = 34.909 s exactly
  * bars 17-26  drop  : full energy - boom-bap kick/snare, 16th hats, 808,
                        brass/orchestral stabs, scratches, vinyl, glitch arp
  * bars 27-30  outro : drums stop, one sustained brass/pad chord + vinyl, fade out
  * total = 30 bars * 4 * 60/110 = 65.4545 s (within the requested 60-66 s window)

  --bars 40 reproduces the longer 40-bar layout (87.27 s) from the task brief if
  ever needed; the shipped default is the 30-bar cut that respects 60-66 s.

SFX (sfx/*.mp3): scratch 0.7, punch 0.6, boom 1.8, page 0.6, glitch 1.0,
swing 0.8, shimmer 1.4, pop 0.5, stamp 0.5 seconds.

Usage (from this directory):
    $HOME/.agentvid/py/bin/python3 make-music.py              # music + all 9 SFX
    $HOME/.agentvid/py/bin/python3 make-music.py --only music
    $HOME/.agentvid/py/bin/python3 make-music.py --only sfx

Outputs are written to music/ and sfx/ (32-bit float intermediates in .build/).
Every random draw comes from a seeded numpy Generator, so repeated runs are
deterministic; MP3 bytes are only re-derived by the same libmp3lame version.
"""

from __future__ import annotations

import argparse
import hashlib
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt

# --------------------------------------------------------------------------- #
# paths / constants
# --------------------------------------------------------------------------- #
ROOT = Path(__file__).resolve().parent
MUSIC_DIR = ROOT / "music"
SFX_DIR = ROOT / "sfx"
BUILD = ROOT / ".build"

SR = 44100
BPM = 110.0
BEAT = 60.0 / BPM                    # 0.545454... s
BAR = 4.0 * BEAT                     # 2.181818... s
BARS = 30                            # 30 bars -> 65.4545 s (60-66 s window)
MUSIC_SEED = 20261022

MUSIC_PEAK_DB = -7.2                 # decoded MP3 sample peak target (TP <= -6 dBFS)
MUSIC_RMS_DB = -16.0                 # bus RMS target before loudness measurement
SFX_PEAK_DB = -7.2

SEED_SFX = 777001
SFX_SPEC = [
    ("scratch", 0.7),
    ("punch", 0.6),
    ("boom", 1.8),
    ("page", 0.6),
    ("glitch", 1.0),
    ("swing", 0.8),
    ("shimmer", 1.4),
    ("pop", 0.5),
    ("stamp", 0.5),
]

FFMPEG = "ffmpeg"
FFPROBE = "ffprobe"


def log(msg: str = "") -> None:
    print(msg, flush=True)


def db(x: float) -> float:
    return 20.0 * math.log10(max(abs(x), 1e-12))


def db_arr(x: np.ndarray) -> float:
    return 20.0 * math.log10(max(float(np.sqrt(np.mean(np.square(x)))), 1e-12))


# --------------------------------------------------------------------------- #
# ffmpeg helpers
# --------------------------------------------------------------------------- #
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
    """Encode to CBR 320k MP3, trimming the decoded sample peak onto target_peak_db."""
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    gain_db = 0.0
    m = {}
    for _ in range(rounds):
        chain = ",".join(p for p in (af, f"volume={gain_db:.3f}dB") if p) or "anull"
        run(["-i", src_wav, "-af", chain, "-ar", SR, "-ac", 2,
             "-c:a", "libmp3lame", "-b:a", bitrate, out_mp3])
        m = measure(out_mp3)
        delta = target_peak_db - m["peak_db"]
        if abs(delta) < 0.10:
            break
        gain_db += delta
    return m


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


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
    """Hip-hop bus tone: sub weight, less boxy low-mid, crisp top."""
    y = filt(x, rbj("lowshelf", 85.0, 2.2), axis=0)
    y = filt(y, rbj("peaking", 430.0, -2.2, 1.0), axis=0)
    y = filt(y, rbj("highshelf", 6800.0, 2.2), axis=0)
    return y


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


def make_ir(rng: np.random.Generator, seconds: float = 1.3, rt60: float = 1.1) -> np.ndarray:
    """Synthetic stereo room impulse response: decaying noise + early reflections."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    env = np.exp(-6.9078 * t / rt60)
    irs = []
    for _ in range(2):
        x = rng.normal(0.0, 1.0, n) * env
        for _ in range(6):
            d = int(rng.uniform(0.006, 0.035) * SR)
            if d < n:
                x[d] += rng.uniform(0.2, 0.6) * (0.4 + 0.6 * math.exp(-t[d] / 0.02))
        x = filt(x, sos("lowpass", 4600.0))
        x = filt(x, sos("highpass", 260.0))
        x = x / (math.sqrt(float(np.sum(x * x))) + 1e-12)
        irs.append(x)
    return np.stack(irs, axis=1)


def child_rngs(rng: np.random.Generator, count: int) -> list[np.random.Generator]:
    return [np.random.default_rng(int(rng.integers(1, 2 ** 31 - 1))) for _ in range(count)]


def schmitt_shape(t: np.ndarray, attack: float, decay: float) -> np.ndarray:
    return (1.0 - np.exp(-t / max(attack, 1e-6))) * np.exp(-t / max(decay, 1e-6))


def fade_tail(x: np.ndarray, seconds: float = 0.02) -> np.ndarray:
    n = int(seconds * SR)
    if n > 2 and len(x) > n:
        y = x.copy()
        env = 0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, n)))
        y[-n:] *= env[:, None] if y.ndim == 2 else env
        return y
    return x


def band_sweep_svf(x: np.ndarray, f0: np.ndarray, q: float = 1.0) -> np.ndarray:
    """Chamberlin state-variable bandpass with a per-sample centre frequency (f0 in Hz)."""
    n = len(x)
    out = np.empty(n)
    low = band = 0.0
    for i in range(n):
        fcoef = 2.0 * math.sin(math.pi * min(max(f0[i], 20.0), SR / 5.0) / SR)
        low += fcoef * band
        high = x[i] - low - q * band
        band += fcoef * high
        out[i] = band
    return out


def notes_to_freq(names) -> list[float]:
    return [note_freq(n) for n in names]


_SEMIS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def note_freq(name: str) -> float:
    """Equal-tempered frequency of a note name such as G1 / Bb4 / F#2."""
    i = 0
    letter = name[i].upper()
    i += 1
    acc = 0
    while i < len(name) and name[i] in "#b":
        acc += 1 if name[i] == "#" else -1
        i += 1
    octave = int(name[i:])
    midi = 12 * (octave + 1) + _SEMIS[letter] + acc
    return 440.0 * 2.0 ** ((midi - 69) / 12.0)


# --------------------------------------------------------------------------- #
# song harmony (G minor, i-VI-III-VII)
# --------------------------------------------------------------------------- #
CHORD_NAMES = {
    "Gm": {"root": "G1", "brass": ["D4", "G4", "Bb4", "D5"],
           "pad": ["G3", "Bb3", "D4"], "arp": ["G5", "Bb5", "D6", "F5"]},
    "Eb": {"root": "Eb2", "brass": ["Eb4", "G4", "Bb4", "Eb5"],
           "pad": ["Eb3", "G3", "Bb3"], "arp": ["Eb5", "G5", "Bb5", "D6"]},
    "Bb": {"root": "Bb1", "brass": ["D4", "F4", "Bb4", "D5"],
           "pad": ["D3", "F3", "Bb3"], "arp": ["F5", "Bb5", "D6", "F6"]},
    "F": {"root": "F1", "brass": ["C4", "F4", "A4", "C5"],
          "pad": ["F3", "A3", "C4"], "arp": ["C5", "F5", "A5", "C6"]},
}
CHORDS = {
    k: {"root": note_freq(v["root"]),
        "brass": notes_to_freq(v["brass"]),
        "pad": notes_to_freq(v["pad"]),
        "arp": notes_to_freq(v["arp"])}
    for k, v in CHORD_NAMES.items()
}


def progression(bars: int) -> list[str]:
    prog = (["Gm", "Eb", "Bb", "F"] * ((bars // 4) + 2))[:bars]
    prog[-1] = "Gm"                              # land on the tonic
    if bars >= 2:
        prog[-2] = "Gm"                          # two-bar sustained final chord
    return prog


# --------------------------------------------------------------------------- #
# instruments
# --------------------------------------------------------------------------- #
def kick_sound(rng: np.random.Generator, vel: float = 1.0) -> np.ndarray:
    """Punchy boom-bap kick: 150->44 Hz sine body + knock + click, short sub tail."""
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    f = 44.0 + 108.0 * np.exp(-t / 0.016)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.105)
    knock = 0.50 * np.sin(2 * np.pi * 245.0 * t) * np.exp(-t / 0.020)
    click = filt(rng.normal(0.0, 1.0, n), sos("highpass", 1900.0)) * np.exp(-t / 0.0022) * 0.55
    sub = 0.30 * np.sin(2 * np.pi * 49.0 * t) * np.exp(-t / 0.17)
    sig = np.tanh(2.0 * (body + knock + sub)) + click
    ramp = max(2, int(0.0012 * SR))
    sig[:ramp] *= np.linspace(0.0, 1.0, ramp)
    return norm_peak(sig, 1.0) * vel


def snare_sound(rng: np.random.Generator, vel: float = 1.0) -> np.ndarray:
    """Tight boom-bap snare: 188/332 Hz shell + band-passed noise + snap."""
    n = int(0.34 * SR)
    t = np.arange(n) / SR
    tone = (0.62 * np.sin(2 * np.pi * 188.0 * t) * np.exp(-t / 0.048)
            + 0.30 * np.sin(2 * np.pi * 332.0 * t) * np.exp(-t / 0.034))
    noise = filt(rng.normal(0.0, 1.0, n), sos("bandpass", [1400.0, 6800.0])) * np.exp(-t / 0.080)
    snap = filt(rng.normal(0.0, 1.0, n), sos("highpass", 4200.0)) * np.exp(-t / 0.0035) * 0.60
    body = filt(rng.normal(0.0, 1.0, n), sos("bandpass", [280.0, 950.0])) * np.exp(-t / 0.028) * 0.35
    sig = tone + 0.95 * noise + snap + body
    ramp = max(2, int(0.0010 * SR))
    sig[:ramp] *= np.linspace(0.0, 1.0, ramp)
    return norm_peak(sig, 1.0) * vel


def hat_sound(rng: np.random.Generator, vel: float, open_hat: bool = False) -> np.ndarray:
    dur = 0.26 if open_hat else 0.075
    n = int(dur * SR)
    t = np.arange(n) / SR
    white = rng.normal(0.0, 1.0, n)
    hi = filt(white, sos("highpass", 7800.0, order=3))
    metal = filt(white, sos("bandpass", [9000.0, 14800.0]))
    env = (1.0 - np.exp(-t / 0.0007)) * np.exp(-t / (0.085 if open_hat else 0.016))
    sig = (hi + 0.55 * metal) * env
    return norm_peak(sig, 1.0) * vel


def crash_sound(rng: np.random.Generator, vel: float = 1.0) -> np.ndarray:
    n = int(1.7 * SR)
    t = np.arange(n) / SR
    white = rng.normal(0.0, 1.0, n)
    sig = filt(white, sos("highpass", 3400.0)) * np.exp(-t / 0.50)
    sig += 0.55 * filt(white, sos("bandpass", [5800.0, 14500.0])) * np.exp(-t / 0.22)
    sig *= (1.0 - np.exp(-t / 0.0012))
    return norm_peak(sig, 1.0) * vel


def sub808(freq: float, dur: float, rng: np.random.Generator, vel: float = 1.0,
           glide: float = 0.0) -> np.ndarray:
    """808 sub: sine with pitch-drop attack, tanh harmonics for small speakers."""
    rel = 0.075
    n = int((dur + rel) * SR)
    t = np.arange(n) / SR
    bend = 1.0 + (0.75 * np.exp(-t / 0.022) if glide else 0.22 * np.exp(-t / 0.014))
    f = freq * bend
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.0
    tone = np.tanh(1.9 * tone)
    sustain = 0.55 + 0.45 * np.exp(-t / 0.40)
    env = (1.0 - np.exp(-t / 0.004)) * sustain
    rel_mask = t > dur
    env[rel_mask] *= np.clip(1.0 - (t[rel_mask] - dur) / rel, 0.0, 1.0) ** 1.5
    env = filt(env, sos("lowpass", 260.0))          # tame the tanh fizz on the envelope
    sig = tone * env
    sig = filt(sig, sos("lowpass", 240.0))
    sig = filt(sig, sos("highpass", 30.0))
    return sig * vel


def brass_stab(freqs: list[float], dur: float, rng: np.random.Generator, vel: float = 1.0,
               bright: float = 1.0, detune: float = 5.5) -> np.ndarray:
    """Additive orchestral-brass stab: detuned harmonic stacks + air + fast attack."""
    rel = 0.16
    n = int((dur + rel) * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.007)
    body = 0.72 + 0.28 * np.exp(-t / 0.22)
    env *= body
    rel_mask = t > dur
    env[rel_mask] *= np.cos(0.5 * np.pi * np.clip((t[rel_mask] - dur) / rel, 0.0, 1.0))
    sig = np.zeros(n)
    for f in freqs:
        for cents in (-detune, detune):
            ff = f * 2.0 ** (cents / 1200.0)
            for k in range(1, 11):
                amp = 1.0 / k ** 1.15
                sig += amp * np.sin(2 * np.pi * k * ff * t + rng.uniform(0.0, 2 * np.pi))
    sig = filt(sig, sos("lowpass", min(9000.0, 4200.0 * bright)))
    sig = filt(sig, sos("highpass", 140.0))
    air = filt(rng.normal(0.0, 1.0, n), sos("bandpass", [2000.0, 9000.0]))
    sig = sig + 0.05 * air
    sig *= env
    ramp = max(2, int(0.002 * SR))
    sig[:ramp] *= np.linspace(0.0, 1.0, ramp)
    return norm_peak(sig, 1.0) * vel


def sustain_chord(freqs: list[float], dur: float, rng: np.random.Generator,
                  level: float = 0.3, attack: float = 0.12, release: float = 0.8) -> np.ndarray:
    """Wide sustained pad/strings chord (detuned harmonic stack, stereo)."""
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / max(attack, 1e-3))
    rel_t = np.clip((t - dur) / max(release, 1e-3), 0.0, 1.0)
    env *= 0.5 * (1.0 + np.cos(np.pi * rel_t))
    out = np.zeros((n, 2))
    for f in freqs:
        for ch, cents in ((0, -5.5), (1, 5.0)):
            ff = f * 2.0 ** (cents / 1200.0)
            w = np.zeros(n)
            for k, amp in ((1, 1.0), (2, 0.45), (3, 0.24), (4, 0.13), (5, 0.07)):
                w += amp * np.sin(2 * np.pi * k * ff * t + rng.uniform(0.0, 2 * np.pi))
            out[:, ch] += w
    out = filt(out, sos("lowpass", 5000.0), axis=0)
    out = norm_peak(out, 1.0) * level
    return out * env[:, None]


def arp_note(freq: float, rng: np.random.Generator, vel: float = 1.0) -> np.ndarray:
    """Short bright synth/glitch arp pluck."""
    n = int(0.20 * SR)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for k, amp in ((1, 1.0), (2, 0.5), (3, 0.3), (5, 0.12)):
        sig += amp * np.sin(2 * np.pi * k * freq * t)
    sig = filt(sig, sos("lowpass", 6500.0))
    env = (1.0 - np.exp(-t / 0.002)) * np.exp(-t / 0.075)
    sig = norm_peak(sig * env, 1.0)
    return sig * vel


def riser(dur: float, rng: np.random.Generator, *, f_start: float = 260.0,
          f_end: float = 7200.0, level: float = 1.0) -> np.ndarray:
    """Rising noise sweep + pitched layer, ends in a hard cut."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    white = rng.normal(0.0, 1.0, n)
    f = f_start * (f_end / f_start) ** (t / dur)
    out = band_sweep_svf(white, f, q=1.01)
    env = (t / dur) ** 2.0
    out *= env
    phase = 2 * np.pi * np.cumsum(f / 2.5) / SR
    out += 0.18 * np.sin(phase) * env
    out = filt(out, sos("highpass", 200.0))
    return norm_peak(out, level) * fade_tail(np.ones(n), 0.02)


def reverse_cymbal(dur: float, rng: np.random.Generator, level: float = 1.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    white = rng.normal(0.0, 1.0, n)
    sig = filt(white, sos("highpass", 3200.0)) * (t / dur) ** 2.6
    sig += 0.45 * filt(white, sos("bandpass", [5200.0, 15000.0])) * (t / dur) ** 2.0
    sig = fade_tail(norm_peak(sig, level), 0.015)
    return sig


def boom_hit(dur: float, rng: np.random.Generator, level: float = 1.0) -> np.ndarray:
    """Cinematic impact: sub drop + rumble + crack (used at the drop and final hit)."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 31.0 + 52.0 * np.exp(-t / 0.055)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.tanh(1.6 * np.sin(ph)) * np.exp(-t / 0.42)
    rumble = filt(rng.normal(0.0, 1.0, n), sos("lowpass", 105.0)) * np.exp(-t / 0.30) * 0.85
    crack = filt(rng.normal(0.0, 1.0, n), sos("highpass", 1500.0)) * np.exp(-t / 0.006) * 0.55
    mid = filt(rng.normal(0.0, 1.0, n), sos("bandpass", [180.0, 800.0])) * np.exp(-t / 0.10) * 0.35
    sig = sub + rumble + crack + mid
    sig = fade_tail(norm_peak(sig, level), 0.05)
    return sig


def vinyl_crackle(rng: np.random.Generator, n: int, density: float = 32.0) -> np.ndarray:
    """Stereo vinyl surface noise: pink-ish hiss + sparse decaying clicks."""
    out = np.zeros((n, 2))
    for ch, r in enumerate(child_rngs(rng, 2)):
        hiss = filt(r.normal(0.0, 1.0, n), sos("lowpass", 9000.0))
        hiss = filt(hiss, sos("highpass", 400.0))
        hiss = hiss / (np.sqrt(np.mean(hiss ** 2)) + 1e-12) * 0.012
        clicks = np.zeros(n)
        count = int(n / SR * density)
        idx = r.integers(0, n, count)
        amps = r.exponential(0.5, count) * r.choice([1.0, 1.0, 1.0, 2.2], count)
        clen = int(0.0018 * SR)
        tt = np.arange(clen) / SR
        for i0, a in zip(idx, amps):
            if i0 + clen < n:
                clicks[i0:i0 + clen] += r.normal(0.0, 1.0, clen) * np.exp(-tt / 0.0005) * a
        clicks = filt(clicks, sos("highpass", 2200.0))
        out[:, ch] = hiss + clicks * 0.05
    return out


def record_scratch(rng: np.random.Generator, dur: float = 0.55, chirps: int = 2,
                   level: float = 1.0) -> np.ndarray:
    """Turntable scratch: two hand-wobbled chirps over vinyl surface noise."""
    n = int(dur * SR)
    out = np.zeros(n)
    chirp_len = dur / max(chirps, 1)
    for c in range(chirps):
        start = int(c * chirp_len * SR)
        cn = int(chirp_len * 0.92 * SR)
        t = np.arange(cn) / SR
        white = rng.normal(0.0, 1.0, cn)
        # forward then backward "scratch" centre-frequency motion
        u = np.clip(t / (cn / SR), 0.0, 1.0)
        f = np.where(u < 0.45,
                     700.0 * (4200.0 / 700.0) ** (u / 0.45),
                     4200.0 * (650.0 / 4200.0) ** ((u - 0.45) / 0.55))
        body = band_sweep_svf(white, f, q=0.9)
        wobble = 0.55 + 0.45 * np.sin(2 * np.pi * (11.0 + 6.0 * c) * t + rng.uniform(0, 6.28))
        env = np.sin(np.pi * u) ** 1.4 * wobble
        out[start:start + cn] += body * env
    out += filt(rng.normal(0.0, 1.0, n), sos("bandpass", [400.0, 3500.0])) * 0.05
    out = filt(out, sos("highpass", 260.0))
    out = fade_tail(norm_peak(out, 1.0), 0.012)
    return out * level


# --------------------------------------------------------------------------- #
# music arrangement
# --------------------------------------------------------------------------- #
KICK_DROP = {
    0: [(0.0, 1.00), (2.0, 0.92), (3.5, 0.72)],
    1: [(0.0, 1.00), (1.5, 0.68), (2.0, 0.90), (3.5, 0.70)],
    2: [(0.0, 1.00), (2.0, 0.90), (2.75, 0.60), (3.5, 0.72)],
    3: [(0.0, 1.00), (1.75, 0.62), (2.0, 0.88), (3.5, 0.74), (3.75, 0.55)],
}
HAT16_DROP = [1.00, 0.00, 0.34, 0.00, 0.82, 0.30, 0.44, 0.00,
              0.92, 0.00, 0.34, 0.40, 0.78, 0.30, 0.42, 0.24]
HAT16_BUILD = [0.80, 0.00, 0.00, 0.00, 0.62, 0.00, 0.00, 0.00,
               0.78, 0.00, 0.00, 0.00, 0.60, 0.00, 0.36, 0.00]
SUB_DROP = [(0.0, 1.00, "root", 1.0), (1.0, 0.34, "root", 0.0),
            (1.5, 0.42, "fifth", 0.6), (2.0, 0.85, "root", 0.4),
            (3.0, 0.34, "root", 0.0), (3.5, 0.42, "fifth", 0.5)]


def automated_lowpass(x: np.ndarray, curve_bars: tuple[list[float], list[float]],
                      block: float = 0.05) -> np.ndarray:
    """Time-varying lowpass by crossfading static filtered copies (curve in bars)."""
    cutoffs = [300.0, 700.0, 1600.0, 4000.0, 9000.0, 16000.0]
    versions = [filt(x, sos("lowpass", fc, order=2), axis=0) for fc in cutoffs]
    lc = np.log2(np.array(cutoffs))
    xs, ys = curve_bars
    n = len(x)
    out = np.empty_like(x)
    B = max(1, int(block * SR))
    for s in range(0, n, B):
        e = min(n, s + B)
        tbar = (s + e) * 0.5 / SR / BAR
        fc = float(np.interp(tbar, xs, ys))
        pos = float(np.interp(math.log2(max(fc, cutoffs[0])), lc, np.arange(len(cutoffs))))
        i = int(min(max(math.floor(pos), 0), len(cutoffs) - 2))
        w = pos - i
        out[s:e] = versions[i][s:e] * (1.0 - w) + versions[i + 1][s:e] * w
    return out


def duck_curve(n: int, times: list[float], depth_db: float = 3.2, release: float = 0.16) -> np.ndarray:
    """Instant-attack / exponential-release ducking gain curve from kick times."""
    env = np.ones(n)
    d = 1.0 - 10.0 ** (-depth_db / 20.0)
    L = int(0.40 * SR)
    for t0 in times:
        i = int(round(t0 * SR))
        if i >= n or i < 0:
            continue
        m = min(L, n - i)
        if m <= 4:
            continue
        tt = np.arange(m) / SR
        curve = 1.0 - d * np.exp(-tt / release)
        env[i:i + m] = np.minimum(env[i:i + m], curve)
    env = minimum_filter1d(env, max(3, int(0.004 * SR)))
    env = uniform_filter1d(env, max(3, int(0.012 * SR)))
    return env


def section_gain_curve(bars: int, drop_start: int, outro_start: int) -> tuple[list[float], list[float]]:
    """Macro dynamics per section, in bars (bar 1 == 0.0)."""
    xs = [0.0, 7.8, 8.0, 15.8, float(drop_start), float(drop_start) + 0.5,
          float(outro_start) - 0.15, float(outro_start), float(outro_start) + 1.0,
          float(bars) - 1.35, float(bars) - 0.45, float(bars)]
    ys = [0.62, 0.68, 0.90, 1.00, 1.38, 1.38,
          1.36, 1.14, 1.02,
          0.82, 0.30, 0.0]
    return xs, ys


def render_music(bars: int = BARS) -> dict:
    rng = np.random.default_rng(MUSIC_SEED)
    n = int(round(bars * BAR * SR))
    intro_end = 8
    build_end = 16
    outro_len = 4 if bars <= 32 else 8
    outro_start = bars - outro_len
    drop_end = outro_start
    prog = progression(bars)
    log(f"  structure: intro bars 1-{intro_end}, build {intro_end + 1}-{build_end}, "
        f"drop {build_end + 1}-{drop_end}, outro {drop_end + 1}-{bars}")

    kick_b = np.zeros((n, 2))
    snare_b = np.zeros((n, 2))
    hat_b = np.zeros((n, 2))
    crash_b = np.zeros((n, 2))
    bass_b = np.zeros((n, 2))
    pad_b = np.zeros((n, 2))
    brass_b = np.zeros((n, 2))
    arp_b = np.zeros((n, 2))
    fx_b = np.zeros((n, 2))
    kick_times: list[float] = []

    def T(bar_i: int, beat: float = 0.0) -> float:
        return bar_i * BAR + beat * BEAT

    # ---- vinyl crackle bed (whole track) -----------------------------------
    vinyl = vinyl_crackle(rng, n, density=30.0)
    vinyl = vinyl * 0.9

    # ---- per-bar arrangement ----------------------------------------------
    for bar_i in range(bars):
        chord = CHORDS[prog[bar_i]]
        t0 = T(bar_i)
        if bar_i < intro_end:
            # ------------------------- INTRO (bars 1-8) ---------------------
            add_stereo(pad_b, sustain_chord(chord["pad"], BAR * 1.02, rng, level=0.30,
                                           attack=0.45, release=0.55), t0, 1.0)
            if bar_i % 2 == 0:
                add(bass_b, sub808(chord["root"], BAR * 1.85, rng, vel=0.52), t0 + 0.01, 0.75, 0.0)
                if bar_i >= 2:
                    kk = filt(kick_sound(rng, 0.85), sos("lowpass", 200.0))
                    add(kick_b, kk, t0, 0.62, 0.0)
                    kick_times.append(t0)
            if bar_i >= 4:
                for s in range(8):
                    v = 0.30 if s % 2 == 0 else 0.16
                    hh = filt(hat_sound(rng, v), sos("lowpass", 11000.0))
                    add(hat_b, hh, t0 + s * BEAT / 2.0, 0.55, 0.25 if s % 2 else -0.18)
            if bar_i in (0, 2, 5):
                add(fx_b, record_scratch(rng, 0.5, chirps=2), t0 + (0.0 if bar_i == 0 else 2.2 * BEAT),
                    0.55, 0.5)
            if bar_i in (3, 7):
                stab = filt(brass_stab(chord["brass"], 0.45 * BEAT * 2.0, rng, vel=0.55), sos("lowpass", 900.0))
                add(brass_b, stab, t0, 0.55, -0.15)
            if bar_i == 7:
                add(fx_b, riser(BAR * 1.0, rng), t0, 0.55, 0.0)
        elif bar_i < build_end:
            # ------------------------- BUILD (bars 9-16) -------------------
            is_last = bar_i == build_end - 1
            gap_start = T(build_end - 1, 3.0)          # one silent beat before the drop
            add_stereo(pad_b, sustain_chord(chord["pad"], BAR * (0.85 if is_last else 1.02), rng,
                                           level=0.20, attack=0.30, release=0.40), t0, 1.0)
            beat_cut = 3.0 if is_last else 4.0
            # kick
            for b, v in [(0.0, 1.0), (2.0, 0.88)] + ([(3.5, 0.66)] if bar_i >= 12 else []):
                if b < beat_cut:
                    add(kick_b, kick_sound(rng, v), T(bar_i, b), 0.92, 0.0)
                    kick_times.append(T(bar_i, b))
            # snare backbeat
            for b in (1.0, 3.0):
                if b < beat_cut:
                    add(snare_b, snare_sound(rng, 0.88), T(bar_i, b), 0.82, 0.0)
            if bar_i >= 12:
                for b in (1.75, 3.75):
                    if b < beat_cut:
                        add(snare_b, snare_sound(rng, 0.22), T(bar_i, b), 0.55, 0.12)
            # hats (8ths, then 16ths from bar 13)
            for s in range(8):
                if s * 0.5 >= beat_cut:
                    continue
                v = [0.80, 0.32, 0.58, 0.32, 0.76, 0.32, 0.56, 0.36][s]
                add(hat_b, hat_sound(rng, v), T(bar_i, s * 0.5), 0.55, 0.22 if s % 2 else -0.16)
            if bar_i >= 12:
                for s in range(16):
                    if s * 0.25 >= beat_cut or HAT16_BUILD[s] < 0.3:
                        continue
                    if s % 2 == 0:
                        continue
                    add(hat_b, hat_sound(rng, 0.16), T(bar_i, s * 0.25), 0.35, 0.28)
            # 808
            if bar_i < 13:
                for b, db_ in ((0.0, 2.0), (2.0, 1.9)):
                    if b < beat_cut:
                        add(bass_b, sub808(chord["root"], min(db_, beat_cut - b) * BEAT, rng,
                                           vel=0.85, glide=0.3), T(bar_i, b), 0.68, 0.0)
            else:
                for b, dur_b, which, gl in SUB_DROP:
                    if b < beat_cut:
                        f = chord["root"] if which == "root" else chord["root"] * 1.4983
                        d = min(dur_b * BEAT, (beat_cut - b) * BEAT)
                        add(bass_b, sub808(f, d, rng, vel=0.82, glide=gl), T(bar_i, b), 0.62, 0.0)
            # brass stabs
            if bar_i % 2 == 0:
                add(brass_b, brass_stab(chord["brass"], 0.6 * BEAT, rng, vel=0.78), T(bar_i, 0.0), 0.62, 0.0)
            if bar_i == build_end - 2:
                add(brass_b, brass_stab(chord["brass"], 0.9 * BEAT, rng, vel=0.72), T(bar_i, 2.0), 0.55, 0.2)
            # riser + reverse cymbal into the drop
            if bar_i == build_end - 2:
                add(fx_b, riser(BAR * 1.30, rng), t0 + BAR * 0.70, 0.62, 0.0)
            if is_last:
                add(fx_b, reverse_cymbal(BAR * 0.55, rng), T(bar_i, 2.4), 0.45, 0.0)
                # 16th snare-roll crescendo through beat 2.9, then dead silence
                for s in range(0, 12):
                    at = s * 0.25
                    vel = 0.16 + 0.72 * (at / 3.0) ** 1.4
                    add(snare_b, snare_sound(rng, vel), T(bar_i, at), 0.8, 0.0)
                for s in range(0, 12):
                    at = s * 0.25
                    add(hat_b, hat_sound(rng, 0.10 + 0.12 * s / 11.0), T(bar_i, at), 0.42, 0.25)
                add(fx_b, riser(3.0 * BEAT, rng, f_start=400.0, f_end=9000.0), T(bar_i, 0.0), 0.55, 0.0)
        elif bar_i < drop_end:
            # ------------------------- DROP (bars 17+) ---------------------
            ph = bar_i - build_end
            # kick
            for b, v in KICK_DROP[ph % 4]:
                add(kick_b, kick_sound(rng, v * rng.uniform(0.96, 1.04)), T(bar_i, b), 0.98, 0.0)
                kick_times.append(T(bar_i, b))
            # snare backbeat + ghosts
            for b in (1.0, 3.0):
                add(snare_b, snare_sound(rng, 0.92), T(bar_i, b), 0.86, 0.0)
            for b in (1.75, 3.75):
                add(snare_b, snare_sound(rng, 0.20), T(bar_i, b), 0.5, 0.1)
            # hats 16ths
            for s, v in enumerate(HAT16_DROP):
                if v < 0.05:
                    continue
                vv = v * rng.uniform(0.9, 1.08) * (1.0 + (0.10 if s in (0, 8) else 0.0))
                add(hat_b, hat_sound(rng, vv), T(bar_i, s * 0.25), 0.62, 0.28 if s % 2 else -0.12)
            if ph % 2 == 1:
                add(hat_b, hat_sound(rng, 0.42, open_hat=True), T(bar_i, 3.5), 0.45, 0.2)
            # crash on phrase starts
            if ph % 4 == 0:
                add(crash_b, crash_sound(rng, 0.85), T(bar_i, 0.0), 0.55, -0.2)
            # 808
            for b, dur_b, which, gl in SUB_DROP:
                f = chord["root"] if which == "root" else chord["root"] * 1.4983
                add(bass_b, sub808(f, dur_b * BEAT, rng, vel=rng.uniform(0.88, 1.02), glide=gl),
                    T(bar_i, b), 0.70, 0.0)
            # pad bed (quiet, keeps harmony)
            add_stereo(pad_b, sustain_chord(chord["pad"], BAR * 1.0, rng, level=0.15,
                                           attack=0.08, release=0.30), t0, 1.0)
            # brass / orchestral stabs
            add(brass_b, brass_stab(chord["brass"], 0.55 * BEAT, rng, vel=0.95), T(bar_i, 0.0), 0.78, 0.0)
            if ph % 2 == 0:
                add(brass_b, brass_stab(chord["brass"][1:], 0.30 * BEAT, rng, vel=0.55),
                    T(bar_i, 2.5), 0.55, 0.22)
            if ph % 4 == 0:
                add(brass_b, brass_stab(chord["brass"], 1.15 * BEAT, rng, vel=0.60, bright=1.15),
                    T(bar_i, 0.0), 0.60, -0.2)
            # glitch synth arp on odd drop bars
            if ph % 2 == 1:
                tones = chord["arp"]
                for s in range(16):
                    if rng.random() < 0.28:
                        continue
                    f = tones[s % len(tones)] * (1.0 if s % 4 == 0 else 2.0)
                    add(arp_b, arp_note(f, rng, 0.55), T(bar_i, s * 0.25), 0.30, 0.32 if s % 2 else -0.28)
            # scratches
            if ph in (1, 5):
                add(fx_b, record_scratch(rng, 0.42, chirps=1), T(bar_i, 3.5), 0.45, 0.45)
            # big drop hit on the first bar
            if ph == 0:
                add(fx_b, boom_hit(1.5, rng), T(bar_i, 0.0), 0.75, 0.0)
                add(crash_b, crash_sound(rng, 1.0), T(bar_i, 0.0), 0.65, 0.0)
        else:
            # ------------------------- OUTRO (bars 27-30) ------------------
            rel = bar_i - outro_start
            if rel == 0:
                # drums thin out, keep kick + 808 + one brass stab
                for b, v in ((0.0, 0.85), (2.0, 0.6)):
                    add(kick_b, kick_sound(rng, v), T(bar_i, b), 0.8, 0.0)
                    kick_times.append(T(bar_i, b))
                add(bass_b, sub808(chord["root"], 2.0 * BEAT, rng, vel=0.7), T(bar_i, 0.0), 0.62, 0.0)
                add(brass_b, brass_stab(chord["brass"], 0.9 * BEAT, rng, vel=0.62), T(bar_i, 0.0), 0.60, 0.0)
                add_stereo(pad_b, sustain_chord(chord["pad"], BAR, rng, level=0.22), t0, 1.0)
                add(fx_b, record_scratch(rng, 0.5, chirps=1), T(bar_i, 2.5), 0.40, 0.4)
            elif rel == 1:
                # final hit, then the drums stop for good
                add(kick_b, kick_sound(rng, 1.0), T(bar_i, 0.0), 0.9, 0.0)
                kick_times.append(T(bar_i, 0.0))
                add(bass_b, sub808(chord["root"], (bars - bar_i) * BAR * 0.9, rng, vel=0.62), T(bar_i, 0.0), 0.60, 0.0)
                add(brass_b, brass_stab(chord["brass"], 1.3 * BEAT, rng, vel=1.0, bright=1.1), T(bar_i, 0.0), 0.9, 0.0)
                add(fx_b, boom_hit(1.4, rng), T(bar_i, 0.0), 0.65, 0.0)
                add(crash_b, crash_sound(rng, 0.95), T(bar_i, 0.0), 0.6, -0.15)
                remaining = (bars - bar_i) * BAR + 0.3
                add_stereo(pad_b, sustain_chord(chord["pad"] + [chord["root"] * 2.0],
                                               remaining, rng, level=0.34, attack=0.05, release=0.7),
                           t0, 1.0)
            else:
                # nothing new: sustained chord + vinyl + reverb tail keep ringing
                if rel == 2:
                    add(fx_b, record_scratch(rng, 0.45, chirps=1), T(bar_i, 1.5), 0.30, -0.35)

    # ---- mix --------------------------------------------------------------
    log("  mixing...")
    duck = duck_curve(n, kick_times, depth_db=3.2, release=0.16)[:, None]
    bass_b *= duck
    music_duck = 1.0 + 0.45 * (duck - 1.0)
    xs, ys = section_gain_curve(bars, build_end, outro_start)
    gain = np.interp(np.arange(n) / SR / BAR, xs, ys)[:, None]

    curve = ([0.0, 4.0, 7.6, 8.0, 11.0, 13.0, 15.8, 16.0,
              float(outro_start) - 0.05, float(outro_start) + 1.0,
              float(bars) - 2.0, float(bars) - 0.4, float(bars)],
             [320.0, 480.0, 900.0, 2000.0, 3000.0, 4600.0, 9000.0, 16000.0,
              16000.0, 12000.0, 8000.0, 3200.0, 2400.0])
    music_b = automated_lowpass(pad_b + brass_b + arp_b, curve)
    music_b *= music_duck

    dry = (kick_b * 1.00 + snare_b * 0.95 + hat_b * 0.52 + crash_b * 0.34
           + bass_b * 0.62 + music_b * 0.90 + fx_b * 0.82 + vinyl * 0.85)
    send = (snare_b * 0.60 + brass_b * 0.70 + arp_b * 0.35 + fx_b * 0.25
            + hat_b * 0.14 + crash_b * 0.18 + pad_b * 0.30)
    send = filt(send, sos("highpass", 320.0), axis=0)
    ir = make_ir(rng, seconds=1.25, rt60=1.05)
    wet = np.stack([fftconvolve(send[:, 0], ir[:, 0])[:n],
                    fftconvolve(send[:, 1], ir[:, 1])[:n]], axis=1) * 0.22
    mix = (dry + wet) * gain

    # master bus: cleanup + tone, then loudness/peak discipline
    mix = filt(mix, sos("highpass", 27.0), axis=0)
    mix = filt(mix, sos("lowpass", 16500.0), axis=0)
    mix = eq_tone(mix)
    n_in = int(0.005 * SR)
    mix[:n_in] *= np.linspace(0.0, 1.0, n_in)[:, None]
    tail = int(0.02 * SR)
    mix[-tail:] *= np.linspace(1.0, 0.0, tail)[:, None]

    y = soft_master(mix, target_rms_db=MUSIC_RMS_DB, ceiling_db=MUSIC_PEAK_DB)
    peak = float(np.max(np.abs(y)))
    rms = float(np.sqrt(np.mean(np.square(y))))
    corr = float(np.sum(y[:, 0] * y[:, 1]) / (np.sqrt(np.sum(y[:, 0] ** 2) * np.sum(y[:, 1] ** 2)) + 1e-12))
    log(f"  master: peak {db(peak):6.2f} dBFS  RMS {db(rms):6.2f} dBFS  "
        f"crest {db(peak) - db(rms):5.2f} dB  L/R corr {corr:+.3f}")

    sections = [("intro", 0.0, intro_end * BAR), ("build", intro_end * BAR, build_end * BAR),
                ("drop", build_end * BAR, drop_end * BAR), ("outro", drop_end * BAR, bars * BAR)]
    for name, a, b in sections:
        seg = y[int(a * SR):int(b * SR)]
        log(f"    section {name:5s} RMS {db_arr(seg):6.2f} dBFS")
    log("  band RMS (dBFS): " + "  ".join(
        f"{lbl} {db_arr(filt(y, sos('bandpass', [lo, hi])) if hi else filt(y, sos('highpass', lo))):6.2f}"
        for lbl, lo, hi in [("sub40-80", 40, 80), ("low80-250", 80, 250),
                            ("mid250-2k", 250, 2000), ("hi2k-8k", 2000, 8000),
                            ("air8k+", 8000, 0)]))

    BUILD.mkdir(parents=True, exist_ok=True)
    premaster = BUILD / "music-premaster.wav"
    write_wav(premaster, y)
    MUSIC_DIR.mkdir(parents=True, exist_ok=True)
    out = MUSIC_DIR / "bgm-raw.mp3"
    # premaster sits at <= -6.5 dBFS sample peak, so the encode gain stays ~1:1
    m = encode_mp3(premaster, out, target_peak_db=MUSIC_PEAK_DB, bitrate="320k", rounds=3)
    log(f"  -> {out.relative_to(ROOT)}  {m['dur']:.4f}s  peak {m['peak_db']:.2f} dBFS  "
        f"RMS {m['rms_db']:.2f} dBFS  crest {m['crest_db']:.2f} dB  sha256 {sha256(out)[:16]}")
    want = bars * BAR
    if not (want - 0.15 <= m["dur"] <= want + 0.15):
        log(f"  warning: decoded duration {m['dur']:.4f}s vs arrangement {want:.4f}s")
    return {"music": m, "bars": bars, "premaster": premaster}


def soft_master(x: np.ndarray, *, target_rms_db: float, ceiling_db: float,
                iters: int = 14) -> np.ndarray:
    """Drive the mix into a tanh ceiling, iterating to the target RMS (fast, no loops)."""
    c = 10.0 ** (ceiling_db / 20.0)
    xn = x / max(float(np.max(np.abs(x))), 1e-12)
    g = 10.0 ** ((-13.0 - target_rms_db) / -20.0)  # sensible first guess
    y = c * np.tanh(g * xn / c)
    for _ in range(iters):
        r = db_arr(y)
        if abs(r - target_rms_db) < 0.05:
            break
        g *= 10.0 ** ((target_rms_db - r) / 20.0)
        y = c * np.tanh(g * xn / c)
    return y


# --------------------------------------------------------------------------- #
# comic SFX
# --------------------------------------------------------------------------- #
def sfx_scratch(rng: np.random.Generator) -> np.ndarray:
    """0.7 s turntable scratch, two short chirps."""
    dur = 0.7
    n = int(dur * SR)
    out = np.zeros((n, 2))
    for ch, r in enumerate(child_rngs(rng, 2)):
        sig = record_scratch(r, dur - 0.02, chirps=2)
        if len(sig) < n:
            sig = np.pad(sig, (0, n - len(sig)))
        sig = sig[:n]
        clicks = np.zeros(n)
        for _ in range(7):
            i0 = int(r.uniform(0.02, 0.62) * SR)
            cl = int(r.uniform(0.001, 0.003) * SR) + 2
            clicks[i0:i0 + cl] += r.normal(0.0, 1.0, cl) * np.exp(-np.arange(cl) / (0.0006 * SR))
        out[:, ch] = sig + 0.22 * clicks * r.uniform(0.7, 1.0)
    out = filt(out, sos("highpass", 220.0), axis=0)
    return norm_peak(out, 1.0)


def sfx_punch(rng: np.random.Generator) -> np.ndarray:
    """0.6 s cartoon comic punch: pow body + crack + short room."""
    dur = 0.6
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for ch, r in enumerate(child_rngs(rng, 2)):
        f = 58.0 + 95.0 * np.exp(-t / 0.028)
        ph = 2 * np.pi * np.cumsum(f) / SR
        thump = np.sin(ph) * np.exp(-t / 0.085)
        pow_ = 0.55 * np.sin(2 * np.pi * 214.0 * t) * np.exp(-t / 0.055)
        pow2 = 0.28 * np.sin(2 * np.pi * 437.0 * t) * np.exp(-t / 0.030)
        crack = filt(r.normal(0.0, 1.0, n), sos("highpass", 2200.0)) * np.exp(-t / 0.0035)
        whoosh = filt(r.normal(0.0, 1.0, n), sos("bandpass", [700.0, 3200.0])) * np.exp(-((t - 0.06) / 0.045) ** 2)
        sig = np.tanh(1.7 * (thump + pow_ + pow2)) + 0.65 * crack + 0.35 * whoosh
        sig = fade_tail(sig, 0.05)
        out[:, ch] = sig
    ir = make_ir(rng, seconds=0.35, rt60=0.28)
    out = out + 0.18 * np.stack([fftconvolve(out[:, 0], ir[:, 0])[:n],
                                 fftconvolve(out[:, 1], ir[:, 1])[:n]], axis=1)
    out = filt(out, sos("highpass", 45.0), axis=0)
    return norm_peak(out, 1.0)


def sfx_boom(rng: np.random.Generator) -> np.ndarray:
    """1.8 s huge cinematic trailer boom: deep 808 drop + rumble + crack + tail."""
    dur = 1.8
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 29.0 + 58.0 * np.exp(-t / 0.070)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.tanh(1.9 * np.sin(ph)) * np.exp(-t / 0.52)
    rumble = filt(rng.normal(0.0, 1.0, n), sos("lowpass", 95.0)) * np.exp(-t / 0.34) * 0.9
    crack = filt(rng.normal(0.0, 1.0, n), sos("highpass", 1400.0)) * np.exp(-t / 0.005) * 0.6
    mid = filt(rng.normal(0.0, 1.0, n), sos("bandpass", [180.0, 900.0])) * np.exp(-t / 0.09) * 0.45
    mono = sub + rumble + crack + mid
    mono = np.tanh(1.2 * mono)
    out = np.zeros((n, 2))
    out[:, 0] = mono
    out[:, 1] = mono
    ir = make_ir(rng, seconds=1.4, rt60=1.15)
    out = out + 0.30 * np.stack([fftconvolve(mono, ir[:, 0])[:n],
                                 fftconvolve(mono, ir[:, 1])[:n]], axis=1)
    out = filt(out, sos("highpass", 28.0), axis=0)
    out = fade_tail(out, 0.10)
    return norm_peak(out, 1.0)


def sfx_page(rng: np.random.Generator) -> np.ndarray:
    """0.6 s crisp comic book page flip / paper whoosh."""
    dur = 0.6
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for ch, r in enumerate(child_rngs(rng, 2)):
        white = r.normal(0.0, 1.0, n)
        lo = filt(white, sos("bandpass", [220.0, 1300.0])) * np.exp(-((t - 0.10) / 0.075) ** 2)
        mid = filt(white, sos("bandpass", [1200.0, 5000.0])) * np.exp(-((t - 0.24) / 0.11) ** 2)
        hi = filt(white, sos("bandpass", [3800.0, 10500.0])) * np.exp(-((t - 0.22) / 0.10) ** 2)
        flap = filt(white, sos("bandpass", [140.0, 420.0])) * np.exp(-((t - 0.44) / 0.045) ** 2)
        grains = np.zeros(n)
        for _ in range(14):
            at = r.uniform(0.04, 0.50)
            gl = int(r.uniform(0.004, 0.014) * SR)
            gt = np.arange(gl) / SR
            g = filt(r.normal(0.0, 1.0, gl), sos("bandpass", [2800.0, 9800.0]))
            g = norm_peak(g, r.uniform(0.2, 0.8)) * np.exp(-gt / r.uniform(0.0015, 0.004))
            i0 = int(at * SR)
            m = min(gl, n - i0)
            grains[i0:i0 + m] += g[:m]
        sig = 0.55 * lo + 0.85 * mid + 0.32 * hi + 0.50 * flap + 0.55 * grains
        out[:, ch] = fade_tail(sig, 0.02)
    out = filt(out, sos("highpass", 120.0), axis=0)
    out = filt(out, sos("lowpass", 14000.0), axis=0)
    return norm_peak(out, 1.0)


def sfx_glitch(rng: np.random.Generator) -> np.ndarray:
    """1.0 s multiverse digital glitch: stutter, bitcrush, downward bend, bass thump."""
    dur = 1.0
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    r = child_rngs(rng, 1)[0]
    # downward pitch-bend noise warp at the start
    bend_dur = 0.34
    bn = int(bend_dur * SR)
    bt = np.arange(bn) / SR
    f = 2400.0 * (180.0 / 2400.0) ** (bt / bend_dur)
    warp = band_sweep_svf(r.normal(0.0, 1.0, bn), f, q=0.7) * (1.0 - bt / bend_dur) ** 0.7
    out[:bn, 0] += warp
    out[:bn, 1] += warp * 0.82
    # stutter / bitcrush / bleep segments
    pos = 0.02
    while pos < 0.80:
        seg = r.uniform(0.028, 0.060)
        sn = int(seg * SR)
        i0 = int(pos * SR)
        m = min(sn, n - i0)
        if m < 8:
            break
        k = r.integers(0, 4)
        st = np.arange(m) / SR
        if k == 0:
            bl = r.uniform(160.0, 1800.0)
            s = np.sign(np.sin(2 * np.pi * bl * st)) * 0.6
            s = np.round(s * 6) / 6.0
            s = s * np.exp(-st / 0.02)
            pan = r.uniform(0.2, 0.6)
        elif k == 1:
            s = np.round(r.normal(0.0, 1.0, m) * 4) / 4.0
            s = filt(s, sos("bandpass", [400.0, 7000.0])) * np.exp(-st / 0.03)
            pan = r.uniform(0.5, 0.9)
        elif k == 2:
            s = np.zeros(m)
            gate = int(r.uniform(0.003, 0.012) * SR)
            for g0 in range(0, m, gate * 2):
                g1 = min(m, g0 + gate)
                s[g0:g1] = r.normal(0.0, 1.0, g1 - g0)
            s = filt(s, sos("bandpass", [900.0, 9000.0]))
            pan = r.uniform(0.4, 0.7)
        else:
            bl = r.uniform(200.0, 1600.0)
            s = np.sin(2 * np.pi * bl * st) * np.exp(-st / 0.04)
            s = np.floor(s * 3) / 3.0
            pan = r.uniform(0.2, 0.45)
        th = (pan + 1.0) * math.pi / 4.0
        out[i0:i0 + m, 0] += s * math.cos(th) * 0.5
        out[i0:i0 + m, 1] += s * math.sin(th) * 0.5
        pos += seg + r.uniform(0.004, 0.018)
    # bass thump + final glitch tail
    th_n = int(0.42 * SR)
    tt = np.arange(th_n) / SR
    th = int(0.56 * SR)
    fth = 44.0 + 70.0 * np.exp(-tt / 0.025)
    thump = np.sin(2 * np.pi * np.cumsum(fth) / SR) * np.exp(-tt / 0.14) * 0.8
    m = min(th_n, n - th)
    out[th:th + m, 0] += thump[:m]
    out[th:th + m, 1] += thump[:m]
    out = filt(out, sos("highpass", 28.0), axis=0)
    out = fade_tail(out, 0.03)
    return norm_peak(out, 1.0)


def sfx_swing(rng: np.random.Generator) -> np.ndarray:
    """0.8 s superhero whoosh: band-passed noise sweeping past the listener."""
    dur = 0.8
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for ch, r in enumerate(child_rngs(rng, 2)):
        white = r.normal(0.0, 1.0, n)
        u = t / dur
        f = np.where(u < 0.42,
                     320.0 * (3400.0 / 320.0) ** (u / 0.42),
                     3400.0 * (420.0 / 3400.0) ** ((u - 0.42) / 0.58))
        body = band_sweep_svf(white, f, q=0.85)
        env = np.sin(np.pi * np.clip(u, 0.0, 1.0)) ** 1.6
        air = filt(white, sos("bandpass", [3000.0, 12000.0])) * env * 0.25
        pan = 0.55 if ch == 0 else -0.55
        sig = (body + air) * env
        th = (pan + 1.0) * math.pi / 4.0
        out[:, ch] = sig * math.cos(th) if ch == 0 else sig * math.sin(th)
    # keep it centred enough for mono
    mid = (out[:, 0] + out[:, 1]) * 0.5
    out = 0.82 * out + 0.18 * mid[:, None]
    out = filt(out, sos("highpass", 180.0), axis=0)
    out = fade_tail(out, 0.02)
    return norm_peak(out, 1.0)


def sfx_shimmer(rng: np.random.Generator) -> np.ndarray:
    """1.4 s magical sparkle shimmer: inharmonic bell glints + airy swell."""
    dur = 1.4
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    r = child_rngs(rng, 1)[0]
    partials = [1.0, 2.0, 2.76, 4.10, 5.43]
    base_notes = [1567.98, 2093.00, 2637.02, 3135.96, 4186.01]
    for k in range(14):
        f0 = float(r.choice(base_notes)) * float(r.uniform(0.995, 1.005))
        onset = float(r.uniform(0.0, 0.85))
        dec = float(r.uniform(0.18, 0.55))
        amp = float(r.choice([1.0, 0.7, 0.5]))
        pan = float(r.uniform(-0.8, 0.8))
        th = (pan + 1.0) * math.pi / 4.0
        for ratio in partials:
            f = f0 * ratio
            if f > 16000:
                continue
            env = np.where(t >= onset,
                           (1.0 - np.exp(-np.maximum(t - onset, 0.0) / 0.004))
                           * np.exp(-np.maximum(t - onset, 0.0) / dec), 0.0)
            sig = amp * (1.0 / ratio ** 0.7) * np.sin(2 * np.pi * f * t + r.uniform(0.0, 6.28)) * env
            out[:, 0] += sig * math.cos(th)
            out[:, 1] += sig * math.sin(th)
    # airy shimmer bed
    for ch, rr in enumerate(child_rngs(rng, 2)):
        white = rr.normal(0.0, 1.0, n)
        air = filt(white, sos("bandpass", [5000.0, 14000.0]))
        env = np.sin(np.pi * np.clip(t / dur, 0.0, 1.0)) ** 2 * 0.10
        out[:, ch] += air * env
    ir = make_ir(rng, seconds=0.6, rt60=0.45)
    out = out + 0.22 * np.stack([fftconvolve(out[:, 0], ir[:, 0])[:n],
                                 fftconvolve(out[:, 1], ir[:, 1])[:n]], axis=1)
    out = filt(out, sos("highpass", 900.0), axis=0)
    out = fade_tail(out, 0.10)
    return norm_peak(out, 1.0)


def sfx_pop(rng: np.random.Generator) -> np.ndarray:
    """0.5 s loud punchy cartoon bubble pop, close mic."""
    dur = 0.5
    n = int(dur * SR)
    t = np.arange(n) / SR
    r = child_rngs(rng, 1)[0]
    f = 300.0 + 720.0 * np.exp(-t / 0.012)
    ph = 2 * np.pi * np.cumsum(f) / SR
    pop = np.sin(ph) * np.exp(-t / 0.032)
    click = filt(r.normal(0.0, 1.0, n), sos("bandpass", [1200.0, 7000.0])) * np.exp(-t / 0.0022)
    body = 0.35 * np.sin(2 * np.pi * 185.0 * t) * np.exp(-t / 0.045)
    sig = np.tanh(1.5 * (pop + body)) + 0.6 * click
    sig = fade_tail(sig, 0.04)
    out = np.stack([sig, sig], axis=1)
    out = filt(out, sos("highpass", 70.0), axis=0)
    return norm_peak(out, 1.0)


def sfx_stamp(rng: np.random.Generator) -> np.ndarray:
    """0.5 s heavy rubber stamp slam on a desk, punchy."""
    dur = 0.5
    n = int(dur * SR)
    t = np.arange(n) / SR
    r = child_rngs(rng, 1)[0]
    t0 = 0.02
    ev_n = int(0.32 * SR)
    tt = np.arange(ev_n) / SR
    f = 48.0 + 68.0 * np.exp(-tt / 0.026)
    thud = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.070)
    desk = 0.50 * np.sin(2 * np.pi * 172.0 * tt) * np.exp(-tt / 0.040)
    slap = filt(r.normal(0.0, 1.0, ev_n), sos("bandpass", [650.0, 4300.0])) * np.exp(-tt / 0.005)
    squish = filt(r.normal(0.0, 1.0, ev_n), sos("bandpass", [220.0, 850.0])) * np.exp(-tt / 0.028)
    ev = np.tanh(1.4 * (thud + desk)) + 0.55 * slap + 0.30 * squish
    out = np.zeros((n, 2))
    i0 = int(t0 * SR)
    m = min(ev_n, n - i0)
    out[i0:i0 + m, 0] = ev[:m]
    out[i0:i0 + m, 1] = ev[:m]
    # paper recoil
    rc_n = int(0.16 * SR)
    tr = np.arange(rc_n) / SR
    recoil = filt(r.normal(0.0, 1.0, rc_n), sos("bandpass", [480.0, 3200.0])) * np.exp(-tr / 0.012) * 0.18
    i1 = int((t0 + 0.10) * SR)
    m = min(rc_n, n - i1)
    out[i1:i1 + m, 0] += recoil[:m]
    out[i1:i1 + m, 1] += recoil[:m]
    out = filt(out, sos("highpass", 40.0), axis=0)
    out = filt(out, sos("lowpass", 7000.0), axis=0)
    out = fade_tail(out, 0.02)
    return norm_peak(out, 1.0)


SFX_FUNCS = {
    "scratch": sfx_scratch,
    "punch": sfx_punch,
    "boom": sfx_boom,
    "page": sfx_page,
    "glitch": sfx_glitch,
    "swing": sfx_swing,
    "shimmer": sfx_shimmer,
    "pop": sfx_pop,
    "stamp": sfx_stamp,
}


def render_sfx() -> dict:
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    BUILD.mkdir(parents=True, exist_ok=True)
    results = {}
    log("  SFX:")
    for idx, (name, dur) in enumerate(SFX_SPEC):
        rng = np.random.default_rng(SEED_SFX + idx * 1000)
        sig = SFX_FUNCS[name](rng)
        want = int(round(dur * SR))
        fixed = np.zeros((want, 2))
        m = min(want, len(sig))
        fixed[:m] = sig[:m]
        fixed = fade_tail(fixed, 0.025)
        fixed = norm_peak(fixed, 10.0 ** (SFX_PEAK_DB / 20.0))
        wav = BUILD / f"{name}.wav"
        write_wav(wav, fixed)
        mp3 = SFX_DIR / f"{name}.mp3"
        m = encode_mp3(wav, mp3, target_peak_db=SFX_PEAK_DB, bitrate="320k", rounds=3)
        results[name] = m
        log(f"    {name:7s} {m['dur']:.4f}s  peak {m['peak_db']:5.2f} dBFS  "
            f"RMS {m['rms_db']:6.2f} dBFS  sha256 {sha256(mp3)[:12]}")
        if abs(m["dur"] - dur) > 0.05:
            log(f"      warning: expected {dur:.2f}s, decoded {m['dur']:.4f}s")
    return results


# --------------------------------------------------------------------------- #
# main
# --------------------------------------------------------------------------- #
def main() -> int:
    ap = argparse.ArgumentParser(description="Deterministic CC0 cinematic hip-hop bed + 9 comic SFX")
    ap.add_argument("--only", choices=("music", "sfx", "all"), default="all")
    ap.add_argument("--bars", type=int, default=BARS,
                    help=f"arrangement length in bars (default {BARS} -> "
                         f"{BARS * BAR:.4f}s; use 40 for the 87.27s long cut)")
    args = ap.parse_args()

    if args.only in ("music", "all"):
        total = args.bars * BAR
        log(f"make-music.py  {BPM:.1f} BPM  {BAR:.6f}s/bar  {args.bars} bars  "
            f"total {total:.4f}s  drop bar 17 at {(16 * BAR):.4f}s")
        log(f"music -> {(MUSIC_DIR / 'bgm-raw.mp3').relative_to(ROOT)}")
        render_music(args.bars)
    if args.only in ("sfx", "all"):
        log(f"sfx -> {SFX_DIR.relative_to(ROOT)}/")
        render_sfx()
    log("done.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
