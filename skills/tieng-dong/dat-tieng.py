# dat-tieng.py: trộn tiếng động vào video đã dựng, không dựng lại hình.
# dùng: .venv-mlx/bin/python dat-tieng.py <video.mp4> <su-kien.json> <ra.mp4> [--muc nhe|day]
# Ra: <ra.mp4> (hình chép nguyên), <ra>.dat.json (nhật ký từng tiếng), <ra>.tieng.wav (riêng lớp tiếng động).
import argparse, json, subprocess
from pathlib import Path
import numpy as np
from scipy import ndimage, signal
from am import SR, bao, db, dinh_that, doc, gain, ghi, khoi_to, lufs
DAY = Path(__file__).parent
KHO = json.loads((DAY / "kho/kho-tieng.json").read_text())
# to: tiếng động so với lời tại chỗ (LU, trước khi né lời) · cach: giãn cách tối thiểu giữa hai cụm (giây) · phut: số cụm tối đa mỗi phút
MUC = {"nhe": dict(bac=1, to=-6.0, cach=0.9, phut=18), "day": dict(bac=2, to=-2.5, cach=0.45, phut=32)}
NHOM_DB = {"luot": -1, "quat": 0, "cham-mem": 1, "cham-nang": 1, "bat": -2, "go": -5, "dem": -5, "dien": -4, "cong-tac": -2, "sang": -4, "don": -3, "kinh": -3, "giay": -2, "but": -4}
NE = (2.0, 7.0, 3.0)      # giảm bao nhiêu dB khi có lời: trầm < 250 Hz, giữa, cao > 4 kHz
TRAN = -1.5               # đỉnh thật tối đa của bản trộn (dBTP), chừa chỗ cho AAC
NHIP_DO = (1.0, 0.955, 1.04, 0.98)  # cùng một tệp dùng lại thì đổi cao độ rất nhẹ, tránh nghe như máy lặp

LOI_CHUAN = -14.0         # video không có tiếng nói: đặt mức như thể có lời ở độ to chuẩn

def tieng_goc(video):
    """Tiếng của video gốc; video câm thì trả im lặng dài đúng bằng hình."""
    hoi = lambda *a: subprocess.run(["ffprobe", "-v", "error", *a, "-of", "csv=p=0", str(video)], capture_output=True, text=True, check=True).stdout.strip()
    if hoi("-select_streams", "a", "-show_entries", "stream=index"): return doc(video)
    return np.zeros((round(float(hoi("-select_streams", "v:0", "-show_entries", "stream=duration").split()[0].strip(",")) * SR), 2))
def uu_tien(s): return 5 if s["kieu"].startswith("canh/") else 1 if s["kieu"].startswith("may/") else 3 if s["moc"] == "ra" else 4
def gom_cum(su, fps, muc):
    """Gom tiếng của cùng một hiệu ứng thành cụm, rồi giữ cụm quan trọng trước khi hai cụm sát nhau. Trả (giữ, bỏ)."""
    cum = {}
    for s in su:
        if s["bac"] <= muc["bac"]: cum.setdefault((s["kieu"], s.get("bd"), s["moc"] == "ra", s["f"] if s["kieu"].startswith(("may/", "canh/")) else None), []).append(s)
    # cùng kiểu dùng hai lần trong video: tách ở khoảng trống > 1,2 s
    tach = []
    for c in cum.values():
        c = sorted(c, key=lambda s: s["f"]); dang = [c[0]]
        for s in c[1:]:
            if (s["f"] - dang[-1]["f"]) / fps > 1.2: tach.append(dang); dang = []
            dang.append(s)
        tach.append(dang)
    giu, bo = [], []
    for c in sorted(tach, key=lambda c: (-uu_tien(c[0]), c[0]["f"])):
        a, b = c[0]["f"] / fps, c[-1]["f"] / fps
        cach = max(muc["cach"], 1.2) if uu_tien(c[0]) == 1 else muc["cach"]  # cú máy chỉ được tiếng khi đứng riêng
        gan = any(a - g[-1]["f"] / fps < cach and g[0]["f"] / fps - b < cach for g in giu)
        day = sum(abs(g[0]["f"] / fps - a) < 30 for g in giu) >= muc["phut"]
        (bo if gan or day else giu).append(c)
    return sorted(giu, key=lambda c: c[0]["f"]), bo
