#!/usr/bin/env python3
"""Nhóm F — máy quay/tách nền: `vong_quy_dao`, `song_xung_kich`, `chuyen_net`.

Ba hiệu ứng đều đọc mask người của khung hiện tại: vòng chữ quấn quanh đầu (nửa sau
bị đầu che), sóng xung kích nổ sau lưng, chuyển nét đổi độ rõ giữa người và nền.
Không trỏ cứng id sự kiện, không đọc chữ từ đâu ngoài trường của sự kiện.
"""
import math

from PIL import Image, ImageDraw, ImageFilter

from lib_brand import F, H, W, clamp, ease_out, lerp, rgba
from lib_camera import (boxes_for, focus_box, head, person_over, shadow_layer,
                        shock_rings, smoothstep, track, zoom_frame)
from lib_layers import WHITE, cut

SKY = rgba("sky")
NAVY = rgba("navy")
_tiles = {}


# ---------------- vòng chữ quỹ đạo quanh đầu ----------------
def _arc(rx, ry, n=480):
    pts, total, px, py = [], 0.0, float(rx), 0.0
    for k in range(n + 1):
        th = 2 * math.pi * k / n
        x, y = rx * math.cos(th), ry * math.sin(th)
        total += math.hypot(x - px, y - py)
        pts.append((th, total))
        px, py = x, y
    return pts, total


def _angle_at(pts, total, dist):
    d = dist % total
    lo, hi = 0, len(pts) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if pts[mid][1] < d:
            lo = mid + 1
        else:
            hi = mid
    return pts[lo][0]


def _tile(ch, size, bucket):
    key = (ch, size, bucket)
    if key not in _tiles:
        sc = 0.84 + 0.032 * bucket
        al = int(255 * (0.80 + 0.033 * bucket))
        font = F(size, "body", 700)
        pad = int(size * 0.22)
        w = int(font.getlength(ch)) + pad * 2
        h = int(size * 1.55) + pad
        lay = Image.new("RGBA", (max(2, w), max(2, h)), (0, 0, 0, 0))
        ImageDraw.Draw(lay).text((lay.width / 2, lay.height / 2), ch, font=font,
                                 fill=SKY, anchor="mm")
        lay = lay.resize((max(2, int(lay.width * sc)), max(2, int(lay.height * sc))),
                         Image.LANCZOS)
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * al / 255)))
        _tiles[key] = lay
    return _tiles[key]


def draw_vong_quy_dao(img, t, ev, ctx):
    a = track(ctx, ev["id"])
    q = ease_out(clamp((t - ev["t0"]) / 0.55))
    fade = clamp((t - ev["t0"]) / 0.45) * (1 - smoothstep(t, ev["t1"] - 0.45, ev["t1"]))
    if fade <= 0.01:
        return []
    grow = 0.88 + 0.12 * q
    hh = a["chin"] - a["top"]
    rx = (a["w"] / 2 + max(34, a["w"] * 0.06)) * grow
    ry = (hh / 2 + 16) * grow
    cx, cy = a["cx"], (a["top"] + a["chin"]) / 2
    off = 0.16 * hh * grow          # hạ nửa trước xuống ngang cổ/cằm, đáy giữ nguyên
    size = int(clamp(a["w"] * 0.082, 46, 70))
    font = F(size, "body", 700)
    txt = (ev.get("text") or "").strip() or "SOKINL"
    gap = size * 0.20
    pts, total = _arc(rx, ry)
    one = sum(font.getlength(c) + gap for c in txt)
    chars = list(txt * max(1, int(math.ceil(total / max(1.0, one)))))
    chars.reverse()                 # nửa trước đọc xuôi trái -> phải
    widths = [font.getlength(c) + gap for c in chars]
    k = total / sum(widths)
    spin = (t - ev["t0"]) * total / 7.2
    back = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    front = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    pos = 0.0
    for ch, wd in zip(chars, widths):
        center = spin + pos + wd * k * 0.5
        pos += wd * k
        if ch.strip() == "":
            continue
        th = _angle_at(pts, total, center)
        sn = math.sin(th)
        gate = smoothstep(sn, -0.30, 0.30)
        x = cx + rx * math.cos(th)
        y = cy + sn * (ry - off * gate) + off * gate
        if not (-90 < x < W + 90 and -60 < y < H + 60):
            continue
        bucket = int(clamp((sn + 1) / 2, 0.0, 0.999) * 6)
        tile = _tile(ch, size, bucket)
        box = (int(x - tile.width / 2), int(y - tile.height / 2))
        (front if sn >= 0 else back).alpha_composite(tile, box)
    for lay in (back, front):
        sh = shadow_layer(lay, blur=5, dy=4, col="navy", alpha=0.55)
        if fade < 1:
            for it in (sh, lay):
                it.putalpha(it.getchannel("A").point(lambda v: int(v * fade)))
        img.alpha_composite(sh)
        img.alpha_composite(lay)
        if lay is back:
            cut(img, ctx)
    return []
