# -*- coding: utf-8 -*-
"""Ham am thanh dung chung: doc/ghi wav, do LUFS (ITU-R BS.1770-4), duong bao RMS, bo loc."""
import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000


def read_wav(path):
    x, sr = sf.read(str(path), dtype="float32", always_2d=True)
    return x, sr


def write_wav(path, x, sr=SR, subtype="PCM_24"):
    x = np.asarray(x, dtype=np.float32)
    sf.write(str(path), x, sr, subtype=subtype)


def db(x, floor=-120.0):
    x = np.maximum(np.abs(x), 10 ** (floor / 20))
    return 20 * np.log10(x)


def lin(d):
    return 10 ** (d / 20.0)


def _kweight(x, sr):
    if sr != 48000:
        raise ValueError("K-weighting o day chi cho 48 kHz")
    b1 = [1.53512485958697, -2.69169618940638, 1.19839281085285]
    a1 = [1.0, -1.69065929318241, 0.73248077421585]
    b2 = [1.0, -2.0, 1.0]
    a2 = [1.0, -1.99004745483398, 0.99007225036621]
    y = signal.lfilter(b1, a1, x, axis=0)
    return signal.lfilter(b2, a2, y, axis=0)


def lufs(x, sr=SR):
    """Do to tich hop (LUFS) co cong -70 tuyet doi va -10 LU tuong doi. x: (n,) hoac (n, ch)."""
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = x[:, None]
    y = _kweight(x, sr)
    blk = int(0.4 * sr)
    hop = int(0.1 * sr)
    if len(y) < blk:
        return float("-inf")
    n = 1 + (len(y) - blk) // hop
    cs = np.vstack([np.zeros((1, y.shape[1])), np.cumsum(y * y, axis=0)])
    idx = np.arange(n) * hop
    ms = (cs[idx + blk] - cs[idx]) / blk  # (n, ch)
    z = ms.sum(axis=1)  # trong so kenh = 1 (mono/stereo)
    l_blk = -0.691 + 10 * np.log10(np.maximum(z, 1e-12))
    keep = l_blk > -70
    if not keep.any():
        return float("-inf")
    rel = -0.691 + 10 * np.log10(z[keep].mean()) - 10
    keep2 = keep & (l_blk > rel)
    if not keep2.any():
        return float("-inf")
    return float(-0.691 + 10 * np.log10(z[keep2].mean()))


def true_peak_db(x, sr=SR):
    """Dinh that (xap xi) bang lay mau lai x4."""
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = x[:, None]
    up = signal.resample_poly(x, 4, 1, axis=0)
    return float(db(np.max(np.abs(up))))


def rms_env_db(x, sr=SR, win_ms=20.0, hop_ms=5.0):
    """Duong bao RMS (dBFS). Tra ve (t_giua_cua_so, dB, hop_giay)."""
    x = np.asarray(x, dtype=np.float64)
    if x.ndim > 1:
        x = x.mean(axis=1)
    win = int(sr * win_ms / 1000)
    hop = int(sr * hop_ms / 1000)
    cs = np.concatenate([[0.0], np.cumsum(x * x)])
    n = 1 + (len(x) - win) // hop
    idx = np.arange(n) * hop
    ms = (cs[idx + win] - cs[idx]) / win
    t = (idx + win / 2) / sr
    return t, 10 * np.log10(np.maximum(ms, 1e-12)), hop / sr


def highpass(x, fc=80.0, sr=SR, order=2):
    sos = signal.butter(order, fc, btype="highpass", fs=sr, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def lowpass(x, fc, sr=SR, order=2):
    sos = signal.butter(order, fc, btype="lowpass", fs=sr, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def bandpass(x, f1, f2, sr=SR, order=2):
    sos = signal.butter(order, [f1, f2], btype="bandpass", fs=sr, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def compress(x, sr=SR, thresh_db=-20.0, ratio=3.0, attack_ms=8.0, release_ms=120.0, knee_db=6.0):
    """Nen dong don gian (feed-forward, soft knee). x mono (n,). Tra ve (y, giam_dB)."""
    x = np.asarray(x, dtype=np.float64)
    lvl = db(x)
    # gain tinh
    over = lvl - thresh_db
    gr = np.zeros_like(lvl)
    k = knee_db
    a = over > k / 2
    gr[a] = over[a] * (1 - 1 / ratio)
    b = (over > -k / 2) & ~a
    gr[b] = (1 - 1 / ratio) * (over[b] + k / 2) ** 2 / (2 * k)
    # lam muot attack/release
    aa = np.exp(-1.0 / (sr * attack_ms / 1000))
    ar = np.exp(-1.0 / (sr * release_ms / 1000))
    out = np.empty_like(gr)
    g = 0.0
    for i in range(len(gr)):
        t = gr[i]
        c = aa if t > g else ar
        g = c * g + (1 - c) * t
        out[i] = g
    return x * lin(-out), out


def limiter(x, ceil_db=-1.0, sr=SR, look_ms=5.0, release_ms=80.0):
    """Limiter nhin truoc don gian de dinh khong vuot ceil. x (n,) hoac (n, ch)."""
    x = np.asarray(x, dtype=np.float64)
    mono = np.max(np.abs(x), axis=1) if x.ndim > 1 else np.abs(x)
    ceil = lin(ceil_db)
    need = np.minimum(1.0, ceil / np.maximum(mono, 1e-9))
    look = max(1, int(sr * look_ms / 1000))
    from scipy.ndimage import minimum_filter1d
    need = minimum_filter1d(need, size=2 * look + 1, mode="nearest")
    ar = np.exp(-1.0 / (sr * release_ms / 1000))
    g = np.empty_like(need)
    cur = 1.0
    for i in range(len(need)):
        t = need[i]
        cur = t if t < cur else (ar * cur + (1 - ar) * t)
        g[i] = cur
    # lam muot nhe de tranh meo
    k = max(1, look // 2)
    g = np.convolve(np.pad(g, (k, k), mode="edge"), np.ones(2 * k + 1) / (2 * k + 1), mode="valid")
    g = np.minimum(g, need)
    return x * (g[:, None] if x.ndim > 1 else g)
