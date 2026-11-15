#!/usr/bin/env python3
"""Phụ trợ nhóm C (chữ chuyển động) theo SoKinL Minimal: mốc cằm/vai đo từ mask,
viên thuốc bóng mềm, con dấu vân mực tinh, tìm chỗ trống trên người, dán cả cảnh
có phóng/mờ. Không đọc id sự kiện, không trỏ thư mục job.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import lib_style as S
from lib_brand import F, H, W, clamp, rgba
from lib_layers import mask_of

WHITE = (255, 255, 255, 255)
PAPER = (248, 250, 252, 255)
PERSIMMON = (206, 58, 28, 255)          # persimmon đậm, mực in
BLUE = rgba("blue")
SPARK = rgba("spark")
SLATE = rgba("slate")
INK = rgba("ink")

_cache = {}
_spots = {}


def band(ctx):
    """(y cằm, y vai) đo từ mask khung hiện tại, làm tròn 6 khung cho khỏi giật."""
    key = ctx["i"] // 6
    if key in _cache:
        return _cache[key]
    m = mask_of(ctx)
    if m is None:
        out = (1120, 1300)
    else:
        a = np.asarray(m.resize((W // 8, H // 8), Image.BILINEAR))
        r = (a > 40).sum(axis=1) * 8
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


def ease_expo(p):
    return S.ease_expo(p)


def text_layer(txt, font, fill=WHITE, stroke=0, stroke_fill=(6, 9, 20, 210), pad=8,
               shadow=0):
    """Lớp chữ ôm sát chữ (tâm chữ ở giữa lớp), có bóng mềm tuỳ chọn."""
    w = int(font.getlength(txt)) + 2 * (pad + stroke)
    h = int(font.size * 1.42) + 2 * (pad + stroke)
    sp = shadow * 2
    lay = Image.new("RGBA", (max(2, w + 2 * sp), max(2, h + 2 * sp)), (0, 0, 0, 0))
    cxy = (lay.width / 2, lay.height / 2)
    if shadow:
        sh = Image.new("RGBA", lay.size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((cxy[0], cxy[1] + shadow * 0.7), txt, font=font,
                                fill=(8, 12, 26, 130), anchor="mm",
                                stroke_width=stroke + max(1, shadow // 3),
                                stroke_fill=(8, 12, 26, 115))
        lay = sh.filter(ImageFilter.GaussianBlur(shadow))
    ImageDraw.Draw(lay).text(cxy, txt, font=font, fill=fill, anchor="mm",
                             stroke_width=stroke, stroke_fill=stroke_fill)
    return lay


def pill_layer(txt, font, fill=BLUE, fg=WHITE):
    """Viên thuốc bo tròn có bóng mềm 2 lớp (bóng của lib_style.card)."""
    padx, pady = int(font.size * 0.38), int(font.size * 0.12)
    asc, desc = font.getmetrics()
    w = int(font.getlength(txt)) + 2 * padx
    h = asc + desc + 2 * pady
    lay = S.card(w, h, r=h // 2, fill=fill, hair=False)
    ImageDraw.Draw(lay).text((S.PAD + w / 2, S.PAD + h / 2 - font.size * 0.03), txt,
                             font=font, fill=fg, anchor="mm")
    return lay


def stamp_layer(txt, font, color=PERSIMMON, rot=-6.0, padx=52, pady=30):
    """Con dấu tinh: viền đôi mảnh, vân mực nhẹ, bóng mềm + quầng giấy mờ."""
    tw = int(font.getlength(txt))
    asc, desc = font.getmetrics()
    w, h = tw + 2 * padx, asc + desc + 2 * pady
    body = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(body)
    d.rounded_rectangle([1, 1, w - 2, h - 2], radius=18, outline=color, width=5)
    d.rounded_rectangle([13, 13, w - 14, h - 14], radius=11, outline=color, width=2)
    d.text((w / 2, h / 2 - 2), txt, font=font, fill=color, anchor="mm")
    rng = np.random.default_rng(7)
    n = rng.random((h // 6 + 2, w // 6 + 2)).astype(np.float32)
    n = np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC),
                   dtype=np.float32) / 255.0
    a = np.asarray(body.getchannel("A"), dtype=np.float32) / 255.0
    a *= 0.80 + 0.20 * n
    body.putalpha(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)))
    p = 48
    lay = Image.new("RGBA", (w + 2 * p, h + 2 * p), (0, 0, 0, 0))
    sh = Image.new("RGBA", lay.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([p, p + 10, p + w, p + h + 10], radius=18,
                                         fill=(8, 12, 26, 115))
    lay = sh.filter(ImageFilter.GaussianBlur(18))
    lay.alpha_composite(body, (p, p))
    return lay.rotate(rot, resample=Image.BICUBIC, expand=True)


def spot(ctx, w, h, y0=1150, y1=1330):
    """Tâm vùng ít mask người nhất trong dải ngực/hai bên (cache theo sự kiện)."""
    key = ("spot", ctx["ev"]["id"], int(w), int(h))
    if key in _spots:
        return _spots[key]
    cx, cy = W / 2, (y0 + y1) / 2.0
    m = mask_of(ctx)
    if m is not None:
        a = np.asarray(m.resize((W // 6, H // 6), Image.BILINEAR)) > 40
        best = None
        for y in range(int(y0), max(int(y0) + 1, int(y1) - int(h)), 20):
            for x in range(60, min(W - 60, 1020) - int(w) + 1, 20):
                c = float(a[y // 6:(y + int(h)) // 6, x // 6:(x + int(w)) // 6].mean())
                score = c + 0.05 * abs((x + w / 2) - W / 2) / W
                if best is None or score < best[0]:
                    best = (score, x + w / 2, y + h / 2)
        if best:
            cx, cy = best[1], best[2]
    _spots[key] = (int(cx), int(cy))
    return _spots[key]


def scene_paste(img, sc, scale=1.0, blur=0.0, alpha=1.0):
    """Dán cả cảnh W×H lên khung, phóng/thu quanh tâm + mờ + alpha."""
    if alpha <= 0.01:
        return
    out = S.apply_ent(sc, scale, blur, alpha)
    img.alpha_composite(out, ((W - out.width) // 2, (H - out.height) // 2))


def shake(img, dx, dy, zoom=1.025):
    """Rung khung thật: phóng nhẹ quanh tâm rồi dịch dx/dy (không lộ mép)."""
    z = zoom
    m = (1 / z, 0, W / 2 - W / (2 * z) - dx, 0, 1 / z, H / 2 - H / (2 * z) - dy)
    cp = img.transform(img.size, Image.AFFINE, m, resample=Image.BICUBIC)
    img.paste(cp)


def text_box(name, x, y, w, h, kind="text"):
    """Hộp layout chuẩn cho lớp chữ phía trước."""
    return {"name": name, "x": int(x), "y": int(y), "w": int(w), "h": int(h),
            "layer": "front", "kind": kind}


def fit_row(words, key, maxw=952, size0=76):
    """Một hàng chữ vừa `maxw`; từ khoá cộng đệm viên thuốc."""
    size = size0
    while size > 50:
        font, gap, items, tot = F(size, "display", 800), int(size * 0.36), [], 0
        for wd in words:
            isk = wd.casefold() == key.casefold()
            items.append({"wd": wd, "key": isk, "w": int(font.getlength(wd))
                          + (int(size * 0.76) if isk else 0)})
            tot += items[-1]["w"]
        tot += gap * (len(words) - 1)
        if tot <= maxw:
            return font, gap, items, tot
        size -= 4
    return font, gap, items, tot


def fit_lines(lines, maxw=840, size0=148, floor=96):
    """Cỡ chữ vừa `maxw`, chiều cao dòng và tâm dòng đầu cho thẻ tiêu đề."""
    font = F(size0, "display", 800)
    while max(font.getlength(s) for s in lines) > maxw and font.size > floor:
        font = F(font.size - 4, "display", 800)
    lh = int(font.size * 1.14)
    return font, lh, 880 - (len(lines) - 1) * lh / 2.0

def title_base():
    """Nền thẻ tiêu đề 04: xám sáng, quầng nhẹ, đường kẻ tóc, motif 4 ô vuông."""
    top, bot = np.array([248, 250, 253]), np.array([231, 237, 244])
    ramp = (top + (bot - top) * np.linspace(0, 1, H)[:, None]).astype(np.uint8)
    base = Image.fromarray(np.repeat(ramp[:, None, :], W, axis=1)).convert("RGBA")
    d = ImageDraw.Draw(base)
    d.line([(104, 158), (820, 158)], fill=S.HAIR, width=2)
    return base
