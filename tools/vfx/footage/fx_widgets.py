#!/usr/bin/env python3
"""Widget giao diện: thanh gõ lệnh tự vẽ + con trỏ chuột bấm nút.

Vị trí: footage quay rất sát nên cằm thật (đo từ mask) rơi vào y ~1130–1200 và
dải phụ đề chiếm 1300–1400. Hai widget đặt ở vùng ngực DƯỚI phụ đề (đáy 1588,
đỉnh 1438) để không che mặt và không đè chữ. Vị trí lấy từ mask khung hiện tại,
không mốc cứng cho cả clip.
"""
from PIL import Image, ImageDraw

from lib_brand import F, FPS, clamp, ease_out, fit_size, pop_scale
import lib_widgets as L

BAR_X, BAR_W, BAR_BOT = 70, 850, 1588
SEND_R, SEND_GAP = 42, 24
LABEL = F(26, "body", 600)
TXT = F(36, "body", 500)
BTN_X, BTN_W, BTN_CY, BTN_H = 220, 640, 1510, 132
BTN_FONT = F(38, "body", 600)
DONE_FONT = F(36, "body", 600)


def _bar(ev, ctx):
    """(các dòng chữ, y đỉnh thẻ, cao thẻ): hạ xuống dưới cằm đo từ mask."""
    lines = L.lines_of(ev["text"], TXT, BAR_W - 60 - 2 * SEND_R - 40)
    h = 150 if len(lines) == 1 else 196
    top = max(BAR_BOT - h, L.chin(ctx) + 60)
    return lines, int(min(top, 1592 - h)), h


def draw_thanh_go_lenh(img, t, ev, ctx):
    lines, top, h = _bar(ev, ctx)
    p = ease_out(clamp((t - ev["t0"]) / 0.45))
    out = clamp((t - (ev["t1"] - 0.30)) / 0.30)
    a = min(1.0, p * 1.4) * (1 - out)
    dx = -int(96 * (1 - p) + 46 * out)
    lay = L.layer(BAR_W, h, 34)
    d = ImageDraw.Draw(lay)
    ox, oy = L.PAD, L.PAD
    d.text((ox + 30, oy + 36), ev["label"], font=LABEL, fill=L.SLATE, anchor="lm")
    txt, per = ev["text"], 2.0 / FPS
    start = ev["t0"] + 0.52
    n = max(0, min(len(txt), int((t - start) / per))) if t >= start else 0
    send_t = start + len(txt) * per + 0.10
    cy = oy + (100 if len(lines) == 1 else 92)
    left, k, cur = ox + 30, n, (ox + 30, cy)
    for i, ln in enumerate(lines):
        take = max(0, min(len(ln), k))
        d.text((left, cy + i * 50), ln[:take], font=TXT, fill=L.INK, anchor="lm")
        if take:
            cur = (left + TXT.getlength(ln[:take]), cy + i * 50)
        k -= take + 1
    if t < send_t + 0.08 and int(t * 5) % 2 == 0:
        d.rectangle([cur[0] + 3, cur[1] - 20, cur[0] + 6, cur[1] + 20], fill=L.INK)
    bcx, bcy = ox + BAR_W - SEND_R - SEND_GAP, cy
    dt = t - send_t
    box_btn = None
    if dt >= 0:
        sc = pop_scale(dt, 0.34)
        press = 0.40 <= dt < 0.52
        rr = SEND_R * sc * (0.90 if press else 1.0)
        by = bcy + (5 if press else 0)
        L.ring(lay, bcx, by, rr + 10 + 46 * clamp((dt - 0.40) / 0.55),
               L.SKY, 150 * (1 - clamp((dt - 0.40) / 0.55)), 5)
        d.ellipse([bcx - rr, by - rr, bcx + rr, by + rr], fill=L.BLUE)
        L.arrow(d, bcx, by, 32 * sc, L.WHITE, max(3, int(7 * sc)))
        box_btn = {"name": "nut-gui", "x": int(bcx - rr), "y": int(by - rr),
                   "w": int(2 * rr), "h": int(2 * rr), "layer": "front", "kind": "button"}
    L.place(img, lay, BAR_X + dx - L.PAD, top - L.PAD, a)
    out_boxes = [{"name": "thanh-go-lenh", "x": BAR_X + dx, "y": top, "w": BAR_W,
                  "h": h, "layer": "front", "kind": "card"}]
    return out_boxes + ([box_btn] if box_btn else [])


