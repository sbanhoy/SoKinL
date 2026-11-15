#!/usr/bin/env python3
"""Phụ trợ SoKinL Minimal cho nhóm widget: thẻ bóng 2 lớp (cache), dải y dùng
chung cho cả 4 hiệu ứng (đo từ cằm), canh chữ, mũi tên, tick, vòng gợn, con trỏ
vector sắc nét. Không đọc plan, không trỏ job; màu/font lấy từ lib_brand/lib_style.
"""
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from lib_brand import H, W, clamp, fit_size, rgba, wrap
import lib_style as S
from lib_layers import mask_of

BAND_W, BAND_H = 860, 158
BAND_X = (W - BAND_W) // 2
INK, NAVY, SLATE = rgba("ink"), rgba("navy"), rgba("slate")
BLUE, SKY, SPARK = rgba("blue"), rgba("sky"), rgba("spark")
PAPER, HAIR = rgba("paper"), rgba("light")
FIELD = (243, 246, 252, 255)
_cards, _ptr, _chin = {}, {}, {}


def chin(ctx):
    """y cằm đo từ mask khung hiện tại (hàng hẹp nhất giữa đầu và vai = cổ)."""
    key = ctx["i"] // 6
    if key in _chin:
        return _chin[key]
    m = mask_of(ctx)
    if m is None:
        out = 1140
    else:
        a = np.asarray(m.resize((W // 8, H // 8), Image.BILINEAR))
        r = (a > 40).sum(axis=1) * 8
        lo, hi = int(H * 0.42) // 8, int(H * 0.78) // 8
        out = min(H - 260, (lo + int(np.argmin(r[lo:hi]))) * 8 + 16)
    _chin[key] = out
    return out


def band_top(ctx):
    """Dải dùng chung cho cả 4 widget: ngay dưới phụ đề (y 1300–1400), trên 1600."""
    return int(clamp(chin(ctx) + 218, 1418, 1426))


def card(w, h, r=40, fill=PAPER):
    """Thẻ bo góc theo phong cách (bóng gần + xa, viền tóc), cache theo kích thước."""
    key = (int(w), int(h), int(r), fill)
    if key not in _cards:
        _cards[key] = S.card(w, h, r, fill)
    return _cards[key]


def put(img, lay, cx, cy, scale=1.0, rot=0.0, alpha=1.0, blur=0.0):
    S.put_card(img, lay, cx, cy, scale, rot, alpha, blur)


def appear(t, t0, t1, drift=0.0):
    """(scale, blur, alpha, dy) hợp nhất vào/ra của phong cách; `drift` px mỗi giây."""
    if t < t0 or t > t1:
        return 0.0, 10.0, 0.0, 0.0
    s1, b1, a1 = S.enter(t, t0)
    s2, b2, a2 = S.exit_(t, t1)
    return s1 * s2, max(b1, b2), min(a1, a2), drift * (t - t0)


def lines_of(txt, font, maxw, maxn=2):
    out = wrap(txt, font, maxw)
    if len(out) > maxn:
        out = out[:maxn]
        out[-1] = out[-1].rstrip(" ,.") + "…"
    return out


def fit(txt, maxw, size, role="body", weight=600, floor=30):
    return fit_size(txt, maxw, size, role, 2, floor, weight)


def arrow(d, cx, cy, size, fill=(255, 255, 255, 255), width=7):
    """Mũi tên sang phải, nét tròn hai đầu."""
    s = size / 2.0
    d.line([(cx - s, cy), (cx + s * 0.60, cy)], fill=fill, width=width)
    d.line([(cx - s * 0.10, cy - s * 0.58), (cx + s * 0.60, cy),
            (cx - s * 0.10, cy + s * 0.58)], fill=fill, width=width, joint="curve")


def tick(d, x, y, s, fill=BLUE, width=8):
    d.line([(x - s * 0.52, y), (x - s * 0.10, y + s * 0.44), (x + s * 0.60, y - s * 0.56)],
           fill=fill, width=width, joint="curve")


def ring(img, cx, cy, r, col, alpha, width=4):
    if r <= 0 or alpha <= 0:
        return
    lay = Image.new("RGBA", (int(r * 2 + 12), int(r * 2 + 12)), (0, 0, 0, 0))
    ImageDraw.Draw(lay).ellipse([6, 6, 6 + r * 2, 6 + r * 2],
                                outline=col[:3] + (int(alpha),), width=width)
    img.alpha_composite(lay, (int(cx - r - 6), int(cy - r - 6)))


PTS = ((0, 0), (0, 0.60), (0.142, 0.470), (0.250, 0.730), (0.372, 0.672),
       (0.262, 0.418), (0.455, 0.418))


def pointer(h=104):
    """Con trỏ vector trắng viền navy, bóng mềm, mũi nhọn ở (0,0) của lớp."""
    key = ("ptr", int(h))
    if key in _ptr:
        return _ptr[key]
    ss, off = 4, 16
    w = int(h * 0.48)
    size = (int(w * ss + off * 2 * ss), int(h * ss + off * 2 * ss))
    pts = [(off * ss + x * w * ss, off * ss + y * h * ss) for x, y in PTS]
    lay = Image.new("RGBA", size, (0, 0, 0, 0))
    sh = Image.new("RGBA", size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).polygon([(x + 4 * ss, y + 8 * ss) for x, y in pts],
                               fill=(8, 14, 34, 105))
    lay.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6 * ss)))
    d = ImageDraw.Draw(lay)
    d.polygon(pts, fill=(255, 255, 255, 255))
    for k in range(len(pts)):
        d.line([pts[k], pts[(k + 1) % len(pts)]], fill=(24, 34, 62, 255),
               width=5 * ss, joint="curve")
    lay = lay.resize((lay.width // ss, lay.height // ss), Image.LANCZOS)
    _ptr[key] = (lay, off)
    return lay, off


def bez(p0, p1, p2, s):
    s = clamp(s)
    u = 1 - s
    return (u * u * p0[0] + 2 * u * s * p1[0] + s * s * p2[0],
            u * u * p0[1] + 2 * u * s * p1[1] + s * s * p2[1])


def spring(t, t0, amp=0.018, decay=3.4, freq=9.0):
    """Nhún nhẹ kiểu lò xo quanh 1.0 sau mốc t0."""
    if t < t0:
        return 1.0
    return 1.0 + amp * math.exp(-decay * (t - t0)) * math.sin(freq * (t - t0))
