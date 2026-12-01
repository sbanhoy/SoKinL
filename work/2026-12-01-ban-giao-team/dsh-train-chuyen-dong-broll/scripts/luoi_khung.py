#!/usr/bin/env python3
"""luoi_khung.py: ghép LƯỚI KHUNG có nhãn giây (và nhãn đoạn) để soi bằng mắt trong một lần mở ảnh.

Không đo gì. Dùng cho người soi (Opus, anh, hoặc DSH có vision) khi cần nhìn bằng chứng thay vì tin số.
Mỗi ô: ảnh khung + dòng chữ "<giây>s <nhãn>". Nhãn lấy từ --nhan (TSV t0 t1 nhan ma) nếu có.

Chọn khung:
  --moi 1.5                 một khung mỗi 1,5 s
  --luc 5.9,6.4,6.9         đúng các mốc giây này
  --doan 62.6:68.4:0.5      từ 62,6 s tới 68,4 s, mỗi 0,5 s (soi chuyển động bên trong một clip)
Ví dụ:
  "$MTH_PY" -I luoi_khung.py --video master.mp4 --moi 1.5 --nhan do-duoc/v4_nhan_khai.tsv --ra /tmp/x/v4.jpg
"""
import argparse
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFont


def khung(video, t, rong):
    cmd = ["ffmpeg", "-v", "error", "-nostdin", "-ss", f"{t:.3f}", "-i", video, "-frames:v", "1",
           "-vf", f"scale={rong}:-2:flags=area,format=rgb24", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    h = len(raw) // (rong * 3)
    if h == 0:
        return None
    return Image.fromarray(np.frombuffer(raw[: h * rong * 3], np.uint8).reshape(h, rong, 3))


def doc_nhan(path):
    rows = []
    if not path:
        return rows
    for line in open(path, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) >= 3 and p[0] != "t0" and not p[0].startswith("#"):
            rows.append((float(p[0]), float(p[1]), p[2], p[3] if len(p) > 3 else ""))
    return rows


def nhan_luc(rows, t):
    for a, b, lab, ma in rows:
        if a <= t < b:
            return f"{lab} {ma.split(':')[-1]}" if ma else lab
    return ""


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True)
    ap.add_argument("--moi", type=float, default=None)
    ap.add_argument("--luc", default=None)
    ap.add_argument("--doan", default=None)
    ap.add_argument("--t0", type=float, default=0.0)
    ap.add_argument("--t1", type=float, default=None)
    ap.add_argument("--nhan", default=None)
    ap.add_argument("--rong", type=int, default=150, help="bề rộng mỗi ô, px")
    ap.add_argument("--cot", type=int, default=10, help="số cột")
    ap.add_argument("--tieu-de", default="", help="dòng chữ đầu ảnh")
    ap.add_argument("--ra", required=True)
    a = ap.parse_args()
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                a.video], capture_output=True, text=True).stdout.strip() or 0)
    if a.luc:
        ts = [float(x) for x in a.luc.split(",")]
    elif a.doan:
        s, e, st = (float(x) for x in a.doan.split(":"))
        ts = list(np.arange(s, e + 1e-6, st))
    else:
        st = a.moi or 1.5
        end = a.t1 if a.t1 else dur - 0.05
        ts = list(np.arange(a.t0 + st / 2, end, st))
    rows = doc_nhan(a.nhan)
    imgs = [(t, khung(a.video, t, a.rong)) for t in ts]
    imgs = [(t, im) for t, im in imgs if im is not None]
    if not imgs:
        raise SystemExit("không lấy được khung nào")
    th = imgs[0][1].height
    nhan_h, tieu_h = 16, (20 if a.tieu_de else 0)
    cot = min(a.cot, len(imgs))
    hang = (len(imgs) + cot - 1) // cot
    out = Image.new("RGB", (cot * a.rong, tieu_h + hang * (th + nhan_h)), (20, 20, 20))
    dr = ImageDraw.Draw(out)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 12)
    except OSError:
        font = ImageFont.load_default()
    if a.tieu_de:
        dr.text((4, 3), a.tieu_de, fill=(255, 230, 120), font=font)
    for i, (t, im) in enumerate(imgs):
        x, y = (i % cot) * a.rong, tieu_h + (i // cot) * (th + nhan_h)
        out.paste(im, (x, y))
        dr.text((x + 3, y + th + 1), f"{t:.1f}s {nhan_luc(rows, t)}"[:24], fill=(235, 235, 235), font=font)
    out.save(a.ra, quality=82)
    print(f"{a.ra}\t{len(imgs)} khung\t{out.width}x{out.height} px")


if __name__ == "__main__":
    main()
