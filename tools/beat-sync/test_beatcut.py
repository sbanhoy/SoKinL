#!/usr/bin/env python3
"""Test độc lập cho beatcut.py — không cần mạng, không cần nhạc thật.

Sinh click track tổng hợp với BPM biết trước, chạy detector, assert:
  - BPM lệch <= 1.5%
  - số cut point hợp lý theo min_cut
  - beat đầu tiên lệch < 60 ms so với ground truth
Chạy: python3 tools/beat-sync/test_beatcut.py
"""

from __future__ import annotations

import os
import sys
import tempfile
import wave

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import beatcut  # noqa: E402

SR = 44100


def click_track(bpm: float, seconds: float, sr: int = SR, accent_every: int = 4) -> np.ndarray:
    """Nhạc giả: click broadband 8 ms mỗi nhịp (nhịp 1/4 mạnh hơn) + pad nền nhẹ.

    Cố tình dùng noise burst (nhiều tần số) thay vì sine để test đúng bản chất
    spectral-flux, và để các nhịp có độ mạnh khác nhau như nhạc thật.
    """
    rng = np.random.default_rng(int(bpm * 1000) % 2**32)
    n = int(seconds * sr)
    y = np.zeros(n, dtype=np.float32)
    beat = 60.0 / bpm
    k = 0
    t = 0.05
    while t < seconds - 0.05:
        i = int(t * sr)
        ln = int(0.008 * sr)
        if i + ln < n:
            tt = np.arange(ln) / sr
            amp = 0.9 if k % accent_every == 0 else 0.6
            burst = amp * rng.standard_normal(ln) * np.exp(-tt * 320)
            y[i:i + ln] += burst.astype(np.float32)
        k += 1
        t += beat
    tt = np.arange(n) / sr
    y += (0.02 * np.sin(2 * np.pi * 220 * tt)).astype(np.float32)
    return y


def write_wav(path: str, y: np.ndarray, sr: int = SR) -> str:
    pcm = np.clip(y, -1.0, 1.0)
    pcm = (pcm * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())
    return path


def check(bpm_true: float) -> tuple[bool, str]:
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, f"click-{int(bpm_true)}.wav")
        write_wav(wav, click_track(bpm_true, 12.0))
        r = beatcut.analyze(wav, min_cut=0.6, fps=30.0)
    got = r["bpm"]
    err = abs(got - bpm_true) / bpm_true
    ok_bpm = err <= 0.015

    # căn chỉnh: mỗi cut phải rơi gần một nhịp thật (0.05 + k*beat)
    beat = 60.0 / bpm_true
    truth = [0.05 + k * beat for k in range(int((12.0 - 0.05) / beat) + 1)]
    devs = [min(abs(c - t) for t in truth) for c in r["cuts"]]
    devs.sort()
    med = devs[len(devs) // 2] if devs else 9.9
    p90 = devs[int(len(devs) * 0.9)] if devs else 9.9
    ok_align = bool(devs) and med <= 0.020 and p90 <= 0.045

    n_cuts = r["cuts_count"]
    max_cuts = int(12.0 / 0.6) + 2
    ok_cuts = 4 <= n_cuts <= max_cuts

    ok = ok_bpm and ok_align and ok_cuts
    msg = (f"{bpm_true:6.1f} BPM -> {got:6.2f} (lệch {err * 100:.2f}%), "
           f"cuts={n_cuts}, lệch nhịp med={med * 1000:.0f}ms p90={p90 * 1000:.0f}ms")
    return ok, msg


def main() -> int:
    cases = [88.0, 120.0, 128.0, 140.0]
    failed = 0
    for bpm in cases:
        try:
            ok, msg = check(bpm)
        except Exception as e:  # noqa: BLE001
            ok, msg = False, f"{bpm:6.1f} BPM -> EXCEPTION {e}"
        print(("PASS " if ok else "FAIL ") + msg)
        failed += 0 if ok else 1
    print(f"\n{len(cases) - failed}/{len(cases)} pass")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
