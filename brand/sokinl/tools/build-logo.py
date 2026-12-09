#!/usr/bin/env python3
"""Tách logo-goc.webp (nền trắng) thành PNG trong suốt.

Cách làm: nền trắng + bóng mờ -> alpha 0; cạnh anti-alias -> alpha mềm + gỡ nền trắng
(unpremultiply) để không còn quầng trắng trên nền tối. Không vẽ lại logo.

Chạy: .venv-vfx/bin/python brand/sokinl/tools/build-logo.py
"""
import numpy as np
from PIL import Image
from pathlib import Path

B = Path(__file__).resolve().parents[1]
SRC = B / "logo-goc.webp"
RUN = Path(__file__).resolve().parents[3] / ".agents/runs/brand-sokinl/preview"

# hộp bao nội dung thật của logo gốc (đo bằng mắt trên ảnh 1536×1024); ngoài các hộp này là bóng đổ
BOXES = [
    (95, 220, 625, 716),    # dải S + 4 ô pixel
    (630, 265, 1460, 490),  # chữ SoKinL
    (630, 490, 1460, 605),  # chữ Studio
    (655, 600, 1430, 704),  # tagline
]


def smoothstep(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def load_alpha():
    im = Image.open(SRC).convert("RGB")
    rgb = np.asarray(im).astype(np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(2), rgb.min(2)
    v = mx / 255.0
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    # khoảng cách Chebyshev tới trắng
    d = (255.0 - mn) / 255.0
    alpha = smoothstep(d, 0.035, 0.14)
    # bóng mờ dưới chữ S: sáng, ít bão hoà, hơi xanh -> bỏ hẳn
    shadow = (s < 0.30) & (v > 0.80) & (b >= r)
    alpha[shadow] = 0.0
    # bóng đổ của cả logo (dải mờ dưới chân) nằm ngoài các hộp nội dung -> bỏ
    keep = np.zeros_like(alpha, dtype=bool)
    for x0, y0, x1, y1 in BOXES:
        keep[y0:y1, x0:x1] = True
    alpha[~keep] = 0.0
    return rgb, alpha


def unpremultiply(rgb, alpha):
    a = np.clip(alpha, 1e-4, 1.0)[..., None]
    out = 255.0 - (255.0 - rgb) / a
    out = np.where(alpha[..., None] < 0.004, 0, out)
    return np.clip(out, 0, 255)


def to_png(rgb, alpha, path):
    arr = np.dstack([rgb, alpha * 255.0]).astype(np.uint8)
    Image.fromarray(arr, "RGBA").save(path, optimize=True)


def bbox(alpha, thresh=0.12, x0=0, x1=None):
    m = alpha > thresh
    m[:, :x0] = False
    if x1 is not None:
        m[:, x1:] = False
    ys, xs = np.where(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def main():
    RUN.mkdir(parents=True, exist_ok=True)
    rgb, alpha = load_alpha()
    clean = unpremultiply(rgb, alpha)

    # 1) logo đầy đủ: cắt sát nội dung + lề 3%, phóng 2048 px ngang (Lanczos)
    x0, y0, x1, y1 = bbox(alpha)
    pad = int(0.03 * max(x1 - x0, y1 - y0))
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(alpha.shape[1], x1 + pad), min(alpha.shape[0], y1 + pad)
    full = to_rgba(clean, alpha)[y0:y1, x0:x1]
    fw = 2048
    fh = round(full.shape[0] * fw / full.shape[1])
    Image.fromarray(full, "RGBA").resize((fw, fh), Image.LANCZOS).save(B / "logo-full.png", optimize=True)

    # 2) icon: chữ S + 4 ô pixel (nửa trái), cắt vuông
    ix0, iy0, ix1, iy1 = bbox(alpha, x1=622)
    side = max(ix1 - ix0, iy1 - iy0)
    cx, cy = (ix0 + ix1) // 2, (iy0 + iy1) // 2
    half = int(side * 0.53)  # lề ~6%
    sx0, sy0 = max(0, cx - half), max(0, cy - half)
    sx1, sy1 = min(alpha.shape[1], cx + half), min(alpha.shape[0], cy + half)
    icon = to_rgba(clean, alpha)[sy0:sy1, sx0:sx1]
    Image.fromarray(icon, "RGBA").resize((1024, 1024), Image.LANCZOS).save(B / "logo-icon.png", optimize=True)

    # 3) icon một màu trắng (giữ nguyên alpha)
    a = np.asarray(Image.open(B / "logo-icon.png"))
    white = np.full_like(a, 255)
    white[..., 3] = a[..., 3]
    Image.fromarray(white, "RGBA").save(B / "logo-icon-white.png", optimize=True)

    print("full", (fw, fh), "icon bbox", (ix0, iy0, ix1, iy1), "side", side)

    # preview để tự soi: icon trên 3 nền
    for name, bg in (("trang", (255, 255, 255)), ("toi", (10, 16, 48)), ("xam", (120, 135, 160))):
        canvas = Image.new("RGB", (1400, 620), bg)
        ic = Image.open(B / "logo-full.png").convert("RGBA")
        ic = ic.resize((1300, round(ic.height * 1300 / ic.width)), Image.LANCZOS)
        canvas.paste(ic, (50, 40), ic)
        canvas.save(RUN / f"logo-tren-{name}.png")


def to_rgba(rgb, alpha):
    return np.dstack([rgb, alpha * 255.0]).astype(np.uint8)


if __name__ == "__main__":
    main()
