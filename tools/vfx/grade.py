#!/usr/bin/env python3
"""Grade kiểu Leica Classic (Xiaomi Leica) + xuất LUT .cube 33^3.

Đặc trưng lấy từ ảnh mẫu SAU/TRƯỚC (frame f0051) và đặc tính công bố của Leica Classic:
- midtone sáng hơn, black point nâng nhẹ (film), highlight roll-off mềm
- green ngả vàng và giảm bão hoà, red ngả cam, da ấm
- shadow hơi lạnh, tương phản vi mô cao
Dùng: python grade.py --cube out.cube
"""
import sys
import numpy as np


def _s_curve(x, strength=0.85, pivot=0.46):
    # nén hai đầu, tăng tương phản vùng giữa
    return np.clip(pivot + (x - pivot) * strength * 1.0
                   + (x - pivot) ** 3 * (1 - strength) * 2.2, 0, 1)


def grade(rgb):
    """rgb: float32 [0,1] shape (...,3) -> graded float32."""
    x = np.clip(rgb, 0, 1).astype(np.float32)
    lum = x @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)

    # 1. curve: nâng midtone, hạ black point nhẹ, roll-off highlight
    y = _s_curve(x, 0.92, 0.46)
    y = y * 0.968 + 0.008

    # 2. tách tông theo độ sáng: shadow lạnh, highlight ấm
    warm = np.clip((lum - 0.45) / 0.35, 0, 1)[..., None]
    cool = np.clip((0.42 - lum) / 0.35, 0, 1)[..., None]
    y = y + warm * np.array([0.024, 0.009, -0.014], dtype=np.float32)
    y = y + cool * np.array([-0.012, 0.000, 0.014], dtype=np.float32)

    # 3. red ngả cam, green ngả vàng + giảm bão hoà, blue giữ
    r, g, b = y[..., 0], y[..., 1], y[..., 2]
    hue_w = np.clip(1.0 - np.abs(r - g) * 4.0, 0, 1)          # vùng đỏ/cam
    y[..., 1] = g * (1 - 0.06 * hue_w) + 0.03 * hue_w
    green_dom = np.clip((g - np.maximum(r, b)) * 3.0, 0, 1)
    y[..., 1] = y[..., 1] - green_dom * 0.055                 # green bớt rực
    y[..., 0] = y[..., 0] + green_dom * 0.030                  # green ngả vàng

    # 4. saturation tổng 0.92, giữ da
    l = (y @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32))[..., None]
    y = l + (y - l) * 0.92

    return np.clip(y, 0, 1)


def write_cube(path, size=33):
    grid = np.linspace(0, 1, size, dtype=np.float32)
    r, g, b = np.meshgrid(grid, grid, grid, indexing="ij")
    pts = np.stack([r, g, b], axis=-1).reshape(-1, 3)
    out = grade(pts)
    with open(path, "w") as f:
        f.write("TITLE \"leica-classic-xiaomi\"\n")
        f.write(f"LUT_3D_SIZE {size}\n")
        f.write("DOMAIN_MIN 0 0 0\nDOMAIN_MAX 1 1 1\n")
        for p in out:
            f.write(f"{p[0]:.6f} {p[1]:.6f} {p[2]:.6f}\n")
    print("cube", path, size ** 3, "entries")


if __name__ == "__main__":
    if "--cube" in sys.argv:
        write_cube(sys.argv[sys.argv.index("--cube") + 1])
