#!/usr/bin/env python3
"""Chữ to theo loại sự kiện: hai dòng (dòng dưới ra sau đầu), tường chữ, chữ rơi.

Mỗi hàm nhận `(img, t, ev, ctx)` và trả list hộp layout. Vị trí đầu/vai đọc từ
mask khung hiện tại qua `lib_layers.anchors` nên footage đổi cỡ người vẫn đúng.
"""
from PIL import Image

from lib_brand import F, H, W, clamp, ease_out, fit_size, glow_text, paste_center
from lib_layers import SPARK, WHITE, anchors, blur, box, cut, piece, smooth

SLIDE_HAI_DONG = 180      # px cả khối trượt ngang
SLIDE_TUONG = 320         # px tường chữ cuộn
SPACING = 232
FALL = 0.48
ROTS = (6.0, -5.0, 4.0)
_cache = {}


# ---------------- hai dòng to, trượt ngang ngược chiều, dòng dưới ra sau đầu ----------
def _hai_dong(ev):
    key = ("hd", ev["id"], tuple(ev["lines"]))
    if key in _cache:
        return _cache[key]
    out = []
    for k, txt in enumerate(ev["lines"][:2]):
        font = fit_size(txt.upper(), 900, 420, "impact", 2, 60, 800)
        lay, ink = piece(txt.upper(), font, WHITE if k == 0 else SPARK, 1.0 + 0.2 * k, 5)
        out.append((lay, ink, font.size))
    _cache[key] = out
    return out


def draw_chu_sau_dau(img, t, ev, ctx):
    dur = ev["t1"] - ev["t0"]
    p = smooth((t - ev["t0"]) / dur)
    q = ease_out(clamp((t - ev["t0"]) / 0.42))
    shift = -SLIDE_HAI_DONG / 2 + SLIDE_HAI_DONG * p
    sc = 1.12 - 0.12 * q
    sharp = 14.0 * (1 - q)
    a = anchors(ctx)
    cy = (max(110, a["top"] - 225), a["top"] + 44)
    boxes = []
    for k, (lay, ink, _size) in enumerate(_hai_dong(ev)):
        cx = W / 2 + (shift if k == 0 else -shift)
        y = cy[min(k, 1)] + 18 * (1 - q)
        paste_center(img, blur(lay, sharp), cx, y, sc, q)
        boxes.append(box(lay, ink, cx, y, "dong-tren" if k == 0 else "dong-duoi"))
    cut(img, ctx)
    return boxes


