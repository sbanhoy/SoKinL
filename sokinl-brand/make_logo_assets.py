#!/usr/bin/env python3
"""Sinh bộ asset logo SoKinL Studio từ ảnh gốc 1536x1024 (nền trắng).

Nguồn duy nhất: assets/source/logo-sokinl-studio.png
Chạy: bash make-logo-assets.sh   (hoặc python3 make_logo_assets.py)
Không sửa ảnh gốc; mọi file đều sinh lại được.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent                  # sokinl-brand/
ASSETS = HERE / "assets"
SRC = ASSETS / "source" / "logo-sokinl-studio.png"
WEB = HERE.parent / "sokinl-ai" / "web"

# Màu lấy đúng từ ảnh gốc
NAVY = (0, 31, 133)
SLATE = (56, 82, 117)
TAG_BLUE = (0, 68, 207)
ORANGE = (254, 168, 18)
CREAM = (247, 247, 244)

# Vùng cắt đo từ ảnh gốc
BOX_MARK = (90, 220, 620, 710)
BOX_WORD = (620, 280, 1480, 500)        # SoKinL + chấm cam
BOX_STUDIO = (820, 500, 1300, 630)      # chữ Studio, bỏ 2 gạch ngang
BOX_LOCKUP = (620, 280, 1480, 730)      # đầy đủ: SoKinL / — Studio — / tagline

# Bản inverse (dùng trên nền tối trong video)
INV_MAIN = (242, 246, 255)
INV_SLATE = (198, 211, 228)


def load_rgb():
    return np.asarray(Image.open(SRC).convert("RGB")).astype(np.int16)


def region_alpha(rgb):
    """Nền trắng -> alpha 0; mực của vùng -> alpha 255, tính theo hình chiếu lên màu mực.
    Cần cách này vì chữ xám 'Studio' cách nền trắng ít hơn navy rất nhiều: nếu lấy độ đậm
    làm alpha thì chữ xám thành bán trong suốt và nhạt nhoà trên nền tối."""
    f = rgb.astype(np.float32)
    m = f.min(axis=2)
    ink = m < 250
    if not ink.any():
        return np.zeros(m.shape, np.uint8)
    # màu mực = màu trung bình của 5% pixel đậm nhất (không lấy mode: viền anti-alias gần trắng đông hơn)
    inkvals = m[ink]
    thr = np.percentile(inkvals, 5)
    dark = m <= thr
    if dark.sum() < 20:
        return np.zeros(m.shape, np.uint8)
    C = f[dark].mean(axis=0)                                                  # màu mực thật
    d = 255.0 - C
    denom = float((d * d).sum())
    if denom <= 0:
        return np.zeros(m.shape, np.uint8)
    w = 255.0 - f
    a = (w[:, :, 0] * d[0] + w[:, :, 1] * d[1] + w[:, :, 2] * d[2]) / denom
    a = a * 255.0
    # nét đặc (gần đúng màu mực) phải đục 100%, nếu không chữ sẽ bị xám khi đặt trên nền tối
    dist = np.sqrt(((f - C) ** 2).sum(axis=2))
    a[dist < 30] = 255.0
    a = a.clip(0, 255)
    a[is_orange(rgb)] = 255.0          # chấm cam giữ đục
    return a.astype(np.uint8)


def cut(box, recolor=None):
    x0, y0, x1, y1 = box
    rgb = load_rgb()[y0:y1, x0:x1]
    al = region_alpha(rgb)
    ys, xs = np.where(al > 10)
    rgb = rgb[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    al = al[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    if recolor:
        rgb = recolor(rgb, al)
    return Image.fromarray(np.dstack([rgb, al]).astype(np.uint8), "RGBA")


def is_orange(rgb):
    r, g, b = rgb[:, :, 0].astype(int), rgb[:, :, 1].astype(int), rgb[:, :, 2].astype(int)
    return (r > 150) & (g > 85) & (b < 120)


def inv_word(rgb, al):
    out = np.zeros_like(rgb)
    out[:, :] = INV_MAIN
    orange = is_orange(rgb)
    out[orange] = rgb[orange]
    return out


def inv_studio(rgb, al):
    out = np.zeros_like(rgb)
    out[:, :] = INV_SLATE
    return out


def inv_tag(rgb, al):
    out = np.zeros_like(rgb)
    out[:, :] = INV_MAIN
    return out


def hstack_baseline(left, right, gap_ratio=0.20):
    gap = round(gap_ratio * left.height)
    w = left.width + gap + right.width
    canvas = Image.new("RGBA", (w, left.height), (0, 0, 0, 0))
    canvas.paste(left, (0, 0), left)
    canvas.paste(right, (left.width + gap, left.height - right.height), right)
    return canvas


def scale_h(img, h):
    w = round(img.width * h / img.height)
    return img.resize((w, h), Image.LANCZOS)


def canvas_fit(img, w, h):
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.paste(img, ((w - img.width) // 2, (h - img.height) // 2), img)
    return out


def rounded_icon(mark, size, radius_ratio=0.22, mark_ratio=0.76, bg=(255, 255, 255, 255),
                 rounded=True):
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    if rounded:
        r = round(size * radius_ratio)
        draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=r, fill=bg)
    else:
        draw.rectangle((0, 0, size - 1, size - 1), fill=bg)
    target = round(size * mark_ratio)
    m = mark.copy()
    m.thumbnail((target, target), Image.LANCZOS)
    canvas.paste(m, ((size - m.width) // 2, (size - m.height) // 2), m)
    return canvas


def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path)
    print(f"  {path.relative_to(HERE.parent)}  {img.width}x{img.height}")


def main():
    if not SRC.exists():
        sys.exit(f"✗ thiếu ảnh gốc: {SRC}")
    ASSETS.mkdir(parents=True, exist_ok=True)
    WEB.mkdir(parents=True, exist_ok=True)

    print("→ cắt vùng")
    mark = cut(BOX_MARK)
    word = cut(BOX_WORD)
    studio = cut(BOX_STUDIO)
    lockup = cut(BOX_LOCKUP)
    word_inv = cut(BOX_WORD, inv_word)
    studio_inv = cut(BOX_STUDIO, inv_studio)

    print("→ wordmark ngang")
    wm = hstack_baseline(word, studio)
    wm_inv = hstack_baseline(word_inv, studio_inv)
    save(scale_h(wm, 96), ASSETS / "logo-wordmark.png")
    save(scale_h(wm_inv, 96), ASSETS / "logo-wordmark-inverse.png")
    save(scale_h(wm, 96), WEB / "logo-wordmark.png")

    print("→ khung 1200x307 cho kit")
    save(canvas_fit(scale_h(wm, 150), 1200, 307), ASSETS / "logo-light-bg.png")
    save(canvas_fit(scale_h(wm_inv, 150), 1200, 307), ASSETS / "logo-dark-bg.png")

    print("→ mark + watermark")
    # giữ đúng hợp đồng cũ của kit: logo-mark 449x384 (nếu đổi tỉ lệ, scene video lệch layout)
    mk = mark.copy()
    mk.thumbnail((449, 384), Image.LANCZOS)
    save(canvas_fit(mk, 449, 384), ASSETS / "logo-mark.png")
    wmk = Image.new("RGBA", mark.size, (255, 255, 255, 0))
    al = mark.split()[3]
    wmk.putalpha(al)
    wmk = wmk.crop(al.getbbox())
    wmk.thumbnail((192, 192), Image.LANCZOS)
    save(canvas_fit(wmk, 192, 192), ASSETS / "watermark.png")

    print("→ og-image")
    og = Image.new("RGBA", (1200, 630), CREAM + (255,))
    lk = scale_h(lockup, 360)
    og.paste(lk, ((1200 - lk.width) // 2, (630 - lk.height) // 2), lk)
    save(og.convert("RGB"), ASSETS / "og-image.png")
    save(og.convert("RGB"), WEB / "og-image.png")

    print("→ icon PWA")
    icon_mark = mark.copy()
    icon_mark.thumbnail((384, 384), Image.LANCZOS)
    base = canvas_fit(icon_mark, 384, 384)
    for size, name, ratio, rounded in [
        (192, "icon-192.png", 0.76, True),
        (512, "icon-512.png", 0.76, True),
        (512, "icon-maskable-512.png", 0.58, False),
        (180, "apple-touch-180.png", 0.76, False),
    ]:
        icon = rounded_icon(base, size, mark_ratio=ratio, rounded=rounded,
                            bg=CREAM + (255,) if name.startswith("apple") else (255, 255, 255, 255))
        save(icon, WEB / name)

    fav = rounded_icon(base, 512, mark_ratio=0.76)
    fav.resize((32, 32), Image.LANCZOS).save(WEB / "favicon.png")
    print("  sokinl-ai/web/favicon.png  32x32")
    fav.resize((32, 32), Image.LANCZOS).save(WEB / "favicon.ico", sizes=[(32, 32), (16, 16)])
    print("  sokinl-ai/web/favicon.ico  32x32")

    print("✓ xong bộ asset logo")


if __name__ == "__main__":
    main()