def _btn_top(t, ev):
    pe = ease_out(clamp((t - ev["t0"]) / 0.38))
    return BTN_CY - BTN_H // 2 + int(28 * (1 - pe))


def draw_con_tro(img, t, ev, ctx):
    top = _btn_top(t, ev)
    t_click = ev["t0"] + 1.85
    q = t - t_click
    p_col = ease_out(clamp((q - 0.08) / 0.12))
    fill = L.mix(L.PAPER, L.BLUE, p_col)
    fg = L.NAVY if q < 0.16 else L.WHITE
    dip = 6 if 0 <= q < 0.10 else (0 if q < 0.10 else int(-4 * (1 - clamp((q - 0.10) / 0.22))))
    lay = L.layer(BTN_W, BTN_H, BTN_H // 2, fill=fill, shadow=125)
    d = ImageDraw.Draw(lay)
    cy = L.PAD + BTN_H // 2
    if q < 0.16:
        d.text((L.PAD + BTN_W / 2, cy), ev["button"], font=BTN_FONT, fill=fg, anchor="mm")
    else:
        done = ev["done"]
        f = DONE_FONT if DONE_FONT.getlength(done) <= BTN_W - 140 else \
            fit_size(done, BTN_W - 140, 36, "body", 2, 22, 600)
        total = 52 + 16 + f.getlength(done)
        x0 = L.PAD + (BTN_W - total) / 2
        d.ellipse([x0, cy - 26, x0 + 52, cy + 26], fill=L.WHITE)
        L.tick(d, x0 + 26, cy, 26, L.BLUE, 7)
        d.text((x0 + 68, cy), done, font=f, fill=(255, 255, 255, 255), anchor="lm")
    out = clamp((t - (ev["t1"] - 0.26)) / 0.26)
    L.place(img, lay, BTN_X - L.PAD, top + dip - L.PAD,
            min(1.0, 1.3 * ease_out(clamp((t - ev["t0"]) / 0.38))) * (1 - out))
    if 0 <= q < 0.80:
        r = 24 + 122 * ease_out(q / 0.80)
        L.ring(img, 718, 1530, r, L.SKY, 190 * (1 - q / 0.80) * (1 - out), 5)

    cp = ease_out(clamp((t - (ev["t0"] + 0.22)) / 1.42))
    tip = L.bez((16, 1800), (280, 1486), (718, 1530), cp)
    press = 0 <= q < 0.12
    if q > 0:
        tip = (tip[0] + 18 * clamp(q / 0.40), tip[1] + 24 * clamp(q / 0.40))
    alpha = (1 - clamp((q - 0.50) / 0.40)) * (1 - out)
    if alpha > 0.01:
        ptr, off = L.pointer()
        sx, sy = (1.05, 0.82) if press else (1.0, 1.0)
        p2 = ptr.resize((int(ptr.width * sx), max(2, int(ptr.height * sy))), Image.LANCZOS)
        if alpha < 1:
            p2.putalpha(p2.getchannel("A").point(lambda v: int(v * alpha)))
        img.alpha_composite(p2, (int(tip[0] - off * sx), int(tip[1] - off * sy)))
    boxes = [{"name": "nut", "x": BTN_X, "y": top, "w": BTN_W, "h": BTN_H,
              "layer": "front", "kind": "button"},
             {"name": "con-tro", "x": int(tip[0]), "y": int(tip[1]), "w": 48, "h": 86,
              "layer": "front"}]
    return boxes


def describe(ev, ctx):
    t = ctx["i"] / FPS
    if ev["type"] == "thanh_go_lenh":
        _lines, top, h = _bar(ev, ctx)
        return {"boxes": [{"name": "thanh-go-lenh", "x": BAR_X, "y": top, "w": BAR_W,
                           "h": h, "layer": "front", "kind": "card"}]}
    top = _btn_top(t, ev)
    q = t - (ev["t0"] + 1.85)
    tip = L.bez((16, 1800), (280, 1486), (718, 1530),
                ease_out(clamp((t - (ev["t0"] + 0.22)) / 1.42)))
    return {"boxes": [{"name": "nut", "x": BTN_X, "y": top, "w": BTN_W, "h": BTN_H,
                       "layer": "front", "kind": "button"},
                      {"name": "con-tro", "x": int(tip[0]), "y": int(tip[1]),
                       "w": 48, "h": 86, "layer": "front"}]}


RENDERERS = {"thanh_go_lenh": draw_thanh_go_lenh, "con_tro": draw_con_tro}
