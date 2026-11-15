#!/usr/bin/env python3
"""Đồ hoạ SoKinL Minimal cho widgets2: thẻ ngân hàng gradient tự vẽ, pill bo tròn
bóng 2 lớp, dấu X đỏ gọn. Chỉ là hàm vẽ + cache hình; màu/font lấy từ lib_brand.
"""
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

from lib_brand import F, clamp, rgba, round_mask
import lib_style as S
import lib_widgets as L

CROSS = (255, 92, 52, 255)
WHITE = (255, 255, 255, 255)
_c = {}


def bank_card(w=300, h=164):
    """Thẻ ngân hàng: gradient navy→xanh tinh chéo, chip vàng, '•••• 4242'."""
    key = ("bank", w, h)
    if key in _c:
        return _c[key]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    g = np.clip(0.10 + 0.82 * (xx / (w - 1) * 0.62 + yy / (h - 1) * 0.38), 0, 1)
    c1, c2 = np.array([26, 38, 88], np.float32), np.array([0, 72, 255], np.float32)
    im = Image.fromarray((c1 + (c2 - c1) * g[..., None]).astype(np.uint8), "RGB")
    im = im.convert("RGBA")
    mask = round_mask((w, h), 26)
    im.putalpha(mask)
    sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(sh).polygon([(0, h * 0.62), (w * 0.42, 0), (w * 0.66, 0),
                                (0, h * 0.92)], fill=(255, 255, 255, 14))
    im.alpha_composite(sh)
    im.putalpha(ImageChops.multiply(im.getchannel("A"), mask))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([2, 2, w - 3, h - 3], radius=24, outline=(255, 255, 255, 26), width=1)
    d.rounded_rectangle([24, 52, 74, 92], radius=8, fill=rgba("spark"))
    d.line([(24, 66), (74, 66)], fill=(120, 74, 0, 120), width=2)
    d.line([(24, 79), (74, 79)], fill=(120, 74, 0, 120), width=2)
    d.text((24, h - 40), "••••  4242", font=F(28, "display", 700),
           fill=(255, 255, 255, 246), anchor="lm")
    d.text((w - 22, h - 34), "S O K I N L", font=F(12, "body", 700),
           fill=(255, 255, 255, 150), anchor="rm")
    d.text((w - 22, 34), "DEBIT", font=F(12, "body", 700),
           fill=(255, 255, 255, 120), anchor="rm")
    _c[key] = im
    return im


def pill(txt, fill, fg, h=104, padx=38, font=None):
    """Pill bo tròn (bóng 2 lớp + viền tóc) theo phong cách; trả (layer, w)."""
    font = font or F(34, "body", 600)
    w = int(font.getlength(txt)) + padx * 2
    key = ("pill", txt, fill, fg, h, w)
    if key not in _c:
        lay = L.card(w, h, h // 2, fill).copy()
        d = ImageDraw.Draw(lay)
        if fill[:3] == L.BLUE[:3]:                  # phủ viền tóc cho pill đặc màu
            d.rounded_rectangle([S.PAD + 1, S.PAD + 1, S.PAD + w - 2, S.PAD + h - 2],
                                radius=h // 2 - 1, fill=fill)
        d.text((S.PAD + w / 2.0, S.PAD + h / 2.0 + 2), txt, font=font, fill=fg, anchor="mm")
        _c[key] = (lay, w)
    return _c[key]


def badge_cross(img, cx, cy, p, r=20, size=11, width=6):
    """Đĩa trắng nhỏ + X đỏ vẽ dần: đọc rõ trên nền áo, không phô."""
    if p <= 0:
        return
    lay = Image.new("RGBA", (int(r * 2 + 20), int(r * 2 + 20)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    c, rr = r + 10, r * (0.72 + 0.28 * clamp(p / 0.22))
    d.ellipse([c - rr, c - rr + 2, c + rr, c + rr + 2], fill=(10, 18, 38, 40))
    d.ellipse([c - rr, c - rr, c + rr, c + rr], fill=(255, 255, 255, 250))
    u = clamp((p - 0.12) / 0.6)
    for a, b in (((c - size, c - size), (c + size, c + size)),
                 ((c + size, c - size), (c - size, c + size))):
        d.line([a, (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)],
               fill=CROSS, width=width)
    img.alpha_composite(lay, (int(cx - c), int(cy - c)))


def with_shadow(art, blur=20, alpha=95, dy=12):
    """Bọc hình trong bóng mềm (bóng navy 2 tầng, không viền): trả layer cùng tâm."""
    pad = blur * 2
    canvas = Image.new("RGBA", (art.width + pad * 2, art.height + pad * 2), (0, 0, 0, 0))
    sh = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    sh.paste(Image.new("RGBA", art.size, (10, 18, 38, alpha)), (pad, pad + dy),
             art.getchannel("A"))
    canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur)))
    canvas.alpha_composite(art, (pad, pad))
    return canvas
