#!/usr/bin/env python3
"""Nhóm e (SoKinL Minimal 04+06): bình luận rơi/kêu gọi, xấp ảnh dẫn chứng.

Thẻ ở vùng ngực y 1010–1450; vào bằng scale+blur+ease, rơi/xoè có motion blur nhẹ.
"""
import math

from PIL import Image

import lib_social as S
import lib_style as St
from lib_brand import FPS, H, W, WS, clamp, ease_out, paste_center
from lib_layers import anchors

FAN_R = 410
PIVOT = 1545
ANG = (-36, -18, 0, 18, 36)


def _logo():
    p = WS / "brand/sokinl/logo-icon.png"
    return Image.open(p).convert("RGBA") if p.exists() else None


def _anim(t, t0, t1):
    """Gộp vào (0,34 s) + ra (0,22 s) của lib_style thành (scale, blur, alpha)."""
    sc, bl, a = St.enter(t, t0)
    if t > t1 - 0.22:
        s2, b2, a2 = St.exit_(t, t1)
        return sc * s2, max(bl, b2), a * a2
    return sc, bl, a


def _stack(ev, ctx):
    y, out = S.chest(ctx), []
    for txt in ev["comments"][:3]:
        c = S.comment(txt, "người xem")
        out.append((c, y))
        y += c["h"] - 8
    return out


def _fall(t, start, y):
    """Rơi 136 px (nhanh dần) rồi nảy 2 nhịp mềm; trả (top, motion_blur_px)."""
    fall = 0.44
    dt = t - start
    if dt < fall:
        u = clamp(dt / fall)
        return y - 136 + 136 * u * u, 26.0 * u
    bt = dt - fall
    for s0, dur, amp in ((0.0, 0.20, 16.0), (0.20, 0.16, 6.0)):
        if bt < s0 + dur:
            v = (bt - s0) / dur
            return y - amp * 4 * v * (1 - v), 0.0
    return y, 0.0


def draw_binh_luan_roi(img, t, ev, ctx):
    boxes = []
    for k, (c, y) in enumerate(_stack(ev, ctx)):
        start = ev["t0"] + 0.10 + k * 0.50
        if t < start:
            continue
        top, mb = _fall(t, start, y)
        sc, bl, a = _anim(t, start, ev["t1"])
        if a <= 0.01:
            continue
        lay = St.apply_ent(c["lay"], sc, bl, a)
        if mb > 0.6:
            lay = St.motion_blur(lay, 0, -mb, 3)
        else:
            top += 2.6 * math.sin((t - start) * 2.4 + k * 1.6)
        img.alpha_composite(lay, (int(W / 2 - lay.width / 2), int(top - St.PAD)))
        boxes.append({"name": "binh-luan-%d" % (k + 1), "x": int(W / 2 - c["w"] / 2),
                      "y": int(top), "w": c["w"], "h": c["h"], "layer": "front",
                      "kind": "card"})
    return boxes


def draw_binh_luan_keu_goi(img, t, ev, ctx):
    c = S.comment(ev["text"], "SoKinL Studio", _logo())
    top = min(S.chest(ctx), 1246 - c["h"])
    dt = t - ev["t0"]
    sc, bl, a = _anim(t, ev["t0"], ev["t1"])
    pop = 0.92 + 0.08 * St.ease_expo(clamp(dt / 0.34)) + 0.012 * math.sin(
        math.pi * clamp(dt / 0.50))
    y = top + 54 * (1 - St.ease_expo(clamp(dt / 0.40))) - 6 * math.sin(
        max(0.0, dt - 0.40) * 2.2)
    St.put_card(img, c["lay"], W / 2, y + c["h"] / 2, sc * pop, 0.0, a, bl)
    beat = 1.0 + 0.09 * math.sin(dt * 6.6) * clamp(dt / 0.45)
    px, py = W / 2 + c["w"] / 2 - 62, y + c["h"] - 54
    St.put_card(img, S.pill(), px, py, sc, 0.0, a)
    paste_center(img, St.apply_ent(S.heart(), 1.0, 0.0, a), px, py, sc * beat, 1.0)
    return [{"name": "binh-luan", "x": int(W / 2 - c["w"] / 2), "y": int(y),
             "w": c["w"], "h": c["h"], "layer": "front", "kind": "card"}]


def draw_trang_nhat_bao(img, t, ev, ctx):
    page = S.paper(ev, ctx["plan"])
    dt = t - ev["t0"]
    span = max(0.5, ev["t1"] - ev["t0"])
    e = ease_out(clamp(dt / min(1.05, span * 0.52)))
    out = clamp((t - (ev["t1"] - 0.60)) / 0.60)
    veil = Image.new("RGBA", (W, H), (6, 12, 32, int((132 + 52 * e) * (1 - 0.9 * out))))
    img.alpha_composite(veil)
    ang = 720 * (1 - e) + 16 * out * out + 1.1 * e * math.sin(dt * 1.5)
    sc = (0.045 + 0.955 * e) * (1 - 0.08 * out) * (1 + 0.005 * e * math.sin(dt * 1.3))
    y = 960 - 60 * (1 - e) + 1400 * out * out + 8 * e * math.sin(dt * 1.1)
    St.put_card(img, page["lay"], 540, y, sc, ang,
              clamp(dt / 0.18) * clamp((ev["t1"] - t) / 0.14))
    return [{"name": "trang-bao", "x": 60, "y": 160, "w": 960, "h": 1480,
             "layer": "front"}]


