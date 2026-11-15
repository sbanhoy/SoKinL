#!/usr/bin/env python3
"""Thẻ minh hoạ: `the_pip` theo theme + editorial_card, `the_qr` từ url/title/sub.

Nền phẳng tuyệt đối theo `brand.themes` (không gradient), ảnh giá bo góc, vùng
`card.highlight` khoanh bằng accent. Hai thẻ nối tiếp (< 0,6 s) trượt ngang, PiP
giữ nguyên vị trí và khung cắt.
"""
import math

from PIL import Image, ImageDraw

import fx_pip
from fx_transition import enter, leave
from lib_brand import (BRAND, C, F, H, W, WS, clamp, draw_photo, ease_out, fit_size,
                       make_photo, rgba, text, wrap)
from lib_cards import highlight, hl_quad, hx, motif, paragraph, pill, qr_image, split

THEMES = BRAND["themes"]
PH_X, PH_Y, PH_W, PH_H = 536, 700, 480, 700
PHOTO_R = 65
BG_PROBE = [200, 1150]
_CACHE = {}


def _band(col, peak, width=420):
    lay = Image.new("RGBA", (width, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for x in range(width):
        a = int(peak * math.exp(-((x - width / 2) / 120) ** 2))
        d.line([(x, 0), (x, H)], fill=hx(col)[:3] + (a,))
    return lay


SHEEN, SWEEP = _band(C["sky"], 26), _band(C["spark"], 14)


def _sweep(img, t, band, speed=190):
    img.alpha_composite(band, (int(-420 + (t * speed) % (W + 420)), 0))


def _theme(name):
    t = THEMES.get(name)
    return (t["bg"], hx(t["fg"]), t["accent"]) if t else (C["paper"], rgba("ink"), C["blue"])


def _card(ev, plan):
    key = ("card", ev["id"])
    if key in _CACHE:
        return _CACHE[key]
    theme, card = ev["theme"], ev["card"]
    bg, fg, acc = _theme(theme)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    motif(lay, 64, 184)
    title, big = card["title"], card["big"]
    tf = fit_size(title, 560, 104, "display", 2, 44)
    rows = []
    if tf.size >= 84:
        kicker = card.get("kicker", "")
        rows.append((title, tf, 312))
        for k, s in enumerate(split(big, 1)):
            rows.append((s, fit_size(s, 560, 142, "display", 2, 60), 448 + k * 136))
    else:
        kicker = card.get("kicker", title.upper())
        parts = split(big, 2)
        sizes = (104, 142) if len(parts) > 1 else (142,)
        for k, s in enumerate(parts):
            rows.append((s, fit_size(s, 560, sizes[min(k, len(sizes) - 1)],
                                     "display", 2, 60), 312 + k * 136))
    if kicker: text(lay, (64, 240), kicker, fit_size(kicker, 900, 24, "body", 1, 14), fg[:3] + (165,))
    for s, f, y in rows:
        text(lay, (64, y), s, f, fg)
    sub = card.get("sub") or ""
    parts = [x.strip() for x in sub.split("·")] if sub else []
    f34 = F(34, "body", 600)
    if len(parts) > 1 and all(len(x) <= 22 and f34.getlength(x) <= 430 for x in parts):
        text(lay, (64, 552), parts[0], F(44, "body", 500), fg[:3] + (210,))
        chips = ([big] if len(big) <= 12 and f34.getlength(big) <= 430 else []) + parts[1:]
        for k, x in enumerate(chips[:3]):
            pill(lay, 64, 630 + k * 106, x, f34, rgba("paper", 250), rgba("navy"),
                 (31, 43, 91, 45))
    elif len(parts) > 1 and all(f34.getlength(x) <= 900 for x in parts):
        text(lay, (64, 552), parts[0], F(44, "body", 500), fg[:3] + (210,))
        text(lay, (64, 610), " · ".join(parts[1:]), f34, fg[:3] + (185,))
    elif sub:
        for k, (s, f) in enumerate(paragraph(sub, 900, 44, 30, "body", 500)):
            text(lay, (64, 552 + k * 44), s, f, fg[:3] + (210,))
    p = WS / plan["assets"] / card["image"] if card.get("image") else None
    p = p if p and p.exists() else None
    hl = None
    if p:
        src = Image.open(p).convert("RGBA")
        bias = 0.10 if theme == "deepseek" else 0.5
        ph = make_photo(src, PH_W, PH_H, PHOTO_R, bias)
        draw_photo(lay, ph, PH_X, PH_Y, PHOTO_R)
        hl = hl_quad(card.get("highlight"), src.size, (PH_X, PH_Y, PH_W, PH_H), bias)
    foot = []
    if ev.get("sources"):
        foot += wrap(ev["sources"][0]["label"], F(24, "body", 600), 900)
    if card.get("footnote"):
        foot.append(card["footnote"])
    for k, s in enumerate(foot[:3]):
        text(lay, (64, 1588 + k * 40), s, F(24, "body", 600), fg[:3] + (170,))
    imgname = {"claude": "anh-gia", "deepseek": "anh-goat"}.get(theme, "anh-brand")
    boxes = [{"name": "tieu-de", "x": 64, "y": 270, "w": 560, "h": 300, "layer": "front"},
             {"name": "nhan-gia", "x": 64, "y": 620, "w": 480, "h": 300, "layer": "front"}]
    if p:
        boxes.append({"name": imgname, "x": PH_X, "y": PH_Y, "w": PH_W, "h": PH_H,
                      "layer": "front", "kind": "image"})
    if hl:
        x0, y0, x1, y1 = [int(round(v)) for v in hl]
        boxes.append({"name": "callout", "kind": "highlight", "x": x0, "y": y0,
                      "w": x1 - x0, "h": y1 - y0, "layer": "front"})
    boxes.append({"name": "chu-thich", "x": 64, "y": 1570, "w": 900, "h": 160,
                  "layer": "front"})
    _CACHE[key] = (lay, boxes, bg, hl)
    return _CACHE[key]


def _qr_layer(ev):
    key = ("qr", ev["url"])
    if key in _CACHE:
        return _CACHE[key]
    bg = C["paper"]
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    motif(lay, 64, 184)
    logo = Image.open(WS / "brand/sokinl/logo-full.png").convert("RGBA")
    logo = logo.resize((300, int(300 * logo.height / logo.width)), Image.LANCZOS)
    lay.alpha_composite(logo, (64, 196))
    for k, s in enumerate(wrap(ev["title"], F(100, "display", 700), 560)[:2]):
        text(lay, (64, 400 + k * 110), s, fit_size(s, 560, 100, "display", 2, 64),
             rgba("navy"))
    card = Image.new("RGBA", (500, 500), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    d.rounded_rectangle([0, 0, 499, 499], radius=40, fill=(255, 255, 255, 255),
                        outline=rgba("blue", 235), width=6)
    for (x, y, col) in ((22, 22, "blue"), (444, 22, "sky"),
                        (22, 444, "violet"), (444, 444, "spark")):
        d.rounded_rectangle([x, y, x + 34, y + 34], radius=7, fill=rgba(col, 255))
    lay.alpha_composite(card, (290, 600))
    lay.paste(qr_image(ev["url"], 440), (320, 630))
    text(lay, (540, 1150), ev["url"].split("://", 1)[-1], F(38, "display"),
         rgba("ink"), "mm")
    if ev.get("sub"):
        text(lay, (540, 1218), ev["sub"], F(36, "body"), rgba("ink_deep", 205), "mm")
    motif(lay, 486, 1310, s=26, gap=8)
    boxes = [{"name": "tieu-de", "x": 64, "y": 340, "w": 560, "h": 300, "layer": "front"},
             {"name": "qr", "x": 290, "y": 600, "w": 500, "h": 500, "layer": "front",
              "kind": "image"},
             {"name": "nhan-qr", "x": 300, "y": 1120, "w": 480, "h": 60, "layer": "front"},
             {"name": "phu", "x": 200, "y": 1180, "w": 680, "h": 80, "layer": "front"}]
    _CACHE[key] = (lay, boxes, bg)
    return _CACHE[key]


def _paint(img, lay, bg, ev, plan, t):
    img.paste(Image.new("RGB", (W, H), hx(bg)), (0, 0))
    dx, dy, a = enter(ev, t, plan)
    ox, oy = leave(ev, t, plan)
    if a < 1:
        lay = lay.copy()
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * a)))
    img.alpha_composite(lay, (dx + ox, dy + oy))
    return dx + ox, dy + oy, a


