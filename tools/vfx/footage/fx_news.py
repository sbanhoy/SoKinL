#!/usr/bin/env python3
"""Ba cảnh bản tin SoKinL Minimal: `bao_nguon` (kiểu 06), `the_nguoi` (kiểu 04/#35),
`the_logo`. Nền xám sáng, thẻ bo góc bóng mềm, chữ hiện từng chữ, dải highlight
quét theo đúng câu đọc (dò bằng OCR Apple Vision trên ảnh chụp bài báo).
"""
from PIL import Image, ImageDraw

import lib_news as N
import lib_style as S
from lib_brand import F, H, W, WS, clamp, fit_size, rgba

RENDERERS = {}
_C = {}
CW, TILT = 960, -2.5                        # thẻ ảnh báo (cao theo tỉ lệ ảnh)
TW, TH, TCY = 780, 820, 980                 # thẻ video người


def _src(ev, plan):
    """Ảnh chụp bài báo trong plan.assets, nạp một lần, thu về rộng ≤ 1080."""
    if ev["image"] not in _C:
        im = Image.open(WS / plan["assets"] / ev["image"]).convert("RGB")
        if im.width > 1080:
            im = im.resize((1080, int(im.height * 1080.0 / im.width)), Image.LANCZOS)
        _C[ev["image"]] = im
    return _C[ev["image"]]


def _bands(ev, plan):
    """Dải highlight trên ảnh gốc, dò bằng OCR (cache theo sự kiện); [] nếu không thấy."""
    key = ("b", ev["id"])
    if key not in _C:
        words = N.ocr(str(WS / plan["assets"] / ev["image"]))
        _C[key] = [N.find_phrase(words, s) for s in ev.get("highlight") or []]
        if not any(_C[key]):
            print("CANH BAO: OCR khong thay highlight %s" % ev["id"], flush=True)
    return _C[key]


def _geo(ev, plan):
    """Thẻ ảnh cao theo tỉ lệ ảnh thật, đáy thẻ cố định để nhãn/chú thích không nhảy."""
    src = _src(ev, plan)
    ratio = src.height / float(src.width)
    mode = "contain" if ratio < 0.5 else "cover"
    ch = int(clamp(CW * ratio + (152 if mode == "contain" else 0), 260, 760))
    return {"ch": ch, "cy": 900.0, "mode": mode, "lab": 900 - ch / 2.0 - 116}  # căn giữa dọc, thẻ to hơn (v3)


def _b(name, x, y, w, h, kind="text", layer="front"):
    return {"name": name, "x": int(x), "y": int(y), "w": int(w), "h": int(h),
            "layer": layer, "kind": kind}


def _rot_bbox(w, h, deg):
    """Khung bao của hình w×h sau khi xoay deg độ (đo bằng radian)."""
    import math
    a = abs(math.radians(deg))
    return int(w * math.cos(a) + h * math.sin(a)), int(w * math.sin(a) + h * math.cos(a))


def _finish(img, sc, alpha=1.0, blur=0.0):
    """Dán cả cảnh lên khung video với độ mờ + blur (vào/ra phóng nhẹ + mờ)."""
    if alpha <= 0.01:
        return
    img.alpha_composite(S.apply_ent(sc, 1.0, blur, alpha))


def _footer(sc, y, txt):
    """Chân trang tạp chí: đường kẻ tóc + một dòng nhỏ xám."""
    d = ImageDraw.Draw(sc)
    d.line([(96, y - 40), (W - 96, y - 40)], fill=S.HAIR, width=2)
    d.text((96, y), txt, font=F(27, "body", 600), fill=rgba("slate"), anchor="lm")


# ------------------------------- kiểu 06: bản tin có nguồn -------------------------------
def draw_bao_nguon(img, t, ev, ctx):
    t0, t1 = ev["t0"], ev["t1"]
    g = _geo(ev, ctx["plan"])
    p = clamp((t - t0) / max(0.01, t1 - t0))
    sc = Image.new("RGBA", (W, H), S.BG)
    content, k, ox, oy = N.content(_src(ev, ctx["plan"]), CW, g["ch"], 1.02 + 0.03 * p,
                                   0.5, (-8 + 16 * p, 0), 34, g["mode"])
    lay = S.card(CW, g["ch"], 34)
    lay.alpha_composite(content, (S.PAD, S.PAD))
    n = 0
    for group in _bands(ev, ctx["plan"]):
        for b in group:
            q = N.mapbox(b, k, ox, oy)
            dy = max(3.0, (q[3] - q[1]) * 0.18)
            q = [max(4, q[0] - 9), max(4, q[1] - dy), min(CW - 4, q[2] + 9),
                 min(g["ch"] - 4, q[3] + dy)]
            S.highlight_sweep(lay, t, t0 + 0.85 + 0.42 * n, 0.72,
                              [q[0] + S.PAD, q[1] + S.PAD, q[2] + S.PAD, q[3] + S.PAD])
            n += 1
    s_in, b_in, a_in = S.enter(t, t0, 0.34)
    s_out, b_out, a_out = S.exit_(t, t1, 0.34)
    S.put_card(sc, lay, W / 2, g["cy"], s_in * s_out, TILT)
    lab = S.pill("NGUỒN: %s · %s" % (ev["source"], ev.get("date", "")), F(29, "body", 700))
    S.paste(sc, lab, (W - lab.width) / 2, g["lab"], a_in)
    S.reveal_words(sc, t, t0 + 1.05, min(2.2, t1 - t0 - 1.4), ev["caption_vi"],
                   F(42, "body", 700), S.SPARK, W / 2, g["cy"] + g["ch"] / 2 + 190,
                   maxw=900, maxlines=2,
                   stagger=0.06, stroke=6)
    _footer(sc, 1560, "SoKinL Studio · %s" % ev.get("date", ""))
    _finish(img, sc, min(a_in, a_out), max(b_in, b_out) * 0.55)


