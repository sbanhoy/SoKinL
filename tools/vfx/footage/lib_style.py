#!/usr/bin/env python3
"""Phong cách SoKinL Minimal (kiểu 04 + 06): thẻ bo góc bóng 2 lớp, vào/ra mềm,
chữ hiện từng chữ có tách màu, dải highlight quét, chú thích vàng viền đen.

Mọi hàm ở đây không trỏ job nào; toạ độ trong hệ khung 1080x1920. Các nhóm hiệu
ứng khác import lại, nên giữ API ngắn và ổn định.
"""
from PIL import Image, ImageDraw, ImageFilter

from lib_brand import FPS, clamp, ease_out, rgba, wrap

BG = (238, 241, 245, 255)     # #EEF1F5 — nền xám sáng của phong cách
PAPER = (248, 250, 252, 255)  # #F8FAFC — thẻ giấy
HAIR = (226, 232, 240, 255)   # #E2E8F0 — viền tóc 1 px
NAVY = rgba("navy")
SPARK = rgba("spark")
PAD = 80                      # đệm cho bóng đổ (thẻ trả về rộng hơn w,h 2*PAD)
_wcache = {}


def ease_expo(p):
    """Ease out expo: p=0→0, p=1→1, ra nhanh rồi chậm."""
    p = clamp(p)
    return 1.0 if p >= 1 else 1 - 2 ** (-10 * p)


def enter(t, t0, dur=0.32):
    """(scale, blur, alpha) lúc vào: 0.94→1, blur 10→0 px, mờ→rõ."""
    e = ease_expo((t - t0) / max(0.01, dur))
    return 0.94 + 0.06 * e, 10.0 * (1 - e), e


def exit_(t, t1, dur=0.22):
    """(scale, blur, alpha) lúc ra: ngược lại enter, 0.22 s."""
    e = ease_expo((t1 - t) / max(0.01, dur))
    return 0.94 + 0.06 * e, 10.0 * (1 - e), e


def apply_ent(layer, scale=1.0, blur=0.0, alpha=1.0):
    """Áp scale + blur (px) + độ mờ cho một layer RGBA, trả layer mới."""
    out = layer
    if abs(scale - 1.0) > 0.002:
        out = out.resize((max(2, int(out.width * scale)), max(2, int(out.height * scale))),
                         Image.LANCZOS)
    if blur > 0.4:
        out = out.filter(ImageFilter.GaussianBlur(blur))
    if alpha < 0.999:
        out = out.copy()
        out.putalpha(out.getchannel("A").point(lambda v: int(v * clamp(alpha))))
    return out


def card(w, h, r=40, fill=PAPER, hair=True):
    """Thẻ bo góc: bóng gần blur 12/18% đen, bóng xa blur 48 dy 24/14% navy, viền tóc 1 px.

    Trả layer RGBA kích thước (w+2*PAD, h+2*PAD); dán bằng `put_card` để đúng tâm.
    """
    w, h = int(w), int(h)
    size = (w + PAD * 2, h + PAD * 2)
    lay = Image.new("RGBA", size, (0, 0, 0, 0))
    for blur, alpha, dy in ((12, 46, 4), (48, 36, 24)):
        sh = Image.new("RGBA", size, (0, 0, 0, 0))
        ImageDraw.Draw(sh).rounded_rectangle(
            [PAD, PAD + dy, PAD + w, PAD + dy + h], radius=r, fill=(10, 18, 38, alpha))
        lay = Image.alpha_composite(lay, sh.filter(ImageFilter.GaussianBlur(blur)))
    body = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(body)
    d.rounded_rectangle([PAD, PAD, PAD + w, PAD + h], radius=r, fill=fill,
                        outline=HAIR if hair else None, width=1)
    lay = Image.alpha_composite(lay, body)
    return lay


def put_card(img, lay, cx, cy, scale=1.0, rot=0.0, alpha=1.0, blur=0.0):
    """Dán thẻ đã có bóng vào giữa (cx, cy), có scale/xoay/mờ."""
    if scale <= 0.01 or alpha <= 0.01:
        return
    out = apply_ent(lay, scale, blur, alpha)
    if abs(rot) > 0.01:
        out = out.rotate(rot, resample=Image.BICUBIC, expand=True)
    img.alpha_composite(out, (int(cx - out.width / 2), int(cy - out.height / 2)))


def _slots(s, font, maxw, maxlines):
    """Chia dòng canh giữa, trả ([(từ, x, y)], chiều cao khối)."""
    key = (s, font.size, int(maxw), maxlines)
    if key in _wcache:
        return _wcache[key]
    lines = wrap(s, font, maxw)[:maxlines]
    lh = int(font.size * 1.26)
    out = []
    for k, ln in enumerate(lines):
        x = -font.getlength(ln) / 2.0
        for wd in ln.split():
            out.append((wd, x, k * lh))
            x += font.getlength(wd) + font.getlength(" ")
    _wcache[key] = (out, max(1, len(lines)) * lh)
    return _wcache[key]


def _wlay(s, font, fill, stroke, stroke_fill):
    """Layer một từ (canh giữa) để dán có độ mờ mà không đục thủng nền."""
    w, h = int(font.getlength(s)) + 60, int(font.size * 1.9)
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(lay).text((w / 2, h / 2), s, font=font, fill=fill, anchor="mm",
                             stroke_width=int(stroke), stroke_fill=stroke_fill)
    return lay


