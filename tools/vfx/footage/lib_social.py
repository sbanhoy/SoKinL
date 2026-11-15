#!/usr/bin/env python3
"""Khối tĩnh nhóm e: thẻ bình luận tự vẽ kiểu app cao cấp, polaroid ảnh in, mốc ngực.

Bóng 2 lớp + viền tóc lấy từ `lib_style` (kiểu 04). Màu/font brand v1.2; persimmon
chỉ dùng cho nút tim. Không đọc nội dung sự kiện ngoài chữ/tên truyền vào.
"""
import random

from PIL import Image, ImageChops, ImageDraw

import lib_style as St
from lib_brand import (F, WS, clamp, fit_size, make_photo, rgba, soft_shadow, text,
                       wrap)
from lib_layers import anchors

PERSIMMON = (255, 92, 52, 255)
CREAM = (247, 240, 222, 255)
WHITE = (255, 255, 255, 255)
INK = rgba("ink")
SLATE = rgba("slate")
NAVY = rgba("navy")
PAD = St.PAD
CACHE = {}


def chest(ctx):
    """Đỉnh thẻ: cằm + 46 px, kẹp 1240–1250 (footage cúi sát, tay che cằm)."""
    a = anchors(ctx) if ctx.get("mask") else {"top": 110, "head_w": 380}
    return int(clamp(a["top"] + 2.1 * a["head_w"] + 46, 1240, 1250))


def avatar(size, logo=None):
    """Avatar tròn: viền trắng + vành tóc, ruột là silhouette hoặc logo SoKinL."""
    key = ("av", size, bool(logo))
    if key in CACHE:
        return CACHE[key]
    s, ring = size * 4, int(size * 4 * 0.055)
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    r = ring
    d = ImageDraw.Draw(im)
    d.ellipse([0, 0, s - 1, s - 1], fill=(255, 255, 255, 255), outline=(226, 232, 240, 255),
              width=max(1, ring // 2))
    body = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    bd = ImageDraw.Draw(body)
    bd.ellipse([r, r, s - r, s - r], fill=(230, 235, 243, 255))
    if logo is not None:
        inner = int((s - 2 * r) * 0.72)
        lg = make_photo(logo, inner, inner, inner // 2, 0.5)
        body.alpha_composite(lg, ((s - inner) // 2, (s - inner) // 2))
    else:
        grey = (150, 165, 190, 255)
        bd.ellipse([s * 0.33, s * 0.28, s * 0.67, s * 0.62], fill=grey)
        bd.rounded_rectangle([s * 0.18, s * 0.66, s * 0.82, s * 1.18],
                             radius=int(s * 0.20), fill=grey)
    mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(mask).ellipse([r, r, s - r, s - r], fill=255)
    body.putalpha(ImageChops.multiply(body.getchannel("A"), mask))
    im = Image.alpha_composite(im, body)
    CACHE[key] = im.resize((size, size), Image.LANCZOS)
    return CACHE[key]


def comment(txt, name, avatar_img=None, when="vừa xong", w=880):
    """Thẻ bình luận: avatar viền tròn, tên + giờ, chữ Onest 600 38 px, bo 34."""
    key = ("cm", txt, name, bool(avatar_img), when, w)
    if key in CACHE:
        return CACHE[key]
    pad, av, gap, lh = 20, 72, 18, 47
    ft = F(38, "body", 600)
    lines = wrap(txt, ft, w - 2 * pad - av - gap)[:3]
    h = pad + 42 + max(1, len(lines)) * lh + 16
    lay = St.card(w, h, 34)
    lay.alpha_composite(avatar(av, avatar_img), (PAD + pad, PAD + pad + 2))
    tx, ty = PAD + pad + av + gap, PAD + pad
    text(lay, (tx, ty + 12), name, F(27, "body", 700), INK)
    nw = F(27, "body", 700).getlength(name)
    text(lay, (tx + nw + 12, ty + 14), "· " + when, F(24, "body", 500), SLATE)
    for k, s in enumerate(lines):
        text(lay, (tx, ty + 42 + k * lh + lh // 2), s, ft, INK)
    CACHE[key] = {"lay": lay, "w": w, "h": h}
    return CACHE[key]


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
    """Nền tròn trắng có bóng mềm để đặt nút tim."""
    key = ("pill", w, h)
    if key in CACHE:
        return CACHE[key]
    lay = St.card(w, h, h // 2)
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
    """Ảnh in: viền trắng dày, bóng mềm, nhãn pill mờ ở góc dưới trong ảnh."""
    key = ("pol", str(path), label)
    if key in CACHE:
        return CACHE[key]
    pw, cw, ch = 240, 272, 356
    lay = St.card(cw, ch, 16)
    photo = make_photo(Image.open(path).convert("RGBA"), pw, pw, 10, 0.44)
    lay.alpha_composite(photo, (PAD + 16, PAD + 16))
    if label:
        npill = St.pill(label, F(25, "body", 700), fg=WHITE, fill=(10, 18, 38, 168),
                        hair=None, padx=18, h=42)
        lay.alpha_composite(npill, (PAD + 26, PAD + 16 + pw + 20))
    CACHE[key] = {"lay": lay, "w": cw, "h": ch}
    return CACHE[key]
