#!/usr/bin/env python3
"""So màu bản cắt P1 với khung nguồn tương ứng (bắt lỗi đảo kênh, lệch màu).

Dùng: so-mau-cat.py --job J [--out work/preprocessed_9x16.mp4] [--raw raw/raw_clip.mp4]
       [--n 5] [--tol 8]
Lấy n mảnh `tieng_that` rải đều trong work/cut_log.json; mỗi mảnh lấy khung giữa
mảnh ở bản cắt và khung nguồn tương ứng (wav + av_off), đo trung bình R,G,B của
vùng giữa 50% khung. PASS khi mọi kênh mọi khung lệch <= tol/255.
Chỉ huy viết 15/12/2026 (fail2 vid1214-p1-cat-v2: đảo đỏ↔xanh không bộ kiểm nào bắt).
"""
import argparse
import json
import os
import subprocess
import sys


def mean_rgb(path, t):
    cmd = ["ffmpeg", "-v", "error", "-ss", "%.3f" % t, "-i", path, "-frames:v", "1",
           "-vf", "crop=iw/2:ih/2:iw/4:ih/4,scale=64:64", "-f", "rawvideo",
           "-pix_fmt", "rgb24", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    if len(raw) < 64 * 64 * 3:
        raise RuntimeError("không đọc được khung %s @ %.3f" % (path, t))
    n = len(raw) // 3
    return [sum(raw[c::3]) / n for c in range(3)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--job", required=True)
    ap.add_argument("--out", default="work/preprocessed_9x16.mp4")
    ap.add_argument("--raw", default="raw/raw_clip.mp4")
    ap.add_argument("--n", type=int, default=5)
    ap.add_argument("--tol", type=float, default=8.0)
    a = ap.parse_args()
    log = json.load(open(os.path.join(a.job, "work", "cut_log.json"), encoding="utf-8"))
    av = float(log.get("av_off", 0.0))
    manh = [m for m in log["manh"] if m.get("loai") == "tieng_that"
            and m["out_e"] - m["out_s"] >= 0.4]
    if len(manh) < a.n:
        print("FAIL so-mau: chỉ có %d mảnh tiếng thật" % len(manh))
        return 1
    step = len(manh) / a.n
    pick = [manh[int(i * step + step / 2)] for i in range(a.n)]
    out = os.path.join(a.job, a.out)
    raw = os.path.join(a.job, a.raw)
    worst = 0.0
    for m in pick:
        mid = (m["out_e"] - m["out_s"]) / 2
        o = mean_rgb(out, m["out_s"] + mid)
        s = mean_rgb(raw, m["wav_s"] + mid + av)
        d = [abs(x - y) for x, y in zip(o, s)]
        worst = max(worst, max(d))
        print("out %.2fs src %.2fs  ra RGB %s  nguồn RGB %s  lệch %s" % (
            m["out_s"] + mid, m["wav_s"] + mid + av,
            [round(x) for x in o], [round(x) for x in s], [round(x, 1) for x in d]))
    ok = worst <= a.tol
    print("%s so-mau: lệch lớn nhất %.1f/255 (ngưỡng %.0f)" % ("PASS" if ok else "FAIL", worst, a.tol))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
