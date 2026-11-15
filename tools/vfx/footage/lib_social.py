#!/usr/bin/env python3
"""Khối tĩnh cho nhóm e: thẻ bình luận, trang nhất báo, polaroid, mốc ngực.

Mọi khối dựng một lần rồi cache; `fx_social.py` chỉ lo chuyển động. Màu và font
lấy từ brand v1.2; persimmon #FF5C34 chỉ dùng làm điểm nhấn nhỏ (nút tim).
"""
import random

from PIL import Image, ImageDraw

from lib_brand import (F, WS, clamp, fit_size, make_photo, rgba, soft_shadow,
                       text, wrap)
from lib_layers import anchors

PERSIMMON = (255, 92, 52, 255)
CREAM = (247, 240, 222, 255)
WHITE = (255, 255, 255, 255)
INK = rgba("ink")
SLATE = rgba("slate")
HAIR = (222, 228, 238, 255)
PAD = 44
CACHE = {}


def chest(ctx):
    """Đỉnh vùng đặt thẻ: dưới cằm, suy từ mask khung hiện tại, kẹp 950–1150."""
    a = anchors(ctx) if ctx.get("mask") else {"top": 110, "head_w": 380}
    return int(clamp(a["top"] + 2.1 * a["head_w"], 1195, 1210))


def _shadowed(w, h, radius, blur=20, alpha=85, dy=12):
    lay = Image.new("RGBA", (w + 2 * PAD, h + 2 * PAD), (0, 0, 0, 0))
    lay.alpha_composite(soft_shadow(w, h, radius, blur, alpha, dy),
                        (PAD - blur * 2, PAD - blur * 2))
    return lay


