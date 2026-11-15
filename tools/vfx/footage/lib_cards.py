#!/usr/bin/env python3
"""Đồ hoạ dùng chung cho thẻ: màu hex, motif 4 ô, QR, chia dòng, khoanh highlight."""
import qrcode
from PIL import Image, ImageDraw

from lib_brand import F, clamp, rgba, wrap


def hx(v, a=255):
    v = v.lstrip("#")
    return tuple(int(v[k:k + 2], 16) for k in (0, 2, 4)) + (int(a),)


def motif(lay, x, y, colors=("blue", "sky", "violet", "spark"), s=16, gap=5):
    d = ImageDraw.Draw(lay)
    for k, col in enumerate(colors):
        gx, gy = k % 2, k // 2
        d.rounded_rectangle([x + gx * (s + gap), y + gy * (s + gap),
                             x + gx * (s + gap) + s, y + gy * (s + gap) + s],
                            radius=3, fill=rgba(col, 235))


def qr_image(uri, px=440):
    q = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_M,
                      box_size=10, border=4)
    q.add_data(uri)
    q.make(fit=True)
    m = q.get_matrix()
    n = len(m)
    im = Image.new("RGB", (px, px), "white")
    d, sc = ImageDraw.Draw(im), px / n
    for yy, row in enumerate(m):
        for xx, v in enumerate(row):
            if v:
                d.rectangle([xx * sc, yy * sc, (xx + 1) * sc - 0.6,
                             (yy + 1) * sc - 0.6], fill=(10, 18, 34))
    return im


def paragraph(s, maxw, start, floor, role="body", wght=500, n=2):
    size = start
    while size > floor:
        f = F(size, role, wght)
        lines = wrap(s, f, maxw)
        if len(lines) <= n:
            return [(ln, f) for ln in lines]
        size -= 4
    f = F(floor, role, wght)
    return [(ln, f) for ln in wrap(s, f, maxw)[:n]]


def split(s, n):
    """Chia tiêu đề dài thành tối đa n dòng theo số từ (không cắt giữa từ)."""
    words = s.split()
    if n < 2 or len(words) < 2:
        return [s]
    mid = len(words) // 2
    return [" ".join(words[:mid]), " ".join(words[mid:])]


def pill(lay, x, y, s, font, fill, fg, outline=None, pad=40, h=86):
    """Nhãn nhỏ dạng viên theo layouts.editorial_card.pills."""
    w = int(font.getlength(s)) + pad * 2
    vi = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(vi)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=h // 2, fill=fill,
                        outline=outline, width=3 if outline else 0)
    d.text((w / 2, h / 2 + 1), s, font=font, fill=fg, anchor="mm")
    lay.alpha_composite(vi, (x, y))
    return w


def hl_quad(spec, size, box, bias=0.5):
    """Đổi [x0,y0,x1,y1] trên ẢNH GỐC (gốc toạ độ trên-trái, pixel) sang khung
    hiển thị box=(x,y,w,h) theo đúng cách `cover()` cắt ảnh: phủ kín, tâm/bias."""
    try:
        x0, y0, x1, y1 = [float(v) for v in spec]
    except (TypeError, ValueError):
        return None
    iw, ih = size
    bx, by, bw, bh = box
    k = max(bw / iw, bh / ih)
    ox, oy = (iw * k - bw) / 2, (ih * k - bh) * bias
    q = [bx + x0 * k - ox, by + y0 * k - oy, bx + x1 * k - ox, by + y1 * k - oy]
    q[0], q[2] = sorted((clamp(q[0], bx, bx + bw), clamp(q[2], bx, bx + bw)))
    q[1], q[3] = sorted((clamp(q[1], by, by + bh), clamp(q[3], by, by + bh)))
    return q if q[2] - q[0] >= 4 and q[3] - q[1] >= 4 else None


def highlight(lay, quad, acc, alpha=1.0, radius=14):
    """Vòng khoanh + mũi chỉ như v6; `quad` là toạ độ hiển thị đã đổi bằng hl_quad."""
    if not quad or alpha <= 0:
        return
    x0, y0, x1, y1 = quad
    a = int(round(255 * clamp(alpha, 0, 1)))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([x0, y0, x1, y1], radius=radius, fill=hx(acc, int(38 * alpha)),
                        outline=hx(acc, a), width=4)
    ay = y0 + 12
    d.line([(x1 + 26, ay), (x1 + 74, ay)], fill=hx(acc, a), width=5)
    d.polygon([(x1 + 12, ay), (x1 + 38, ay - 14), (x1 + 38, ay + 14)], fill=hx(acc, a))