# ------------------------------- kiểu 04 / #35: thẻ video -------------------------------
def draw_the_nguoi(img, t, ev, ctx):
    t0, t1 = ev["t0"], ev["t1"]
    p = clamp((t - t0) / max(0.01, t1 - t0))
    sc = Image.new("RGBA", (W, H), S.BG)
    content, _k, _ox, _oy = N.content(ctx["graded_frame"], TW, TH, 1.0 + 0.02 * p,
                                      0.06, (0, 0), 34)
    lay = S.card(TW, TH, 34)
    lay.alpha_composite(content, (S.PAD, S.PAD))
    s_in, b_in, a_in = S.enter(t, t0, 0.34)
    s_out, b_out, a_out = S.exit_(t, t1, 0.30)
    S.put_card(sc, lay, W / 2, TCY, s_in * s_out, 0.0, min(a_in, a_out),
               max(b_in, b_out) * 0.4)
    tag = S.pill(ev["label"].upper(), F(26, "body", 700), fg=rgba("blue"),
                 fill=(255, 255, 255, 0), outline=(0, 0, 0, 0), padx=2, h=44)
    S.paste(sc, tag, 150, 258, a_in)
    font = fit_size(ev["title"], 820, 74, "display", 2, 48, 800)
    S.reveal_words(sc, t, t0 + 0.12, 1.1, ev["title"], font, S.NAVY, W / 2, 392,
                   maxw=860, maxlines=2, stagger=0.09, fit=16)
    if ev.get("sub"):
        S.reveal_words(sc, t, t0 + 0.55, 1.2, ev["sub"], F(36, "body", 500),
                       rgba("slate"), W / 2, 512, maxw=860, maxlines=1, stagger=0.02)
    N.progress(sc, 150, 1430, TW, p)
    src = (ev.get("sources") or [{}])[0].get("label", "")
    if src:
        ImageDraw.Draw(sc).text((150, 1478), src, font=F(26, "body", 600),
                                fill=rgba("slate"), anchor="lm")
    _finish(img, sc, min(a_in, a_out), max(b_in, b_out) * 0.5)


# ------------------------------- kiểu 04: thẻ logo kết -------------------------------
def draw_the_logo(img, t, ev, ctx):
    t0 = ev["t0"]
    a = S.ease_expo(clamp((t - t0) / 0.16))
    sc = Image.new("RGBA", (W, H), rgba("ink_deep"))
    sc.alpha_composite(N.glow(820, 820, "blue", 58, 110), (int(W / 2 - 410), 480))
    e = S.ease_expo(clamp((t - t0) / 0.24))
    p = clamp((t - t0) / max(0.01, ev["t1"] - t0))
    ic = S.apply_ent(N.logo(250), (0.96 + 0.04 * e) * (1 + 0.02 * p), 10.0 * (1 - e), e)
    sc.alpha_composite(ic, (int(W / 2 - ic.width / 2), int(838 - ic.height / 2)))
    if e > 0.5:
        q = (e - 0.5) / 0.5
        d = ImageDraw.Draw(sc)
        d.text((W / 2, 1076), "SoKinL Studio", font=F(58, "display", 700),
               fill=(255, 255, 255, int(255 * q)), anchor="mm")
        d.text((W / 2, 1152), "Create • Automate • Inspire", font=F(28, "body", 500),
               fill=rgba("light", int(160 * q)), anchor="mm")
    _finish(img, sc, a)


# ------------------------------- layout cho <tag>-layout.json -------------------------------
def describe(ev, ctx):
    typ = ev["type"]
    if typ == "bao_nguon":
        g = _geo(ev, ctx["plan"])
        rw, rh = _rot_bbox(CW, g["ch"], TILT)
        bands = _bands(ev, ctx["plan"])
        return {"highlight_bands": sum(len(b) for b in bands),
                "ocr": bool(any(bands)), "tilt_deg": TILT, "card": [CW, g["ch"]],
                "boxes": [_b("nen", 0, 0, W, H, "bg", "behind"),
                          _b("the", (W - rw) / 2, g["cy"] - rh / 2, rw, rh, "card"),
                          _b("nhan", 340, g["lab"], 400, 58),
                          _b("chu-thich", 140, 1200, 800, 144),
                          _b("chan-trang", 96, 1520, 888, 40)]}
    if typ == "the_nguoi":
        font = fit_size(ev["title"], 820, 74, "display", 2, 48, 800)
        return {"card": [TW, TH], "font_px": font.size,
                "boxes": [_b("nen", 0, 0, W, H, "bg", "behind"),
                          _b("nhan", 150, 258, 300, 44),
                          _b("tieu-de", 140, 300, 800, 170),
                          _b("phu", 140, 490, 800, 46),
                          _b("the", 150, TCY - TH / 2, TW, TH, "card"),
                          _b("thanh", 150, 1430, TW, 8)]}
    return {"boxes": [_b("nen", 0, 0, W, H, "bg", "behind"),
                      _b("logo", W / 2 - 125, 838 - 125, 250, 250, "card"),
                      _b("ten", W / 2 - 300, 1046, 600, 130)]}


RENDERERS = {"bao_nguon": draw_bao_nguon, "the_nguoi": draw_the_nguoi,
             "the_logo": draw_the_logo}
