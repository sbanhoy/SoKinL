#!/usr/bin/env python3
"""qc-frames.py — gate thị giác độc lập cho ảnh QA video dọc (DSH owns this file).

Đo 2 thứ khách quan trên mỗi ảnh:
  - bbox  : vùng có nội dung (khác màu nền phổ biến nhất) chiếm bao nhiêu % cao/rộng khung
  - std   : độ lệch chuẩn độ sáng toàn ảnh (proxy cho độ giàu tương phản / mật độ thị giác)

Dùng:
  python3 tools/kit-gate/qc-frames.py --dir <thư mục ảnh> --min-bbox 0.45 --min-std 28
  python3 tools/kit-gate/qc-frames.py --dir ... --hook 01 --hook-min-bbox 0.55

Exit 0 = pass hết; exit 1 = có ảnh dưới ngưỡng (in bảng rồi liệt kê ảnh fail).
"""
import argparse
import glob
import os
import statistics
import sys

try:
    from PIL import Image
except ImportError:  # pragma: no cover
    print("qc-frames: thiếu Pillow (pip install pillow)", file=sys.stderr)
    sys.exit(2)

STEP = 4          # lấy mẫu mỗi 4 px cho nhanh
BG_TOL = 24       # lệch sáng so với nền thì coi là "có nội dung"


def measure(path):
    im = Image.open(path).convert("L")
    w, h = im.size
    px = im.load()
    hist = im.histogram()
    bins = [sum(hist[i * 16:(i + 1) * 16]) for i in range(16)]
    bg = bins.index(max(bins)) * 16 + 8
    xs, ys = [], []
    for y in range(0, h, STEP):
        for x in range(0, w, STEP):
            if abs(px[x, y] - bg) > BG_TOL:
                xs.append(x)
                ys.append(y)
    if not xs:
        return dict(name=os.path.basename(path), bw=0.0, bh=0.0, std=0.0, w=w, h=h,
                    top=h, bottom=0, left=w, right=0)
    bw = (max(xs) - min(xs)) / w
    bh = (max(ys) - min(ys)) / h
    std = statistics.pstdev(im.getdata())
    return dict(name=os.path.basename(path), bw=bw, bh=bh, std=std, w=w, h=h,
                top=min(ys), bottom=max(ys), left=min(xs), right=max(xs))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", required=True)
    ap.add_argument("--min-bbox", type=float, default=0.40, help="bbox cao tối thiểu cho mọi ảnh")
    ap.add_argument("--min-std", type=float, default=28.0, help="std trung bình tối thiểu")
    ap.add_argument("--hook", default="01", help="tiền tố tên ảnh hook (mặc định 01)")
    ap.add_argument("--hook-min-bbox", type=float, default=0.55)
    ap.add_argument("--min-frames", type=int, default=5)
    ap.add_argument("--safe-top", type=int, default=0, help="mép nội dung trên phải >= px này (0 = tắt)")
    ap.add_argument("--safe-bottom", type=int, default=0, help="mép nội dung dưới phải <= px này (0 = tắt)")
    ap.add_argument("--safe-left", type=int, default=0)
    ap.add_argument("--max-bbox-width", type=float, default=0.0, help="bbox rộng tối đa (chống chữ chạm lề)")
    ap.add_argument("--min-bottom", type=int, default=0, help="mép nội dung dưới phải >= px này (chống trống nửa dưới)")
    ap.add_argument("--safe-right", type=int, default=0)
    a = ap.parse_args()

    files = sorted(glob.glob(os.path.join(a.dir, "*.jpg")) + glob.glob(os.path.join(a.dir, "*.png")))
    if len(files) < a.min_frames:
        print(f"FAIL: chỉ có {len(files)} ảnh, cần ≥{a.min_frames} trong {a.dir}")
        return 1

    rows = [measure(p) for p in files]
    print(f"{'ảnh':<26}{'bbox rộng':>11}{'bbox cao':>10}{'std':>8}{'top':>7}{'bottom':>8}")
    worst = []
    for r in rows:
        print(f"{r['name']:<26}{r['bw']*100:>10.1f}%{r['bh']*100:>9.1f}%{r['std']:>8.1f}{r['top']:>7}{r['bottom']:>8}")
        need = a.hook_min_bbox if r["name"].startswith(a.hook) else a.min_bbox
        if r["bh"] < need:
            worst.append(f"{r['name']}: bbox cao {r['bh']*100:.1f}% < {need*100:.0f}%")
        if a.safe_top and r["top"] < a.safe_top:
            worst.append(f"{r['name']}: nội dung chạm mép trên y={r['top']} < {a.safe_top}")
        if a.safe_bottom and r["bottom"] > a.safe_bottom:
            worst.append(f"{r['name']}: nội dung vượt mép dưới y={r['bottom']} > {a.safe_bottom}")
        if a.max_bbox_width and r["bw"] > a.max_bbox_width:
            worst.append(f"{r['name']}: nội dung chạm lề (rộng {r['bw']*100:.1f}% > {a.max_bbox_width*100:.0f}%)")
        if a.min_bottom and r["bottom"] < a.min_bottom:
            worst.append(f"{r['name']}: nội dung không chạm tới y={a.min_bottom} (bottom={r['bottom']})")
        if a.safe_left and r["left"] < a.safe_left:
            worst.append(f"{r['name']}: nội dung chạm mép trái x={r['left']} < {a.safe_left}")
        if a.safe_right and r["right"] > a.safe_right:
            worst.append(f"{r['name']}: nội dung vượt mép phải x={r['right']} > {a.safe_right}")

    mean_std = sum(r["std"] for r in rows) / len(rows)
    print(f"{'TB':<26}{'':>11}{'':>10}{mean_std:>8.1f}")
    if mean_std < a.min_std:
        worst.append(f"std trung bình {mean_std:.1f} < {a.min_std}")

    if worst:
        print("\nFAIL:")
        for w in worst:
            print("  -", w)
        return 1
    print("\nPASS: bbox + tương phản đạt ngưỡng")
    return 0


if __name__ == "__main__":
    sys.exit(main())
