#!/usr/bin/env python3
"""Widget 04/06: `tha_the` (thẻ bay vào ví) + `rung_xoa` (pill rung rồi xoá).

Cùng dải y dưới phụ đề với hai widget kia (`lib_widgets.band_top`), thẻ 860×158,
vào/ra scale + blur theo `lib_style`, thẻ ngân hàng gradient tự vẽ có bóng mềm.
"""
import math

from PIL import ImageDraw

from lib_brand import F, FPS, W, clamp, ease_out
import lib_style as S
import lib_widgets as L
import lib_widgets2 as A

CW, CH = L.BAND_W, L.BAND_H
SLOT = (540, 10, 824, 148)
CARD_W, CARD_H = 250, 137
BODY_F = F(34, "body", 600)
ADD_F = F(38, "display", 700)
ROW_GAP, RM_STEP, RM_OUT, PILL_H = 22, 0.13, 0.20, 108


# ------------------------------- tha_the ---------------------------------------
def _tray(ev, ctx):
    top = L.band_top(ctx)
    return top, top + CH / 2.0


def _card():
    key = "the"
    if key not in A._c:
        art = A.bank_card(300, 164).resize((CARD_W, CARD_H), 1)
        A._c[key] = A.with_shadow(art, blur=20, alpha=95, dy=12)
    return A._c[key]


def draw_tha_the(img, t, ev, ctx):
    top, cy = _tray(ev, ctx)
    u, bx, by = t - ev["t0"], S.PAD, S.PAD
    lay = L.card(CW, CH).copy()
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([bx + SLOT[0], by + SLOT[1], bx + SLOT[2], by + SLOT[3]],
                        radius=26, fill=(241, 245, 252, 255), outline=L.HAIR, width=1)
    cx = L.BAND_X + (SLOT[0] + SLOT[2]) / 2.0     # toạ độ khung, không phải lớp
    cyy = cy
    done_t = 1.80
    if u < done_t:
        f = L.fit(ev["slot"], 470, 34, "body", 600, 28)
        d.text((bx + 46, by + CH / 2.0 + 1), ev["slot"], font=f, fill=L.NAVY, anchor="lm")
    else:
        f = L.fit(ev["done"], 400, 34, "body", 600, 28)
        tw = 46 + 16 + f.getlength(ev["done"])
        x0 = bx + 46
        d.ellipse([x0, by + CH / 2.0 - 23, x0 + 46, by + CH / 2.0 + 23], fill=L.BLUE)
        L.tick(d, x0 + 23, by + CH / 2.0 + 1, 22, (255, 255, 255, 255), 6)
        d.text((x0 + 62, by + CH / 2.0 + 1), ev["done"], font=f, fill=L.NAVY, anchor="lm")
    d.rounded_rectangle([bx + SLOT[0], by + SLOT[1], bx + SLOT[2], by + SLOT[3]],
                        radius=26, outline=L.BLUE[:3] + (int(70 + 90 * clamp((u - 1.6) / 0.4)),),
                        width=2)
    sc, bl, al, dy = L.appear(t, ev["t0"], ev["t1"], drift=-1.2)
    L.put(img, lay, 540, cy + dy, sc, 0, al, bl)
    cbox = {"name": "the", "x": int(cx - CARD_W / 2), "y": int(cy - CARD_H / 2),
            "w": CARD_W, "h": CARD_H, "layer": "front", "kind": "card"}
    if u >= 0.42:
        p = clamp((u - 0.42) / 1.30)
        e = p * p * (3 - 2 * p)
        pos = L.bez((1016, 1744), (896, 1546), (cx, cyy), e)
        pq = clamp(p - 1.0 / (1.30 * FPS))
        prev = L.bez((1016, 1744), (896, 1546), (cx, cyy), pq * pq * (3 - 2 * pq))
        art = _card()
        rot = -15.0 * (1 - e)
        s = (0.55 + 0.45 * e) * (L.spring(u, 1.72, 0.05, 9.0, 22.0) if u >= 1.72 else 1.0)
        vx, vy = (pos[0] - prev[0]) * 1.2, (pos[1] - prev[1]) * 1.2
        ca = al * clamp(p / 0.28)
        if abs(vx) + abs(vy) > 1.5:              # vệt mờ phía sau, thẻ vẫn đặc
            gh = art.copy()
            gh.putalpha(gh.getchannel("A").point(lambda v: int(v * 0.42)))
            L.put(img, gh, pos[0] - vx * 1.6, pos[1] - vy * 1.6, s * sc, rot - 2.0,
                  ca * 0.9, bl + 2.0)
        L.put(img, art, pos[0], pos[1], s * sc, rot, ca, bl)
        cbox = {"name": "the", "x": int(pos[0] - CARD_W / 2), "y": int(pos[1] - CARD_H / 2),
                "w": CARD_W, "h": CARD_H, "layer": "front", "kind": "card"}
    return [{"name": "khay-the", "x": L.BAND_X, "y": top, "w": CW, "h": CH,
             "layer": "front", "kind": "card"}, cbox]


