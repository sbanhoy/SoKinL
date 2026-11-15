#!/usr/bin/env python3
"""Nhóm e: bình luận rơi, bình luận kêu gọi, trang nhất báo, xấp ảnh dẫn chứng.

Mỗi hàm `(img, t, ev, ctx) -> list[box]`. Thẻ đặt ở vùng ngực y 950–1560 (footage
quay sát, không còn chỗ trên đầu), lấy mốc từ mask khung hiện tại. Chuyển động
vào/ra bằng ease, có nhịp ngay 3 khung đầu.
"""
import math

from PIL import Image

import lib_social as S
from lib_brand import F, FPS, H, W, WS, clamp, ease_out, paste_center
from lib_layers import anchors

CENTER = (540, 1170)
FAN_R = 420
PIVOT = 1670


def _logo():
    p = WS / "brand/sokinl/logo-icon.png"
    return Image.open(p).convert("RGBA") if p.exists() else None


def _alpha(lay, a):
    if a >= 0.995:
        return lay
    out = lay.copy()
    out.putalpha(out.getchannel("A").point(lambda v: int(v * max(0.0, a))))
    return out


def _fade(t, t1, dur=0.26):
    return 1.0 if t < t1 - dur else clamp((t1 - t) / dur)


def _stack(ev, ctx):
    y, out = S.chest(ctx), []
    for txt in ev["comments"][:3]:
        c = S.comment(txt, "người xem")
        out.append((c, y))
        y += c["h"] + 10
    return out


def draw_binh_luan_roi(img, t, ev, ctx):
    boxes = []
    fade = _fade(t, ev["t1"])
    for k, (c, y) in enumerate(_stack(ev, ctx)):
        start = ev["t0"] + 0.10 + k * 0.52
        if t < start or fade <= 0.01:
            continue
        u = clamp((t - start) / 0.28)
        top = y
        if u < 1:  # rơi 70 px từ ngang cằm, không với lên vùng miệng/mặt
            top = y - 70 + 70 * u * u
        else:
            bt = t - start - 0.28
            if bt < 0.24:
                top = y - 34 * 4 * (bt / 0.24) * (1 - bt / 0.24)
            top += 3.2 * math.sin((t - start) * 2.6 + k * 1.7)
        a = clamp((t - start) / 0.09) * fade
        lay = _alpha(c["lay"], a)
        if u < 1:
            lay = lay.rotate(-3.0 * (1 - u), resample=Image.BICUBIC, expand=True)
        img.alpha_composite(lay, (int(540 - lay.width / 2),
                                  int(top + c["lay"].height / 2 - lay.height / 2)))
        boxes.append({"name": "binh-luan-%d" % (k + 1), "x": 110, "y": int(top) + S.PAD,
                      "w": 860, "h": c["h"], "layer": "front"})
    return boxes


def draw_binh_luan_keu_goi(img, t, ev, ctx):
    c = S.comment(ev["text"], "SoKinL Studio", _logo())
    top = min(S.chest(ctx), 1262 - c["h"])
    dt = t - ev["t0"]
    p = ease_out(clamp(dt / 0.40))
    y = top + 54 * (1 - p) - 7 * math.sin(max(0.0, dt - 0.40) * 2.4)
    sc = 0.88 + 0.12 * p + 0.025 * math.sin(math.pi * clamp(dt / 0.5))
    a = clamp(dt / 0.14) * _fade(t, ev["t1"])
    paste_center(img, _alpha(c["lay"], a), 540, y + c["lay"].height / 2, sc, 1.0)
    beat = 1.0 + 0.07 * math.sin(dt * 7.2) * clamp(dt / 0.5)
    px, py = 540 + c["w"] / 2 - 62, y + S.PAD + 30
    paste_center(img, _alpha(S.pill(), a), px, py, 1.0, 1.0)
    paste_center(img, _alpha(S.heart(), a), px, py, beat, 1.0)
    return [{"name": "binh-luan", "x": 110, "y": int(y) + S.PAD, "w": 860,
             "h": c["h"], "layer": "front"}]


def _blit_rot(img, lay, cx, cy, sc, ang, a):
    if sc <= 0.01 or a <= 0.01:
        return
    if abs(sc - 1.0) > 0.002:
        lay = lay.resize((max(2, int(lay.width * sc)), max(2, int(lay.height * sc))),
                         Image.LANCZOS)
    if abs(ang) > 0.05:
        lay = lay.rotate(ang, resample=Image.BICUBIC, expand=True)
    if a < 0.995:
        lay = _alpha(lay, a)
    img.alpha_composite(lay, (int(cx - lay.width / 2), int(cy - lay.height / 2)))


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
    _blit_rot(img, page["lay"], 540, y, sc, ang,
              clamp(dt / 0.18) * clamp((ev["t1"] - t) / 0.14))
    return [{"name": "trang-bao", "x": 60, "y": 160, "w": 960, "h": 1480,
             "layer": "front"}]


