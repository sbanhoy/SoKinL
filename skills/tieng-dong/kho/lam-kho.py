# lam-kho.py: dựng kho tiếng từ bản thu CC0 (goc/<mã Freesound>.mp3) và lớp tự tạo. Chạy lại ra đúng file cũ (hạt ngẫu nhiên cố định).
#   .venv-mlx/bin/python skills/tieng-dong/kho/lam-kho.py            → tieng/*.wav + kho-tieng.json
# Nguyên tắc: mỗi tiếng có lớp giữa 300 Hz - 5 kHz để loa điện thoại còn nghe; trầm chỉ là lớp thêm. Tiếng có cao độ đều về Rê trưởng. Mọi tiếng cùng độ to CHUAN nên mức đặt tiếng so được với nhau.
import json, sys, zlib
from pathlib import Path
import numpy as np
from scipy import signal
DAY = Path(__file__).resolve().parent; sys.path.insert(0, str(DAY.parent))
import am
from am import SR, gain
CHUAN = -20.0  # khối 100 ms to nhất, lọc K
R = None  # bộ ngẫu nhiên, đặt lại cho từng tiếng
DUNG = []  # mã bản thu mà tiếng đang dựng có dùng, tự ghi
n_ = lambda ms: int(round(SR * ms / 1000))
def loc(x, hp=None, lp=None, bac=2):
    if hp: x = signal.sosfiltfilt(signal.butter(bac, hp, "hp", fs=SR, output="sos"), x, axis=0)
    if lp: x = signal.sosfiltfilt(signal.butter(bac, min(lp, SR * 0.45), "lp", fs=SR, output="sos"), x, axis=0)
    return x
def mep(x, vao=2, ra=20):
    x = x.copy(); a, b = min(n_(vao), len(x)), min(n_(ra), len(x))
    if a: x[:a] *= (0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a))[:, None]
    if b: x[-b:] *= (0.5 + 0.5 * np.cos(np.pi * np.arange(b) / b))[:, None]
    return x
def thu(ma, tu=0, den=None, toc=1.0, hp=None, lp=None, vao=2, ra=25, rong=None, nguoc=False):
    """Bản thu: cắt [tu, den) ms, đổi tốc độ (kéo theo cao độ), lọc; rong = độ rộng stereo, 0 = mono."""
    if ma not in DUNG: DUNG.append(ma)
    x = am.doc(DAY / "goc" / f"{ma}.mp3")[n_(tu): None if den is None else n_(den)]
    if toc != 1: t = np.arange(0, len(x) - 1, toc); i = t.astype(int); u = (t - i)[:, None]; x = loc(x, lp=0.45 * SR / toc) if toc > 1 else x; x = x[i] * (1 - u) + x[i + 1] * u
    if nguoc: x = x[::-1]
    x = loc(mep(x, vao, ra), hp, lp)
    if rong is not None: g, s = x.mean(1, keepdims=True), (x[:, :1] - x[:, 1:]) / 2; x = np.hstack([g + rong * s, g - rong * s])
    return x / (np.abs(x).max() + 1e-9)
def gio(dai, dinh, f0, f1, f2, q=1.1, mu=2.0, rong=0.55):
    """Gió tự tạo: ồn qua bộ lọc thông dải quét f0 → f1 (ở `dinh` ms) → f2, bao hình chuông lệch, hai kênh lệch nhau."""
    n, d = n_(dai), n_(dinh); t = np.arange(n); u = np.where(t < d, t / d, 1 - (t - d) / (n - d)); e = np.clip(u, 0, 1) ** np.where(t < d, mu, mu * 1.15)
    f = np.where(t < d, f0 * (f1 / f0) ** (t / d), f1 * (f2 / f1) ** ((t - d) / (n - d))); chung = R.standard_normal(n); ra = []
    for _ in range(2):
        w = (1 - rong) * chung + rong * R.standard_normal(n); lo = b = 0.0; o = np.empty(n); g = 2 * np.sin(np.pi * np.minimum(f, SR / 7) / SR)
        for i in range(n): lo += g[i] * b; h = w[i] - lo - q * b; b += g[i] * h; o[i] = b
        ra.append(o * e)
    x = np.stack(ra, 1); return x / np.abs(x).max()
