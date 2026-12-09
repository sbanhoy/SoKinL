# -*- coding: utf-8 -*-
"""P4.3 — tu tong hop 8 loai SFX bang numpy (khong lay mau ngoai → khong vuong ban quyen). Gu: ngan, duoi mem, khong choi.
v5 (26/11, loi anh "khong nghe thay gi"): MOI file chuan DINH = 0 dBFS (fin), db trong sfx_cues.json = dinh that o master
(bang SKILL P4.3: −9…−19 dBFS), ap MOT lan. Moi cu co than 200–4000 Hz (loa dien thoai khong phat < 200 Hz): gio quet 1–4 kHz,
cu tram co hai bac 2–3 o 200–400 Hz + tieng goc/chuong 300–1600 Hz; khong con cu chi 25–70 Hz.
Ra: work/audio/src/sfx_<loai>.wav (48 kHz stereo 24 bit) + work/p4/sfx_do.json (do + anchor_ms). Chay: python -X utf8 pipeline/p4_sfx.py"""
import numpy as np
from scipy.signal import butter, fftconvolve, sosfiltfilt

import p4_common as c

SR = c.SR


def T(s):
    return np.arange(int(s * SR)) / SR


def noise(n, seed, color=0.5):
    """nhieu 1/f^color, phuong sai 1"""
    r = np.random.default_rng(seed).standard_normal(n)
    F = np.fft.rfft(r)
    f = np.fft.rfftfreq(n, 1 / SR)
    F *= 1 / np.maximum(f, 40) ** color
    x = np.fft.irfft(F, n)
    return x / x.std()


def bp(x, lo, hi, o=2):
    return sosfiltfilt(butter(o, [lo, hi], "bp", fs=SR, output="sos"), x)


def lp(x, f, o=2):
    return sosfiltfilt(butter(o, f, "lp", fs=SR, output="sos"), x)


def hump(t, a, d, pw=2.0):
    """bao: len cos trong a giay, xuong mu hang so d"""
    return np.where(t < a, np.sin(np.pi / 2 * np.clip(t / max(a, 1e-6), 0, 1)) ** pw, np.exp(-np.maximum(t - a, 0) / d))


def sweep_noise(n, seed, fc, bw=1.0, color=0.35):
    """nhieu qua dai thong quet: tron 10 dai co tam log theo quy dao fc(n) (muot, khong chuoi)"""
    cs = np.geomspace(250, 9000, 14)
    x = noise(n, seed, color)
    out = np.zeros(n)
    lf = np.log2(fc)
    for k in cs:
        w = np.exp(-0.5 * ((lf - np.log2(k)) / (0.45 * bw)) ** 2)
        out += bp(x, k / 2 ** 0.3, min(k * 2 ** 0.3, 20000)) * w
    return out / out.std()


def stereo(a, b, wid):
    m, s = (a + b) / 2, (a - b) / 2
    return np.column_stack([m + wid * s, m - wid * s])


def verb(x, sec, seed, wet, cut=3500):
    """vang ngan stereo (nhieu suy giam, cat tren `cut`)"""
    n = int(sec * SR)
    t = np.arange(n) / SR
    out = np.zeros((len(x) + n - 1, 2))
    for ch in range(2):
        ir = lp(np.random.default_rng(seed + ch).standard_normal(n), cut) * np.exp(-t / (sec / 5))
        ir[: int(0.004 * SR)] = 0
        ir /= np.sqrt((ir ** 2).sum())
        src = x if x.ndim == 1 else x[:, ch]
        out[:, ch] = fftconvolve(src, ir) * wet
    d = x if x.ndim == 2 else np.column_stack([x, x])
    out[: len(d)] += d
    return out


def rms_max(x, ms=25):
    h = int(ms / 1000 * SR)
    p = (x ** 2).mean(1)
    cs = np.concatenate([[0], np.cumsum(p)])
    return 10 * np.log10(((cs[h:] - cs[:-h]) / h).max() + 1e-15) if len(p) > h else 10 * np.log10(p.mean())