def comment(txt, name, avatar=None):
    """Thẻ bình luận tự vẽ: avatar tròn, tên, câu nói; bóng mềm, bo 26."""
    key = ("cm", txt, name, bool(avatar))
    if key in CACHE:
        return CACHE[key]
    cw, pad, av, gap = 860, 22, 64, 20
    ft = F(38, "body", 500)
    lines = wrap(txt, ft, cw - 2 * pad - av - gap)
    h = pad + 36 + len(lines) * 46 + pad - 8
    lay = _shadowed(cw, h, 26)
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([PAD, PAD, PAD + cw - 1, PAD + h - 1], radius=26, fill=WHITE,
                        outline=HAIR, width=1)
    ax, ay = PAD + pad, PAD + 20
    d.ellipse([ax, ay, ax + av, ay + av], fill=(226, 232, 240, 255))
    if avatar is not None:
        lay.alpha_composite(make_photo(avatar, av, av, av // 2), (ax, ay))
    text(lay, (ax + av + gap, ay + 11), name, F(26, "body", 600), SLATE)
    for k, s in enumerate(lines):
        text(lay, (ax + av + gap, ay + 44 + k * 46), s, ft, INK)
    out = {"lay": lay, "w": cw, "h": h}
    CACHE[key] = out
    return out


def heart(size=30):
    key = ("heart", size)
    if key in CACHE:
        return CACHE[key]
    s = 400
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([26, 44, 202, 220], fill=PERSIMMON)
    d.ellipse([198, 44, 374, 220], fill=PERSIMMON)
    d.polygon([(38, 180), (362, 180), (200, 372)], fill=PERSIMMON)
    im = im.resize((size, size), Image.LANCZOS)
    CACHE[key] = im
    return im


def pill(w=88, h=58):
    key = ("pill", w, h)
    if key in CACHE:
        return CACHE[key]
    lay = _shadowed(w, h, h // 2, 14, 60, 8)
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([PAD, PAD, PAD + w - 1, PAD + h - 1], radius=h // 2,
                        fill=WHITE, outline=HAIR, width=1)
    CACHE[key] = lay
    return lay


def _rule(d, x0, x1, y, col=INK, width=2):
    d.rectangle([x0, y, x1, y + width - 1], fill=col)


def paper(ev, plan):
    """Trang nhất tự dựng: giấy kem, Libre Bodoni, cột chữ giả mờ, ảnh in xám."""
    key = ("paper", ev["id"])
    if key in CACHE:
        return CACHE[key]
    pw, ph = 960, 1480
    ox, oy = 60, 60
    lay = Image.new("RGBA", (pw + 2 * ox, ph + 2 * oy), (0, 0, 0, 0))
    lay.alpha_composite(soft_shadow(pw, ph, 4, 30, 150, 22), (0, 0))
    d = ImageDraw.Draw(lay)
    d.rectangle([ox, oy, ox + pw - 1, oy + ph - 1], fill=CREAM)
    d.rectangle([ox, oy, ox + pw - 1, oy + ph - 1], outline=(210, 198, 172, 255), width=1)
    l, r = ox + 52, ox + pw - 52
    serif = "finance_serif"
    _rule(d, l, r, oy + 46, INK, 2)
    mast = fit_size(ev["masthead"].upper(), 700, 80, serif, 2, 40, 600)
    d.text(((ox + pw / 2), oy + 100), ev["masthead"].upper(), font=mast, fill=INK,
           anchor="mm")
    mw = min(760, max(560, int(mast.getlength(ev["masthead"].upper())) + 24))
    mx0, mx1 = int(ox + (pw - mw) / 2), int(ox + (pw + mw) / 2)
    _rule(d, mx0, mx1, oy + 152, INK, 3)
    _rule(d, mx0, mx1, oy + 159, INK, 1)
    if ev.get("date"):
        d.text((ox + pw / 2, oy + 186), ev["date"], font=F(25, "body", 600), fill=SLATE,
               anchor="mm")
    y = oy + 242
    fhd = F(78, serif, 600)
    lines = wrap(ev["headline"], fhd, r - l)
    while len(lines) > 3 and fhd.size > 54:
        fhd = F(fhd.size - 4, serif, 600)
        lines = wrap(ev["headline"], fhd, r - l)
    for s in lines:
        d.text((ox + pw / 2, y), s, font=fhd, fill=INK, anchor="ma")
        y += int(fhd.size * 1.08)
    img = None
    p = WS / plan["assets"] / ev["image"] if ev.get("image") else None
    if p is not None and p.exists():
        img = Image.open(p).convert("L").resize((600, 340), Image.LANCZOS)
        img = Image.merge("RGB", (img, img, img)).convert("RGBA")
    sub_lines = wrap(ev.get("sub") or "", F(33, "body", 500), r - l)
    for s in sub_lines[:2]:
        d.text((ox + pw / 2, y + 8), s, font=F(33, "body", 500), fill=rgba("ink_deep", 210),
               anchor="ma")
        y += 46
    if img is not None:
        y += 20
        lay.alpha_composite(img, (ox + (pw - 600) // 2, y))
        d.rectangle([ox + (pw - 600) // 2, y, ox + (pw + 600) // 2, y + 340],
                    outline=(120, 110, 92, 255), width=2)
        y += 372
    gap = 26
    cw = (r - l - 2 * gap) // 3
    top, bot = y + 18, oy + ph - 64
    bars = Image.new("RGBA", lay.size, (0, 0, 0, 0))
    bd = ImageDraw.Draw(bars)
    rnd = random.Random(1311)
    for c in range(3):
        x = l + c * (cw + gap)
        yy, k = top, 0
        while yy < bot - 5:
            if k and k % 7 == 0:
                yy += 11
            lead = 6 if k == 0 else 5
            w = int(cw * (0.97 if k % 9 == 0 else rnd.uniform(0.74, 1.0)))
            bd.rounded_rectangle([x, yy, x + w, yy + lead], radius=2,
                                 fill=(31, 43, 91, 84 if k == 0 else 54))
            yy += lead + 11
            k += 1
    lay.alpha_composite(bars)
    CACHE[key] = {"lay": lay, "w": pw, "h": ph}
    return CACHE[key]


def polaroid(path, label=""):
    """Thẻ polaroid: viền trắng dày, ảnh vuông, nhãn nhỏ dưới ảnh."""
    key = ("pol", str(path), label)
    if key in CACHE:
        return CACHE[key]
    pw = ph = 300
    cw, ch = pw + 32, ph + 92
    lay = _shadowed(cw, ch, 14, 18, 90, 12)
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([PAD, PAD, PAD + cw - 1, PAD + ch - 1], radius=14, fill=WHITE,
                        outline=HAIR, width=1)
    src = Image.open(path).convert("RGBA")
    photo = make_photo(src, pw, ph, 6, 0.42)
    lay.alpha_composite(photo, (PAD + 16, PAD + 16))
    if label:
        text(lay, (PAD + cw / 2, PAD + ph + 50), label, F(21, "body", 600), SLATE, "mm")
    out = {"lay": lay, "w": cw, "h": ch}
    CACHE[key] = out
    return out
