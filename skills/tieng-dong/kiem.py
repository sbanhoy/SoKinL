# kiem.py: nghiệm thu bản đã có tiếng động. .venv-mlx/bin/python kiem.py <video gốc> <ra.mp4> [...]; thoát 1 nếu có mục hỏng.
# Đo trên chính tệp giao (giải mã lại từ AAC), không tin nhật ký của máy đặt tiếng: nhật ký chỉ cho biết phải tìm tệp nào, ở khung nào.
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from am import SR, bao, db, dinh_that, doc, gain, lufs
DAY = Path(__file__).parent; KHO = json.loads((DAY / "kho/kho-tieng.json").read_text()); D = __import__("importlib").import_module("dat-tieng")
def bam(p): return subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(p), "-map", "0:v:0", "-c", "copy", "-f", "md5", "-"], capture_output=True, text=True, check=True).stdout.strip()
def tre(a, b, toi=2400):
    """Độ trễ (mẫu) của b so với a, trong ±toi mẫu."""
    c = signal.correlate(b, a, "full", "fft"); g = len(a) - 1; v = c[max(0, g - toi): g + toi + 1]; return int(np.abs(v).argmax()) - min(g, toi), float(np.abs(v).max() / (np.sqrt((a ** 2).sum() * (b ** 2).sum()) + 1e-12))
def dai(x, a, b): return signal.sosfilt(signal.butter(4, [a, b], "bandpass", fs=SR, output="sos"), x, axis=0)
def kiem(goc, ra):
    J = json.loads(Path(str(Path(ra).with_suffix("")) + ".dat.json").read_text()); fps = J["fps"]; L, M = D.tieng_goc(goc), doc(ra); cam = not L.any(); n = min(len(L), len(M)); ok = []
    def muc(ten, dat, so): ok.append(bool(dat)); print(f"  {'ĐẠT ' if dat else 'HỎNG'} {ten}: {so}")
    print(f"{Path(ra).name} ({J['muc']}, {len(J['tieng'])} tiếng)")
    muc("hình giữ nguyên", bam(goc) == bam(ra), "mã băm luồng hình trùng" if bam(goc) == bam(ra) else "khác mã băm")
    if not cam: lech, _ = tre(L[SR:21 * SR].mean(1), M[SR:21 * SR].mean(1)); muc("lời không trôi", abs(lech) <= 48, f"{lech / 48:.2f} ms")
    muc("độ dài tiếng", abs(len(L) - len(M)) < SR / fps, f"{(len(M) - len(L)) / 48:.1f} ms")
    X = M[:n] - L[:n]; xau = []; do_ = []; co = D.co_loi(L[:n])
    for t in J["tieng"]:
        x = D.doi_do(doc(DAY / "kho/tieng" / f"{t['tep']}.wav"), t["do"]); k = t["f"] / fps  # moc do lai tu tep kho, khong lay tu nhat ky
        e = bao(x, 30 if t["canh"] == "giua" else 15 if t["canh"] == "dinh" else 4); m = int(e.argmax()) if t["canh"] != "cham" else int(np.where(e >= 0.6 * e.max())[0][0])
        q = SR // 10; i = round((k - m / 1000) * SR); a, b = max(0, i), min(n, i + len(x)); w = D.ne_loi(np.vstack([x[a - i:b - i]]), co[a:b]).mean(1); r = X[max(0, a - q): min(n, b + q)].mean(1)
        d, tin = tre(w, r, 2 * q); lg = (d + (max(0, a - q) - a)) / 48; do_.append((abs(lg), t["tep"], round(k, 2), tin))
        if abs(lg) > 1000 / fps: xau.append(f"{t['tep']}@{k:.2f}s lệch {lg:.0f} ms (khớp {tin:.2f})")
    muc("lệch hình ≤ 1 khung", not xau, f"lớn nhất {max(v[0] for v in do_):.1f} ms / khung {1000 / fps:.1f} ms, khớp thấp nhất {min(v[3] for v in do_):.2f} {'; '.join(xau)}")
    muc("không vỡ tiếng", dinh_that(M) <= -1.0 and int((np.abs(M) >= 0.999).sum()) == 0, f"đỉnh thật {dinh_that(M):.2f} dBTP (gốc {dinh_that(L):.2f})")
    if cam:
        nghe = [float(db(bao(M[int(max(0, t["giay"] - .15) * SR): int((t["giay"] + .25) * SR)], 100).max())) for t in J["tieng"]]; muc("tiếng nào cũng nghe được", min(nghe) > -45, f"nhỏ nhất {min(nghe):.1f}, giữa {np.median(nghe):.1f}, to nhất {max(nghe):.1f} dB"); return all(ok)
    muc("độ to", abs(lufs(M) - lufs(L)) <= 0.7, f"{lufs(L):.1f} → {lufs(M):.1f} LUFS")
    el, ex = (db(bao(dai(v[:n], 300, 4000), 100)) for v in (L, X)); noi = el > np.percentile(el, 90) - 12; s = (el - ex)[noi]; tb = np.percentile(s, 1)
    muc("lời vẫn rõ", tb >= 6 and (s < 3).mean() < 0.002, f"ở 300-4000 Hz, lúc đang nói, lời to hơn tiếng động ít nhất {s.min():.1f} dB, 99% thời gian ≥ {tb:.1f} dB")
    to = [float(db(bao(X[int(max(0, t['giay'] - .15) * SR): int((t['giay'] + .25) * SR)], 100).max())) for t in J["tieng"]]; lo = float(db(np.sqrt((L ** 2).mean())))
    print(f"  tin  tiếng động so với lời: giữa {np.median(to) - lo:.1f} dB, to nhất {max(to) - lo:.1f}, nhỏ nhất {min(to) - lo:.1f}"); return all(ok)
if __name__ == "__main__": sys.exit(0 if all([kiem(sys.argv[1], p) for p in sys.argv[2:]]) else 1)
