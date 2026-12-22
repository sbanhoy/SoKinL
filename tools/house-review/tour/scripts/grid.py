#!/usr/bin/env python3
"""grid.py: đọc footage tour TRƯỚC khi đặt cảnh (kit Review nhà).

  python3 grid.py assets/footage.mp4 --out qc            → qc/luoi-1fps-<n>.jpg: 1 khung/giây, nhãn giây (tìm mốc từng phòng)
  python3 grid.py assets/footage.mp4 --out qc --at 9.6+21,24.3+36
        → qc/dung-<giây>.jpg: ảnh 1080×1920 có lưới toạ độ (đường mỗi 200 px, vạch mảnh mỗi 100 px) ở đúng khung DỪNG
          (a + play/30) để đọc vx,vy (vật) và x,y (ô nhãn) cho project.json.

ffmpeg máy này KHÔNG có drawtext → mọi chữ vẽ bằng PIL.
"""
import argparse, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920


def font(co):
    for p in ("/System/Library/Fonts/Menlo.ttc", "/System/Library/Fonts/Supplemental/Arial.ttf", "/Library/Fonts/Arial.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, co)
    return ImageFont.load_default()


def khung(src, giay, dst, w=W, h=H):
    vf = f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h}"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{giay:.3f}", "-i", src, "-frames:v", "1", "-vf", vf, dst], check=True)


def thoi_luong(src):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


def luoi_1fps(src, out, cot=8, hang=4, o=180):
    n = int(thoi_luong(src))
    f = font(22)
    trang = 0
    with tempfile.TemporaryDirectory() as tmp:
        for dau in range(0, n + 1, cot * hang):
            tam = Image.new("RGB", (cot * o, hang * int(o * 16 / 9)), "black")
            for i, s in enumerate(range(dau, min(n + 1, dau + cot * hang))):
                p = os.path.join(tmp, f"{s}.jpg")
                khung(src, s, p, o, int(o * 16 / 9))
                im = Image.open(p)
                d = ImageDraw.Draw(im)
                d.rectangle([0, 0, 64, 30], fill="black")
                d.text((6, 3), f"{s}s", fill="#ffd34d", font=f)
                tam.paste(im, ((i % cot) * o, (i // cot) * int(o * 16 / 9)))
            trang += 1
            tam.save(os.path.join(out, f"luoi-1fps-{trang}.jpg"), quality=82)
    print(f"grid: {n + 1} giây → {trang} tấm luoi-1fps-*.jpg")


def anh_dung(src, out, moc):
    f = font(30)
    for m in moc:
        a, _, play = m.partition("+")
        giay = float(a) + (float(play) / 30 if play else 0)
        p = os.path.join(out, f"dung-{giay:06.2f}.jpg")
        khung(src, giay, p)
        im = Image.open(p).convert("RGB")
        d = ImageDraw.Draw(im, "RGBA")
        for x in range(0, W + 1, 100):
            d.line([(x, 0), (x, H)], fill=(255, 255, 255, 150 if x % 200 == 0 else 60), width=2 if x % 200 == 0 else 1)
        for y in range(0, H + 1, 100):
            d.line([(0, y), (W, y)], fill=(255, 255, 255, 150 if y % 200 == 0 else 60), width=2 if y % 200 == 0 else 1)
        for x in range(200, W, 200):
            for y in range(200, H, 200):
                d.rectangle([x + 4, y + 4, x + 176, y + 40], fill=(0, 0, 0, 170))
                d.text((x + 8, y + 6), f"{x},{y}", fill="#ffd34d", font=f)
        d.rectangle([0, 0, 300, 44], fill=(0, 0, 0, 200))
        d.text((10, 6), f"dừng {giay:.2f}s", fill="#ffffff", font=f)
        im.save(p, quality=88)
        print(f"grid: {os.path.basename(p)}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("footage")
    ap.add_argument("--out", default="qc")
    ap.add_argument("--at", help="danh sách a+play (giây nguồn + khung chạy), vd 9.6+21,24.3+36")
    a = ap.parse_args()
    if not os.path.exists(a.footage):
        sys.exit(f"grid: không thấy {a.footage}")
    os.makedirs(a.out, exist_ok=True)
    if a.at:
        anh_dung(a.footage, a.out, [m for m in a.at.split(",") if m.strip()])
    else:
        luoi_1fps(a.footage, a.out)
