# -*- coding: utf-8 -*-
"""P4.1 — giong: tieng da cat (work/preprocessed_9x16.mp4) → HPF 80 Hz · nen 3:1 · −14 LUFS · dinh that ≤ −2 dBTP → work/audio/voice.wav
Khong cat, khong doi toc do: mau i cua voice.wav = mau i cua tieng da cat; sau loi (the CTA) la lang so 0 toi het video.
Chay: python -X utf8 pipeline/p4a_voice.py   (in bao cao, ghi work/p4/voice_do.json)"""
import numpy as np
from scipy.signal import correlate

import p4_common as c

CEIL = -2.0


def lag(a, b, t, w=1.0, mx=2400):
    """tre (mau) cua b so voi a quanh giay t"""
    i, n = int(t * c.SR), int(w * c.SR)
    x, y = a[i:i + n].mean(1), b[i - mx:i + n + mx].mean(1)
    r = correlate(y, x, "valid")
    return int(np.argmax(r)) - mx


def main():
    N = c.total_samples()
    src = c.decode(c.PRE)
    n0 = len(src)
    x = c.fit(src, N)
    h = c.hpf80(x)
    # nguong: muc RMS 10 ms trung vi cua cac cho co loi − 4,5 dB → giam ~3 dB o giua
    k = c.SR // 100
    e = 10 * np.log10((h[: len(h) // k * k] ** 2).mean(1).reshape(-1, k).mean(1) + 1e-12)
    med = float(np.median(e[e > np.percentile(e, 95) - 20]))
    y, gr = c.compress(h, med - 4.5, att=0.004)
    y[n0:] = 0
    # can −14 LUFS voi limiter −2 dBTP
    g = c.VOICE_LUFS - c.lufs(y)
    for _ in range(5):
        z, lim = c.limiter(y * 10 ** (g / 20), CEIL)
        d = c.VOICE_LUFS - c.lufs(z)
        if abs(d) < 0.02:
            break
        g += d
    z[n0:] = 0
    c.wav(c.AUDIO / "voice.wav", z)
    eb = c.ff_ebur(c.AUDIO / "voice.wav")
    # kiem do tre va nen giua cau
    cuoi = n0 / c.SR - 1.2   # clip ngan hon 58 s thi diem cuoi lui vao trong phan co tieng (31/12)
    Ls = [lag(src, z, min(t, cuoi)) for t in (3, 15, 30, 45, 57)]

    def noise(v):
        p = 10 * np.log10((v[: n0 // k * k] ** 2).mean(1).reshape(-1, k).mean(1) + 1e-12)
        return float(np.percentile(p, 5))
    act = gr[: n0 // 48]
    lv = e[: n0 // k] > np.percentile(e, 95) - 20
    rep = {"mau_nguon": n0, "mau_voice": len(z), "giay_nguon": round(n0 / c.SR, 4), "giay_voice": round(len(z) / c.SR, 4),
           "tre_mau_5_diem": Ls, "LUFS_nguon": round(c.lufs(src), 2), "nguong_nen_dBFS": round(med - 4.5, 1),
           "GR_trung_vi_dB": round(float(np.median(act[act > 0.2])), 1), "GR_95_dB": round(float(np.percentile(act, 95)), 1),
           "bu_dB": round(g, 2), "limiter_max_dB": round(lim, 1), "LUFS_ebur128": eb["I"], "TP_ebur128": eb["TP"],
           "nen_5pct_dBFS": {"nguon": round(noise(src), 1), "voice": round(noise(z), 1)}, "co_loi_khoi": int(lv.sum())}
    c.jd(rep, c.P4 / "voice_do.json")
    print(rep)
    assert abs(len(z) - N) <= 1 and max(abs(v) for v in Ls) <= 1 and abs(eb["I"] + 14) <= 0.3 and eb["TP"] <= -1


if __name__ == "__main__":
    main()
