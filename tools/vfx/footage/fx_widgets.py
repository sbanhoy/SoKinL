#!/usr/bin/env python3
"""Widget 04/06 tối giản: `thanh_go_lenh` (ô lệnh) + `con_tro` (con trỏ bấm nút).

Cả hai dùng chung một dải y ngay dưới phụ đề (xem `lib_widgets.band_top`), thẻ
860×158 bo góc 40 theo `lib_style.card`, vào/ra scale + blur mờ dần, chữ ≥ 34 px.
Không đọc id sự kiện; chữ lấy từ trường của sự kiện trong plan.
"""
from PIL import Image, ImageDraw

from lib_brand import F, FPS, clamp, ease_out, rgba
import lib_style as S
import lib_widgets as L

CW, CH = L.BAND_W, L.BAND_H
LABEL = F(22, "display", 700)
TXT_F = F(34, "body", 500)
SEND_R = 29
BTN_X = L.BAND_X + CW - SEND_R - 26
BTN_W, BTN_H, BTN_F = 860, 124, F(36, "display", 700)
DONE_F = F(34, "body", 600)
WHITE = (255, 255, 255, 255)
PLACEHOLDER = "Nhập lệnh…"


def _bar(ev, ctx):
    """Vị trí thẻ + font vừa chữ; chữ dài thì thu 2 px/lần, sàn 30 px."""
    top = L.band_top(ctx)
    f = L.fit(ev["text"], 620, 34, "body", 500, 30)
    return top, top + CH / 2.0, f


def draw_thanh_go_lenh(img, t, ev, ctx):
    top, cy, f = _bar(ev, ctx)
    lay = L.card(CW, CH).copy()
    d = ImageDraw.Draw(lay)
    bx, by = S.PAD, S.PAD
    d.text((bx + 38, by + 34), ev["label"], font=LABEL, fill=L.SLATE, anchor="lm")
    d.rounded_rectangle([bx + 26, by + 58, bx + 700, by + 136], radius=20,
                        fill=L.FIELD, outline=L.HAIR, width=1)
    txt, per = ev["text"], 2.0 / FPS
    start = ev["t0"] + 0.55
    n = max(0, min(len(txt), int((t - start) / per))) if t >= start else 0
    send_t = start + len(txt) * per + 0.12
    tx, ty = bx + 52, by + 97
    if n:
        d.text((tx, ty), txt[:n], font=f, fill=L.INK, anchor="lm")
    else:
        d.text((tx, ty), PLACEHOLDER, font=f, fill=L.SLATE[:3] + (120,), anchor="lm")
    cur = tx + (f.getlength(txt[:n]) if n else 0)
    if t < send_t + 0.05:                       # con trỏ nháy mượt, không chớp cục
        a = 0.35 + 0.65 * abs(0.5 + 0.5 * ((t * 1.7) % 1 - 0.5) * 2)
        d.rounded_rectangle([cur + 4, ty - 17, cur + 7, ty + 17], radius=2,
                            fill=L.BLUE[:3] + (int(255 * a),))
    bcx, bcy = bx + CW - SEND_R - 26, by + 97
    dt = t - send_t
    press = 0 <= dt < 0.11
    r = SEND_R * (0.90 if press else 1.0) * (1.0 if dt < 0 else L.spring(t, send_t, 0.09))
    byy = bcy + (4 if press else 0)
    if dt >= 0:
        p = clamp(dt / 0.55)
        L.ring(lay, bcx, byy, r + 10 + 52 * p, L.BLUE, 130 * (1 - p), 4)
        if dt > 0.24:
            p = clamp((dt - 0.24) / 0.6)
            L.ring(lay, bcx, byy, r + 8 + 40 * p, L.SKY, 90 * (1 - p), 3)
    d.ellipse([bcx - r, byy - r, bcx + r, byy + r], fill=L.BLUE)
    if dt >= 0.34:
        L.tick(d, bcx, byy + 1, 26 * (r / SEND_R), WHITE, 6)
    else:
        L.arrow(d, bcx, byy, 28 * (r / SEND_R), WHITE, max(3, int(6 * r / SEND_R)))
    sc, bl, al, dy = L.appear(t, ev["t0"], ev["t1"], drift=-1.4)
    L.put(img, lay, 540, cy + dy, sc, 0, al, bl)
    return [{"name": "thanh-go-lenh", "x": L.BAND_X, "y": top, "w": CW, "h": CH,
             "layer": "front", "kind": "card"},
            {"name": "nut-gui", "x": int(bcx - r), "y": int(byy - r),
             "w": int(2 * r), "h": int(2 * r), "layer": "front", "kind": "button"}]


def _btn_geo(ctx):
    top = L.band_top(ctx)
    return top, top + CH / 2.0


def _click(ev):
    return ev["t0"] + 1.55


