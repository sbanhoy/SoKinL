# am.py: đọc, ghi, đo âm thanh bằng numpy + scipy + ffmpeg. Mọi thứ 48 kHz, mảng (n, 2), kiểu float.
import json, subprocess, sys
import numpy as np
from scipy import signal
SR = 48000

def doc(p, kenh=2):
    r = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(p), "-vn", "-ac", str(kenh), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, kenh).astype(np.float64)
def ghi(p, x, codec=("-c:a", "pcm_s24le")):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(x.shape[1]), "-i", "-", "-map_metadata", "-1", *codec, str(p)], input=x.astype(np.float32).tobytes(), check=True)
db = lambda v: 20 * np.log10(np.maximum(v, 1e-9))
gain = lambda d: 10 ** (d / 20)

def bao(x, ms=5.0):
    """Đường bao RMS (cộng năng lượng các kênh), cửa sổ `ms`, một trị số mỗi 1 ms, canh giữa cửa sổ."""
    n = max(1, int(SR * ms / 1000)); e = np.convolve((x ** 2).mean(1), np.ones(n) / n, "same"); return np.sqrt(np.maximum(e[:: SR // 1000], 0))
def _k(x):
    # lọc K của ITU-R BS.1770-4 ở 48 kHz
    y = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0)
    return signal.lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], y, axis=0)
def khoi_to(x, dai=0.4, buoc=0.1):
    """Độ to từng khối `dai` giây (LUFS), bước `buoc`."""
    y = _k(x); n, h = int(SR * dai), int(SR * buoc)
    if len(y) < n: y = np.vstack([y, np.zeros((n - len(y), y.shape[1]))])
    c = np.vstack([np.zeros((1, y.shape[1])), np.cumsum(y ** 2, 0)]); i = np.arange(0, len(y) - n + 1, h)
    return -0.691 + 10 * np.log10(np.maximum(((c[i + n] - c[i]) / n).sum(1), 1e-12))
def lufs(x):
    """Độ to tích hợp có cổng (BS.1770-4)."""
    k = khoi_to(x); a = k[k > -70]
    if not len(a): return -70.0
    tb = lambda v: 10 * np.log10(np.mean(10 ** (v / 10))); b = a[a > tb(a) - 10]; return float(tb(b if len(b) else a))
def dinh_that(x):
    """Đỉnh thật dBTP: nội suy 4 lần."""
    return float(db(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max())) if len(x) else -120.0

NOT = "C C# D D# E F F# G G# A A# B".split()
def tong(x):
    """Tông của tiếng: tần số nổi nhất và độ rõ 0..1 (phần năng lượng nằm ở các đỉnh hẹp). Dưới 0,35 coi là tiếng ồn, không có tông."""
    m = x.mean(1); n = 1 << 15; m = np.pad(m, (0, max(0, n - len(m)))); f, _, S = signal.stft(m, SR, nperseg=n, noverlap=n // 2); P = (np.abs(S) ** 2).mean(1)
    v = (f > 60) & (f < 5000); fv, Pv = f[v], P[v]; nen = signal.medfilt(Pv, 101); d = Pv > 12 * np.maximum(nen, 1e-20); ro = float(Pv[d].sum() / max(Pv.sum(), 1e-20)); hz = float(fv[np.argmax(Pv)]); so = int(round(69 + 12 * np.log2(hz / 440)))
    return {"hz": round(hz, 1), "ten": f"{NOT[so % 12]}{so // 12 - 1}" if ro >= 0.35 else None, "ro": round(ro, 2)}
def do(x):
    e = bao(x); d = float(e.max()); i = int(e.argmax()); nghe = np.where(e > d * gain(-30))[0]; bd, kt = int(nghe[0]), int(nghe[-1]) + 1
    truoc = np.where(e[: i + 1] < d * gain(-20))[0]; len_ = i - (int(truoc[-1]) if len(truoc) else 0)
    P = np.abs(np.fft.rfft(x.mean(1))) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); s = P.sum() + 1e-20; c = np.cumsum(P) / s
    nen = np.sort(e)[: max(1, len(e) // 20)].mean()
    return {"dai_ms": round(len(x) / SR * 1000), "bd_ms": bd, "kt_ms": kt, "dinh_ms": i, "len_ms": len_, "dinh_db": round(float(db(np.abs(x).max())), 1), "dinh_that": round(dinh_that(x), 1), "to_lufs": round(float(khoi_to(x).max()), 1), "trong_tam_hz": round(float((P * f).sum() / s)), "tram_pc": round(100 * float(P[f < 150].sum() / s)), "f95": round(float(f[np.searchsorted(c, 0.95)])), "nen_db": round(float(db(nen / max(d, 1e-9)))), "tong": tong(x)}
if __name__ == "__main__":
    for p in sys.argv[1:]: print(p, json.dumps(do(doc(p)), ensure_ascii=False))
