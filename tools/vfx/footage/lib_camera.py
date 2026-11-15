#!/usr/bin/env python3
"""Nền chung nhóm F: mốc đầu/cằm đo từ mask, tách lớp người, phóng/rung khung, sóng tròn.

Không trỏ thư mục job, không đọc plan. Mốc đo theo 1/8 khung rồi đổi về pixel nên
footage đổi cỡ người vẫn bám đúng đầu. `chin` chặn trên 1180 px để vòng hiệu ứng
không sa vào vùng phụ đề (y 1250–1600).
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from lib_brand import F, H, W, clamp, rgba

_head = {}


def _raw(load, i):
    m = load(i)
    if m is None:
        return 260, 570, W // 2
    a = np.asarray(m.resize((W // 8, H // 8), Image.BILINEAR)) > 40
    top = None
    for y in range(H // 8):
        idx = np.nonzero(a[y])[0]
        if len(idx) < 3:
            continue
        parts = np.split(idx, np.nonzero(np.diff(idx) > 1)[0] + 1)
        if len(max(parts, key=len)) * 8 >= 200:
            top = y * 8
            break
    if top is None:
        return 260, 570, W // 2
    runs, widest = [], 0
    for y in range(top // 8 + 2, min(H // 8, top // 8 + 72)):
        idx = np.nonzero(a[y])[0]
        if len(idx) < 3:
            continue
        parts = np.split(idx, np.nonzero(np.diff(idx) > 1)[0] + 1)
        run = max(parts, key=len)
        if len(run) * 8 < 140:
            continue
        widest = max(widest, len(run) * 8)
        runs.append((run[0] + run[-1]) / 2 * 8)
    return top, (widest or 570), (int(np.median(runs)) if runs else W // 2)


def _pack(top, face_w, cx):
    return {"top": top, "chin": int(min(top + 1.45 * face_w, 1180)),
            "w": face_w, "cx": int(clamp(cx, 150, W - 150))}


def head(ctx):
    """top/cằm/tâm/vùng ngang đầu của khung hiện tại (px khung 1080x1920)."""
    key = ctx["i"] // 4
    if key not in _head:
        _head[key] = _pack(*_raw(ctx["mask"], ctx["i"]))
    return _head[key]


def track(ctx, key):
    """Bám đầu theo thời gian: trung bình có trọng số, bỏ khung nhảy (tay/chân lọt mask)."""
    st = _head.get("trk:" + key)
    raw = _raw(ctx["mask"], ctx["i"])
    if st is None:
        st = _head["trk:" + key] = list(raw)
    elif (abs(raw[0] - st[0]) <= 36 and abs(raw[1] - st[1]) <= 90
          and abs(raw[2] - st[2]) <= 60):
        st[:] = [int(round(st[j] * 0.65 + raw[j] * 0.35)) for j in range(3)]
    return _pack(*st)


def smoothstep(x, a, b):
    p = clamp((x - a) / max(1e-6, b - a))
    return p * p * (3 - 2 * p)


def zoom_frame(f, z, dx=0, dy=0):
    """Phóng z quanh tâm rồi cắt lệch (dx,dy): rung khung không hở mép."""
    z = max(1.0, float(z))
    nw, nh = int(round(W * z)), int(round(H * z))
    im = f.resize((nw, nh), Image.LANCZOS) if (nw, nh) != (W, H) else f
    mx, my = (nw - W) // 2, (nh - H) // 2
    x0 = int(round(mx - clamp(dx, -mx, mx)))
    y0 = int(round(my - clamp(dy, -my, my)))
    return im.crop((x0, y0, x0 + W, y0 + H))


def person_over(bg, src, m):
    """Dán người (theo mask) lên lớp nền `bg`; mask thiếu thì trả nguyên `src`."""
    if m is None:
        return src.copy()
    out = bg.copy()
    per = src.convert("RGBA")
    per.putalpha(m)
    out.paste(per, (0, 0), per)
    return out


def focus_box(img, cx, cy, size, col, alpha=220, thick=7, arm=0.30):
    """Khung lấy nét 4 góc (giao diện máy ảnh tự vẽ), không dùng logo hãng nào."""
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    s, a = size / 2.0, size * arm
    c = tuple(col) + (int(alpha),)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = cx + sx * s, cy + sy * s
            d.line([(x - sx * a, y), (x, y), (x, y - sy * a)],
                   fill=c, width=int(thick), joint="curve")
            r = thick * 0.5
            d.ellipse([x - r, y - r, x + r, y + r], fill=c)
    sh = Image.new("RGBA", (W, H), rgba("navy")[:3] + (0,))
    sh.putalpha(lay.getchannel("A").filter(ImageFilter.GaussianBlur(8))
                .point(lambda v: int(v * 0.60)))
    img.alpha_composite(sh, (0, 6))
    halo = lay.filter(ImageFilter.GaussianBlur(9))
    halo.putalpha(halo.getchannel("A").point(lambda v: int(v * 0.55)))
    img.alpha_composite(halo)
    img.alpha_composite(lay)


def shock_rings(img, cx, cy, items):
    """`items` = [(bán kính, độ dày, alpha)]; viền trắng mờ + quầng, sau đó tách lớp người."""
    if not items:
        return
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for r, wd, alpha in items:
        if r < 2 or alpha < 2:
            continue
        for k, mul in ((0, 1.0), (16, 0.55)):
            rr = max(2, r - k)
            d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr],
                      outline=(255, 255, 255, int(alpha * mul)), width=max(1, int(wd)))
    halo = lay.filter(ImageFilter.GaussianBlur(16))
    halo.putalpha(halo.getchannel("A").point(lambda v: int(v * 0.65)))
    img.alpha_composite(halo)
    img.alpha_composite(lay)


def shadow_layer(lay, blur=7, dy=6, col="navy", alpha=0.72):
    """Bóng mềm cho cả lớp chữ (1 lần blur, không blur từng ký tự)."""
    al = lay.getchannel("A")
    if blur > 0:
        al = al.filter(ImageFilter.GaussianBlur(blur))
    sh = Image.new("RGBA", lay.size, rgba(col)[:3] + (0,))
    sh.putalpha(al.point(lambda v: int(v * alpha)))
    if dy:
        moved = Image.new("RGBA", lay.size, (0, 0, 0, 0))
        moved.alpha_composite(sh, (0, dy))
        return moved
    return sh


def _clip_box(name, x, y, w, h, layer):
    x0, y0 = max(0, int(x)), max(0, int(y))
    x1, y1 = min(W, int(x + w)), min(H, int(y + h))
    return {"name": name, "x": x0, "y": y0, "w": max(4, x1 - x0),
            "h": max(4, y1 - y0), "layer": layer}


def boxes_for(ev, a):
    """Hộp layout của hiệu ứng (cho <tag>-layout.json), theo mốc đầu của khung giữa."""
    if ev["type"] == "chuyen_net":
        cy = a["top"] + 0.42 * (a["chin"] - a["top"])
        s = min(980, a["w"] * 1.02)
        return [_clip_box("khung-lay-net", a["cx"] - s / 2, cy - s / 2, s, s, "front")]
    if ev["type"] == "song_xung_kich":
        txt = (ev.get("text") or "").strip()
        size, font = 260, F(260, "impact", 800)
        while txt and size > 110 and font.getlength(txt) > 960:
            size = size - 8
            font = F(size, "impact", 800)
        size = max(110, min(size, int((a["top"] - 24) / 1.04)))
        w = font.getlength(txt) if txt else a["w"]
        return [_clip_box("chu-sau-nguoi", a["cx"] - w / 2, a["top"] - 1.04 * size,
                          w, size, "behind")]
    hh = a["chin"] - a["top"]
    rx = a["w"] / 2 + max(34, a["w"] * 0.06)
    ry = hh / 2 + 16
    cy = (a["top"] + a["chin"]) / 2
    size = clamp(a["w"] * 0.082, 46, 70)
    return [_clip_box("cung-truoc", a["cx"] - rx * 0.55, cy + ry * 0.48,
                      rx * 1.1, ry * 0.52 + size * 1.6, "front")]
