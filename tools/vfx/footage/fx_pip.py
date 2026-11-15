#!/usr/bin/env python3
"""PiP tròn góc trên phải: cắt footage quanh đầu, viền sky mảnh + quầng nhẹ.

Khung cắt lấy từ mask của khung giữa sự kiện: đỉnh đầu, bề ngang đầu. Hai thẻ nối
tiếp (< 0,6 s) dùng chung một khung cắt để hình trong tròn không nhảy.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from lib_brand import FPS, H, W, clamp

PIP = {"cx": 830, "cy": 360, "r": 180}
_SQ = {}


def _start_ids(plan):
    cards = sorted((e for e in plan["events"] if e["type"] in ("the_pip", "the_qr")),
                   key=lambda e: e["t0"])
    start = {}
    for k, c in enumerate(cards):
        prev = cards[k - 1] if k else None
        near = prev is not None and 0 <= c["t0"] - prev["t1"] < 0.6
        start[c["id"]] = start[prev["id"]] if near else c["id"]
    return start, cards


def _square(ev, ctx):
    plan = ctx["plan"]
    start, cards = _start_ids(plan)
    gid = start[ev["id"]]
    if gid in _SQ:
        return _SQ[gid]
    first = next(c for c in cards if c["id"] == gid)
    i = int(round((first["t0"] + first["t1"]) / 2 * FPS))
    m = ctx["mask"](i)
    if m is None:
        side = 760
        sq = (int(W / 2 - side / 2), int(H * 0.18), int(W / 2 + side / 2),
              int(H * 0.18) + side)
        _SQ[gid] = sq
        return sq
    a = np.asarray(m.resize((W // 8, H // 8), Image.BILINEAR))
    rows = (a > 40).sum(axis=1)
    nz = np.nonzero(rows > 1)[0]
    top8 = int(nz[0]) if len(nz) else int(H * 0.23) // 8
    band = rows[top8 + 22:top8 + 32]
    head = float(np.median(band)) if len(band) else W // 8 * 0.25
    cols = np.nonzero((a[top8 + 22:top8 + 32] > 40).any(axis=0))[0]
    if len(cols):
        cx = (cols.min() + cols.max()) / 2 * 8
    else:
        cx = W / 2
    side = min(980.0, max(480.0, head * 8 * 1.7))
    sx = clamp(cx - side / 2, 0, W - side)
    sy = clamp(top8 * 8 - 0.02 * side, 0, H - side)
    sq = (int(sx), int(sy), int(sx + side), int(sy + side))
    _SQ[gid] = sq
    return sq


def draw(img, base, ev, ctx):
    sq = _square(ev, ctx)
    d = 2 * PIP["r"]
    x, y = PIP["cx"] - PIP["r"], PIP["cy"] - PIP["r"]
    sh = Image.new("RGBA", (d + 80, d + 80), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([40, 52, 40 + d, 52 + d], fill=(0, 0, 0, 120))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18)), (x - 40, y - 40))
    crop = base.crop(sq).resize((d, d), Image.LANCZOS).convert("RGBA")
    m = Image.new("L", (d, d), 0)
    ImageDraw.Draw(m).ellipse([0, 0, d - 1, d - 1], fill=255)
    img.paste(crop, (x, y), m)
    ring = Image.new("RGBA", (d + 40, d + 40), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse([20, 20, 20 + d, 20 + d], outline=(0, 180, 255, 210), width=5)
    img.alpha_composite(ring.filter(ImageFilter.GaussianBlur(6)), (x - 20, y - 20))
    ImageDraw.Draw(img).ellipse([x, y, x + d, y + d], outline=(0, 180, 255, 235), width=4)
    return dict(PIP)