# ------------------------------- rung_xoa --------------------------------------
def _pills(ev):
    key = ("pills", ev["id"])
    if key in A._c:
        return A._c[key]
    fs = 36
    items = []
    while fs > 24:
        items = [A.pill(it, L.PAPER, L.NAVY, PILL_H, 40, F(fs, "body", 600))
                 for it in ev["items"]]
        if sum(w for _l, w in items) + ROW_GAP * (len(items) - 1) <= 840:
            break
        fs -= 2
    add = None
    if ev.get("add"):
        f = L.fit(ev["add"], 560, 38, "display", 700, 28)
        add = A.pill(ev["add"], L.BLUE, (255, 255, 255, 255), 110, 56, f)
    A._c[key] = (items, add)
    return items, add


def _row(ids, widths, cy, gap=ROW_GAP):
    total = sum(widths[k] for k in ids) + gap * (len(ids) - 1)
    x, out = (W - total) / 2.0, {}
    for k in ids:
        out[k] = (x + widths[k] / 2.0, cy)
        x += widths[k] + gap
    return out


def _state(t, ev, ctx, items):
    rm = float(ev.get("t_remove") or (ev["t0"] + (ev["t1"] - ev["t0"]) * 0.55))
    gone = set(ev.get("remove") or [])
    widths = {k: w for k, (_l, w) in enumerate(items)}
    cy = L.band_top(ctx) + CH / 2.0
    now = [k for k in range(len(items))
           if not (k in gone and t >= rm + k * RM_STEP + RM_OUT)]
    prev = [k for k in range(len(items))
            if not (k in gone and t - 0.28 >= rm + k * RM_STEP + RM_OUT)]
    p_now, p_prev = _row(now, widths, cy), _row(prev, widths, cy)
    marks = [rm + k * RM_STEP + RM_OUT for k in gone if rm + k * RM_STEP + RM_OUT <= t]
    e = ease_out(clamp((t - max(marks)) / 0.30)) if marks else 1.0
    out = {}
    for k in now:
        t_in = ev["t0"] + 0.28 + k * 0.26
        if t < t_in:
            continue
        x0 = p_prev.get(k, p_now[k])[0]
        x = x0 + (p_now[k][0] - x0) * e
        y = cy
        rk = rm + k * RM_STEP
        if k in gone and rm - 0.30 <= t < rk + 0.16:
            damp = clamp((rk + 0.16 - t) / 0.46)
            x += 3.4 * damp * math.sin((t - rm) * 61)
            y += 2.2 * damp * math.cos((t - rm) * 53)
        sc = 0.94 + 0.06 * ease_out(clamp((t - t_in) / 0.30))
        al = 1.0
        if k in gone and t >= rk + 0.16:
            q = clamp((t - rk - 0.16) / 0.24)
            sc *= 1 - 0.30 * ease_out(q)
            al = 1 - ease_out(q)
        out[k] = (x, y, sc, al)
    return out, cy, rm, gone


def draw_rung_xoa(img, t, ev, ctx):
    items, addl = _pills(ev)
    st, cy, rm, gone = _state(t, ev, ctx, items)
    widths = {k: w for k, (_l, w) in enumerate(items)}
    boxes = []
    for k in sorted(st):
        x, y, sc, al = st[k]
        L.put(img, items[k][0], x, y, sc, 0, al, 0)
        if k in gone:
            rk = rm + k * RM_STEP
            p = clamp((t - rk) / 0.16)
            if p > 0 and t < rk + 0.30:
                A.badge_cross(img, x + widths[k] * sc / 2.0 - 4, y - 46 * sc, p)
        boxes.append({"name": "o-%d" % (k + 1), "x": int(x - widths[k] * sc / 2),
                      "y": int(y - PILL_H / 2 * sc), "w": int(widths[k] * sc),
                      "h": int(PILL_H * sc), "layer": "front"})
    if addl and t >= rm + 0.85:
        lay, w = addl
        dt = t - (rm + 0.85)
        sc = 1.0 + 0.10 * ease_out(clamp(dt / 0.16)) - 0.10 * ease_out(clamp((dt - 0.16) / 0.30))
        L.put(img, lay, W / 2.0, cy, sc, 0, clamp(dt / 0.10), 0)
        if dt < 0.62:
            p = clamp(dt / 0.62)
            L.ring(img, W / 2.0, cy, 70 + 190 * ease_out(p), L.BLUE, 110 * (1 - p), 4)
        boxes.append({"name": "o-them", "x": int(W / 2.0 - w * sc / 2), "y": int(cy - 55 * sc),
                      "w": int(w * sc), "h": int(110 * sc), "layer": "front"})
    return boxes


def describe(ev, ctx):
    top = L.band_top(ctx)
    if ev["type"] == "tha_the":
        return {"boxes": [{"name": "khay-the", "x": L.BAND_X, "y": top, "w": CW, "h": CH,
                           "layer": "front", "kind": "card"},
                          {"name": "the", "x": int(540 - CARD_W / 2), "y": int(top + (CH - CARD_H) / 2),
                           "w": CARD_W, "h": CARD_H, "layer": "front", "kind": "card"}]}
    items, _a = _pills(ev)
    st, cy, _rm, _g = _state(ctx["i"] / FPS, ev, ctx, items)
    widths = {k: w for k, (_l, w) in enumerate(items)}
    return {"boxes": [{"name": "o-%d" % (k + 1), "x": int(st[k][0] - widths[k] / 2),
                       "y": int(st[k][1] - PILL_H / 2), "w": widths[k], "h": PILL_H,
                       "layer": "front"} for k in sorted(st)]}


RENDERERS = {"tha_the": draw_tha_the, "rung_xoa": draw_rung_xoa}