def _btn_layer(ev, t, q, top, cy):
    """Thẻ nút: trắng → xanh SoKinL, lún rồi bật, đổi sang tick + chữ done."""
    p = ease_out(clamp((q - 0.04) / 0.16))
    lay = L.card(BTN_W, BTN_H, BTN_H // 2).copy()
    if p > 0:
        b = L.card(BTN_W, BTN_H, BTN_H // 2, L.BLUE).copy()
        b.putalpha(b.getchannel("A").point(lambda v: int(v * p)))
        lay.alpha_composite(b)
    d = ImageDraw.Draw(lay)
    cx, cyy = S.PAD + BTN_W / 2.0, S.PAD + BTN_H / 2.0
    fg = (255, 255, 255, 255) if p > 0.45 else L.NAVY
    if q < 0.30:
        f = L.fit(ev["button"], BTN_W - 120, 36, "display", 700, 30)
        d.text((cx, cyy + 1), ev["button"], font=f, fill=fg, anchor="mm")
    else:
        done = ev["done"]
        f = L.fit(done, BTN_W - 190, 34, "body", 600, 26)
        tw = 48 + 16 + f.getlength(done)
        x0 = cx - tw / 2.0
        d.ellipse([x0, cyy - 24, x0 + 48, cyy + 24], fill=WHITE)
        L.tick(d, x0 + 24, cyy + 1, 22, L.BLUE, 7)
        d.text((x0 + 64, cyy + 1), done, font=f, fill=WHITE, anchor="lm")
    return lay


def draw_con_tro(img, t, ev, ctx):
    top, cy = _btn_geo(ctx)
    click = _click(ev)
    q = t - click
    press = 0 <= q < 0.11
    dip = 7 * (1 - clamp(q / 0.11)) if press else 0
    sc, bl, al, _dy = L.appear(t, ev["t0"], ev["t1"])
    sc *= 0.965 if press else L.spring(t, click, 0.016, 3.0, 8.0)
    lay = _btn_layer(ev, t, q, top, cy)
    L.put(img, lay, 540, cy + dip, sc, 0, al, bl)
    rp = clamp(q / 0.55)
    if 0 <= q < 0.55:
        L.ring(img, 540, cy + dip, 60 + 190 * ease_out(rp), L.BLUE, 120 * (1 - rp), 4)
    tip, prev = _cursor(t, ev, top)
    alpha = (1 - clamp((q - 1.55) / 0.45)) * al
    if alpha > 0.02:
        ptr, off = L.pointer()
        sx, sy = (1.06, 0.84) if press else (1.0, 1.0)
        p2 = ptr.resize((int(ptr.width * sx), max(2, int(ptr.height * sy))), Image.BICUBIC)
        if alpha < 1:
            p2.putalpha(p2.getchannel("A").point(lambda v: int(v * alpha)))
        vx, vy = (tip[0] - prev[0]), (tip[1] - prev[1])
        if abs(vx) + abs(vy) > 2.0:                 # vệt mờ nhẹ, giữ lõi nét
            tr = S.motion_blur(p2.copy(), vx * 1.8, vy * 1.8, 3)
            tr.putalpha(tr.getchannel("A").point(lambda v: int(v * 0.5)))
            img.alpha_composite(tr, (int(tip[0] - off * sx), int(tip[1] - off * sy)))
        img.alpha_composite(p2, (int(tip[0] - off * sx), int(tip[1] - off * sy)))
    return [{"name": "nut", "x": L.BAND_X, "y": int(top + (CH - BTN_H) / 2),
             "w": BTN_W, "h": BTN_H, "layer": "front", "kind": "button"},
            {"name": "con-tro", "x": int(tip[0]), "y": int(tip[1]), "w": 48, "h": 86,
             "layer": "front"}]


def _cursor(t, ev, top):
    """Quỹ đạo cong mượt vào nút; trả (tip hiện tại, tip khung trước) để làm mờ động."""
    click = _click(ev)
    end = (778, top + CH / 2 + 4)
    p = ease_out(clamp((t - (ev["t0"] + 0.30)) / 1.22))
    tip = L.bez((1006, 1740), (918, 1520), end, p)
    q = t - click
    if q > 0.75:                                # rời đi chậm sau khi bấm
        k = clamp((q - 0.75) / 0.9)
        tip = (tip[0] + 26 * k, tip[1] + 48 * k)
    tip = (clamp(tip[0], 60, 1000), clamp(tip[1], 900, 1700))
    pp = ease_out(clamp((t - 1 / FPS - (ev["t0"] + 0.30)) / 1.22))
    prev = L.bez((1006, 1740), (918, 1520), end, pp)
    return tip, prev


def describe(ev, ctx):
    top, cy = _btn_geo(ctx)
    if ev["type"] == "thanh_go_lenh":
        _t, _c, _f = _bar(ev, ctx)
        return {"boxes": [{"name": "thanh-go-lenh", "x": L.BAND_X, "y": top, "w": CW,
                           "h": CH, "layer": "front", "kind": "card"},
                          {"name": "nut-gui", "x": int(BTN_X - SEND_R), "y": top + 68,
                           "w": 2 * SEND_R, "h": 2 * SEND_R, "layer": "front",
                           "kind": "button"}]}
    tip, _p = _cursor(ctx["i"] / FPS, ev, top)
    return {"boxes": [{"name": "nut", "x": L.BAND_X, "y": int(top + (CH - BTN_H) / 2),
                       "w": BTN_W, "h": BTN_H, "layer": "front", "kind": "button"},
                      {"name": "con-tro", "x": int(tip[0]), "y": int(tip[1]),
                       "w": 48, "h": 86, "layer": "front"}]}


RENDERERS = {"thanh_go_lenh": draw_thanh_go_lenh, "con_tro": draw_con_tro}