def draw_the_pip(img, t, ev, ctx):
    lay, boxes, bg, hl = _card(ev, ctx["plan"])
    dx, dy, a = _paint(img, lay, bg, ev, ctx["plan"], t)
    if hl:
        p = clamp((t - (ev["t0"] + 0.38)) / 0.24)
        if p > 0:
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            highlight(ov, hl, _theme(ev["theme"])[2], ease_out(p) * a)
            img.alpha_composite(ov, (dx, dy))
    _sweep(img, t, SWEEP if ev["theme"] == "claude" else SHEEN)
    fx_pip.draw(img, ctx["graded_frame"], ev, ctx)
    return boxes


def draw_the_qr(img, t, ev, ctx):
    lay, boxes, bg = _qr_layer(ev)
    _paint(img, lay, bg, ev, ctx["plan"], t)
    _sweep(img, t, SHEEN, 150)
    fx_pip.draw(img, ctx["graded_frame"], ev, ctx)
    return boxes


def describe(ev, ctx):
    if ev["type"] == "the_pip":
        lay, boxes, bg, _hl = _card(ev, ctx["plan"])
        return {"pip": dict(fx_pip.PIP), "boxes": boxes, "theme": ev["theme"],
                "layout": "editorial_card", "bg_probe": BG_PROBE, "bg_flat": bg}
    lay, boxes, bg = _qr_layer(ev)
    return {"pip": dict(fx_pip.PIP), "boxes": boxes, "bg_probe": BG_PROBE, "bg_flat": bg}
