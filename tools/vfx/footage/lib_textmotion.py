#!/usr/bin/env python3
"""Phụ trợ nhóm C (chữ chuyển động): mốc cằm/vai theo mask, viên thuốc, con dấu
vân mực, rung khung. Không đọc id sự kiện, không trỏ thư mục job.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from lib_brand import F, H, W, clamp, rgba
from lib_layers import mask_of

WHITE = (255, 255, 255, 255)
PERSIMMON = (255, 92, 52, 255)
BLUE = rgba("blue")
SKY = rgba("sky")
SPARK = rgba("spark")
INK = rgba("ink")
SLATE = rgba("slate")

_cache = {}


def band(ctx):
    """(y cằm, y vai) đo từ mask khung hiện tại, làm tròn 6 khung cho khỏi giật.

    Cằm = hàng hẹp nhất giữa vùng đầu và vai (cổ); vai = hàng đầu tiên sau cổ
    rộng gấp 1,25 lần cổ. Footage quay sát nên đây là mốc duy nhất đáng tin.
    """
    key = ctx["i"] // 6
    if key in _cache:
        return _cache[key]
    m = mask_of(ctx)
    if m is None:
        out = (1120, 1300)
    else:
        a = np.asarray(m.resize((W // 8, H // 8), Image.BILINEAR))
        r = (a > 40).sum(axis=1) * 8
        rows = np.nonzero(r > 72)[0]
        top = int(rows[0]) if len(rows) else 20
        lo, hi = int(H * 0.42) // 8, int(H * 0.78) // 8
        neck = lo + int(np.argmin(r[lo:hi]))
        wide = np.nonzero(r[neck:] > 1.25 * max(1.0, r[neck]))[0]
        sh = neck + int(wide[0]) if len(wide) else neck + 12
        out = (min(H - 260, neck * 8 + 16), min(H - 120, sh * 8))
    _cache[key] = out
    return out


def ease_io(p):
    p = clamp(p)
    return p * p * (3 - 2 * p)


def back_out(p, k=1.7):
    p = clamp(p)
    return 1 + (k + 1) * (p - 1) ** 3 + k * (p - 1) ** 2


def text_layer(txt, font, fill=WHITE, stroke=0, stroke_fill=(6, 9, 20, 220), pad=6):
    """Lớp chữ ôm sát chữ (rộng theo getlength, cao 1,45 cỡ), tâm chữ ở giữa lớp."""
    w = int(font.getlength(txt)) + 2 * (pad + stroke)
    h = int(font.size * 1.45) + 2 * (pad + stroke)
    lay = Image.new("RGBA", (max(2, w), max(2, h)), (0, 0, 0, 0))
    ImageDraw.Draw(lay).text((w / 2, h / 2), txt, font=font, fill=fill, anchor="mm",
                             stroke_width=stroke, stroke_fill=stroke_fill)
    return lay


def pill_layer(txt, font, fill=BLUE, fg=WHITE, padx=None, pady=None):
    """Viên thuốc bo tròn quanh chữ (chữ khoá của câu mở)."""
    padx = int(font.size * 0.40) if padx is None else padx
    pady = int(font.size * 0.20) if pady is None else pady
    tw = int(font.getlength(txt))
    asc, desc = font.getmetrics()
    w, h = tw + 2 * padx, asc + desc + 2 * pady
    lay = Image.new("RGBA", (max(2, w), max(2, h)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=h // 2, fill=fill)
    d.text((w / 2, h / 2 - int(font.size * 0.04)), txt, font=font, fill=fg, anchor="mm")
    return lay


def stamp_layer(txt, font, color=PERSIMMON, rot=-7.0, padx=44, pady=26):
    """Con dấu: khung viền đôi + vân mực loang tự vẽ (nhiễu 2 tầng), nghiêng rot."""
    tw = int(font.getlength(txt))
    asc, desc = font.getmetrics()
    w, h = tw + 2 * padx, asc + desc + 2 * pady
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([1, 1, w - 2, h - 2], radius=20, outline=color, width=11)
    d.rounded_rectangle([16, 16, w - 17, h - 17], radius=12, outline=color, width=4)
    d.text((w / 2, h / 2 - 2), txt, font=font, fill=color, anchor="mm")
    rng = np.random.default_rng(13)
    n = rng.random((h // 4 + 2, w // 4 + 2)).astype(np.float32)
    n = np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC),
                   dtype=np.float32) / 255.0
    blot = rng.random((5, 4)).astype(np.float32)
    blot = np.asarray(Image.fromarray((blot * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC),
                      dtype=np.float32) / 255.0
    a = np.asarray(lay.getchannel("A"), dtype=np.float32) / 255.0
    holes = np.clip((n - 0.24) * 3.4, 0.0, 1.0)
    a *= (0.58 + 0.42 * holes) * (0.74 + 0.26 * blot)
    lay.putalpha(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)))
    return lay.rotate(rot, resample=Image.BICUBIC, expand=True)


def drop(lay, blur=14, alpha=120, dy=10):
    """Bóng đổ mềm dưới lớp; trả lớp đã nới viền, tâm giữ nguyên."""
    p = blur * 2
    sh = Image.new("RGBA", (lay.width + 2 * p, lay.height + 2 * p + dy), (0, 0, 0, 0))
    ink = Image.new("RGBA", lay.size, (6, 9, 20, alpha))
    sh.paste(ink, (p, p + dy), lay.getchannel("A"))
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    sh.alpha_composite(lay, (p, p))
    return sh


def shake(img, dx, dy, zoom=1.03):
    """Rung khung thật: phóng 3% quanh tâm rồi dịch dx/dy (không lộ mép đen)."""
    z = zoom
    m = (1 / z, 0, W / 2 - W / (2 * z) - dx, 0, 1 / z, H / 2 - H / (2 * z) - dy)
    cp = img.transform(img.size, Image.AFFINE, m, resample=Image.BICUBIC)
    img.paste(cp)


def title_card(ev, size=150):
    """Tấm paper toàn khung + lớp chữ; trả 2 lớp rời để trượt vào/ra và hiện chữ sau."""
    lines = [str(s) for s in ev["lines"]][:2]
    font = F(size, "display", 800)
    while max(font.getlength(s) for s in lines) > 780 and font.size > 92:
        font = F(font.size - 4, "display", 800)
    card = Image.new("RGBA", (W, H), rgba("paper"))
    veil = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    v = ImageDraw.Draw(veil)
    v.ellipse([W - 640, 1160, W + 320, 2120], fill=rgba("sky", 26))
    v.ellipse([-280, 1500, 300, 2080], fill=rgba("blue", 14))
    card.alpha_composite(veil)
    d = ImageDraw.Draw(card)
    d.rounded_rectangle([26, 26, W - 27, H - 27], radius=36, outline=rgba("light"), width=3)
    d.rectangle([W - 44, 0, W, H], fill=rgba("blue"))
    d.rectangle([W - 54, 0, W - 44, H], fill=rgba("sky"))
    cy0 = 900 - (len(lines) - 1) * 92
    txt = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    t = ImageDraw.Draw(txt)
    top = cy0 - font.size * 0.55
    t.rectangle([84, int(top), 100, int(top + font.size * 1.2)], fill=rgba("blue"))
    for k, s in enumerate(lines):
        t.text((140, cy0 + k * 186), s, font=font, fill=rgba("ink"), anchor="lm")
    sy = cy0 + (len(lines) - 1) * 186 + 138
    t.rectangle([140, sy - 8, 156, sy + 8], fill=rgba("spark"))
    t.text((176, sy), str(ev.get("sub") or "SoKinL Studio"), font=F(40, "body", 600),
           fill=rgba("slate"), anchor="lm")
    return {"card": card, "txt": txt, "lines": lines, "font": font, "cy0": cy0}
