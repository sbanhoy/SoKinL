#!/usr/bin/env python3
"""gan.py <video.mp4> <su-kien.json> <ra.mp4> [--giong dBFS]: ghép tiếng đã duyệt vào video đã dựng, không dựng lại hình, không đụng tiếng nói.
su-kien.json do skills/tieng-dong/do-cham/cham-ke-hoach.mjs (video thật) hoặc cuon-mau.mjs (cuộn mẫu) sinh ra. Mức to đúng bản nghe thử anh Long đã duyệt: tính theo giọng của chính video; video câm thì theo --giong.
Chạy bằng .venv-mlx/bin/python từ gốc workspace. Ra thêm <ra>.dat.json: từng tiếng, khung đỉnh, để kiem.py soi lại."""
import argparse, json, subprocess
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DAY = Path(__file__).resolve().parent; T = json.loads((DAY / "tieng.json").read_text())
def doc(p):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-map", "0:a:0?", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], stdin=subprocess.DEVNULL, capture_output=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).astype(float)
def bao(x, n): return np.sqrt(signal.fftconvolve((x ** 2).mean(1), np.ones(n) / n, "same").clip(0))
def nap(k):
    x = wavfile.read(DAY / T[k]["tep"])[1] / 32767.; x = x / bao(x, 4800).max()
    return x, {"dinh": lambda: int(bao(x, 960).argmax()), "cuoi": lambda: len(x), "dau": lambda: 0}[T[k]["moc"]]()
def muc_giong(x):
    n = len(x) // 4800
    return float(np.percentile(np.sqrt((x[:n * 4800].reshape(n, 4800, 2) ** 2).mean((1, 2))), 90)) if n else 0
def main():
    a = argparse.ArgumentParser(); a.add_argument("video"); a.add_argument("su"); a.add_argument("ra"); a.add_argument("--giong", type=float, default=-20.0); a = a.parse_args()
    if Path(a.ra).exists(): raise SystemExit(f"đã có {a.ra}, không ghi đè")
    S = json.loads(Path(a.su).read_text()); fps = S["fps"]; n = round(S["so_khung"] / fps * SR); g = doc(a.video); nen = np.zeros((n, 2)); nen[:min(n, len(g))] = g[:n]
    to = muc_giong(nen); to = to if to > 1e-3 else 10 ** (a.giong / 20); lop = np.zeros_like(nen); kho = {}; nk = []; bo = {}
    for s in S["su"]:
        k = s["nhom"]
        if k not in T: bo[s["kieu"]] = bo.get(s["kieu"], 0) + 1; continue
        x, m = kho[k] if k in kho else kho.setdefault(k, nap(k)); i = round(s["f"] / fps * SR) - m; x = x * to * 10 ** ((T[k]["db"] + s["db"]) / 20)
        p, q = max(0, i), min(n, i + len(x)); y = x[p - i:q - i].copy()
        if p > i and len(y): v = min(len(y), 480); y[:v] *= np.linspace(0, 1, v)[:, None]
        if s.get("den"): y *= np.clip((s["den"] / fps * SR - np.arange(p, q)) / 4800, 0, 1)[:, None]  # cuộn mẫu: đuôi không lấn cảnh sau
        if len(y): lop[p:q] += y
        nk.append({"f": s["f"], "ma": k, "moc_am": T[k]["moc"], "so": s.get("so"), "bo": s["kieu"], "moc": s["moc"], "db": T[k]["db"] + s["db"]})
    # hạ riêng lớp tiếng ở chỗ tổng vượt trần, tiếng nói giữ nguyên
    tran = .85; L, X = np.abs(nen).max(1), np.abs(lop).max(1); can = np.where(np.abs(nen + lop).max(1) > tran, np.clip((tran - L) / np.maximum(X, 1e-9), 0, 1), 1.0)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    can = uniform_filter1d(minimum_filter1d(can, 481), 241); lop *= can[:, None]; tam = Path(a.ra).with_suffix(".tam.wav"); wavfile.write(tam, SR, (nen + lop).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-i", str(tam), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.ra], stdin=subprocess.DEVNULL, check=True); tam.unlink()
    wavfile.write(Path(a.ra).with_suffix(".tieng.wav"), SR, lop.astype(np.float32)); Path(a.ra).with_suffix(".dat.json").write_text(json.dumps({"fps": fps, "so_khung": S["so_khung"], "tieng": nk, "bo_qua": bo}, ensure_ascii=False, indent=1))
    print(f"{len(nk)} tiếng · mức giọng {20 * np.log10(to):.1f} dBFS · đỉnh {np.abs(nen + lop).max():.2f} · hạ sâu nhất {20 * np.log10(max(can.min(), 1e-6)):.1f} dB · bỏ qua vì chưa duyệt: {bo or 'không'}")
if __name__ == "__main__": main()