# ---------------- sóng xung kích sau lưng ----------------
def draw_song_xung_kich(img, t, ev, ctx):
    a = head(ctx)
    d = t - ev["t0"]
    dur = max(0.6, ev["t1"] - ev["t0"])
    hold = min(0.55, dur * 0.45)
    if d < 0.14:
        z = 1.0 + 0.06 * ease_out(d / 0.14)
    elif d < hold:
        z = 1.06
    else:
        z = 1.06 - 0.06 * ease_out((d - hold) / max(0.2, dur - hold))
    amp = 20.0 * math.exp(-d / 0.30) * smoothstep(d, 0.0, 0.05)
    zf = zoom_frame(ctx["graded_frame"].convert("RGBA"), max(1.0, z),
                    amp * math.sin(d * 143.0) * 0.8, amp * math.cos(d * 191.0) * 0.8)
    work = zf.copy()
    waves = []
    for delay in (0.0, 0.22):
        u = clamp((d - delay) / 1.15)
        if 0 < u < 1:
            waves.append((120 + 820 * ease_out(u), 6 + 18 * u, 245 * (1 - u) ** 0.85))
    shock_rings(work, a["cx"], (a["top"] + a["chin"]) / 2, waves)
    txt = (ev.get("text") or "").strip()
    if txt:
        q = ease_out(clamp(d / 0.18))
        size, font = 260, F(260, "impact", 800)
        while size > 110 and font.getlength(txt) > 960:
            size -= 8
            font = F(size, "impact", 800)
        size = max(110, min(size, int((a["top"] - 24) / 1.04)))
        font, pad = F(size, "impact", 800), int(size * 0.18)
        w, h = int(font.getlength(txt)) + pad * 2, int(size * 1.6) + pad * 2
        lay = Image.new("RGBA", (max(2, w), max(2, h)), (0, 0, 0, 0))
        ImageDraw.Draw(lay).text((lay.width / 2, lay.height / 2), txt, font=font,
                                 fill=WHITE, anchor="mm", stroke_width=6,
                                 stroke_fill=NAVY)
        sc = 1.16 - 0.16 * q
        lay = lay.resize((max(2, int(lay.width * sc)), max(2, int(lay.height * sc))),
                         Image.LANCZOS)
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * clamp(d / 0.09))))
        ty = a["top"] - 0.49 * size
        sh = shadow_layer(lay, blur=9, dy=7, col="navy", alpha=0.45)
        work.alpha_composite(sh, (int(W / 2 - sh.width / 2), int(ty - sh.height / 2)))
        work.alpha_composite(lay, (int(W / 2 - lay.width / 2), int(ty - lay.height / 2)))
    img.paste(person_over(work, zf, ctx["mask"](ctx["i"])), (0, 0))
    return []


# ---------------- chuyển nét: đổi chỗ rõ/mờ + khung lấy nét ----------------
def draw_chuyen_net(img, t, ev, ctx):
    a = head(ctx)
    d = t - ev["t0"]
    dur = max(0.6, ev["t1"] - ev["t0"])
    m = ctx["mask"](ctx["i"])
    f = ctx["graded_frame"].convert("RGBA")
    bp = 12.0 * (1 - ease_out(clamp((d - 0.42) / 0.38)))
    bb = 9.0 * smoothstep(d, 0.50, 0.88) * (1 - smoothstep(d, dur - 0.30, dur))
    per = f.filter(ImageFilter.GaussianBlur(bp)) if bp > 0.3 else f
    bg = f.filter(ImageFilter.GaussianBlur(bb)) if bb > 0.3 else f
    out = bg.copy()
    if m is not None:
        out.paste(per, (0, 0), m)
    else:
        out = per
    u = ease_out(clamp((d - 0.50) / 0.24))
    ex = lerp(190.0, a["cx"], u)
    ey = lerp(600.0, a["top"] + 0.42 * (a["chin"] - a["top"]), u)
    size = lerp(290.0, min(980.0, a["w"] * 1.02), u)
    ent = 0.5 + 0.5 * ease_out(clamp(d / 0.26))
    size *= (0.93 + 0.07 * ent) * (1 + 0.09 * math.sin(math.pi * u))
    col = (int(lerp(255, rgba("blue")[0], u)), int(lerp(255, rgba("blue")[1], u)),
           int(lerp(255, rgba("blue")[2], u)))
    alpha = (235 * (1 - smoothstep(d, dur - 0.22, dur)) if d > 0.6 else 225) * ent
    focus_box(out, ex, ey, size, col, alpha=alpha, thick=8)
    img.paste(out, (0, 0))
    return []
RENDERERS = {"vong_quy_dao": draw_vong_quy_dao,
             "song_xung_kich": draw_song_xung_kich, "chuyen_net": draw_chuyen_net}


def describe(ev, ctx):
    return {"boxes": boxes_for(ev, head(ctx))}