def tram(f0, f1, tat, dai=None, truot=0.03):
    """Thân trầm: sin trượt f0 → f1, tắt dần `tat` giây, kèm hài bậc hai và ba để loa nhỏ còn nghe."""
    n = int(SR * (dai or tat * 5)); t = np.arange(n) / SR; p = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t / truot)) / SR
    y = (np.sin(p) + 0.35 * np.sin(2 * p) * np.exp(-t / (tat * 0.6)) + 0.18 * np.sin(3 * p) * np.exp(-t / (tat * 0.4))) * np.exp(-t / tat) * np.minimum(1, t / 0.002); return mep(np.stack([y, y], 1), 0, 20)
def than(hz, tat=0.028, dai=140):
    """Thân giữa của cú chạm, như gõ lên gỗ bọc nỉ: để loa điện thoại nghe được cú chạm."""
    n = n_(dai); t = np.arange(n) / SR; y = (np.sin(2 * np.pi * hz * t) + 0.6 * np.sin(2 * np.pi * hz * 1.58 * t) * np.exp(-t / 0.018) + 0.3 * np.sin(2 * np.pi * hz * 2.41 * t) * np.exp(-t / 0.010)) * np.exp(-t / tat) * np.minimum(1, t / 0.0012)
    o = loc(R.standard_normal((n, 1)), hz, hz * 4)[:, 0] * np.exp(-t / 0.012); y = y / np.abs(y).max() + 0.35 * o / np.abs(o).max(); return mep(np.stack([y, y], 1), 0, 30)
def go_(ms=2.0, f=2500, dai=40):
    """Đầu tiếng: ồn rất ngắn quanh tần số f."""
    n = n_(dai); y = R.standard_normal(n) * np.exp(-np.arange(n) / n_(ms)); return loc(np.stack([y, y], 1), f * 0.5, f * 1.8)
def chuong(cac, tat, dai):
    """Chuông: từng nốt (Hz, biên, tắt giây, trễ ms), hơi lệch pha hai tai."""
    n = n_(dai); ra = np.zeros((n, 2))
    for hz, b, tt, tre in cac:
        t = np.arange(n - n_(tre)) / SR
        for k, l in enumerate((0.9994, 1.0006)):
            ra[n_(tre):, k] += b * np.minimum(1, t / 0.003) * np.exp(-t / (tt * tat)) * (np.sin(2 * np.pi * hz * l * t) + 0.22 * np.sin(2 * np.pi * hz * 2.76 * l * t) * np.exp(-t / (0.18 * tat)) + 0.08 * np.sin(2 * np.pi * hz * 5.4 * l * t) * np.exp(-t / (0.06 * tat)))
    return mep(ra, 0, 60)
def vang(x, tat=0.35, tron=0.16, hp=350, lp=6500, truoc=12):
    """Phòng vang nhẹ, hai tai khác nhau: cho tiếng có không gian, không khô như bấm máy."""
    n = n_(tat * 1000 * 1.8); h = R.standard_normal((n, 2)) * np.exp(-6.9 * np.arange(n) / SR / tat)[:, None]; h = loc(h, hp, lp); h /= np.sqrt((h ** 2).sum(0)); h = np.vstack([np.zeros((n_(truoc), 2)), h])
    u = np.stack([signal.fftconvolve(x[:, k], h[:, k]) for k in (0, 1)], 1); u[: len(x)] += x / max(tron, 1e-6); return u * tron
def ghep(*lop):
    """(tiếng, dB, đặt đầu tiếng ở ms) → một tiếng."""
    n = max(n_(t) + len(x) for x, _, t in lop); y = np.zeros((n, 2))
    for x, g, t in lop: y[n_(t): n_(t) + len(x)] += x * gain(g)
    return y
def dinh(x, ms=10): return int(am.bao(x, ms).argmax())
def canh(*lop, tai):
    """Như ghep nhưng đưa ĐỈNH của từng lớp về cùng mốc `tai` ms (lớp thứ ba là độ lệch)."""
    cac = [(x, g, tai - dinh(x) + (l[0] if l else 0)) for x, g, *l in lop]; som = min(0, min(t for *_, t in cac)); return ghep(*[(x, g, t - som) for x, g, t in cac])
