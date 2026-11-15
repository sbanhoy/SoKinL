#!/usr/bin/env python3
"""Phụ trợ nhóm widget: thẻ paper, viên thuốc, nút tròn, mũi tên, dấu tick,
con trỏ chuột vector, mốc cằm đo từ mask. Không id sự kiện, không trỏ job.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from lib_brand import F, H, W, clamp, rgba, wrap
from lib_layers import mask_of

PAD = 70
WHITE = (255, 255, 255, 255)
PAPER = rgba("paper")
INK = rgba("ink")
NAVY = rgba("navy")
SLATE = rgba("slate")
BLUE = rgba("blue")
SKY = rgba("sky")
SPARK = rgba("spark")
HAIR = rgba("light")
_cache = {}


def chin(ctx):
    """y cằm đo từ mask khung hiện tại (hàng hẹp nhất giữa đầu và vai = cổ)."""
    key = ctx["i"] // 6
    if key in _cache:
        return _cache[key]
    m = mask_of(ctx)
    if m is None:
        out = 1136
    else:
        a = np.asarray(m.resize((W // 8, H // 8), Image.BILINEAR))
        r = (a > 40).sum(axis=1) * 8
        lo, hi = int(H * 0.42) // 8, int(H * 0.78) // 8
        out = min(H - 260, (lo + int(np.argmin(r[lo:hi]))) * 8 + 16)
    _cache[key] = out
    return out


def layer(w, h, radius=None, fill=PAPER, blur=24, shadow=105, dy=16):
    """Lớp RGBA (w+2PAD)×(h+2PAD): thẻ vẽ ở (PAD, PAD), bóng mềm phía sau."""
    lay = Image.new("RGBA", (w + 2 * PAD, h + 2 * PAD), (0, 0, 0, 0))
    if shadow and radius is not None:
        p = blur * 3
        sh = Image.new("RGBA", (w + 2 * p, h + 2 * p), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle([p, p + dy, p + w, p + dy + h],
                                             radius=radius, fill=(6, 12, 34, shadow))
        lay.alpha_composite(sh.filter(ImageFilter.GaussianBlur(blur)), (PAD - p, PAD - p))
    if radius is not None:
        ImageDraw.Draw(lay).rounded_rectangle([PAD, PAD, PAD + w - 1, PAD + h - 1],
                                              radius=radius, fill=fill,
                                              outline=HAIR, width=1)
    return lay


def place(img, lay, x, y, alpha=1.0, scale=1.0):
    """Dán lớp vào khung tại góc trên-trái (x,y); scale phóng quanh tâm lớp."""
    if scale != 1.0:
        ow, oh = lay.width, lay.height
        lay = lay.resize((max(2, int(ow * scale)), max(2, int(oh * scale))), Image.LANCZOS)
        x -= (lay.width - ow) / 2
        y -= (lay.height - oh) / 2
    x, y = int(round(x)), int(round(y))
    if alpha < 1:
        lay = lay.copy()
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * alpha)))
    img.alpha_composite(lay, (x, y))


def mix(a, b, p):
    p = clamp(p)
    return tuple(int(round(a[k] + (b[k] - a[k]) * p)) for k in range(3)) + \
        (int(round(a[3] + (b[3] - a[3]) * p)),)


def lines_of(txt, font, maxw, maxn=2):
    out = wrap(txt, font, maxw)
    if len(out) > maxn:
        out = out[:maxn]
        out[-1] = out[-1].rstrip(" ,.") + "…"
    return out


def arrow(d, cx, cy, size, fill=WHITE, width=7):
    """Mũi tên sang phải, nét tròn hai đầu."""
    s = size / 2.0
    d.line([(cx - s, cy), (cx + s * 0.62, cy)], fill=fill, width=width)
    d.line([(cx - s * 0.05, cy - s * 0.62), (cx + s * 0.62, cy),
            (cx - s * 0.05, cy + s * 0.62)], fill=fill, width=width, joint="curve")


def tick(d, x, y, s, fill=WHITE, width=8):
    d.line([(x - s * 0.55, y), (x - s * 0.10, y + s * 0.48), (x + s * 0.62, y - s * 0.58)],
           fill=fill, width=width, joint="curve")


def ring(img, cx, cy, r, col, alpha, width=5):
    if r <= 0 or alpha <= 0:
        return
    lay = Image.new("RGBA", (int(r * 2 + 16), int(r * 2 + 16)), (0, 0, 0, 0))
    ImageDraw.Draw(lay).ellipse([8, 8, 8 + r * 2, 8 + r * 2],
                                outline=col[:3] + (int(alpha),), width=width)
    img.alpha_composite(lay, (int(cx - r - 8), int(cy - r - 8)))


PTS = ((0, 0), (0, 0.60), (0.145, 0.465), (0.255, 0.72), (0.375, 0.665),
       (0.265, 0.415), (0.46, 0.415))


def pointer(h=86):
    """Con trỏ chuột trắng viền đen, cao h px, mũi nhọn ở (0,0) của lớp."""
    key = ("ptr", int(h))
    if key in _cache:
        return _cache[key]
    ss, off = 3, 14
    w = int(h * 0.50)
    size = (int(w * ss + off * 2 * ss), int(h * ss + off * 2 * ss))
    pts = [(off * ss + x * w * ss, off * ss + y * h * ss) for x, y in PTS]
    lay = Image.new("RGBA", size, (0, 0, 0, 0))
    sh = Image.new("RGBA", size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).polygon([(x + 5 * ss, y + 9 * ss) for x, y in pts],
                               fill=(4, 8, 22, 120))
    lay.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5 * ss)))
    d = ImageDraw.Draw(lay)
    d.polygon(pts, fill=WHITE)
    for k in range(len(pts)):
        d.line([pts[k], pts[(k + 1) % len(pts)]], fill=(12, 18, 34, 255),
               width=5 * ss, joint="curve")
    lay = lay.resize((lay.width // ss, lay.height // ss), Image.LANCZOS)
    _cache[key] = (lay, off)
    return lay, off


def bez(p0, p1, p2, s):
    s = clamp(s)
    u = 1 - s
    return (u * u * p0[0] + 2 * u * s * p1[0] + s * s * p2[0],
            u * u * p0[1] + 2 * u * s * p1[1] + s * s * p2[1])


def label(d, xy, s, font, fill):
    d.text(xy, s, font=font, fill=fill, anchor="lm")
