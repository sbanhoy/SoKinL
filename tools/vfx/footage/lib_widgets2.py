#!/usr/bin/env python3
"""Đồ hoạ dùng chung cho widgets2: ô nét đứt, thẻ ngân hàng, pill, tick, dấu X.

Chỉ là hàm vẽ, không đọc plan, không giữ trạng thái thời gian (trừ cache hình).
Mọi màu lấy từ lib_brand để không lệch brand v1.2.
"""
import math

from PIL import Image, ImageDraw, ImageFilter

from lib_brand import F, clamp, fit_size, rgba, round_mask
from lib_cards import motif

_CACHE, _PATHS = {}, {}
PAD = 30                        # lề trong cho bóng đổ của pill/thẻ


def chest_top(ctx):
    """Mép trên vùng ngực (dưới cằm), đo từ mask khung hiện tại.

    Footage quay sát: đầu chiếm nửa trên nên mọi đồ hoạ phải nằm dưới cằm.
    Kẹp trong 985..1120 để không bao giờ trùm mặt hay đè phụ đề y≈1300.
    """
    from lib_layers import anchors
    a = anchors(ctx)
    return int(clamp(a["shoulder"] + 120, 985, 1120))


def _dash_path(box, radius, dash, gap):
    """Danh sách điểm cách đều ~1px quanh chu vi bo góc (cache theo hình dạng)."""
    key = (tuple(box), radius, dash, gap)
    if key in _PATHS:
        return _PATHS[key]
    x0, y0, x1, y1 = box
    r = radius

    def line(a, b):
        n = max(1, int(round(math.dist(a, b))))
        return [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)
                for k in range(n)]

    def arc(cx, cy, a0, a1):
        n = max(4, int(round(math.pi * r / 3)))
        return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * k / n)),
                 cy + r * math.sin(math.radians(a0 + (a1 - a0) * k / n)))
                for k in range(n + 1)]

    pts = (line((x0 + r, y0), (x1 - r, y0)) + arc(x1 - r, y0 + r, -90, 0)
           + line((x1, y0 + r), (x1, y1 - r)) + arc(x1 - r, y1 - r, 0, 90)
           + line((x1 - r, y1), (x0 + r, y1)) + arc(x0 + r, y1 - r, 90, 180)
           + line((x0, y1 - r), (x0, y0 + r)) + arc(x0 + r, y0 + r, 180, 270))
    _PATHS[key] = (pts, dash, gap)
    return _PATHS[key]


def dashed_rect(d, box, radius, color, width=4, dash=24, gap=15, phase=1.0):
    """Viền nét đứt bo góc; `phase` 0..1 vẽ dần quanh chu vi."""
    pts, dash, gap = _dash_path(box, radius, dash, gap)
    n = len(pts)
    upto = int(round(n * clamp(phase)))
    period = dash + gap
    for i in range(upto):
        if i % period >= dash:
            continue
        a, b = pts[i], pts[(i + 1) % n]
        d.line([a, b], fill=color, width=width)


def card_art(label=None, w=580, h=300):
    """Thẻ ngân hàng tự vẽ: navy phẳng, chip cam, số che '•••• 4242'."""
    key = ("card", label, w, h)
    if key in _CACHE:
        return _CACHE[key]
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    r = 34
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=r, fill=rgba("navy"))
    d.rounded_rectangle([3, 3, w - 4, h - 4], radius=r - 3,
                        outline=(255, 255, 255, 30), width=2)
    top = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(top).rounded_rectangle([0, 0, w - 1, 96], radius=r,
                                          fill=rgba("sky", 34))
    top.paste((0, 0, 0, 0), (0, 64, w, h))
    lay = Image.alpha_composite(lay, top)
    d = ImageDraw.Draw(lay)
    if label:
        f = fit_size(label.upper(), w - 200, 26, "body", 1, 16, 700)
        d.text((36, 42), label.upper(), font=f, fill=rgba("sky", 230), anchor="lm")
    motif(lay, w - 78, 32, ("spark", "sky", "paper", "blue"), s=13, gap=5)
    d.rounded_rectangle([36, 108, 102, 154], radius=9, fill=rgba("spark"))
    d.line([(36, 131), (102, 131)], fill=(31, 43, 91, 95), width=2)
    d.text((36, 208), "••••  4242", font=F(48, "display", 700),
           fill=(255, 255, 255, 245), anchor="lm")
    d.text((w - 36, 216), "SOKINL", font=F(22, "body", 700),
           fill=(255, 255, 255, 135), anchor="rm")
    _CACHE[key] = lay
    return lay


def tick(lay, cx, cy, p, size=44, color=None, width=9):
    """Vẽ dần dấu tick theo tiến độ p (0..1), tâm (cx,cy)."""
    if p <= 0:
        return
    color = color or rgba("blue")
    d = ImageDraw.Draw(lay)
    p1 = (cx - size * 0.42, cy + size * 0.02)
    p2 = (cx - size * 0.08, cy + size * 0.34)
    p3 = (cx + size * 0.46, cy - size * 0.38)
    if p <= 0.4:
        u = p / 0.4
        d.line([p1, (p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u)],
               fill=color, width=width)
    else:
        u = (p - 0.4) / 0.6
        d.line([p1, p2], fill=color, width=width)
        d.line([p2, (p2[0] + (p3[0] - p2[0]) * u, p2[1] + (p3[1] - p2[1]) * u)],
               fill=color, width=width)


def pill(txt, fill, fg, h=104, padx=46, font=None, shadow=True, radius=None):
    """Pill bo tròn có bóng mềm; trả (layer, w) với lề PAD để dán góc trái-trên."""
    font = font or fit_size(txt, 620, 44, "body", 1, 28, 600)
    w = int(font.getlength(txt)) + padx * 2
    r = h // 2 if radius is None else radius
    if shadow:
        lay = Image.new("RGBA", (w + PAD * 2, h + PAD * 2), (0, 0, 0, 0))
        sh = Image.new("RGBA", lay.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle(
            [PAD, PAD + 14, PAD + w, PAD + h + 14], radius=r, fill=(6, 13, 43, 95))
        lay = sh.filter(ImageFilter.GaussianBlur(16))
    else:
        lay = Image.new("RGBA", (w + PAD * 2, h + PAD * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([PAD, PAD, PAD + w - 1, PAD + h - 1], radius=r, fill=fill)
    d.text((PAD + w / 2, PAD + h / 2 + 2), txt, font=font, fill=fg, anchor="mm")
    return lay, w


def cross(lay, cx, cy, p, size=20, color=(255, 74, 62, 255), width=8):
    """Dấu X đỏ vẽ dần (hai nét cùng tiến độ)."""
    if p <= 0:
        return
    d = ImageDraw.Draw(lay)
    u = clamp(p)
    d.line([(cx - size, cy - size), (cx - size + 2 * size * u, cy - size + 2 * size * u)],
           fill=color, width=width)
    d.line([(cx + size, cy - size), (cx + size - 2 * size * u, cy - size + 2 * size * u)],
           fill=color, width=width)


def badge_cross(lay, cx, cy, p, r=26, size=15, width=7):
    """Đĩa trắng + dấu X đỏ vẽ dần: đọc rõ trên nền áo tối."""
    if p <= 0:
        return
    d = ImageDraw.Draw(lay)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=rgba("paper", 236))
    cross(lay, cx, cy, p, size=size, width=width)


def rounded(im, radius):
    im = im.copy()
    im.putalpha(round_mask(im.size, radius))
    return im
