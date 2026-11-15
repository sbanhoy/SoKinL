#!/usr/bin/env python3
"""Thẻ giữ chỗ cho `icon_dap` khi item không có logo: thẻ trắng 300x160 kiểu 04.

`wide_card` là dạng mới: icon ví vector sạch bên trái, nhãn Onest 700 hai dòng bên
phải, bóng 2 lớp + viền tóc lấy từ `lib_style`. `card` vuông 186 px giữ cho lưới
tile cũ (nhánh có logo của F0 không đổi). Không đọc plan, không trỏ thư mục job.
"""
import re

from PIL import Image, ImageChops, ImageDraw, ImageFilter

import lib_style as St
from lib_brand import fit_size, rgba

NAVY = rgba("navy")
SKY = rgba("sky")
WHITE = (255, 255, 255, 255)
_CACHE = {}


def _wallet(d, x, y, w, h):
    """Ví vector: thân navy bo góc, nắp sáng, khoá sky, viền tóc mảnh."""
    d.rounded_rectangle([x, y, x + w, y + h], radius=int(w * 0.20), fill=NAVY)
    d.rounded_rectangle([x + w * 0.08, y + h * 0.18, x + w * 0.92, y + h * 0.32],
                        radius=int(h * 0.08), fill=(255, 255, 255, 232))
    d.rounded_rectangle([x + w * 0.60, y + h * 0.48, x + w * 0.94, y + h * 0.80],
                        radius=int(h * 0.16), fill=WHITE)
    d.ellipse([x + w * 0.76, y + h * 0.58, x + w * 0.81, y + h * 0.70], fill=SKY)


def _rows(label, maxw, start=40, floor=34):
    words = [w for w in re.split(r"[\s·]+", label.strip()) if w]
    font = fit_size(max(words or [""], key=len), maxw, start, "body", 1, floor, 700)
    rows, cur = [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if font.getlength(t) <= maxw or not cur:
            cur = t
        else:
            rows.append(cur)
            cur = w
    if cur:
        rows.append(cur)
    return font, rows[:2]


def wide_card(label, w=300, h=160):
    """Thẻ trắng bo 32, icon ví trái, nhãn Onest 700 ≥ 34 px phải; trả dict."""
    key = ("wide", label, w, h)
    if key in _CACHE:
        return _CACHE[key]
    lay = St.card(w, h, 32)
    d = ImageDraw.Draw(lay)
    _wallet(d, St.PAD + 20, St.PAD + 44, 84, 72)
    font, rows = _rows(label, w - 118 - 18)
    lh = int(font.size * 1.20)
    y0 = St.PAD + h / 2 - (len(rows) - 1) * lh / 2
    for k, s in enumerate(rows):
        d.text((St.PAD + 118, y0 + k * lh), s, font=font, fill=NAVY, anchor="lm")
    _CACHE[key] = {"lay": lay, "w": w, "h": h, "font_px": font.size}
    return _CACHE[key]


def _ray(lay, w, h, p):
    """Tia sáng tinh: một vệt trắng mảnh quét chéo mặt thẻ, cắt theo bo góc."""
    over = Image.new("RGBA", lay.size, (0, 0, 0, 0))
    x = St.PAD - 90 + (w + 180) * p
    ImageDraw.Draw(over).polygon(
        [(x, 0), (x + 40, 0), (x - 150, lay.height), (x - 190, lay.height)],
        fill=(255, 255, 255, int(120 * (1 - p))))
    mask = Image.new("L", lay.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([St.PAD, St.PAD, St.PAD + w, St.PAD + h],
                                           radius=32, fill=255)
    over.putalpha(ImageChops.multiply(over.getchannel("A"), mask))
    return Image.alpha_composite(lay, over.filter(ImageFilter.GaussianBlur(5)))


def draw_wide(img, label, cx, cy, scale=1.0, alpha=1.0, sweep=None, blur=0.0):
    """Dán thẻ rộng vào giữa (cx, cy); `sweep` 0..1 vẽ tia sáng lúc vừa đập."""
    c = wide_card(label)
    lay = c["lay"]
    if sweep is not None and 0.0 <= sweep <= 1.0:
        lay = _ray(lay, c["w"], c["h"], sweep)
    St.put_card(img, lay, cx, cy, scale, 0.0, alpha, blur)
    return c


def card(label, size):
    """Thẻ vuông 186 px cũ cho lưới tile có logo; giữ nguyên hình thức F0."""
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.24),
                        fill=(255, 255, 255, 252), outline=(31, 43, 91, 70),
                        width=max(2, size // 72))
    icon = size >= 140
    gy = size * (0.36 if icon else 0.50)
    g = size * (0.40 if icon else 0.50)
    if re.search(r"wallet|ví", label.lower()):
        x0, y0 = size / 2 - g / 2, gy - g * 0.30
        d.rounded_rectangle([x0, y0, x0 + g, y0 + g * 0.62], radius=int(g * 0.16),
                            fill=rgba("navy"))
        d.rectangle([x0 + g * 0.09, y0 + g * 0.12, x0 + g * 0.91, y0 + g * 0.20],
                    fill=(255, 255, 255, 235))
        r = g * 0.08
        d.ellipse([x0 + g * 0.72 - r, y0 + g * 0.40 - r,
                   x0 + g * 0.72 + r, y0 + g * 0.40 + r], fill=rgba("sky"))
    else:
        r = g * 0.22
        d.ellipse([size / 2 - r, gy - r, size / 2 + r, gy + r], fill=rgba("blue"))
        r2 = r * 0.40
        d.ellipse([size / 2 - r2, gy - r2, size / 2 + r2, gy + r2],
                  fill=(255, 255, 255, 245))
    if icon:
        txt = re.split(r"[\s:·]+", label.strip())[0] or label.strip()
        f = fit_size(txt, int(size * 0.82), int(size * 0.24), "body", 1, 16, 700)
        d.text((size / 2, size * 0.74), txt, font=f, fill=rgba("navy"), anchor="mm")
    return im
