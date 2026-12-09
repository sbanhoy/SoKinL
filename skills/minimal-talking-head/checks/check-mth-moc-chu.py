#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-mth-moc-chu.py --job J [--video work/preprocessed_9x16.mp4] [--transcript work/transcript_ms.json]
Kiểm MỐC CHỮ của transcript_ms.json (chữ lên hình P3 theo mốc này) bằng NĂNG LƯỢNG TIẾNG của chính bản cắt — không dùng
whisper (whisper large-v3 đặt sai mốc mấy chữ đầu file tới 2–4 s: đo 30/11 trên lượt 2, nơi transcript đúng).
Vì sao (Claude Pro 30/11, bài thử DSH): p1f_map_vi.py tính mốc theo đầu đảo tiếng → mảnh cắt giữa đảo (cat_giua) lệch,
video mở đầu bằng 1,2 s lặng mà transcript ghi chữ đầu ở 0,0 s; check-mth-p1 vẫn 8/9.
Khung 100 ms; "có tiếng" = dB > max(p15 + 8, p90 − 22).
  E1 tiếng đầu tiên của video ở <= --dau-max s (mặc định 0,30: hook vào ngay)
  E2 >= --phu-min (mặc định 0,90) số chữ có >= 50 % thời lượng nằm trên khung có tiếng
  E3 >= --tieng-min (mặc định 0,95) số đoạn có tiếng dài >= 300 ms được ít nhất 1 chữ phủ
  E4 chữ đầu tiên bắt đầu trong ±0,25 s quanh tiếng đầu tiên
Ngưỡng mặc định: lượt 2 (Claude dựng, anh xem, chữ khớp tiếng) + biên. In "TỔNG a/4".
"""
import argparse, json, os, subprocess, sys
import numpy as np
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass
ap = argparse.ArgumentParser()
ap.add_argument("--job", required=True)
ap.add_argument("--video", default="work/preprocessed_9x16.mp4")
ap.add_argument("--transcript", default="work/transcript_ms.json")
ap.add_argument("--dau-max", type=float, default=0.30)
ap.add_argument("--phu-min", type=float, default=0.90)
ap.add_argument("--tieng-min", type=float, default=0.95)
a = ap.parse_args()
P = lambda p: p if os.path.isabs(p) else os.path.join(a.job, p)
import imageio_ffmpeg
pcm = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", P(a.video), "-map", "0:a:0", "-ac", "1",
                      "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
y = np.frombuffer(pcm, np.int16).astype("float32") / 32768
H = 1600
db = np.array([20 * np.log10(np.sqrt(np.mean(y[i:i + H] ** 2)) + 1e-9) for i in range(0, len(y) - H + 1, H)])
thr = max(np.percentile(db, 15) + 8, np.percentile(db, 90) - 22)
sp = db > thr
tr = json.load(open(P(a.transcript), encoding="utf-8"))
toks = tr.get("words") or tr.get("tokens") if isinstance(tr, dict) else tr
W = [((x.get("w") or x.get("word") or "").strip(), float(x.get("t0", x.get("start", 0))), float(x.get("t1", x.get("end", 0))))
     for x in toks if isinstance(x, dict) and (x.get("w") or x.get("word"))]
u = 1000.0 if W and max(w[2] for w in W) > 600 else 1.0
W = [(w, s / u, e / u) for w, s, e in W]
print("bản cắt %.2f s · %d chữ · ngưỡng tiếng %.1f dB" % (len(y) / 16000, len(W), thr))
first = next((i for i, v in enumerate(sp) if v and i + 1 < len(sp) and sp[i + 1]), None)   # 2 khung liền có tiếng
t_first = first * 0.1 if first is not None else 99.0
# E2: phủ của từng chữ
def cover(s, e):
    i0, i1 = int(s * 10), max(int(s * 10) + 1, int(np.ceil(e * 10)))
    seg = sp[i0:i1]
    return float(seg.mean()) if len(seg) else 0.0
cov = [cover(s, e) for _, s, e in W]
phu = float(np.mean([c >= 0.5 for c in cov])) if cov else 0.0
bad = [(w, s) for (w, s, e), c in zip(W, cov) if c < 0.5]
# E3: đoạn có tiếng >= 300 ms được chữ phủ
runs, k = [], 0
while k < len(sp):
    if sp[k]:
        j = k
        while j < len(sp) and sp[j]:
            j += 1
        if j - k >= 3:
            runs.append((k * 0.1, j * 0.1))
        k = j
    else:
        k += 1
def hit(r):
    return any(s < r[1] and e > r[0] for _, s, e in W)
cov_runs = [hit(r) for r in runs]
tieng = float(np.mean(cov_runs)) if runs else 1.0
miss = [r for r, h in zip(runs, cov_runs) if not h]
R = []
def check(cid, ok, what, got):
    R.append(bool(ok)); print("%s %s %s | %s" % ("PASS" if ok else "FAIL", cid, what, got))
check("E1", t_first <= a.dau_max, "tiếng đầu tiên <= %.2f s (hook vào ngay)" % a.dau_max, "%.2f s" % t_first)
check("E2", phu >= a.phu_min, ">= %.0f %% chữ nằm trên tiếng" % (a.phu_min * 100),
      "%.1f %%; lệch: %s" % (phu * 100, "; ".join("%s@%.2f" % b for b in bad[:10]) or "không"))
check("E3", tieng >= a.tieng_min, ">= %.0f %% đoạn tiếng >= 300 ms có chữ phủ" % (a.tieng_min * 100),
      "%.1f %% (%d đoạn); trống: %s" % (tieng * 100, len(runs), "; ".join("%.1f–%.1f" % r for r in miss[:8]) or "không"))
check("E4", W and abs(W[0][1] - t_first) <= 0.25, "chữ đầu bắt đầu trong ±0,25 s quanh tiếng đầu",
      "chữ đầu '%s' @%.2f s, tiếng đầu @%.2f s" % (W[0][0], W[0][1], t_first) if W else "không có chữ")
print("TỔNG %d/%d" % (sum(R), len(R)))
sys.exit(0 if all(R) else 1)
