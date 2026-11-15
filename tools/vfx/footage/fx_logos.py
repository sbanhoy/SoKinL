#!/usr/bin/env python3
"""`icon_dap`: logo/thẻ đập vào 0 → 1,15 → 1, lệch 4 khung, không đặt lên mặt.

Không có file logo → thẻ rộng 300x160 (lib_placeholder); có logo thì giữ tile F0.
"""
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

from lib_brand import F, FPS, W, WS, clamp, ease_out, fit_size, wrap
from lib_placeholder import card as _ph, draw_wide

MAP = {"claude": "claude-icon.png", "deepseek": "deepseek-icon.png",
       "command-code": "commandcode-icon.png", "commandcode": "commandcode-icon.png",
       "sokinl": "logo-icon.png"}
LAG = 4 / 30
_LOGO = {}
_ART = {}
_ROW = {}


def _file(plan, name):
    if not name:
        return None
    base = Path(plan["assets"])
    base = base if base.is_absolute() else WS / base
    n = MAP.get(name.lower(), name)
    cand = [base / n, WS / "brand/sokinl" / n]
    return next((p for p in cand if p.exists()), None)


def _logo(plan, name):
    p = _file(plan, name)
    if p is None:
        return None
    if p not in _LOGO:
        _LOGO[p] = Image.open(p).convert("RGBA")
    return _LOGO[p]


def _tile(logo, size=186, radius=48, pad=0.20, label=""):
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=(255, 255, 255, 252))
    if logo is None:
        return _ph(label, size)
    inner = int(size * (1 - pad * 2))
    lg, k = logo, min(inner / logo.width, inner / logo.height)
    lg = lg.resize((max(1, int(lg.width * k)), max(1, int(lg.height * k))), Image.LANCZOS)
    im.alpha_composite(lg, (int((size - lg.width) / 2), int((size - lg.height) / 2)))
    return im


def _label(s, size=36, color=(255, 255, 255, 255)):
    f = F(size, "display")
    w = int(f.getlength(s)) + 44
    lay = Image.new("RGBA", (w, int(size * 1.8)), (0, 0, 0, 0))
    ImageDraw.Draw(lay).text((w / 2, lay.height / 2), s, font=f, fill=color, anchor="mm",
                             stroke_width=5, stroke_fill=(6, 13, 43, 200))
    return lay


def _card(logo, name, role, w=490, h=230):
    key = ("card", name, role, getattr(logo, "filename", None))
    if key in _ART:
        return _ART[key]
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sh = Image.new("RGBA", (w + 80, h + 80), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([40, 48, 40 + w, 48 + h], radius=44,
                                         fill=(0, 0, 0, 120))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(20)).crop((0, 0, w, h)))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=40, fill=(255, 255, 255, 250))
    im.alpha_composite(_tile(logo, 96, 28, 0.18, label=name), (26, 66))
    d = ImageDraw.Draw(im)
    d.text((146, 82), name, font=fit_size(name, w - 180, 40, "display", 2, 24),
           fill=(11, 22, 56), anchor="lm")
    lines = wrap(role, F(28, "body", 500), w - 168)[:2]
    y = 126 if len(lines) == 1 else 118
    for ln in lines:
        d.text((146, y), ln, font=F(28, "body", 500), fill=(60, 72, 96), anchor="lm")
        y += 36
    _ART[key] = im
    return im


def _slam(dt, dur=0.30):
    """0 → 1,15 → 1: vào nhanh quá đà rồi lùi mềm (không nhảy cụt)."""
    if dt < 0:
        return 0.0
    p = min(1.0, dt / dur)
    if p < 0.60:
        return ease_out(p / 0.60) * 1.15
    return 1.15 - 0.15 * ease_out((p - 0.60) / 0.40)


def _mode(items):
    return "card" if any(":" in it["label"] for it in items) else "tile"


def _wide(items, plan):
    """Không có file logo nào: thẻ rộng 300x160; nhánh có logo giữ tile F0."""
    return _mode(items) == "tile" and all(_logo(plan, it.get("logo")) is None
                                          for it in items)