# ---------------- tường chữ cuộn ----------------
def _tuong(ev):
    key = ("tc", ev["id"], tuple(ev["lines"]))
    if key in _cache:
        return _cache[key]
    rows = []
    for k in range(6):
        txt = ev["lines"][k % len(ev["lines"])].upper()
        size = 255 if k % 2 == 0 else 200
        lay, ink = piece(txt, F(size, "impact", 800), SPARK if k % 2 == 0 else WHITE,
                         0.95, 4)
        top = -680 + k * SPACING
        rows.append({"lay": lay, "ink": ink, "top": top, "y": top - ink[1], "size": size,
                     "x": (W - lay.width) // 2 + ink[0]})
    _cache[key] = rows
    return rows


def draw_tuong_chu(img, t, ev, ctx):
    p = smooth((t - ev["t0"]) / (ev["t1"] - ev["t0"]))
    up = ev.get("direction", "down") == "up"
    off = int(round((SLIDE_TUONG / 2 - SLIDE_TUONG * p) if up
                    else (-SLIDE_TUONG / 2 + SLIDE_TUONG * p)))
    a = clamp((t - ev["t0"]) / 0.22)
    boxes = []
    for it in _tuong(ev):
        lay = it["lay"]
        if a < 1:
            lay = lay.copy()
            lay.putalpha(lay.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(lay, ((W - lay.width) // 2, it["y"] + off))
        if it["top"] >= 0:
            boxes.append({"name": "dong-%d" % (len(boxes) + 1), "x": it["x"], "y": it["top"],
                          "w": it["ink"][2] - it["ink"][0],
                          "h": it["ink"][3] - it["ink"][1], "layer": "behind"})
    cut(img, ctx)
    return boxes


# ---------------- chữ rơi: rơi tại words[].t, nảy 2 lần, đáp ở ngực ----------------
def _drop_plan(ev, ctx):
    a = anchors(ctx)
    chest = max(1080, min(a["shoulder"] + 96, H - 320))  # quay sát: đáp dưới cằm
    out = []
    for k, w in enumerate(ev["words"]):
        ts = float(w["t"])
        out.append({"word": w["text"], "t_start": round(ts, 3), "fall": FALL,
                    "t_land": round(ts + FALL, 3), "y_start": -160,
                    "y_land": int(min(H - 240, chest - 60 + k * 80)),
                    "x": W // 2, "rot": ROTS[k % len(ROTS)], "bounces": 2,
                    "color": "spark" if k % 2 == 0 else "white"})
    return out


def _card(dp):
    key = ("card", dp["word"], dp["rot"], dp["color"])
    if key not in _cache:
        size = 96
        font = F(size, "impact", 800)
        while size > 40 and font.getlength(dp["word"]) > 840:
            size -= 2
            font = F(size, "impact", 800)
        core = SPARK if dp["color"] == "spark" else WHITE
        lay = glow_text(dp["word"], font, core, "sky", weight=0.85, stroke=4)
        _cache[key] = lay.rotate(dp["rot"], resample=Image.BICUBIC, expand=True)
    return _cache[key]


def _bounce(tt, land):
    for start, dur, h in ((0.0, 0.13, 72.0), (0.13, 0.10, 26.0)):
        if tt < start + dur:
            u = (tt - start) / dur
            return land - h * 4 * u * (1 - u)
    return land


def draw_chu_roi(img, t, ev, ctx):
    boxes = []
    for dp in _drop_plan(ev, ctx):
        if t < dp["t_start"]:
            continue
        lay = _card(dp)
        if t < dp["t_land"]:
            u = (t - dp["t_start"]) / dp["fall"]
            y = dp["y_start"] + (dp["y_land"] - dp["y_start"]) * u * u
            sc, a = 0.92 + 0.08 * u, clamp(u / 0.08)
        else:
            y, sc, a = _bounce(t - dp["t_land"], dp["y_land"]), 1.0, 1.0
        paste_center(img, lay, dp["x"], y, sc, a)
        boxes.append({"name": dp["word"].lower(), "x": int(dp["x"] - lay.width / 2),
                      "y": int(y - lay.height / 2), "w": lay.width, "h": lay.height,
                      "layer": "front"})
    return boxes


def describe(ev, ctx):
    """Số đo cho layout json (bộ kiểm đọc), không vẽ."""
    if ev["type"] == "chu_sau_dau":
        items = _hai_dong(ev)
        a = anchors(ctx)
        cy = (max(110, a["top"] - 225), a["top"] + 44)
        boxes = [box(lay, ink, W / 2, cy[min(k, 1)],
                     "dong-tren" if k == 0 else "dong-duoi")
                 for k, (lay, ink, _s) in enumerate(items)]
        return {"slide_px": SLIDE_HAI_DONG, "font_px": [it[2] for it in items],
                "lines": ev["lines"][:2], "boxes": boxes}
    if ev["type"] == "tuong_chu":
        rows = _tuong(ev)
        boxes = [{"name": "dong-%d" % (k + 1), "x": it["x"], "y": it["top"],
                  "w": it["ink"][2] - it["ink"][0], "h": it["ink"][3] - it["ink"][1],
                  "layer": "behind"} for k, it in enumerate(rows) if it["top"] >= 0]
        return {"slide_px": SLIDE_TUONG, "direction": ev.get("direction", "down"),
                "font_px": [it["size"] for it in rows], "lines": ev["lines"],
                "boxes": boxes}
    drops = _drop_plan(ev, ctx)
    boxes = [{"name": dp["word"].lower(), "x": dp["x"] - 420, "y": dp["y_land"] - 60,
              "w": 840, "h": 120, "layer": "front"} for dp in drops]
    return {"drops": drops, "slide_px": 0, "boxes": boxes}
