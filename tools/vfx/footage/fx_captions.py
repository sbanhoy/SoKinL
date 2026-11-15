#!/usr/bin/env python3
"""Phụ đề karaoke: hiện từng chữ theo giọng nói, chữ đang nói tô spark + scale 1.06.

Dải chữ nằm trong y 1250–1600 (brand v1.2, Onest 700, viền tối mảnh). Chunk nào
giao với sự kiện có type trong `captions.hide_during` thì ẩn hẳn.
"""
from PIL import Image, ImageDraw

from lib_brand import F, W, clamp, rgba

CAP_WGHT = 700
Y_NORMAL = (1300, 1400)
Y_THE = (1470, 1570)
MAX_CHARS = 4


def _ranges(plan):
    hide = set((plan.get("captions") or {}).get("hide_during") or [])
    return [(e["t0"], e["t1"]) for e in plan.get("events") or [] if e["type"] in hide]


def _the_ranges(plan):
    return [(e["t0"], e["t1"]) for e in plan.get("events") or []
            if e["type"] in ("the_pip", "the_qr")]


def chunks(words, hide, cards):
    """Gom từ thành cụm ≤4 chữ, ngắt theo khoảng lặng/dấu câu; bỏ cụm bị ẩn."""
    res, cur = [], []
    for w in words:
        if cur:
            gap = w["s"] - cur[-1]["e"]
            span = w["s"] - cur[0]["s"]
            if (len(cur) >= MAX_CHARS or gap > 0.42 or span > 2.5
                    or (cur[-1]["w"][-1] in ".,?!" and len(cur) >= 2)):
                res.append(cur)
                cur = []
        cur.append(w)
        if len(cur) >= MAX_CHARS:
            res.append(cur)
            cur = []
    if cur:
        res.append(cur)
    out = []
    for c in res:
        t0 = c[0]["s"]
        t1 = max(c[-1]["e"], t0 + 0.35)
        if t1 - t0 < 0.28:
            t1 = t0 + 0.28
        mid = (t0 + t1) / 2
        if any(a - 0.02 <= t1 and t0 <= b + 0.02 for a, b in hide):
            continue
        light = any(a <= mid <= b for a, b in cards)
        y0, y1 = Y_THE if light else Y_NORMAL
        out.append({"t0": round(t0, 4), "t1": round(t1, 4), "y0": y0, "y1": y1,
                    "words": c, "light": light})
    return out


def _layer(s, font, fill, stroke):
    w = int(font.getlength(s)) + 60
    h = int(font.size * 1.9)
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(lay).text((w / 2, h / 2), s, font=font, fill=fill, anchor="mm",
                             stroke_width=stroke, stroke_fill=(8, 12, 20, 210))
    return lay


def draw(img, t, caps, style="karaoke"):
    d = ImageDraw.Draw(img)
    for c in caps:
        if not (c["t0"] <= t < c["t1"]):
            continue
        card = c["light"]
        size, gap = (52, 14) if card else (62, 16)
        f = F(size, "body", CAP_WGHT)
        ws = c["words"]
        widths = [f.getlength(w["w"]) for w in ws]
        total = sum(widths) + gap * (len(ws) - 1)
        if total > 950:
            k = 950 / total
            size = int(size * k)
            f = F(size, "body", CAP_WGHT)
            widths = [f.getlength(w["w"]) for w in ws]
            total = sum(widths) + gap * (len(ws) - 1)
        x = (W - total) / 2
        cy = (c["y0"] + c["y1"]) / 2
        if card:
            d.rounded_rectangle([x - 28, cy - size * 0.82, x + total + 28, cy + size * 0.82],
                                radius=26, fill=(8, 12, 20, 150))
        for w, wd in zip(ws, widths):
            if t < w["s"]:
                x += wd + gap
                continue
            active = (style == "karaoke" and w["s"] <= t < max(w["e"], w["s"] + 0.12))
            p = clamp((t - w["s"]) / 0.12)
            dy = int(8 * (1 - p))
            alpha = int(255 * (0.55 + 0.45 * p))
            if active:
                lay = _layer(w["w"], F(max(10, int(size * 1.06)), "body", CAP_WGHT),
                             rgba("spark"), 4)
            else:
                lay = _layer(w["w"], f, (255, 255, 255, alpha), 3)
            img.alpha_composite(lay, (int(x + wd / 2 - lay.width / 2),
                                      int(cy + dy - lay.height / 2)))
            x += wd + gap