def quet(x, tu=-0.5, den=0.5):
    """Tiếng chạy từ tai này sang tai kia, công suất giữ nguyên."""
    p = (np.linspace(tu, den, len(x)) + 1) * np.pi / 4; return np.stack([x[:, 0] * np.cos(p), x[:, 1] * np.sin(p)], 1) * np.sqrt(2)

def nan(x, tai=None, len_=90, xuong=130):
    """Nắn gió thành quả chuông quanh đỉnh: trước đỉnh lên dần, sau đỉnh tan dần, không còn mép vuông."""
    d = dinh(x, 30) if tai is None else tai; t = np.arange(len(x)) / SR * 1000 - d; return x * np.where(t < 0, np.exp(-np.abs(t / len_) ** 1.7 * 0.7), np.exp(-np.abs(t / xuong) ** 1.3 * 0.7))[:, None]
def tat(x, ms): return x * np.exp(-np.arange(len(x)) / n_(ms))[:, None]
def don(x, tai, mu=2.2, ngat=35):
    """Dồn: lớn dần tới `tai` ms rồi buông trong `ngat` ms, đỉnh luôn rơi đúng `tai`."""
    e = am.bao(x, 40); d = np.interp(np.arange(len(x)), np.arange(len(e)) * SR / 1000, e); y = x / np.maximum(d, 0.08 * d.max())[:, None]
    t = np.arange(len(x)) / SR * 1000; return y * np.where(t < tai, np.clip(t / tai, 0, 1) ** mu, np.exp(-(t - tai) / ngat))[:, None]

