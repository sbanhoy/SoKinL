#!/usr/bin/env python3
"""Chuyển cảnh dùng chung: vào/ra thẻ (trượt ngang khi hai thẻ nối tiếp) + pixel wipe.

`enter`/`leave` trả độ dời và độ mờ của lớp thẻ; `wipe` phủ ô vuông motif SoKinL
theo brand motion.transition (không chớp trắng). Không khai báo id sự kiện nào.
"""
from PIL import Image, ImageDraw

from lib_brand import H, W, clamp, ease_out, rgba

CELL = 90
NX, NY = 12, 22
COLORS = ("blue", "blue", "sky", "blue", "violet", "blue", "sky")
SLIDE = 520
GAP = 0.6


def _tiles():
    out = []
    for gy in range(NY):
        for gx in range(NX):
            d = gx / max(1, NX - 1) * 0.55 + gy / max(1, NY - 1) * 0.45
            out.append((gx, gy, d, COLORS[(gx * 5 + gy * 3) % len(COLORS)]))
    return out


TILES = _tiles()


def wipe(img, p, feather=0.45):
    """p 0..1 = độ phủ (0 = trơn, 1 = kín khung)."""
    p = clamp(p)
    if p <= 0.001:
        return img
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for gx, gy, delay, col in TILES:
        local = clamp((p - delay * (1 - feather)) / feather)
        if local <= 0:
            continue
        s = ease_out(local) * CELL
        if s < 1:
            continue
        x0 = gx * CELL + (CELL - s) / 2
        y0 = gy * CELL + (CELL - s) / 2
        d.rectangle([x0, y0, x0 + s - 0.5, y0 + s - 0.5], fill=rgba(col, 255))
    return Image.alpha_composite(img, layer)


def _cards(plan):
    return sorted((e for e in plan["events"] if e["type"] in ("the_pip", "the_qr")),
                  key=lambda e: e["t0"])


def enter(ev, t, plan):
    """Độ dời/mờ lúc thẻ hiện. Thẻ nối tiếp thẻ trước < 0,6 s thì trượt ngang."""
    k = ease_out(clamp((t - ev["t0"]) / 0.42))
    cards = _cards(plan)
    prev = next((c for c in cards if c["t1"] <= ev["t0"] + 0.001), None)
    if prev is not None and ev["t0"] - prev["t1"] < GAP:
        return int(SLIDE * (1 - k)), 0, k
    if ev["type"] == "the_qr":
        return 0, int(170 * (1 - k)), k
    return 0, int(50 * (1 - k)), k


def leave(ev, t, plan):
    """Thẻ rời đi: nếu thẻ kế tiếp nối trong 0,6 s thì trượt sang trái ở cuối."""
    cards = _cards(plan)
    nxt = next((c for c in cards if c["t0"] >= ev["t1"] - 0.001), None)
    if nxt is None or nxt["t0"] - ev["t1"] >= GAP:
        return 0, 0
    p = ease_out(clamp((t - (ev["t1"] - 0.24)) / 0.24))
    return -int(SLIDE * p), 0
