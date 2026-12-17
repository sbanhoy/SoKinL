#!/usr/bin/env python3
"""Tiếng logo SoKinL v3 — tổng hợp từ mã, bám từng nhịp hình (không dùng whoosh có sẵn).

Cách dùng: python3 tieng.py <3|1.5> <out.wav>

Nhịp (giây, bản 3 s; bản 1,5 s tự co theo bảng MOC):
  xoay   : dải gió xoáy lên theo vòng thẻ Flow (đoạn Flow 0 → noi)
  bloop  : S thành hình (cuối đoạn Flow) — giọt trầm, cao độ trượt xuống
  tich   : 5 chữ o K ı n L vào lần lượt — tích gỗ rất nhẹ
  pop    : chấm cam trên chữ ı — pluck sáng
  studio : hợp âm ấm ngắn (C maj9 bỏ quãng 3) tắt dần tới hết
"""
import sys
import wave

import numpy as np

SR = 48000

# mốc theo bản dựng: noi = lúc hết đoạn Flow; đuôi chữ chạy theo duoi.html (?d)
MOC = {
    '3':   dict(dai=3.0, noi=2.0, duoi=1.0, vao=0.5),   # anh Long 17/12: tiếng vào lúc thẻ bắt đầu chạy ~0,5 s
    '1.5': dict(dai=1.5, noi=1.0, duoi=0.5, vao=0.25),
}


def env_adsr(n, a, r, sr=SR):
    """Bao hình đơn giản: lên a giây, tắt mũ theo r giây."""
    t = np.arange(n) / sr
    e = np.minimum(1.0, t / max(a, 1e-4))
    return e * np.exp(-np.maximum(0, t - a) / max(r, 1e-4))


def bandpass_noise(n, f_lo, f_hi, seed):
    """Nhiễu lọc dải bằng FFT, tâm dải trượt từ f_lo tới f_hi theo thời gian (làm theo khối)."""
    rng = np.random.default_rng(seed)
    out = np.zeros(n)
    blk = 2048
    win = np.hanning(blk * 2)
    for i in range(0, n, blk):
        frac = i / max(n - 1, 1)
        fc = f_lo * (f_hi / f_lo) ** frac
        x = rng.standard_normal(blk * 2) * win
        X = np.fft.rfft(x)
        f = np.fft.rfftfreq(blk * 2, 1 / SR)
        g = np.exp(-0.5 * (np.log(np.maximum(f, 1) / fc) / 0.35) ** 2)
        y = np.fft.irfft(X * g)
        seg = out[i:i + blk * 2]
        seg += y[:len(seg)]
    return out / (np.abs(out).max() + 1e-9)


def tone(n, f0, f1=None, shape='sine'):
    f1 = f0 if f1 is None else f1
    t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / max(t[-1], 1e-4))
    ph = 2 * np.pi * np.cumsum(f) / SR
    if shape == 'tri':
        return 2 / np.pi * np.arcsin(np.sin(ph))
    return np.sin(ph)


def place(buf, sig, t, gain, pan=0.0):
    i = int(t * SR)
    j = min(len(buf), i + len(sig))
    if j <= i:
        return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:j, 0] += sig[:j - i] * gain * l * 1.414
    buf[i:j, 1] += sig[:j - i] * gain * r * 1.414


def main():
    ban = sys.argv[1]
    out = sys.argv[2]
    m = MOC[ban]
    k = m['duoi']                      # hệ số thời gian đuôi (1 = 1,0 s)
    n = int(m['dai'] * SR)
    buf = np.zeros((n, 2))

    # 1. xoay: gió xoáy lên, quét trái → phải như vòng thẻ thuận chiều kim đồng hồ
    xd = m['noi'] * 0.92
    nx = int(xd * SR)
    gio = bandpass_noise(nx, 300, 2600, seed=7)
    tt = np.arange(nx) / nx
    ts = np.arange(nx) / SR
    vao = np.clip((ts - (m['vao'] - 0.15)) / 0.2, 0, 1)          # lên rõ trong 0,2 s, đủ to tại m['vao']
    vao = vao * vao * (3 - 2 * vao)
    gio *= vao * (0.75 + 0.25 * tt ** 1.2) * (1 - np.clip((tt - 0.9) / 0.1, 0, 1))
    for c, pan in ((0, -1), (1, 1)):
        quet = 0.5 + 0.5 * np.sin(2 * np.pi * (1.5 * tt ** 1.4) + (0 if c == 0 else np.pi))
        buf[:nx, c] += gio * (0.55 + 0.45 * quet) * 0.55

    # 2. bloop: S thành hình
    nb = int(0.38 * SR)
    bloop = tone(nb, 330, 150) * env_adsr(nb, 0.012, 0.11)
    bloop += 0.35 * tone(nb, 660, 300) * env_adsr(nb, 0.006, 0.05)
    place(buf, bloop, m['noi'] - 0.10 * k, 0.55)

    # 3. tích: 5 chữ (duoi.html: 0,28 + i·0,045, nhân k)
    for i in range(5):
        nt = int(0.05 * SR)
        rng = np.random.default_rng(20 + i)
        click = (tone(nt, 1900 + 140 * i, shape='tri') * 0.6 + rng.standard_normal(nt) * 0.25) * env_adsr(nt, 0.001, 0.012)
        place(buf, click, m['noi'] + (0.28 + 0.045 * i) * k, 0.22, pan=-0.3 + 0.15 * i)

    # 4. pop chấm cam (0,52·k): pluck sáng 2 hoạ âm
    npp = int(0.45 * SR)
    pop = (tone(npp, 1318.5) + 0.45 * tone(npp, 2637) + 0.2 * tone(npp, 3955.5)) * env_adsr(npp, 0.002, 0.09)
    place(buf, pop, m['noi'] + 0.52 * k, 0.30, pan=0.15)

    # 5. studio (0,56·k): hợp âm ấm C–G–D–E, tắt tới hết
    t_st = m['noi'] + 0.56 * k
    ns = n - int(t_st * SR)
    ch = np.zeros(ns)
    for f, g in ((261.63, 1.0), (392.0, 0.7), (587.33, 0.5), (659.25, 0.35), (130.81, 0.6)):
        ch += g * tone(ns, f, shape='tri')
    ch *= env_adsr(ns, 0.03, 0.45 * max(k, 0.6))
    fade = np.ones(ns)
    nf = int(0.12 * SR)
    fade[-nf:] = np.linspace(1, 0, nf)
    place(buf, ch * fade / 3.2, t_st, 0.42)

    # chuẩn đỉnh −1,5 dBFS (đo LUFS bằng ffmpeg sau)
    buf *= 10 ** (-1.5 / 20) / (np.abs(buf).max() + 1e-9)
    pcm = (buf * 32767).astype('<i2')
    with wave.open(out, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


if __name__ == '__main__':
    main()
