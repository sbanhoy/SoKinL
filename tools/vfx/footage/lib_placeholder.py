#!/usr/bin/env python3
"""Thẻ giữ chỗ cho `icon_dap` khi item không có logo: trắng bo góc, mực navy.

Biểu tượng tự vẽ, trung tính: ví/thẻ cho nhãn có "wallet"/"ví", còn lại chấm tròn
màu nhấn. Thẻ lớn (≥ 140 px) thêm chữ Onest đậm navy lấy từ đầu nhãn. Không đọc
plan, không trỏ job; nhận đúng nhãn và cỡ thẻ.
"""
import re

from PIL import Image, ImageDraw

from lib_brand import fit_size, rgba


def card(label, size):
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