D = {"D2": 73.42, "A2": 110.0, "D3": 146.83, "A5": 880.0, "D6": 1174.66, "Fs6": 1479.98, "A6": 1760.0, "D7": 2349.32, "Fs7": 2959.96}
# tên: (loại canh, công dụng, hàm). loại canh: cham = đầu cú đập; giua = đỉnh gió; dinh = đỉnh dồn
BO = {
 # gió nhẹ: chữ trồi, chữ trượt
 "luot-1": ("giua", "gió êm, chữ trồi lên", lambda: vang(canh((thu("427823", 120, 420, 1.0, 180), 0), (gio(420, 190, 500, 1900, 700), -9), tai=190), 0.3, 0.12)),
 "luot-2": ("giua", "gió êm, dài hơi hơn", lambda: vang(nan(canh((thu("475875", 80, 1500, 2.1, 220, 9000), 0), (gio(480, 230, 400, 1500, 600), -12), tai=280), None, 130, 170), 0.3, 0.10)),
 "luot-3": ("giua", "gió gọn, chữ vào nhanh", lambda: vang(nan(canh((thu("632763", 0, 300, 0.85, 160), 0), (gio(300, 110, 700, 2600, 900), -10), tai=110), None, 60, 100), 0.28, 0.12)),
 "luot-4": ("giua", "gió mỏng như vải lướt", lambda: vang(nan(canh((thu("449994", 50, 1200, 1.7, 350, 9000), 0), (gio(400, 210, 900, 3000, 1100), -5), tai=220), None, 90, 130), 0.3, 0.12)),
 # gió mạnh: cắt cảnh, quất máy, chữ lao ngang
 "quat-1": ("giua", "quất máy, đổi cảnh", lambda: vang(nan(canh((thu("332003", 100, 640, 1.0, 200, 11000), 0), (thu("351256", 270, 1500, 1.7, 60, 1200), -5), (gio(460, 230, 350, 2400, 500), -8), tai=260), None, 120, 170), 0.45, 0.14)),
 "quat-2": ("giua", "lao xuyên, phóng vào", lambda: vang(canh((thu("449988", 80, 1050, 1.35, 160, 10000), 0), (thu("706679", 40, 520, 0.9, 50, 900), -6), (gio(560, 300, 250, 2000, 380), -7), tai=300), 0.5, 0.16)),
 "quat-3": ("giua", "vụt nhanh, một nhát", lambda: vang(canh((thu("60004", 10, 260, 0.8, 170), 0), (thu("59995", 10, 200, 0.75, 120), -5), (gio(260, 100, 800, 3200, 700), -9), tai=100), 0.32, 0.13)),
 # chạm mềm: chữ đậm khoá vào chỗ
 "cham-mem-1": ("cham", "chữ đậm khoá chỗ", lambda: vang(ghep((thu("653910", 0, 200, 1.0, 45), 0, 0), (tram(170, D["A2"], 0.055), -8, 0), (than(440), -4, 0), (go_(3, 1800), -9, 0)), 0.22, 0.10)),
 "cham-mem-2": ("cham", "chạm nỉ, ấm", lambda: vang(ghep((thu("336495", 14, 150, 1.15, 60), 0, 0), (tram(210, D["D3"], 0.045), -8, 0), (than(370, 0.034), -2, 0), (go_(4, 1200, 60), -6, 0)), 0.22, 0.10)),
 "cham-mem-3": ("cham", "đặt xuống, gọn", lambda: vang(ghep((tat(thu("732783", 690, 1050, 1.1, 60, 6000), 75), 0, 0), (tram(160, D["A2"], 0.05), -9, 10), (than(520, 0.024), -5, 9), (go_(2.5, 2300), -11, 8)), 0.25, 0.09)),
 # chạm nặng: chữ khổng lồ, khối 3D, kim loại
 "cham-nang-1": ("cham", "cú đập điện ảnh, đuôi ấm", lambda: vang(ghep((thu("560156", 60, 2300, 1.0, 35, 5000, ra=700), 0, 0), (thu("653910", 0, 200, 0.8, 90), -3, 0), (tram(190, D["D2"], 0.20), -6, 0), (than(294, 0.06, 260), 0, 0), (go_(4, 2200, 60), -6, 0)), 0.8, 0.16)),
 "cham-nang-2": ("cham", "cú đập trầm, ngắn đuôi", lambda: vang(ghep((thu("636624", 40, 1500, 1.1, 35, ra=500), 0, 0), (thu("732783", 690, 1100, 0.9, 120), -4, 0), (tram(170, D["D2"], 0.16), -7, 0), (than(330, 0.05, 220), -1, 0), (go_(3, 2600), -6, 0)), 0.6, 0.15)),
 "cham-nang-3": ("cham", "kim loại nặng", lambda: vang(ghep((thu("359141", 20, 2600, 1.0, 40, ra=1200), 0, 0), (thu("653910", 0, 200, 0.9, 120), -4, 0), (chuong([(D["D3"] * 2, .5, .5, 0), (D["A5"], .25, .4, 0)], 0.5, 1200), -14, 0), (go_(2, 3500), -8, 0)), 0.7, 0.15)),
 # bật: viên, ghim, từng từ nhảy
 "bat-1": ("cham", "bật tròn", lambda: vang(ghep((thu("541993", 80, 260, 1.0, 120), 0, 0), (go_(1.2, 3200, 20), -14, 0)), 0.18, 0.10)),
 "bat-2": ("cham", "bật cao hơn", lambda: vang(ghep((thu("541991", 80, 230, 1.0, 120), 0, 0), (go_(1.2, 3600, 20), -14, 0)), 0.18, 0.10)),
 "bat-3": ("cham", "bật nhỏ, khô", lambda: vang(ghep((thu("669918", 36, 150, 0.9, 120), 0, 0), (go_(1.0, 2600, 20), -15, 0)), 0.16, 0.08)),
 "bat-4": ("cham", "gõ rỗng", lambda: vang(ghep((thu("333428", 24, 120, 0.95, 140), 0, 0),), 0.18, 0.10)),
 # gõ phím, tích đếm: một phím một file để máy đặt đúng từng ký tự
 "go-1": ("cham", "phím cơ", lambda: vang(ghep((thu("348239", 5, 140, 1.0, 120), 0, 0), (go_(2, 1500, 30), -10, 0)), 0.12, 0.06)),
 "go-2": ("cham", "phím cơ, trầm hơn", lambda: vang(ghep((thu("348239", 5, 140, 0.86, 110), 0, 0), (go_(2, 1200, 30), -10, 0)), 0.12, 0.06)),
 "go-3": ("cham", "phím cơ, sáng hơn", lambda: vang(ghep((thu("348239", 5, 140, 1.12, 140), 0, 0), (go_(2, 1800, 30), -10, 0)), 0.12, 0.06)),
 "go-4": ("cham", "phím máy chữ", lambda: vang(ghep((thu("160678", 0, 118, 1.0, 150, 9000), 0, 0),), 0.14, 0.06)),
 "dem-1": ("cham", "tích đếm số", lambda: vang(ghep((thu("333429", 44, 90, 1.0, 200), 0, 0),), 0.12, 0.06)),
 "dem-2": ("cham", "tích đếm số, cao hơn", lambda: vang(ghep((thu("333429", 44, 90, 1.18, 220), 0, 0),), 0.12, 0.06)),
 # điện: neon, chữ chớp, công tắc
 "dien-1": ("cham", "tia điện ngắn", lambda: vang(ghep((tat(thu("512471", 60, 200, 0.8, 350, 6500), 55), 0, 0), (tat(thu("341611", 4700, 4900, 1.0, 180, 2500, ra=80), 60), -9, 0)), 0.2, 0.08)),
 "dien-2": ("cham", "chập chờn", lambda: vang(ghep((thu("507528", 255, 380, 0.7, 350, 7000), 0, 0), (tat(thu("341611", 6100, 6280, 1.0, 180, 2500, ra=80), 60), -9, 0)), 0.2, 0.08)),
 "dien-3": ("cham", "tia điện nhỏ", lambda: vang(ghep((thu("512471", 90, 170, 0.75, 400, 6000), 0, 0),), 0.18, 0.08)),
 "cong-tac": ("cham", "bật công tắc đèn", lambda: vang(ghep((thu("278204", 20, 95, 0.75, 180, 7500), 0, 0), (thu("348223", 95, 135, 0.8, 180, 9000), -4, 14), (go_(3, 900, 40), -4, 0)), 0.25, 0.10)),
 # sáng: quầng, tia, logo
 "sang-1": ("cham", "quầng sáng nở, ấm", lambda: vang(ghep((chuong([(D["D6"], 1, .8, 0), (D["Fs6"], .6, .8, 28), (D["A6"], .55, .9, 56)], 0.45, 1300), 0, 0), (thu("376746", 0, 1000, 1.1225, 400, 9000), -10, 0), (gio(700, 90, 3000, 6500, 4000), -22, 0)), 0.9, 0.22)),
 "sang-2": ("cham", "lấp lánh rải", lambda: vang(ghep((chuong([(D["A5"], .8, .8, 0), (D["D6"], .8, .9, 40), (D["Fs6"], .6, .9, 80), (D["D7"], .35, .7, 130)], 0.4, 1300), 0, 0), (thu("632344", 0, 1500, 1.0, 1500, 9500, ra=700), -15, 0)), 0.9, 0.22)),
 "sang-3": ("cham", "một nốt sáng, gọn", lambda: vang(ghep((chuong([(D["A5"], 1, .8, 0), (D["D6"], .7, .8, 0)], 0.35, 900), 0, 0), (thu("376744", 0, 800, 1.1225, 300, 7000), -13, 0)), 0.7, 0.20)),
 # dồn: đỉnh nằm gần cuối, dẫn vào một khung
 "don-1": ("dinh", "dồn mượt 0,9 giây", lambda: don(canh((thu("9523", 1900, 3140, 1.35, 250, 8000, vao=300, ra=40), 0), (gio(900, 800, 300, 2600, 1800, mu=2.6), -6), tai=850), 850)),
 "don-2": ("dinh", "hút ngược 0,45 giây", lambda: don(canh((thu("674291", 1900, 2740, 1.3, 250, 5200, vao=160, ra=30), 0), (gio(480, 420, 350, 2200, 1600, mu=2.4), 0), tai=430), 430)),
 "don-3": ("dinh", "dồn tối, rộng 1,2 giây", lambda: don(canh((thu("165154", 1500, 3055, 1.25, 200, 6500, vao=400, ra=40), 0), (gio(1200, 1100, 180, 1700, 1200, mu=2.4), -4), tai=1150), 1150, 2.6)),
 # kính và giấy
 "kinh-1": ("cham", "chạm kính", lambda: vang(ghep((thu("178178", 0, 800, 1.0, 400, 9000, vao=0, ra=300), 0, 0), (go_(1.5, 2600, 30), -8, 0)), 0.5, 0.15)),
 "kinh-2": ("cham", "bảng kính đặt xuống", lambda: vang(ghep((tat(thu("135039", 3, 62, 0.8, 300, 6500, vao=0, ra=30), 30), -1, 0), (chuong([(D["A5"], 1, .5, 0), (D["D7"], .3, .3, 0)], 0.16, 420), -9, 0), (thu("541993", 80, 260, 0.8, 100), 0, 0)), 0.4, 0.14)),
 "giay-1": ("giua", "tờ giấy lật", lambda: vang(thu("82377", 60, 420, 0.9, 200, 10000), 0.25, 0.08)),
 "giay-2": ("giua", "tờ giấy phẩy nhanh", lambda: vang(nan(thu("82379", 0, 300, 0.95, 200, 9000), tai=160, len_=55, xuong=110), 0.22, 0.08)),
 "but-1": ("giua", "nét bút, nét cọ quẹt", lambda: vang(canh((thu("82378", 90, 440, 0.8, 500, 7000), 0), (gio(420, 190, 1800, 3200, 2400, q=0.7, mu=1.0), -4), tai=200), 0.2, 0.07)),
}
def to100(x): return float(am.khoi_to(x, 0.1, 0.01).max())
def moc(x, loai):
    if loai == "giua": return int(am.bao(x, 30).argmax())
    if loai == "dinh": return int(am.bao(x, 15).argmax())
    e = am.bao(x, 4); return int(np.where(e >= 0.6 * e.max())[0][0])