def _cards(ev, plan):
    key = ("cards", ev["id"])
    if key in S.CACHE:
        return S.CACHE[key]
    base = WS / plan["assets"]
    imgs = ev["images"][:5]
    labels = ev.get("labels") or []
    illus = set(ev.get("illus") or [])
    n = max(1, len(imgs) - 1)
    out = []
    for k, name in enumerate(imgs):
        p = base / name
        if not p.exists():
            continue
        lab = labels[k] if k < len(labels) and labels[k] else (
            "ảnh minh hoạ" if k in illus else "")
        ang = -48 + 96 * k / n
        out.append((S.polaroid(p, lab), ang))
    S.CACHE[key] = out
    return out


def _slot(ang):
    r = math.radians(ang)
    return 540 + FAN_R * math.sin(r), PIVOT - FAN_R * math.cos(r)


def draw_xap_anh(img, t, ev, ctx):
    cards = _cards(ev, ctx["plan"])
    out = clamp((t - (ev["t1"] - 0.55)) / 0.55)
    boxes = []
    for k in sorted(range(len(cards)), key=lambda i: -abs(cards[i][1])):
        c, ang = cards[k]
        start = ev["t0"] + 0.10 * k
        u = ease_out(clamp((t - start) / 0.34))
        if u <= 0 or out >= 0.99:
            continue
        sx, sy = _slot(ang)
        x, y = 540 + (sx - 540) * u, CENTER[1] + (sy - CENTER[1]) * u
        rot, sc = ang * 0.55 * u, (0.80 + 0.20 * u) * (1 - 0.07 * abs(ang) / 48)
        if u >= 1:
            rot += 0.6 * math.sin(t * 2.1 + k * 1.4)
            y += 3.0 * math.sin(t * 2.5 + k * 1.1)
        a = clamp((t - start) / 0.10)
        if out > 0:
            x, y = x + (540 - x) * out, y + (1240 - y) * out
            rot, sc, a = rot * (1 - out), sc * (1 - 0.30 * out), a * (1 - out)
        _blit_rot(img, c["lay"], x, y, sc, rot, a)
        sc2 = 1 - 0.07 * abs(ang) / 48
        boxes.append({"name": "anh-%d" % (k + 1), "x": int(x - c["w"] * 0.52 * sc2),
                      "y": int(y - c["h"] * 0.52 * sc2), "w": int(c["w"] * 1.04 * sc2),
                      "h": int(c["h"] * 1.04 * sc2), "layer": "front", "kind": "image"})
    return boxes


def describe(ev, ctx):
    typ = ev["type"]
    if typ == "binh_luan_roi":
        boxes = [{"name": "binh-luan-%d" % (k + 1), "x": 110, "y": y + S.PAD,
                  "w": 860, "h": c["h"], "layer": "front"}
                 for k, (c, y) in enumerate(_stack(ev, ctx))]
        return {"boxes": boxes, "chest_y": S.chest(ctx)}
    if typ == "binh_luan_keu_goi":
        c = S.comment(ev["text"], "SoKinL Studio", _logo())
        y = min(S.chest(ctx), 1262 - c["h"])
        return {"boxes": [{"name": "binh-luan", "x": 110, "y": y + S.PAD, "w": 860,
                           "h": c["h"], "layer": "front"}]}
    if typ == "trang_nhat_bao":
        page = S.paper(ev, ctx["plan"])
        return {"boxes": [{"name": "trang-bao", "x": 60, "y": 160, "w": page["w"],
                           "h": page["h"], "layer": "front"}], "rotate_deg": 720}
    cards = _cards(ev, ctx["plan"])
    boxes = []
    for k, (c, ang) in enumerate(cards):
        x, y = _slot(ang)
        sc2 = 1 - 0.07 * abs(ang) / 48
        boxes.append({"name": "anh-%d" % (k + 1), "x": int(x - c["w"] * 0.52 * sc2),
                      "y": int(y - c["h"] * 0.52 * sc2), "w": int(c["w"] * 1.04 * sc2),
                      "h": int(c["h"] * 1.04 * sc2), "layer": "front", "kind": "image"})
    return {"boxes": boxes, "fan_deg": [-48, 48], "cards": len(cards)}
