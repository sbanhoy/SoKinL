#!/usr/bin/env python3
"""Nhóm C — chữ chuyển động: câu mở, chữ đóng dấu, phụ đề khổng lồ, thẻ tiêu đề.

Mốc cằm/vai đo từ mask (`lib_textmotion.band`) nên footage đổi cỡ người vẫn không
đè lên mặt; mọi lớp chữ dựng sẵn một lần rồi cache.
"""
import math

from PIL import ImageDraw
from lib_brand import F, H, W, clamp, ease_in, ease_out, fit_size, paste_center, rgba
from lib_textmotion import (SPARK, back_out, band, drop, ease_io, pill_layer, shake,
                            stamp_layer, text_layer, title_card)

_c = {}
MOVES = 5

# ---------------- 1. câu mở: từng chữ một kiểu, chữ khoá trong viên thuốc -------------
def _cau_mo(ev):
    key = ("mo", ev["id"])
    if key in _c:
        return _c[key]
    words = [w.strip() for w in ev["words"] if str(w).strip()]
    kk = str(ev.get("key") or words[-1]).strip().casefold()
    size, items, gap, tot = 72, [], 0, 0
    while size >= 46:
        font, gap, items, tot = F(size, "display", 800), int(size * 0.30), [], 0
        for k, wd in enumerate(words):
            iskey = wd.casefold() == kk
            lay = pill_layer(wd, font) if iskey else text_layer(wd, font)
            items.append({"wd": wd, "key": iskey, "lay": drop(lay, 12, 125, 8),
                          "w": lay.width, "h": lay.height, "dy": (-10, 8, -5)[k % 3]})
            tot += lay.width + (gap if k else 0)
        if tot <= 1006:
            break
        size -= 4
    x = (W - tot) / 2
    for it in items:
        it["cx"] = x + it["w"] / 2
        x += it["w"] + gap
    _c[key] = {"items": items, "font": font.size}
    return _c[key]

def draw_cau_mo(img, t, ev, ctx):
    L = _cau_mo(ev)
    chin, _sh = band(ctx)
    cy = chin + 26 + max(it["h"] for it in L["items"]) / 2
    out = clamp((t - (ev["t1"] - 0.34)) / 0.34)
    for k, it in enumerate(L["items"]):
        ts = ev["t0"] + k * 0.10
        if t < ts:
            continue
        p = clamp((t - ts) / 0.34)
        sc, dx, dy = 1.0, 0.0, it["dy"]
        move = k % MOVES
        if p < 1:
            if move == 0:
                dx = -320 * (1 - ease_out(p))
            elif move == 1:
                sc = 0.36 + 0.64 * back_out(p)
            elif move == 2:
                dy += -180 * (1 - p * p)
            elif move == 3:
                sc = 1.85 - 0.85 * ease_out(p)
            else:
                dy += 140 * (1 - ease_out(p))
        a = clamp(p / 0.16)
        if it["key"] and p >= 1:
            sc = 1 + 0.03 * math.sin((t - ev["t0"]) * 6.5)
        if out > 0:
            a *= 1 - out
            dy -= 30 * out
            sc *= 1 - 0.04 * out
        paste_center(img, it["lay"], it["cx"] + dx, cy + dy, sc, a)

# ---------------- 2. chữ đóng dấu: đập xuống 5 khung, rung khung 4 khung ---------------
def _dong_dau(ev):
    key = ("dau", ev["id"])
    if key in _c:
        return _c[key]
    txt = str(ev["text"]).upper()
    name = str(ev.get("color") or "persimmon")
    col = (255, 92, 52, 255) if name == "persimmon" else rgba(name)
    font = fit_size(txt, 520, 78, "display", 2, 44, 800)
    core = stamp_layer(txt, font, col)
    _c[key] = {"lay": drop(core, 16, 135, 12), "w": core.width, "h": core.height}
    return _c[key]

def draw_dong_dau(img, t, ev, ctx):
    S = _dong_dau(ev)
    dt = t - ev["t0"]
    p = clamp(dt / (5 / 30))
    sc = 1 + 1.6 * (1 - ease_out(p))
    a = clamp(dt / 0.10)
    dy = -70 * (1 - ease_out(p))
    if dt > 0.30:
        sc *= 1 + 0.012 * math.sin((dt - 0.30) * 26) * max(0.0, 1 - (dt - 0.30) / 0.5)
    paste_center(img, S["lay"], W / 2, 1500 + dy, sc, a)
    if 5 / 30 <= dt < 9 / 30:
        k = (dt - 5 / 30) / (4 / 30)
        shake(img, 9 * (1 - k) * math.cos(dt * 90), 6 * (1 - k) * math.sin(dt * 70))

