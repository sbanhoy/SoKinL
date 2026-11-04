#!/usr/bin/env python3
"""Ambient pad bed CC0 (tự soạn, numpy/scipy) cho 2 video custom.
Dùng: python make-bed.py <seconds> <out.m4a>
"""
import sys
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
PROG = [  # Am, F, C, G (root freqs)
    [110.00, 164.81, 220.00, 261.63],
    [87.31, 130.81, 174.61, 220.00],
    [130.81, 196.00, 261.63, 329.63],
    [98.00, 146.83, 196.00, 246.94],
]


def main():
    seconds = float(sys.argv[1])
    out = sys.argv[2]
    n = int(seconds * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(20261023)
    mix = np.zeros(n, dtype=np.float64)
    bar = 4.0
    for i, start in enumerate(np.arange(0, seconds, bar)):
        a = int(start * SR)
        b = min(n, int((start + bar + 1.6) * SR))  # overlap tail
        if a >= n:
            break
        seg_t = np.arange(b - a) / SR
        chord = PROG[i % len(PROG)]
        voice = np.zeros(b - a)
        for j, f in enumerate(chord):
            detune = 1.0 + (j - 1.5) * 0.0015
            amp = 0.22 / (1 + j * 0.25)
            voice += amp * np.sin(2 * np.pi * f * detune * seg_t)
            voice += amp * 0.35 * np.sin(2 * np.pi * f * 2.0 * seg_t + 0.4)
        # slow swell + gentle low-pass
        env = np.minimum(1.0, seg_t / 0.9) * np.exp(-seg_t / 7.0)
        voice *= env
        sos = butter(2, 900 / (SR / 2), btype="low", output="sos")
        voice = sosfilt(sos, voice)
        mix[a:b] += voice[: b - a]
    # airy noise layer
    noise = rng.normal(0, 1, n)
    sos = butter(2, 1800 / (SR / 2), btype="low", output="sos")
    noise = sosfilt(sos, noise) * 0.012
    mix += noise
    # fade in/out
    fade = int(1.2 * SR)
    mix[:fade] *= np.linspace(0, 1, fade)
    mix[-fade:] *= np.linspace(1, 0, fade)
    # stereo width
    left = mix * 0.98
    right = mix * 0.98 + np.roll(noise, 900) * 0.4
    st = np.stack([left, right], axis=1)
    st = st / np.max(np.abs(st)) * 0.7
    wav = "/tmp/_bed.wav"
    from scipy.io import wavfile

    wavfile.write(wav, SR, (st * 32767).astype(np.int16))
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", "loudnorm=I=-24:TP=-4:LRA=6", "-c:a", "aac", "-b:a", "160k", out],
        check=True,
    )
    print(f"bed -> {out} ({seconds}s)")


if __name__ == "__main__":
    main()
