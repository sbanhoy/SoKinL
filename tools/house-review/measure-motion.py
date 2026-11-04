#!/usr/bin/env python3
"""measure-motion.py — đo độ "mượt/liên tục" của chuyển động trong 1 video.

Chỉ số: |frame[i] - frame[i+1]| trung bình (grayscale, 180x320).
  - near-zero% : % frame gần như đứng yên (< 0.15)  → càng thấp càng tốt
  - motion TB, trung vị, CV
  - per-scene (nếu truyền --timing)

Dùng:
  python3 tools/house-review/measure-motion.py video.mp4
  python3 tools/house-review/measure-motion.py video.mp4 --ref reelcrew-ref/vid/metro-2a.mp4
  python3 tools/house-review/measure-motion.py a.mp4 b.mp4 --timing 0,3.6,19.6,24.3,28.2,32.8,36
"""
import subprocess, sys, argparse
import numpy as np

W, H = 180, 320
NEARZERO = 0.15


def frames(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={W}:{H}",
         "-pix_fmt", "gray", "-f", "rawvideo", "-"],
        capture_output=True).stdout
    if not raw:
        raise SystemExit(f"không đọc được: {path}")
    return np.frombuffer(raw, dtype=np.uint8).reshape(-1, H, W).astype(np.int16)


def motion(path):
    f = frames(path)
    return np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))


def report(path, d, timing=None):
    nz = 100 * (d < NEARZERO).mean()
    print(f"\n== {path}")
    print(f"   frames {len(d)+1} | motion TB {d.mean():.2f} | trung vị {np.median(d):.2f} "
          f"| CV {d.std()/d.mean():.2f} | **gần-đứng {nz:.1f}%**")
    if timing:
        names = ["hook", "map", "stats", "chips", "price", "outro"]
        print(f"   {'cảnh':7s} {'giây':>6s} {'motion':>8s} {'gần-đứng':>9s}")
        for i, name in enumerate(names):
            if i + 1 >= len(timing):
                break
            a, b = timing[i], timing[i + 1]
            seg = d[int(a * 30):int(b * 30)]
            if len(seg) == 0:
                continue
            flag = "  ← TĨNH" if seg.mean() < 0.8 else ""
            print(f"   {name:7s} {b-a:6.1f} {seg.mean():8.2f} "
                  f"{100*(seg < NEARZERO).mean():8.0f}%{flag}")
    return d


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("videos", nargs="+")
    ap.add_argument("--ref", help="video tham chiếu (reelcrew) để so")
    ap.add_argument("--timing", help="các mốc cảnh, phân cách bởi dấu phẩy")
    a = ap.parse_args()
    timing = [float(x) for x in a.timing.split(",")] if a.timing else None
    all_d = {}
    for v in a.videos:
        all_d[v] = report(v, motion(v), timing)
    if a.ref:
        all_d[a.ref] = report(a.ref, motion(a.ref), None)
    if len(all_d) > 1:
        print("\n== TÓM TẮT")
        for k, d in all_d.items():
            print(f"   {100*(d < NEARZERO).mean():5.1f}%  gần-đứng   CV {d.std()/d.mean():.2f}   {k}")


if __name__ == "__main__":
    main()