def fin(x, ref=0.0):
    """fade mep 2 ms / 30 ms, chuan DINH mau = 0 dBFS (ref bo qua, giu cho tuong thich)"""
    a, b = int(0.002 * SR), int(0.03 * SR)
    x = x - x.mean(0)
    x[:a] *= np.linspace(0, 1, a)[:, None]
    x[-b:] *= (np.cos(np.linspace(0, np.pi / 2, b)) ** 2)[:, None]
    return x / np.abs(x).max()


def mo_video():
    t = T(2.2)
    n = len(t)
    fc = 3200 * 2 ** (-1.4 * np.clip(t / 2.2, 0, 1))      # v5: gio 1,2–3,2 kHz (v1: 2,4–5,2 kHz) → co than 200–4000 Hz
    env = hump(t, 0.09, 0.07) + 0.25 * hump(t, 0.3, 0.8)    # v5: hoi dau (dinh ~90 ms) + gio dai nho hon ~12 dB → the ten (233 ms) khong cong don vao dinh
    return fin(stereo(sweep_noise(n, 1, fc), sweep_noise(n, 2, fc), 0.8) * env[:, None]), 0


def the_ten():
    t = T(0.45)
    x = np.zeros(len(t))
    for f, a, d in ((294, 1.0, 0.16), (588, 0.55, 0.11), (882, 0.25, 0.07), (1176, 0.1, 0.05)):   # v5: D4 va bac → than > 200 Hz
        x += a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    x *= np.clip(t / 0.006, 0, 1) ** 2
    return fin(verb(lp(x, 2500), 0.5, 11, 0.22, 2500)), 0     # v5: anchor 0 = chu lo tu dung luc t (dinh sau 8 ms) → khong dam vao cua so cue truoc


def tu_khoa():
    t = T(0.12)
    x = np.sin(2 * np.pi * 1320 * t) * np.exp(-t / 0.012) + 0.5 * np.sin(2 * np.pi * 660 * t) * np.exp(-t / 0.018)
    x = x * np.clip(t / 0.003, 0, 1) ** 2
    return fin(verb(lp(x, 3500), 0.12, 21, 0.12, 3000), -24), 4


def doi_nguoi():
    t = T(0.75)
    n = len(t)
    fc = 2300 * 2 ** (0.6 * np.sin(np.pi * np.clip(t / 0.6, 0, 1)))
    env = hump(t, 0.2, 0.14)
    return fin(stereo(sweep_noise(n, 31, fc), sweep_noise(n, 32, fc), 0.9) * env[:, None]), 120


def vao_broll():
    t = T(0.6)
    n = len(t)
    u = np.clip(t / 0.36, 0, 1)
    fc = 900 * 2 ** (1.9 * np.sin(np.pi * u) ** 1.5)     # 0,9 → 3,4 kHz
    env = hump(t, 0.16, 0.075)
    m = sweep_noise(n, 41, fc, 1.1, 0.5)
    s = sweep_noise(n, 42, fc, 1.1, 0.5)
    pan = np.clip((t - 0.02) / 0.34, 0, 1)            # trai → phai
    L_, R_ = np.cos(np.pi / 2 * (0.15 + 0.7 * pan)), np.sin(np.pi / 2 * (0.15 + 0.7 * pan))
    body = bp(noise(n, 43, 1.0), 220, 700) * hump(t, 0.16, 0.09) * 0.5
    x = np.column_stack([(m + 0.25 * s) * L_, (m - 0.25 * s) * R_]) * env[:, None] + body[:, None]
    return fin(x, -26), 160


def khung_chon():
    t = T(0.22)
    x = np.zeros(len(t))
    for t0, a, seed in ((0.0, 0.8, 51), (0.07, 1.0, 52)):
        e = hump(t - t0, 0.002, 0.007) * (t >= t0)
        x += a * bp(noise(len(t), seed, 0.3), 1000, 4200) * e
        x += a * 0.6 * np.sin(2 * np.pi * 170 * (t - t0)) * np.exp(-np.maximum(t - t0, 0) / 0.018) * (t >= t0)
    return fin(verb(lp(x, 5000), 0.1, 53, 0.1, 3000), -24), 2


def thud(t, f0, f1, d, drop=0.03):
    f = f1 + (f0 - f1) * np.exp(-t / drop)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)) * np.exp(-t / d) * np.clip(t / 0.008, 0, 1) ** 2


