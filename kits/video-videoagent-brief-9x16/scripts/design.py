"""Card theo brand SoKinL: nền tối, mint #52D6A4, amber #FFC21A.
Bố cục an toàn TikTok: chữ nằm dải 1050–1480 (trên vùng UI), khối "các bước" lấp khoảng trống giữa."""
import json, sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
MINT = (82, 214, 164, 255)
AMBER = (255, 194, 26, 255)
WHITE = (246, 249, 247, 255)
SUB = (198, 214, 208, 255)
DIM = (150, 170, 163, 235)
SF = "/System/Library/Fonts/SFNS.ttf"


def f(size):
    return ImageFont.truetype(SF, size)


def rrect(d, box, r, fill=None, outline=None, width=2):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def scrim():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        a = int(255 * (0.06 + 0.66 * max(0.0, (t - 0.30) / 0.70) ** 1.5))
        d.line([(0, y), (W, y)], fill=(5, 12, 10, a))
    return img


def header(d, kicker, idx, total):
    kf = f(30)
    d.ellipse([96, 118, 108, 130], fill=MINT)
    x = 124
    for ch in kicker.upper():
        d.text((x, 104), ch, font=kf, fill=(210, 226, 220, 235))
        x += d.textlength(ch, font=kf) + 8
    num = f"{idx} / {total}"
    d.text((W - 96 - d.textlength(num, font=kf), 104), num, font=kf, fill=DIM)


def window(d, lines, top=372):
    """Mock cửa sổ app — cho khung hình có 'sản phẩm' để nhìn, không chỉ chữ."""
    x0, x1, y0 = 96, W - 96, top
    h = 96 + len(lines) * 62
    rrect(d, [x0, y0, x1, y0 + h], 26, fill=(9, 20, 17, 216), outline=(58, 96, 84, 190), width=2)
    # thanh tiêu đề + 3 chấm
    d.line([(x0 + 2, y0 + 64), (x1 - 2, y0 + 64)], fill=(52, 86, 75, 170), width=2)
    for i, col in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
        cx = x0 + 40 + i * 34
        d.ellipse([cx - 9, y0 + 24, cx + 9, y0 + 42], fill=col + (235,))
    d.text((x0 + 140, y0 + 20), "videoagent — workflow", font=f(28), fill=DIM)
    # nội dung: dòng lệnh mint, kết quả xám
    yy = y0 + 94
    for text, kind in lines:
        col = MINT if kind == "cmd" else ((150, 170, 163, 240) if kind == "out" else WHITE)
        d.text((x0 + 40, yy), text, font=f(34) if kind != "cmd" else f(36), fill=col)
        yy += 62


def steps_block(d, steps, active, top=470):
    """Khối 'các bước' — lấp khoảng trống và cho mắt có điểm dừng."""
    y = top
    for i, label in enumerate(steps, 1):
        on = i == active
        rrect(d, [96, y, W - 96, y + 104], 52,
              fill=(14, 34, 29, 190) if on else (8, 18, 15, 150),
              outline=MINT if on else (60, 92, 82, 120), width=3 if on else 2)
        cx, cy = 96 + 52, y + 52
        d.ellipse([cx - 26, cy - 26, cx + 26, cy + 26],
                  fill=MINT if on else (44, 70, 62, 255))
        n = str(i)
        d.text((cx - d.textlength(n, font=f(30)) / 2, cy - 18), n,
               font=f(30), fill=(6, 16, 13, 255) if on else (210, 226, 220, 255))
        d.text((96 + 104, y + 30), label, font=f(40), fill=WHITE if on else (198, 214, 208, 235))
        y += 124


def card(c):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    header(d, c["kicker"], c["idx"], c["total"])
    if c.get("mock"):
        window(d, [(t, k) for t, k in c["mock"]])
    elif c.get("steps"):
        steps_block(d, c["steps"], c.get("active", 0))
    y = 1090
    for line in c["title"]:
        fh = f(112)
        # token sau "|" = từ khoá: hộp mint, chữ tối (điểm nhấn mạnh nhất khung)
        if "|" in line:
            a, b = line.split("|", 1)
            d.text((96, y), a, font=fh, fill=WHITE)
            xa = 96 + d.textlength(a, font=fh)
            wb = d.textlength(b, font=fh)
            pad = 18
            rrect(d, [xa + 6, y - 6, xa + wb + pad * 2, y + 116], 14, fill=MINT)
            d.text((xa + pad, y), b, font=fh, fill=(6, 16, 13, 255))
        else:
            d.text((96, y), line, font=fh, fill=WHITE)
        y += 132
    d.rectangle([96, y + 10, 96 + 88, y + 16], fill=AMBER)
    d.text((96, y + 58), c["sub"], font=f(46), fill=SUB)
    return img


def endcard(e):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    header(d, e["kicker"], "", "")
    y = 1020
    for line in e["title"]:
        d.text((96, y), line, font=f(108), fill=WHITE)
        y += 120
    d.rectangle([96, y + 12, 96 + 120, y + 20], fill=MINT)
    d.text((96, y + 56), e["sub"], font=f(52), fill=SUB)
    d.text((96, y + 148), e["tag"], font=f(32), fill=DIM)
    return img


if __name__ == "__main__":
    spec = json.load(open(sys.argv[1]))
    for k, c in enumerate(spec["cards"], 1):
        c.setdefault("idx", f"{k:02d}")
        c.setdefault("total", f"{len(spec['cards']) + 1:02d}")
        c.setdefault("steps", [])
        card(c).save(f"txt/c{c['idx']}.png")
    e = spec["end"]
    e.setdefault("kicker", "TECH BRIEF")
    endcard(e).save("txt/end.png")
    scrim().save("txt/scrim.png")
    print(f"{len(spec['cards'])} card + end + scrim")
