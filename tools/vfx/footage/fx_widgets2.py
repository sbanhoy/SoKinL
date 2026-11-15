#!/usr/bin/env python3
"""Widget tự vẽ: `tha_the` (thẻ bay vào ô thả) và `rung_xoa` (pill rung rồi xoá).

Footage quay sát: cằm ở y≈1180 nên cả hai bố cục nằm trong dải ngực
y 1140–1300, ngay trên dải phụ đề 1300–1400 và không đụng vùng mặt.
"""
import math

from PIL import Image, ImageDraw

from lib_brand import F, W, clamp, ease_out, lerp, paste_center, pop_scale, rgba
from lib_layers import anchors
import lib_widgets2 as L

RENDERERS = {}
_C = {}
PANEL_H = 160
PX0, PX1 = 150, 930
RM_LAG, SHRINK = 0.12, 0.36


def _band(ctx):
    """Đỉnh dải đồ hoạ, đo từ mốc vai của mask khung hiện tại (không mốc cứng)."""
    a = anchors(ctx)
    return int(clamp(a["shoulder"] + 30, 1120, 1165))


# ---------------------------- tha_the: thả thẻ vào ví ---------------------------
def _geo(ctx):
    top = _band(ctx)
    return {"top": top, "cy": top + PANEL_H // 2,
            "card": (745, top + PANEL_H // 2),
            "txt": (352, top + PANEL_H // 2),
            "tick": (238, top + PANEL_H // 2)}


def _bez(p0, p1, p2, u):
    v = 1 - u
    return (v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0],
            v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1])


def _card(w=340, h=160):
    key = ("card", w, h)
    if key not in _C:
        _C[key] = L.card_art().resize((w, h), Image.LANCZOS)
    return _C[key]


def draw_tha_the(img, t, ev, ctx):
    g = _geo(ctx)
    u = t - ev["t0"]
    d = ImageDraw.Draw(img)
    box_a = (PX0, g["top"], PX1, g["top"] + PANEL_H)
    sc = pop_scale(u, 0.42)
    if sc > 0.01:                                   # khay ví hiện ra
        w, h = PX1 - PX0, PANEL_H
        lay = Image.new("RGBA", (int(w * sc) + 8, int(h * sc) + 8), (0, 0, 0, 0))
        ImageDraw.Draw(lay).rounded_rectangle([4, 4, lay.width - 5, lay.height - 5],
                                              radius=int(32 * sc), fill=rgba("paper", 238))
        paste_center(img, lay, (PX0 + PX1) / 2, g["cy"])
        L.dashed_rect(d, box_a, 32, rgba("blue", 220), width=4, dash=26, gap=16,
                      phase=ease_out(clamp(u / 0.55)))
    if u >= 0.30:                                   # nhãn ô thả
        done = u >= 2.0
        f = F(36 if len(ev["slot"]) < 18 else 30, "body", 700)
        if done:
            L.tick(img, g["tick"][0], g["cy"] - 2, clamp((u - 2.04) / 0.34), size=32, width=8)
            d.text((g["tick"][0] + 32, g["cy"] + 1), ev["done"], font=f,
                   fill=rgba("blue"), anchor="lm")
        else:
            d.text((g["txt"][0], g["cy"] + 1), ev["slot"], font=f, fill=rgba("navy"),
                   anchor="mm")
    if u >= 0.42:                                   # thẻ bay vào theo đường cong
        p = clamp((u - 0.42) / 1.38)
        e = p * p * (3 - 2 * p)
        x, y = _bez((1150, 1760), (620, 1840), g["card"], e)
        lay = _card()
        rot = -26.0 * (1 - e)
        if abs(rot) > 0.5:
            lay = lay.rotate(rot, resample=Image.BICUBIC, expand=True)
        paste_center(img, lay, x, y, 0.55 + 0.45 * e, clamp(p / 0.35))
    if u >= 1.80:                                   # nhún nhẹ khi thẻ vào khay
        k = u - 1.80
        sq = 1 + 0.05 * math.exp(-9 * k) * math.sin(24 * k)
        paste_center(img, _card(), g["card"][0], g["card"][1], sq)
    if u >= 1.95:                                   # viền đổi sang màu nhấn
        ImageDraw.Draw(img).rounded_rectangle(
            [PX0 + 4, g["top"] + 4, PX1 - 4, g["top"] + PANEL_H - 4], radius=28,
            outline=rgba("blue"), width=5)
    return [{"name": "khay-the", "x": PX0, "y": g["top"], "w": PX1 - PX0, "h": PANEL_H,
             "layer": "front", "kind": "card"},
            {"name": "the", "x": 575, "y": g["top"], "w": 340, "h": 160,
             "layer": "front", "kind": "card"}]


# ---------------------------- rung_xoa: pill rung rồi xoá ----------------------
def _pills(ev):
    key = ("pills", ev["id"])
    if key in _C:
        return _C[key]
    out = []
    for it in ev["items"]:
        f = F(36, "body", 600)
        while f.getlength(it) > 290 and f.size > 24:
            f = F(f.size - 2, "body", 600)
        out.append(L.pill(it, rgba("paper", 250), rgba("navy"), h=100, padx=36, font=f))
    add = None
    if ev.get("add"):
        f = F(38, "display", 700)
        while f.getlength(ev["add"]) > 560 and f.size > 26:
            f = F(f.size - 2, "display", 700)
        add = L.pill(ev["add"], rgba("blue"), (255, 255, 255, 255), h=108, padx=54, font=f)
    _C[key] = (out, add)
    return _C[key]


def _row(ids, widths, cy, gap=22):
    """Vị trí tâm từng ô khi chỉ còn `ids`, cả hàng dồn vào giữa khung."""
    total = sum(widths[k] for k in ids) + gap * (len(ids) - 1)
    x = (W - total) / 2
    out = {}
    for k in ids:
        out[k] = (x + widths[k] / 2, cy)
        x += widths[k] + gap
    return out


def _ids(t, ev, n):
    rm = float(ev.get("t_remove") or (ev["t0"] + (ev["t1"] - ev["t0"]) * 0.55))
    gone = set(ev.get("remove") or [])
    return [k for k in range(n) if not (k in gone and t >= rm + k * RM_LAG + SHRINK)]


def draw_rung_xoa(img, t, ev, ctx):
    items, addl = _pills(ev)
    cy = _band(ctx) + 58
    widths = {k: w for k, (_l, w) in enumerate(items)}
    now = _ids(t, ev, len(items))
    prev = _ids(t - 0.26, ev, len(items))
    p_now, p_prev = _row(now, widths, cy), _row(prev, widths, cy)
    rm = float(ev.get("t_remove") or 0)
    gone_at = [rm + k * RM_LAG + SHRINK for k in (ev.get("remove") or [])
               if rm + k * RM_LAG + SHRINK <= t]
    e = ease_out(clamp((t - max(gone_at)) / 0.26)) if gone_at else 1.0
    out = []
    for k, (lay, _w) in enumerate(items):
        t_in = ev["t0"] + 0.30 + k * 0.28
        if t < t_in or k not in now:
            continue
        x0 = p_prev.get(k, p_now[k])[0]
        x = lerp(x0, p_now[k][0], e)
        y = cy
        if t >= rm - 0.32 and k in (ev.get("remove") or []):   # rung
            dx = 4.5 * math.sin((t - rm) * 52)
            dy = 2.5 * math.cos((t - rm) * 47)
            x, y = x + dx, y + dy
        sc = pop_scale(t - t_in, 0.30)
        al = 1.0
        rk = rm + k * RM_LAG
        if k in (ev.get("remove") or []) and t >= rk:
            q = clamp((t - rk - 0.14) / 0.22)
            sc *= 1 - 0.60 * ease_out(q)
            al = 1 - ease_out(q)
            if q < 0.5:
                L.badge_cross(img, x + widths[k] / 2 * sc - 6, y - 46 * sc,
                              clamp((t - rk) / 0.12), r=22, size=12)
        paste_center(img, lay, x, y, sc, al)
        out.append({"name": "o-%d" % (k + 1), "x": int(x - widths[k] / 2),
                    "y": int(y - 50), "w": widths[k], "h": 100, "layer": "front"})
    if addl and t >= rm + 0.80:
        lay, w = addl
        sc = pop_scale(t - (rm + 0.80), 0.34)
        paste_center(img, lay, W / 2, cy)
        out.append({"name": "o-them", "x": int(W / 2 - w / 2), "y": int(cy - 54),
                    "w": w, "h": 108, "layer": "front"})
    return out


def describe(ev, ctx):
    if ev["type"] == "tha_the":
        g = _geo(ctx)
        return {"boxes": [{"name": "khay-the", "x": PX0, "y": g["top"], "w": PX1 - PX0,
                           "h": PANEL_H, "layer": "front", "kind": "card"},
                          {"name": "the", "x": 555, "y": g["top"] + 1, "w": 290,
                           "h": 148, "layer": "front", "kind": "card"}]}
    items, _a = _pills(ev)
    widths = {k: w for k, (_l, w) in enumerate(items)}
    pos = _row(list(range(len(items))), widths, _band(ctx) + 58)
    return {"boxes": [{"name": "o-%d" % (k + 1), "x": int(pos[k][0] - widths[k] / 2),
                       "y": int(pos[k][1] - 50), "w": widths[k], "h": 100,
                       "layer": "front"} for k in pos]}


RENDERERS.update({"tha_the": draw_tha_the, "rung_xoa": draw_rung_xoa})
