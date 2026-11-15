#!/usr/bin/env python3
"""Lớp chữ dùng chung: glow + bbox mực, cắt theo mask người, mốc đầu/vai theo khung.

Không trỏ thư mục job; mọi mốc lấy từ mask của khung hiện tại trong `ctx`.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from lib_brand import H, W, clamp, glow_text, rgba

WHITE = (255, 255, 255, 255)
SPARK = rgba("spark")
_shape_cache = {}


def mask_of(ctx):
    return ctx["mask"](ctx["i"])


def anchors(ctx):
    """Mốc đầu/vai (px khung 1080x1920) đo từ mask khung hiện tại, làm tròn 6 khung."""
    key = ctx["i"] // 6
    if key in _shape_cache:
        return _shape_cache[key]
    m = mask_of(ctx)
    if m is None:
        out = {"top": int(H * 0.23), "shoulder": int(H * 0.66), "head_w": int(W * 0.24)}
    else:
        a = np.asarray(m.resize((W // 8, H // 8), Image.BILINEAR))
        r8 = (a > 40).sum(axis=1)
        nz = np.nonzero(r8 > 1)[0]
        t8 = int(nz[0]) if len(nz) else int(H * 0.23) // 8
        band = r8[t8 + 6:t8 + 20]
        head_w = float(np.median(band)) if len(band) else 24.0
        sh8 = H // 8 - 1
        for y in range(t8 + 10, H // 8):
            if r8[y] >= max(1.6 * head_w, (W // 8) * 0.33):
                sh8 = y
                break
        out = {"top": min(H - 400, t8 * 8), "shoulder": min(H - 160, sh8 * 8),
               "head_w": int(head_w * 8)}
    _shape_cache[key] = out
    return out


def ink(txt, font, size, stroke):
    m = Image.new("RGBA", size, (0, 0, 0, 0))
    ImageDraw.Draw(m).text((size[0] / 2, size[1] / 2), txt, font=font,
                           fill=(255, 255, 255, 255), anchor="mm",
                           stroke_width=stroke, stroke_fill=(255, 255, 255, 255))
    return m


def piece(txt, font, core, weight, stroke, rot=0, glow="sky"):
    g = glow_text(txt, font, core, glow, weight=weight, stroke=stroke)
    c = ink(txt, font, g.size, stroke)
    if rot:
        g = g.rotate(rot, resample=Image.BICUBIC, expand=True)
        c = c.rotate(rot, resample=Image.BICUBIC, expand=True)
    return g, c.getchannel("A").getbbox()


def box(lay, ink_box, cx, cy, name, layer="behind"):
    return {"name": name, "x": int(round(cx - lay.width / 2)) + ink_box[0],
            "y": int(round(cy - lay.height / 2)) + ink_box[1],
            "w": ink_box[2] - ink_box[0], "h": ink_box[3] - ink_box[1], "layer": layer}


def cut(img, ctx):
    """Dán lại người của khung gốc lên chữ để chữ thật sự nằm sau đầu/vai."""
    m = mask_of(ctx)
    if m is None:
        return
    c = ctx["graded_frame"].convert("RGBA").copy()
    c.putalpha(m)
    img.paste(c, (0, 0), c)


def blur(lay, r):
    return lay.filter(ImageFilter.GaussianBlur(r)) if r > 0.4 else lay


def smooth(p):
    p = clamp(p)
    return p * p * (3 - 2 * p)
