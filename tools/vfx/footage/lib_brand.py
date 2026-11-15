#!/usr/bin/env python3
"""Nền dùng chung của engine Footage: brand, font, cỡ khung, easing, chữ glow.

Đọc `brand/sokinl/brand.json` (v1.2) theo role: display (Bricolage Grotesque 700),
body (Onest 500–700), impact (Phudu 800). Font variable nên độ đậm đặt bằng
`set_variation_by_axes`. Không trỏ thư mục job, không hard-code đường dẫn F0.
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

WS = Path(__file__).resolve().parents[3]
BRAND_PATH = WS / "brand/sokinl/brand.json"
BRAND = json.load(open(BRAND_PATH, encoding="utf-8"))
C = dict(BRAND["colors"])
FONTS = BRAND["fonts"]
W, H, FPS = 1080, 1920, 30
MARGIN = 64

_fonts = {}


def _variations(font, wght):
    """Đặt trục Weight, giữ nguyên các trục khác (opsz, wdth)."""
    vals = []
    for axis in font.get_variation_axes():
        name = axis["name"]
        name = name.decode().lower() if isinstance(name, bytes) else str(name).lower()
        vals.append(int(wght) if "weight" in name else axis["default"])
    font.set_variation_by_axes(vals)
    return font


def F(size, role="display", wght=None):
    key = (int(size), role, wght)
    if key not in _fonts:
        meta = FONTS.get(role) or FONTS["display"]
        f = ImageFont.truetype(str(WS / "brand/sokinl" / meta["file"]), int(size))
        try:
            f = _variations(f, wght or meta.get("weight", 700))
        except Exception:  # font tĩnh thì bỏ qua trục biến thiên
            pass
        _fonts[key] = f
    return _fonts[key]


def rgb(name):
    v = C[name].lstrip("#")
    return tuple(int(v[i:i + 2], 16) for i in (0, 2, 4))


def rgba(name, a=255):
    return rgb(name) + (int(a),)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lerp(a, b, p):
    return a + (b - a) * p


def ease_out(p):
    p = clamp(p)
    return 1 - (1 - p) ** 3


def ease_in(p):
    p = clamp(p)
    return p * p


def pop_scale(dt, dur=0.30):
    """Vào hơi quá đà rồi lùi: 0 → 1.10 → 1.0."""
    if dt < 0:
        return 0.0
    p = dt / dur
    if p >= 1:
        return 1.0
    if p < 0.55:
        return ease_out(p / 0.55) * 1.10
    return 1.10 - 0.10 * ease_out((p - 0.55) / 0.45)


def fit_size(txt, max_w, start, role="display", step=2, floor=18, wght=None):
    s = int(start)
    while s > floor:
        if F(s, role, wght).getlength(txt) <= max_w:
            return F(s, role, wght)
        s -= step
    return F(floor, role, wght)


def wrap(txt, font, maxw):
    out, cur = [], ""
    for word in txt.split():
        t = (cur + " " + word).strip()
        if font.getlength(t) <= maxw:
            cur = t
        else:
            if cur:
                out.append(cur)
            cur = word
    if cur:
        out.append(cur)
    return out


def text(img, xy, s, font, fill, anchor="lm", stroke=0, stroke_fill=(0, 0, 0, 170)):
    ImageDraw.Draw(img).text(xy, s, font=font, fill=fill, anchor=anchor,
                             stroke_width=stroke, stroke_fill=stroke_fill)


def glow_text(s, font, core, glow_name="sky", anchor="mm", weight=1.0, stroke=0,
              stroke_fill=(0, 0, 0, 180), pad=110):
    """Trả layer RGBA: lõi sáng + quầng 3 lớp (blur 8/24/48) theo brand motion.glow."""
    b = font.getbbox(s)
    w = int(font.getlength(s)) + pad * 2
    h = int(b[3] - b[1]) + pad * 2 + int(font.size * 0.5)
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cxy = (w / 2, h / 2)
    for blur, alpha in ((48, 70), (24, 95), (8, 130)):
        g = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(g).text(cxy, s, font=font, fill=rgba(glow_name, int(alpha * weight)),
                               anchor=anchor, stroke_width=0)
        lay = Image.alpha_composite(lay, g.filter(ImageFilter.GaussianBlur(blur)))
    ImageDraw.Draw(lay).text(cxy, s, font=font, fill=core, anchor=anchor,
                             stroke_width=int(stroke), stroke_fill=stroke_fill)
    return lay


def paste_center(img, lay, cx, cy, scale=1.0, alpha=1.0):
    if scale <= 0.01 or alpha <= 0.01:
        return
    if scale != 1.0:
        lay = lay.resize((max(2, int(lay.width * scale)), max(2, int(lay.height * scale))),
                         Image.LANCZOS)
    if alpha < 1:
        lay = lay.copy()
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * alpha)))
    img.alpha_composite(lay, (int(cx - lay.width / 2), int(cy - lay.height / 2)))


def round_mask(size, radius):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1],
                                        radius=radius, fill=255)
    return m


def cover(im, w, h, top_bias=0.5):
    """Cắt phủ kín khung w×h (không méo), giữ tâm theo top_bias (0 = mép trên)."""
    k = max(w / im.width, h / im.height)
    nw, nh = max(w, int(round(im.width * k))), max(h, int(round(im.height * k)))
    im = im.resize((nw, nh), Image.LANCZOS)
    x0, y0 = (nw - w) // 2, int((nh - h) * top_bias)
    return im.crop((x0, y0, x0 + w, y0 + h))


def make_photo(src, w, h, radius=65, top_bias=0.5):
    im = cover(src.convert("RGBA"), w, h, top_bias)
    im.putalpha(round_mask((w, h), radius))
    return im


def soft_shadow(w, h, radius, blur=26, alpha=110, dy=18):
    pad = blur * 2
    lay = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    ImageDraw.Draw(lay).rounded_rectangle([pad, pad + dy, pad + w, pad + dy + h],
                                          radius=radius, fill=(0, 0, 0, alpha))
    return lay.filter(ImageFilter.GaussianBlur(blur))


def draw_photo(img, photo, x, y, radius=65, shadow=True):
    if shadow:
        sh = soft_shadow(photo.width, photo.height, radius)
        img.alpha_composite(sh, (x - (sh.width - photo.width) // 2,
                                 y - (sh.height - photo.height) // 2))
    img.alpha_composite(photo, (x, y))