# ---------------- 3. phụ đề khổng lồ: mỗi lần 1 cụm, phồng theo nhịp -------------------
def _phu_de(ev):
    key = ("phu", ev["id"])
    if key in _c:
        return _c[key]
    items = []
    for c in ev["chunks"]:
        txt = str(c["text"]).upper()
        font = fit_size(txt, 928, 236, "impact", 2, 80, 800)
        core = text_layer(txt, font, SPARK, stroke=max(3, int(font.size * 0.075)),
                          stroke_fill=(6, 9, 20, 236), pad=12)
        items.append({"t": float(c["t"]), "lay": drop(core, 14, 155, 14),
                      "w": core.width, "h": core.height})
    _c[key] = {"items": items}
    return _c[key]

def draw_phu_de_khong_lo(img, t, ev, ctx):
    P = _phu_de(ev)
    chin, _sh = band(ctx)
    cy = clamp(chin + 200, 1240, 1360)
    now = max([k for k, it in enumerate(P["items"]) if t >= it["t"]] or [0])
    it = P["items"][now]
    dt = t - it["t"]
    sc, a = 1.0, 1.0
    if dt < 4 / 30:
        p = clamp(dt / (4 / 30))
        sc = 1.20 - 0.20 * ease_out(p)
        a = (0.35 + 0.65 * p) if not now else (0.55 + 0.45 * p)
    else:
        sc = 1 + 0.022 * math.sin((dt - 4 / 30) * 7.0)
    dy = 18 * (1 - ease_out(clamp(dt / 0.14)))
    paste_center(img, it["lay"], W / 2, cy + dy, sc, a)

# ---------------- 4. thẻ tiêu đề: paper trượt vào trái, ra phải -------------------------
def _the_tieu_de(ev):
    key = ("the", ev["id"], tuple(ev["lines"]), str(ev.get("sub") or ""))
    if key not in _c:
        _c[key] = title_card(ev)
    return _c[key]

def draw_the_tieu_de(img, t, ev, ctx):
    T = _the_tieu_de(ev)
    pin = clamp((t - ev["t0"]) / 0.42)
    pout = clamp((t - (ev["t1"] - 0.38)) / 0.38)
    x = W * ease_in(pout) if pout > 0 else -W * (1 - ease_out(pin))
    left, right = max(0, int(x)), min(W, int(x + W))
    if right <= left:
        return
    box = (left - int(x), 0, right - int(x), H)
    img.alpha_composite(T["card"].crop(box), (left, 0))
    tr = clamp((pin - 0.55) / 0.45)
    hold = clamp((t - ev["t0"] - 0.42) / max(0.2, ev["t1"] - ev["t0"] - 0.8))
    lay = T["txt"].crop(box)
    if tr < 1:
        lay = lay.copy()
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * tr)))
    img.alpha_composite(lay, (left, int(24 * (1 - ease_io(tr)) - 72 * hold)))
    if pin >= 1:
        ImageDraw.Draw(img).rounded_rectangle(
            [84, 1752, 84 + int(912 * (0.04 + 0.96 * hold)), 1760], radius=4, fill=rgba("blue"))
        shake(img, 0, 0, 1 + 0.05 * hold)

# ---------------- layout cho <tag>-layout.json ------------------------------------------
def _b(name, x, y, w, h, kind="text"):
    return {"name": name, "x": int(x), "y": int(y), "w": int(w), "h": int(h),
            "layer": "front", "kind": kind}

def describe(ev, ctx):
    typ = ev["type"]
    chin, _sh = band(ctx)
    if typ == "cau_mo":
        L = _cau_mo(ev)
        cy = chin + 26 + max(it["h"] for it in L["items"]) / 2
        return {"font_px": L["font"], "words": [it["wd"] for it in L["items"]], "boxes": [
            _b("chu-%d" % (k + 1), it["cx"] - it["w"] / 2, cy + it["dy"] - it["h"] / 2,
               it["w"], it["h"]) for k, it in enumerate(L["items"])]}
    if typ == "dong_dau":
        S = _dong_dau(ev)
        return {"impact_frame": 5, "shake_frames": 4, "boxes": [
            _b("con-dau", (W - S["w"]) / 2, 1500 - S["h"] / 2, S["w"], S["h"])]}
    if typ == "phu_de_khong_lo":
        P = _phu_de(ev)
        it = max(P["items"], key=lambda z: z["w"])
        cy = clamp(chin + 200, 1240, 1360)
        return {"chunks": len(P["items"]),
                "boxes": [_b("phu-de", (W - it["w"]) / 2, cy - it["h"] / 2, it["w"], it["h"])]}
    T = _the_tieu_de(ev)
    boxes = [_b("the", 0, 0, W, H, "bg")]
    boxes += [_b("dong-%d" % (k + 1), 140, T["cy0"] + k * 186 - T["font"].size * 0.55,
                 T["font"].getlength(s), T["font"].size * 1.1)
              for k, s in enumerate(T["lines"])]
    return {"slide_px": W, "boxes": boxes}

RENDERERS = {"cau_mo": draw_cau_mo, "dong_dau": draw_dong_dau,
             "phu_de_khong_lo": draw_phu_de_khong_lo, "the_tieu_de": draw_the_tieu_de}