def _cards(ev, plan):
    key = ("cards", ev["id"])
    if key in S.CACHE:
        return S.CACHE[key]
    base = WS / plan["assets"]
    labels = ev.get("labels") or []
    illus = set(ev.get("illus") or [])
    out = []
    for k, name in enumerate(ev["images"][:5]):
        p = base / name
        if not p.exists():
            continue
        lab = labels[k] if k < len(labels) and labels[k] else (
            "ảnh minh hoạ" if k in illus else "")
        out.append(S.polaroid(p, lab))
    S.CACHE[key] = out
    return out


def _slot(ang):
    r = math.radians(ang)
    return W / 2 + FAN_R * math.sin(r), PIVOT - FAN_R * math.cos(r)


def draw_xap_anh(img, t, ev, ctx):
    cards = _cards(ev, ctx["plan"])
    out = clamp((t - (ev["t1"] - 0.55)) / 0.55)
    boxes = []
    for k in sorted(range(len(cards)), key=lambda i: -abs(ANG[i % 5])):
        c, ang = cards[k], ANG[k % 5]
        start = ev["t0"] + 0.05 * k
        u = St.ease_expo(clamp((t - start) / 0.46))
        if u <= 0.0 or out >= 0.995:
            continue
        tx, ty = _slot(ang)
        prev = St.ease_expo(clamp((t - start - 0.05) / 0.46))
        dx = ((tx - W / 2) * (u - prev)) * 1.6
        dy = ((ty - 1250) * (u - prev)) * 1.6
        x, y = W / 2 + (tx - W / 2) * u, 1250 + (ty - 1250) * u
        rot = ang * 0.62 * u
        sc = (0.82 + 0.18 * u) * (1 - 0.26 * abs(ang) / 36)
        if u >= 0.999:
            rot += 0.5 * math.sin(t * 1.9 + k * 1.3)
            y += 2.6 * math.sin(t * 2.2 + k * 1.1)
        a = clamp((t - start) / 0.12)
        if out > 0:
            x, y = x + (W / 2 - x) * out, y + (1215 - y) * out
            rot, sc, a = rot * (1 - out), sc * (1 - 0.18 * out), a * (1 - out)
        lay = c["lay"]
        if abs(dx) + abs(dy) > 1.5 and out <= 0:
            lay = St.motion_blur(lay, dx, dy, 3)
        St.put_card(img, lay, x, y, sc, rot, a)
        boxes.append({"name": "anh-%d" % (k + 1), "x": int(x - c["w"] * sc / 2),
                      "y": int(y - c["h"] * sc / 2), "w": int(c["w"] * sc),
                      "h": int(c["h"] * sc), "layer": "front", "kind": "image"})
    return boxes


def describe(ev, ctx):
    typ = ev["type"]
    if typ == "binh_luan_roi":
        boxes = [{"name": "binh-luan-%d" % (k + 1), "x": int(W / 2 - c["w"] / 2),
                  "y": y, "w": c["w"], "h": c["h"], "layer": "front", "kind": "card"}
                 for k, (c, y) in enumerate(_stack(ev, ctx))]
        return {"boxes": boxes, "chest_y": S.chest(ctx)}
    if typ == "binh_luan_keu_goi":
        c = S.comment(ev["text"], "SoKinL Studio", _logo())
        y = min(S.chest(ctx), 1246 - c["h"])
        return {"boxes": [{"name": "binh-luan", "x": int(W / 2 - c["w"] / 2), "y": y,
                           "w": c["w"], "h": c["h"], "layer": "front",
                           "kind": "card"}]}
    if typ == "trang_nhat_bao":
        page = S.paper(ev, ctx["plan"])
        return {"boxes": [{"name": "trang-bao", "x": 60, "y": 160, "w": page["w"],
                           "h": page["h"], "layer": "front"}], "rotate_deg": 720}
    cards = _cards(ev, ctx["plan"])
    boxes = []
    for k, c in enumerate(cards):
        ang = ANG[k % 5]
        x, y = _slot(ang)
        sc = 1 - 0.26 * abs(ang) / 36
        boxes.append({"name": "anh-%d" % (k + 1), "x": int(x - c["w"] * sc / 2),
                      "y": int(y - c["h"] * sc / 2), "w": int(c["w"] * sc),
                      "h": int(c["h"] * sc), "layer": "front", "kind": "image"})
    return {"boxes": boxes, "fan_deg": [-36, 36], "cards": len(cards)}
