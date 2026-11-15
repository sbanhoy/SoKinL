#!/usr/bin/env python3
"""Nhóm C — chữ chuyển động kiểu SoKinL Minimal (04 + 06): câu mở, chữ đóng dấu,
phụ đề khổng lồ, thẻ tiêu đề. Mốc cằm/vai và chỗ trống đo từ mask khung hiện tại
nên footage đổi cỡ người vẫn không đè mặt; lớp chữ dựng sẵn rồi cache."""
import math
from PIL import Image, ImageDraw, ImageFilter

import lib_style as S
from lib_brand import F, H, W, clamp, rgba
from lib_textmotion import (BLUE, INK, PAPER, PERSIMMON, SLATE, SPARK, band, ease_expo,
                            fit_lines, fit_row, pill_layer, scene_paste, shake, spot,
                            stamp_layer, text_box, text_layer, title_base)

_C = {}


# 1. câu mở: một nhịp đều, chữ khoá trong viên thuốc --------------------------------
def _mo(ev):
    key = ("mo", ev["id"])
    if key in _C:
        return _C[key]
    words = [str(w).strip() for w in ev["words"] if str(w).strip()]
    font, gap, items, tot = fit_row(words, str(ev.get("key") or words[-1]).strip(), 880)
    x = (W - tot) / 2.0
    for it in items:
        it["cx"], x = x + it["w"] / 2.0, x + it["w"] + gap
        it["lay"] = pill_layer(it["wd"], font) if it["key"] else None
    ph = max([it["lay"].height for it in items if it["lay"]] or [0]) - 2 * S.PAD
    cw, ch = int(tot + 96), int(ph + 16)
    _C[key] = {"items": items, "font": font, "tot": tot, "cw": cw, "ch": ch,
               "card": S.card(cw, ch, r=42, fill=S.PAPER)}
    return _C[key]


def draw_cau_mo(img, t, ev, ctx):
    L, (chin, _sh) = _mo(ev), band(ctx)
    cy = clamp(chin + 70, 1188, 1226)
    content = Image.new("RGBA", (L["cw"] + 2 * S.PAD, L["ch"] + 2 * S.PAD), (0, 0, 0, 0))
    content.alpha_composite(L["card"])
    lc = S.PAD + L["ch"] / 2.0
    for k, it in enumerate(L["items"]):
        ts = ev["t0"] + k * 0.15
        if t < ts:
            continue
        lx = S.PAD + L["cw"] / 2.0 + it["cx"] - W / 2.0
        if it["lay"] is not None:
            e = ease_expo(clamp((t - ts) / 0.20))
            S.paste(content, it["lay"], lx - it["lay"].width / 2.0,
                    lc - it["lay"].height / 2.0 + 12 * (1 - e), e)
        S.reveal_words(content, t, ts, 0.30, it["wd"], L["font"],
                       INK if not it["key"] else (255, 255, 255, 255), lx, lc,
                       maxw=int(L["font"].getlength(it["wd"])) + 80, maxlines=2,
                       stagger=0.05, fit=12)
    s1, b1, a1 = S.enter(t, ev["t0"], 0.32)
    s2, b2, a2 = S.exit_(t, ev["t1"], 0.24)
    sc = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    S.put_card(sc, content, W / 2.0, cy, s1 * s2, 0.0, min(a1, a2), b1 + b2)
    scene_paste(img, sc)


# 2. chữ đóng dấu: đập 5 khung ở vùng thoáng nhất ------------------------------------
def _dau(ev):
    key = ("dau", ev["id"])
    if key in _C:
        return _C[key]
    txt, font = str(ev["text"]).upper(), None
    font = fit_lines([txt], 520, 96, 52)[0]
    _C[key] = {"lay": stamp_layer(txt, font, PERSIMMON),
               "w": int(font.getlength(txt)) + 104, "h": sum(font.getmetrics()) + 60}
    return _C[key]