def reveal_words(img, t, t0, dur, s, font, fill, cx, cy, maxw=900, maxlines=3,
                 stagger=0.055, fit=12, stroke=0, stroke_fill=(6, 10, 22, 235),
                 boxes=None):
    """Chữ hiện TỪNG CHỮ: mờ→rõ + trượt lên 12 px + tách đỏ/xanh 3 px tắt trong 6 khung."""
    slots, htot = _slots(s, font, maxw, maxlines)
    if not slots:
        return
    per = min(stagger, max(0.02, dur) / len(slots))
    for k, (wd, x, y) in enumerate(slots):
        dt = t - (t0 + k * per)
        if dt < 0:
            continue
        e = ease_expo(clamp(dt / 0.20))
        px = cx + x + font.getlength(wd) / 2.0
        py = cy - htot / 2.0 + y + font.size * 0.5 + fit * (1 - e)
        sp = int(round(0.42 * (1 - clamp(dt * FPS / 6.0)) * 255))
        if sp > 6:                       # tách màu chỉ 6 khung đầu
            for dx, col in ((-3, (255, 64, 64)), (3, (0, 140, 255))):
                lay = _wlay(wd, font, col + (sp,), 0, stroke_fill)
                paste(img, lay, px + dx - lay.width / 2, py - lay.height / 2)
        lay = _wlay(wd, font, fill, stroke, stroke_fill)
        paste(img, lay, px - lay.width / 2, py - lay.height / 2, e)
    if boxes is not None:
        boxes.append({"name": "chu", "x": int(cx - maxw / 2), "y": int(cy - htot / 2),
                      "w": int(maxw), "h": int(htot), "layer": "front", "kind": "text"})


def highlight_sweep(lay, t, t0, dur, rect, alpha=0.35, radius=8):
    """Dải vàng nhạt (spark 35%) quét trái→phải trong `rect`, quét xong thì giữ."""
    x0, y0, x1, y1 = [int(round(v)) for v in rect]
    if x1 - x0 < 6 or y1 - y0 < 6 or t < t0:
        return None
    p = ease_out((t - t0) / max(0.01, dur))
    wpx = max(6, int(round((x1 - x0) * p)))
    band = Image.new("RGBA", (wpx + radius * 2, (y1 - y0) + radius * 2), (0, 0, 0, 0))
    ImageDraw.Draw(band).rounded_rectangle(
        [radius, radius, radius + wpx - 1, radius + (y1 - y0) - 1], radius=radius,
        fill=rgba("spark", int(255 * alpha)))
    lay.alpha_composite(band, (x0 - radius, y0 - radius))
    return (x0, y0, x0 + wpx, y1)


def yellow_caption(img, s, font, cx, cy, stroke=9, boxes=None, maxw=940):
    """Chú thích chữ vàng viền đen (Onest 700) kiểu báo, tự xuống dòng canh giữa."""
    lines = wrap(s, font, maxw)[:3]
    lh = int(font.size * 1.24)
    d = ImageDraw.Draw(img)
    y0 = cy - len(lines) * lh / 2.0
    for k, ln in enumerate(lines):
        d.text((cx, y0 + k * lh + lh / 2), ln, font=font, fill=SPARK, anchor="mm",
               stroke_width=stroke, stroke_fill=(6, 10, 22, 235))
    if boxes is not None and lines:
        wy = max(font.getlength(ln) for ln in lines)
        boxes.append({"name": "chu-thich", "x": int(cx - wy / 2), "y": int(y0),
                      "w": int(wy), "h": int(len(lines) * lh), "layer": "front",
                      "kind": "text"})


def motion_blur(layer, dx, dy, n=4):
    """Mờ chuyển động nhẹ: chồng n bản lệch đều theo (dx, dy) rồi giảm đục."""
    n, dx, dy = max(2, int(n)), float(dx), float(dy)
    if abs(dx) < 0.6 and abs(dy) < 0.6:
        return layer
    canvas = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    for k in range(n):
        f = k / (n - 1.0) - 0.5
        canvas.alpha_composite(layer, (int(round(dx * f)), int(round(dy * f))))
    canvas.putalpha(canvas.getchannel("A").point(lambda v: int(v / min(n, 3.0))))
    return canvas


def pill(s, font, fg=NAVY, fill=(255, 255, 255, 210), hair=HAIR, padx=34, h=58,
         outline=None, radius=None):
    """Nhãn nhỏ dạng viên bo tròn; trả layer RGBA (dán bằng alpha_composite)."""
    w = int(font.getlength(s)) + padx * 2
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=int(h / 2) if radius is None else radius,
                        fill=fill, outline=outline or hair, width=1)
    d.text((w / 2, h / 2 + 1), s, font=font, fill=fg, anchor="mm")
    return lay


def paste(img, lay, x, y, alpha=1.0):
    """Dán layer tại góc trên-trái (x, y) với độ mờ alpha."""
    if alpha <= 0.01 or lay is None:
        return
    if alpha < 0.999:
        lay = lay.copy()
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * clamp(alpha))))
    img.alpha_composite(lay, (int(round(x)), int(round(y))))