def chon_tep(s, dem, truoc):
    """Tệp cố định trong bảng thì theo bảng; chỉ ghi nhóm thì xoay vòng, không lặp tệp vừa dùng."""
    if s["tep"]: return s["tep"]
    cac = sorted(k for k, v in KHO.items() if v["loai"] == s["nhom"]); it = min(dem.get(k, 0) for k in cac)
    return next((k for k in cac if dem.get(k, 0) == it and k != truoc.get(s["nhom"])), cac[0])
def doi_do(x, r):
    if r == 1.0: return x
    return signal.resample_poly(x, 1000, round(1000 * r), axis=0)
def do_to_loi(loi):
    """Độ to lời tại chỗ, một trị số mỗi 0,1 s: cửa sổ 3 s, kẹp quanh độ to chung để chỗ im không kéo tiếng xuống mất."""
    c = lufs(loi)
    if c <= -70: return np.full(1, LOI_CHUAN)
    k = khoi_to(loi, 3.0, 0.1); return np.clip(np.where(k > -70, k, c), c - 5, c + 2)
def co_loi(loi):
    """0..1 theo từng mẫu: có người đang nói không. Nhìn trước 60 ms, nhả 200 ms."""
    s = signal.butter(2, [200, 5000], "bandpass", fs=SR, output="sos"); e = db(bao(signal.sosfilt(s, loi, axis=0), 30))
    to = max(np.percentile(e, 90), -45); m = np.clip((e - (to - 24)) / 12, 0, 1); m = ndimage.maximum_filter1d(m, 121)
    ra = np.empty_like(m); g = 0.0
    for i, v in enumerate(m): g = v if v > g else max(v, g - 1 / 200); ra[i] = g
    ra = ndimage.gaussian_filter1d(ra, 12); return np.interp(np.arange(len(loi)), np.arange(len(ra)) * (SR // 1000), ra)
def ne_loi(x, co):
    """Né lời theo ba dải; tổng ba dải khi không né bằng đúng tín hiệu gốc."""
    lp = signal.butter(2, 250, "low", fs=SR, output="sos"); hp = signal.butter(2, 4000, "high", fs=SR, output="sos")
    t, c = signal.sosfiltfilt(lp, x, axis=0), signal.sosfiltfilt(hp, x, axis=0); g = [gain(-d * co)[:, None] for d in NE]
    return t * g[0] + (x - t - c) * g[1] + c * g[2]
def giu_dinh(loi, x):
    """Hạ riêng tiếng động ở chỗ tổng vượt trần; lời không bị đụng tới."""
    tran = gain(TRAN - 0.3); L, X = np.abs(loi).max(1), np.abs(x).max(1)
    can = np.where(np.abs(loi + x).max(1) > tran, np.clip((tran - L) / np.maximum(X, 1e-9), 0, 1), 1.0)
    n = SR // 200; g = ndimage.minimum_filter1d(can, 2 * n + 1); w = np.hanning(2 * n + 1); g = ndimage.convolve1d(g, w / w.sum(), mode="nearest"); return x * np.minimum(g, can)[:, None], float(db(g.min()))
def tron(loi, su, fps, muc):
    muc = MUC[muc] if isinstance(muc, str) else muc; giu, bo = gom_cum(su, fps, muc); lop = np.zeros_like(loi); to = do_to_loi(loi); nk, dem, truoc, tho = [], {}, {}, {}
    for c in giu:
        for s in c:
            t = chon_tep(s, dem, truoc); r = NHIP_DO[dem.get(t, 0) % 4]; dem[t] = dem.get(t, 0) + 1; truoc[s["nhom"]] = t
            x = doi_do(tho.setdefault(t, doc(DAY / "kho/tieng" / KHO[t]["tep"].split("/")[-1])), r); moc = KHO[t]["moc_ms"] / r / 1000
            giay = s["f"] / fps; i = round((giay - moc) * SR)
            muc_loi = float(to[min(len(to) - 1, max(0, round((giay - 1.5) * 10)))]); d = muc_loi + muc["to"] + NHOM_DB[s["nhom"]] + s["db"] - KHO[t]["to_100ms_lufs"]
            nghieng = np.clip((s.get("x", 540) - 540) / 540, -1, 1) * 0.35; pan = np.array([min(1, 1 - nghieng), min(1, 1 + nghieng)])
            a, b = max(0, i), min(len(loi), i + len(x))
            if b <= a: continue
            y = x[a - i:b - i].copy()
            if a > i: n = min(len(y), SR // 100); y[:n] *= np.linspace(0, 1, n)[:, None]  # đầu video cắt mất đoạn dẫn thì vuốt vào
            if b < i + len(x): n = min(len(y), SR // 20); y[-n:] *= np.linspace(1, 0, n)[:, None]
            if s.get("den"):  # cuộn mẫu: đuôi vang không lấn sang cảnh sau
                h = round(s["den"] / fps * SR); th = np.arange(a, b); y *= np.clip((h + SR // 20 - th) / (SR // 5), 0, 1)[:, None]
            lop[a:b] += y * gain(d) * pan
            nk.append({"f": s["f"], "giay": round(giay, 4), "tep": t, "do": r, "bat_dau": round(i / SR, 5), "moc_ms": round(moc * 1000, 1), "canh": KHO[t]["canh"], "db": round(d, 1), "kieu": s["kieu"], "moc": s["moc"], "bac": s["bac"], **({"den": s["den"]} if s.get("den") else {})})
    x, ha = giu_dinh(loi, ne_loi(lop, co_loi(loi))); return x, nk, [{"giay": round(c[0]["f"] / fps, 2), "kieu": c[0]["kieu"]} for c in bo], ha
def main():
    p = argparse.ArgumentParser(); p.add_argument("video"); p.add_argument("su"); p.add_argument("ra"); p.add_argument("--muc", choices=MUC, default="nhe", help="nhe: anh Long chốt 27/12/2026"); a = p.parse_args()
    if Path(a.ra).exists(): raise SystemExit(f"đã có {a.ra}, không ghi đè")
    S = json.loads(Path(a.su).read_text()); loi = tieng_goc(a.video); muc = {**MUC[a.muc], **({"cach": 0, "phut": 10 ** 6} if S.get("cuon_mau") else {})}  # cuộn mẫu: cảnh nào cũng phải nghe được
    x, nk, bo, ha = tron(loi, S["su"], S["fps"], muc); goc = str(Path(a.ra).with_suffix("")); m = loi + x
    ghi(goc + ".tieng.wav", x); tam = goc + ".tam.wav"; ghi(tam, m, ("-c:a", "pcm_f32le"))
    subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", a.video, "-i", tam, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", a.ra], check=True); Path(tam).unlink()
    Path(goc + ".dat.json").write_text(json.dumps({"muc": a.muc, "fps": S["fps"], "video": a.video, "tieng": nk, "bo": bo}, ensure_ascii=False, indent=1))
    print(f"{a.muc}: {len(nk)} tiếng, bỏ {len(bo)} cụm sát nhau · lời {lufs(loi):.1f} → trộn {lufs(m):.1f} LUFS · đỉnh thật {dinh_that(m):.1f} dBTP · chỗ hạ đỉnh sâu nhất {ha:.1f} dB")
if __name__ == "__main__": main()