def draw_dong_dau(img, t, ev, ctx):
    Sd = _dau(ev)
    cx, cy = spot(ctx, Sd["w"], Sd["h"], 1400, 1596)
    dt = t - ev["t0"]
    p = clamp(dt / (5 / 30.0))
    sc, a = 1 + 1.45 * (1 - S.ease_expo(p)), clamp(dt / 0.08)
    if dt > 0.30:
        sc *= 1 + 0.010 * clamp((dt - 0.30) / max(0.4, ev["t1"] - ev["t0"] - 0.3))
    lay = S.apply_ent(Sd["lay"], sc, 0.0, a)
    img.paste(lay, (int(cx - lay.width / 2),
                    int(cy - lay.height / 2 - 84 * (1 - S.ease_expo(p)))), lay)
    if 5 / 30.0 <= dt < 9 / 30.0:
        k = (dt - 5 / 30.0) / (4 / 30.0)
        shake(img, 7 * (1 - k) * math.cos(dt * 95), 5 * (1 - k) * math.sin(dt * 78))


# 3. phụ đề khổng lồ: viền mảnh, bóng mềm, vào bằng scale 0,94→1 + blur --------------
def _phu(ev):
    key = ("phu", ev["id"])
    if key in _C:
        return _C[key]
    items = []
    for c in ev["chunks"]:
        txt = str(c["text"]).upper()
        font, st = fit_lines([txt], 900, 224, 96)[0], None
        st = max(2, int(font.size * 0.040))
        sp = text_layer(txt, font, SPARK, stroke=st, pad=10, shadow=12)
        items.append({"t": float(c["t"]), "spark": sp,
                      "white": text_layer(txt, font, PAPER, stroke=st, pad=10, shadow=12)})
    _C[key] = {"items": items}
    return _C[key]


def draw_phu_de_khong_lo(img, t, ev, ctx):
    items, (chin, _sh) = _phu(ev)["items"], band(ctx)
    h = max(it["spark"].height for it in items)
    cy = min(max(chin + 26, 1162) + h / 2.0, 1548 - h / 2.0)
    now = max([k for k, it in enumerate(items) if t >= it["t"]] or [0])
    p = clamp((t - ev["t0"]) / max(0.01, ev["t1"] - ev["t0"]))
    sc = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for k in (now - 1, now):
        if k < 0:
            continue
        it, lay = items[k], items[k]["white" if k < now else "spark"]
        q = clamp((t - items[now]["t"]) / 0.16) if k < now else 0.0
        s, b, a = ((1.0 + 0.03 * q, 7.0 * q, 1.0 - q) if k < now
                   else S.enter(t, it["t"], 0.32))
        lay = S.apply_ent(lay, s * (1 + 0.010 * p), b, a)
        S.paste(sc, lay, W / 2.0 - lay.width / 2.0, cy - lay.height / 2.0 + 4 * (1 - p))
    img.alpha_composite(sc)


# 4. thẻ tiêu đề toàn khung kiểu 04 --------------------------------------------------
def _the(ev):
    key, lines = ("the", ev["id"]), [str(s) for s in ev["lines"]][:2]
    if key in _C:
        return _C[key]
    font, lh, cy0 = fit_lines(lines)
    _C[key] = {"base": title_base(), "lines": lines, "font": font, "lh": lh, "cy0": cy0,
               "top": cy0 - font.size * 0.52,
               "bot": cy0 + (len(lines) - 1) * lh + font.size * 0.52}
    return _C[key]


