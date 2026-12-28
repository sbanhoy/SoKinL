#!/usr/bin/env python3
"""kiem.py <ra.mp4> [su-kien.json]: đọc lại tệp ĐÃ GHÉP. Sai thì exit 1. Kiểm: mỗi tiếng có thật ở đúng khung (lệch ≤ 1), bộ im thì im, không vỡ tiếng, đủ khung hình."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from gan import SR, doc, nap, T
mp4 = Path(sys.argv[1]); D = json.loads(mp4.with_suffix(".dat.json").read_text()); fps = D["fps"]; x = doc(mp4); loi = []; n = 0; lech = []
from scipy.signal import fftconvolve
co = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", str(mp4)], capture_output=True, text=True).stdout.strip().strip(",")
if int(co) != D["so_khung"]: loi.append(f"số khung {co}, cần {D['so_khung']}")
if np.abs(x).max() > .999: loi.append("vỡ tiếng")
for s in D["tieng"]:  # dò dạng sóng của chính tiếng đó trong tệp giao quanh mốc: khớp nhất ở đâu
    k, m = nap(s["ma"]); i = round(s["f"] / fps * SR) - m; a0 = max(0, -i); k = k[a0:a0 + SR // 2 if T[s["ma"]]["moc"] == "dau" else None].mean(1); i = max(0, i)
    gan_nhat = min([abs(q["f"] - s["f"]) for q in D["tieng"] if q["ma"] == s["ma"] and q is not s] + [9]); w = round(min(3, max(1.25, gan_nhat - .75)) * SR / fps)  # tiếng cùng mã lặp sát nhau: không dò lấn sang tiếng bên cạnh
    y = x[max(0, i - w):i + len(k) + w].mean(1); k = k[:len(y) - w]; c = fftconvolve(y, k[::-1], "valid"); d = (int(np.abs(c).argmax()) - (i - max(0, i - w))) / SR * fps; n += 1
    if abs(d) > 1: lech.append((s["so"] or "", s["ma"], round(s["f"]), round(d, 1)))
print("lệch > 1 khung:", lech); loi += [f"{len(lech)} tiếng lệch"] if lech else []
if len(sys.argv) > 2:
    for c in json.loads(Path(sys.argv[2]).read_text()).get("canh", []):
        if not c["nhe"]:
            a, b = round(c["bd"] / fps * SR) + 960, round((c["bd"] + c["dai"]) / fps * SR) - 960; v = np.abs(x[a:b - SR * 2 // 3]).max(); print("bộ im", c["so"], f"đỉnh {v:.4f}, 0,67 giây cuối {np.abs(x[b - SR * 2 // 3:b]).max():.4f} (gió của cảnh kế dâng sớm)")
            if v > .003: loi.append(f"bộ {c['so']} phải im")
print(f"{n} tiếng, đỉnh {np.abs(x).max():.2f}, lỗi: {loi or 0}"); sys.exit(bool(loi))