def _row_y(ev, ctx):
    """Hàng tile ở y=337; chạm đầu/người thì hạ xuống y=1000, vẫn trên phụ đề."""
    if ev["id"] in _ROW:
        return _ROW[ev["id"]]
    y = 337
    m = ctx["mask"](int(round((ev["t0"] + ev["t1"]) / 2 * FPS))) \
        if ctx and ctx.get("mask") else None
    if m is not None:
        box = m.crop((110, 337, 970, 523))
        h = box.histogram()
        if sum(h[41:]) / max(1, box.width * box.height) > 0.15:
            y = 1000
    _ROW[ev["id"]] = y
    return y


def _pos(n, mode, y=337, wide=False):
    if wide:
        gap = 340
        return [(int(W / 2 - gap * (n - 1) / 2 + gap * k - 150), y) for k in range(n)]
    if mode == "card":
        start = (W - (490 * n + 20 * (n - 1))) // 2
        return [(start + k * 510, 220) for k in range(n)]
    span = 0 if n == 1 else (650 if n == 2 else 780)
    cen = [int(W / 2 - span / 2 + span / (n - 1) * k) for k in range(n)] if n > 1 \
        else [W // 2]
    return [(c - 93, y) for c in cen]


def _boxes(ev, ctx):
    items, mode = ev["items"], _mode(ev["items"])
    wide = _wide(items, ctx["plan"])
    pos = _pos(len(items), mode, _row_y(ev, ctx), wide)
    out = []
    for k, it in enumerate(items):
        x, y = pos[k]
        tag = re.sub(r"[^a-z0-9]+", "-", it["label"].lower()).strip("-") or "item"
        if wide:
            out += [{"name": "the-" + tag, "x": x, "y": y, "w": 300, "h": 160,
                     "layer": "front", "kind": "card"},
                    {"name": "nhan-" + tag, "x": x + 116, "y": y + 34, "w": 164,
                     "h": 92, "layer": "front", "kind": "text"}]
        elif mode == "tile":
            out += [{"name": "the-" + tag, "x": x, "y": y, "w": 186, "h": 186,
                     "layer": "front", "kind": "image"},
                    {"name": "nhan-" + tag, "x": x - 32, "y": y + 191, "w": 250,
                     "h": 62,
                     "layer": "front"}]
        else:
            out.append({"name": "the-" + tag, "x": x, "y": y, "w": 490, "h": 230,
                        "layer": "front"})
    return out


def draw_icon_dap(img, t, ev, ctx):
    items, mode = ev["items"], _mode(ev["items"])
    wide = _wide(items, ctx["plan"])
    pos = _pos(len(items), mode, _row_y(ev, ctx), wide)
    out = clamp((ev["t1"] - t) / 0.30)
    for k, it in enumerate(items):
        dt, sc = t - ev["t0"] - k * LAG, 0.0
        sc = _slam(dt)
        if sc <= 0.01:
            continue
        x, y = pos[k]
        if wide:
            sw = dt / 0.24
            draw_wide(img, it["label"], x + 150, y + 80, sc, clamp(dt / 0.10) * out,
                      sw if 0.0 <= sw <= 1.0 else None)
            continue
        logo = _logo(ctx["plan"], it.get("logo"))
        if mode == "tile":
            tile = _tile(logo, label=it["label"])
            r = max(2, int(tile.width * sc))
            tile = tile.resize((r, r), Image.LANCZOS)
            cx = x + 93
            img.alpha_composite(tile, (int(cx - r / 2), int(y + 93 - r / 2)))
            lbl = _label(it["label"])
            img.alpha_composite(lbl, (int(cx - lbl.width / 2), y + 191))
        else:
            a = clamp(out * 1.2)
            card = _card(logo, *((it["label"].split(":", 1) + [""])[:2]))
            w_, h_ = max(2, int(card.width * sc)), max(2, int(card.height * sc))
            c = card.resize((w_, h_), Image.LANCZOS)
            if a < 1:
                c = c.copy()
                c.putalpha(c.getchannel("A").point(lambda v: int(v * a)))
            img.alpha_composite(c, (int(x + 245 - w_ / 2), int(y + 115 - h_ / 2)))
    return _boxes(ev, ctx)


def describe(ev, ctx):
    return {"boxes": _boxes(ev, ctx)}