def main():
    global R; nguon = {x["id"]: x for x in json.loads((DAY / "nguon.json").read_text())}; ra = {}
    for ten, (loai, cong, ham) in BO.items():
        DUNG.clear()
        R = np.random.default_rng(zlib.crc32(ten.encode())); x = loc(ham(), 32); e = am.bao(x, 10); cuoi = np.where(e > e.max() * gain(-52))[0][-1]; x = mep(x[: n_(cuoi + 30)], 1, 25)
        x *= gain(CHUAN - to100(x)); d = np.abs(x).max()
        if d > gain(-1.5): t = gain(-1.5); x = np.tanh(x / t * 0.9) / np.tanh(0.9 * d / t) * t  # ép mềm đỉnh nhọn thay vì cắt
        am.ghi(DAY / "tieng" / f"{ten}.wav", x); t = am.do(x); giua = am.lufs(np.tile(loc(x, 300, 5000), (3, 1))) - am.lufs(np.tile(x, (3, 1)))
        ra[ten] = {"tep": f"tieng/{ten}.wav", "loai": ten.rsplit("-", 1)[0] if ten[-1].isdigit() else ten, "canh": loai, "cong_dung": cong, "moc_ms": moc(x, loai), "dai_ms": t["dai_ms"], "dinh_dbtp": t["dinh_that"], "to_100ms_lufs": round(to100(x), 1), "tong": t["tong"]["ten"], "trong_tam_hz": t["trong_tam_hz"], "loa_nho_db": round(giua, 1), "giay_phep": "CC0 1.0" , "nguon": [{"freesound": m, "ten": nguon[m]["ten"].replace("Freesound - ", ""), "trang": nguon[m]["trang"]} for m in DUNG], "lop_tu_tao": True}
    (DAY / "kho-tieng.json").write_text(json.dumps(ra, ensure_ascii=False, indent=1))
    for k, v in ra.items(): print(f"{k:13}{v['canh']:5} mốc {v['moc_ms']:5} / {v['dai_ms']:5} ms  đỉnh {v['dinh_dbtp']:6}  to {v['to_100ms_lufs']:6}  tâm {v['trong_tam_hz']:5} Hz  loa nhỏ {v['loa_nho_db']:5}  {v['tong'] or '-'}")
if __name__ == "__main__": main()