def draw_the_tieu_de(img, t, ev, ctx):
    T, t0, t1 = _the(ev), ev["t0"], ev["t1"]
    sc = T["base"].copy()
    d = ImageDraw.Draw(sc)
    e_in, e_out = (S.ease_expo(clamp((t - t0) / 0.40)),
                   S.ease_expo(clamp((t1 - t) / 0.30)))
    p = clamp((t - t0) / max(0.01, t1 - t0))
    rp = S.ease_expo(clamp((t - t0 - 0.06) / 0.42))
    top, bot = T["top"], T["bot"]
    d.rounded_rectangle([64, top, 72, top + (bot - top) * rp], radius=4, fill=BLUE)
    for k, s in enumerate(T["lines"]):
        S.reveal_words(sc, t, t0 + 0.06 + k * 0.16, 0.55, s, T["font"], INK,
                       104 + T["font"].getlength(s) / 2.0, T["cy0"] + k * T["lh"],
                       maxw=int(T["font"].getlength(s)) + 80, maxlines=1,
                       stagger=0.055, fit=14)
    q = clamp((e_in - 0.45) / 0.55) * (1.0 - 0.6 * (1.0 - e_out))
    d.rectangle([104, bot + 80, 120, bot + 96], fill=rgba("spark", int(255 * q)))
    d.text((140, bot + 88), "SoKinL Studio", font=F(40, "body", 600),
           fill=rgba("slate", int(255 * q)), anchor="lm")
    scene_paste(img, sc, (1.04 - 0.04 * e_in) * (1 + 0.045 * p) * (1 + 0.03 * (1 - e_out)),
                10.0 * (1 - e_in) + 8.0 * (1 - e_out), min(e_in, e_out))


# layout cho <tag>-layout.json --------------------------------------------------------
def describe(ev, ctx):
    typ, (chin, _sh) = ev["type"], band(ctx)
    if typ == "cau_mo":
        L, cy = _mo(ev), clamp(chin + 72, 1190, 1230)
        boxes = [text_box("the", W / 2.0 - L["cw"] / 2.0, cy - L["ch"] / 2.0,
                          L["cw"], L["ch"], "card")]
        boxes += [text_box("chu-%d" % (k + 1), it["cx"] - it["w"] / 2.0,
                           cy - L["font"].size * 0.62, it["w"], L["font"].size * 1.24)
                  for k, it in enumerate(L["items"])]
        return {"font_px": L["font"].size, "card": [L["cw"], L["ch"]],
                "words": [it["wd"] for it in L["items"]], "boxes": boxes}
    if typ == "dong_dau":
        Sd = _dau(ev)
        cx, cy = spot(ctx, Sd["w"], Sd["h"], 1400, 1596)
        c, s = math.cos(math.radians(6)), math.sin(math.radians(6))
        rw, rh = Sd["w"] * c + Sd["h"] * s, Sd["w"] * s + Sd["h"] * c
        return {"impact_frame": 5, "shake_frames": 4,
                "boxes": [text_box("con-dau", cx - rw / 2.0, cy - rh / 2.0, rw, rh)]}
    if typ == "phu_de_khong_lo":
        P = _phu(ev)
        h = max(it["spark"].height for it in P["items"])
        w = max(it["spark"].width for it in P["items"])
        cy = min(max(chin + 26, 1162) + h / 2.0, 1548 - h / 2.0)
        return {"chunks": len(P["items"]),
                "boxes": [text_box("phu-de", W / 2.0 - w / 2.0, cy - h / 2.0, w, h)]}
    T = _the(ev)
    boxes = [text_box("nen", 0, 0, W, H, "bg"),
             text_box("vach", 64, T["top"], 8, T["bot"] - T["top"])]
    boxes += [text_box("dong-%d" % (k + 1), 104, T["cy0"] + k * T["lh"]
                       - T["font"].size * 0.55, T["font"].getlength(s), T["font"].size * 1.1)
              for k, s in enumerate(T["lines"])]
    return {"zoom_pct": 1.2, "boxes": boxes}

RENDERERS = {"cau_mo": draw_cau_mo, "dong_dau": draw_dong_dau,
             "phu_de_khong_lo": draw_phu_de_khong_lo, "the_tieu_de": draw_the_tieu_de}
