#!/usr/bin/env python3
"""blank-frame.py — bắt khung hình trống / tối nghĩa trong video 9:16.

Vì sao: bản C (Remotion) có 1 frame gần trống đúng 8.0s → người xem thấy "chớp".
Đo bằng độ phủ "mực" (pixel lệch khỏi màu nền) trên từng frame 10fps.

Dùng: python3 tools/kit-gate/blank-frame.py <video.mp4> [--fps 10] [--min-ink 0.5] [--max-gap 0.2]
Exit 1 nếu có khung trống kéo dài > --max-gap giây (mặc định 0,2s).
"""
import argparse, subprocess, sys, tempfile, os, glob

def ink_coverage(p):
    from PIL import Image
    import numpy as np
    a = np.array(Image.open(p).convert("L"))
    mean = a.mean()
    # nền sáng → đếm mực tối; nền tối → đếm điểm sáng
    return ((a < 140).mean() if mean > 128 else (a > 90).mean()) * 100

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--fps", type=float, default=10)
    ap.add_argument("--min-ink", type=float, default=0.5)
    ap.add_argument("--max-gap", type=float, default=0.2)
    a = ap.parse_args()
    d = tempfile.mkdtemp(prefix="blank-")
    subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-vf", f"fps={a.fps},scale=270:480",
                    os.path.join(d, "f%04d.png")], check=True)
    files = sorted(glob.glob(os.path.join(d, "f*.png")))
    inks = [ink_coverage(p) for p in files]
    step = 1.0 / a.fps
    gaps, cur, start = [], 0, None
    for i, v in enumerate(inks):
        if v < a.min_ink:
            cur += 1
            start = i if start is None else start
        else:
            if cur: gaps.append((start * step, cur * step))
            cur, start = 0, None
    if cur: gaps.append((start * step, cur * step))
    print(f"{os.path.basename(a.video)}: {len(files)} frames · mực TB {sum(inks)/len(inks):.2f}% · min {min(inks):.2f}%")
    bad = [g for g in gaps if g[1] > a.max_gap]
    for t, dur in gaps:
        tag = "TRỐNG QUÁ DÀI" if dur > a.max_gap else "ngắn (bỏ qua)"
        print(f"  khung trống {t:.1f}s → {t+dur:.1f}s ({dur:.2f}s) · {tag}")
    if bad:
        print(f"FAIL: {len(bad)} khoảng trống > {a.max_gap}s")
        return 1
    print("PASS: không có khung trống kéo dài")
    return 0

if __name__ == "__main__":
    sys.exit(main())