def vat_bat():
    t = T(0.9)
    x = thud(t, 120, 70, 0.11)                          # cu tram: dinh 70–120 Hz, bac 2–3 nam o 140–360 Hz
    pop = bp(noise(len(t), 62, 0.2), 350, 2200) * hump(t, 0.002, 0.018)   # tieng "goc" ngan
    ch = np.zeros(len(t))
    for f, a, d in ((523, 1.0, 0.20), (784, 0.6, 0.17), (1175, 0.3, 0.12)):
        ch += a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    ch *= np.clip(t / 0.012, 0, 1) ** 2
    y = np.column_stack([x, x]) * 0.55 + 0.45 * np.column_stack([pop, pop]) + 0.30 * verb(ch, 0.5, 61, 0.5, 4000)[: len(t)]
    return fin(y), 14


def cao_trao():
    pre, post = 0.6, 1.1
    t = T(pre + post)
    n = len(t)
    u = np.clip(t / pre, 0, 1)
    fc = 700 * 2 ** (2.6 * u)
    rise = np.where(t < pre, u ** 3, np.exp(-np.maximum(t - pre, 0) / 0.05))
    sw = stereo(sweep_noise(n, 71, fc, 0.9, 0.5), sweep_noise(n, 72, fc, 0.9, 0.5), 0.7) * rise[:, None]
    q = np.maximum(t - pre, 0)
    imp = thud(q, 130, 62, 0.26) * (t >= pre)
    imp += 0.10 * lp(noise(n, 73, 0.8), 1600) * hump(q, 0.004, 0.05) * (t >= pre)
    y = verb(imp, 0.9, 74, 0.16, 1800)[:n] + 0.2 * sw
    return fin(y, -20), int(pre * 1000)


KINDS = {"mo-video": mo_video, "the-ten": the_ten, "tu-khoa": tu_khoa, "doi-nguoi": doi_nguoi, "vao-broll": vao_broll,
         "khung-chon": khung_chon, "vat-bat": vat_bat, "cao-trao": cao_trao}
FILES = {k: "sfx_%s.wav" % k.replace("-", "_") for k in KINDS}


def main():
    rep = {}
    for k, fn in KINDS.items():
        x, anchor = fn()
        c.wav(c.SRC / FILES[k], x)
        n = 1 << 16
        S = np.abs(np.fft.rfft(x.mean(1), max(n, len(x)))) ** 2 + np.abs(np.fft.rfft((x[:, 0] - x[:, 1]) / 2, max(n, len(x)))) ** 2
        f = np.fft.rfftfreq(max(n, len(x)), 1 / SR)

        def pct(a, b):
            return round(100 * float(S[(f >= a) & (f < b)].sum() / S.sum()))
        _, M = c.momentary(c.fit(np.vstack([np.zeros((SR // 5, 2)), x]), len(x) + SR))
        e = np.sqrt((x ** 2).mean(1))
        env = np.sqrt(np.convolve(e ** 2, np.ones(240) / 240, "same"))
        pk = int(env.argmax())
        dec = np.nonzero(env[pk:] < env[pk] * 10 ** (-20 / 20))[0]
        rep[k] = {"file": FILES[k], "giay": round(len(x) / SR, 2), "dinh_dBFS": round(float(20 * np.log10(np.abs(x).max())), 1),
                  "rms25_dBFS": round(float(rms_max(x)), 1), "M_LUFS": round(float(M.max()), 1), "centroid": round(float((f * S).sum() / S.sum())),
                  "pct_<120": pct(20, 120), "pct_120_1k": pct(120, 1000), "pct_1_4k": pct(1000, 4000), "pct_4_9k": pct(4000, 9000),
                  "pct_>9k": pct(9000, 24000), "pct_200_4k": pct(200, 4000), "dinh_luc_ms": round(pk / 48), "rung_20dB_ms": round(int(dec[0]) / 48) if len(dec) else None,
                  "anchor_ms": anchor, "nguon": "tu tong hop (pipeline/p4_sfx.py)"}
        print(k, {a: b for a, b in rep[k].items() if a not in ("file", "nguon")})
    c.jd(rep, c.P4 / "sfx_do.json")


if __name__ == "__main__":
    main()




