#!/usr/bin/env python3
"""Lọc thô kho reel trước vòng: đếm khung "đồ hoạ nền phẳng" (xanh dương hoặc trắng giấy).

Không gọi mạng, không LLM. Mỗi reel lấy N khung đều (ffmpeg), thu nhỏ 48x85,
khung tính là đồ hoạ khi >= 45 % điểm ảnh gần màu nền xanh bão hoà hoặc trắng phẳng.
CLI: python3 loc_truoc.py <reels_dir> [--n 24] > loc-truoc.tsv  (id, giay, khung_xanh, khung_trang, diem)
"""
import glob, os, subprocess, sys

W, H = 48, 85

def khung(mp4, n):
    try:
        d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                  "-of", "csv=p=0", mp4], capture_output=True, text=True).stdout.strip())
    except ValueError:
        return 0.0, []
    out = []
    for i in range(n):
        t = (i + 0.5) * d / n
        r = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.2f" % t, "-i", mp4, "-frames:v", "1",
                            "-vf", "scale=%d:%d" % (W, H), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                           capture_output=True)
        if len(r.stdout) == W * H * 3:
            out.append(r.stdout)
    return d, out

def loai_khung(buf):
    n = W * H
    xanh = trang = 0
    for i in range(0, len(buf), 3):
        r, g, b = buf[i], buf[i + 1], buf[i + 2]
        if b > 140 and b - r > 70 and b - g > 40:
            xanh += 1
        elif r > 205 and g > 205 and b > 200 and max(r, g, b) - min(r, g, b) < 25:
            trang += 1
    return xanh / n >= 0.45, trang / n >= 0.45

def main():
    reels = sys.argv[1]
    n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 24
    print("id\tgiay\tkhung_xanh\tkhung_trang\tdiem")
    for mp4 in sorted(glob.glob(os.path.join(reels, "*.mp4"))):
        vid = os.path.basename(mp4)[:-4]
        d, ks = khung(mp4, n)
        x = t = 0
        for k in ks:
            a, b = loai_khung(k)
            x += a; t += b
        print("%s\t%.1f\t%d\t%d\t%d" % (vid, d, x, t, x + t), flush=True)

if __name__ == "__main__":
    main()
