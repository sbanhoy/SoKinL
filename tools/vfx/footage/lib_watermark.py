#!/usr/bin/env python3
"""Watermark logo-icon: chọn góc trên ít người phủ nhất, đổi theo đoạn ≥ 3 s.

Đo trực tiếp từ mask qua `load(i)` (ảnh L 1080x1920). Không trỏ job nào; mọi toạ
độ trong hệ khung 1080x1920. Cả hai góc cùng bị người phủ > 15% thì thu nhỏ, quá
35% thì ẩn đoạn đó. Layout ghi vị trí phổ biến nhất (x,y,w,h).
"""
import bisect

from PIL import Image

from lib_brand import FPS, H, W, WS, clamp

SRC = WS / "brand/sokinl/logo-icon.png"
MARGIN, TOP, BASE_W = 64, 170, 90   # y >= 170: dưới thanh TikTok
WIN, SAMPLE = 3.0, 6               # đoạn chọn góc 3 s, lấy mẫu mỗi 6 khung
OK, HIDE = 0.15, 0.35              # trần tỉ lệ người phủ / ngưỡng ẩn
SWITCH = 0.04                       # chỉ đổi góc khi góc kia sạch hơn 4%
FADE = 0.40
_bare = {}


def _frac(box):
    """Tỉ lệ pixel người (mask > 40) trong ô đã thu nhỏ."""
    h = box.histogram()
    return sum(h[41:]) / max(1, box.width * box.height)


def schedule(load, frames, tag=None):
    """Dựng lịch watermark cho cả video từ mask; gộp đoạn liền nhau cùng vị trí.

    `tag` = nhãn NGUỒN {t0,t1,x,...} đang chiếm góc trên trái: trong khoảng đó
    watermark bắt buộc sang góc phải để không đè nhãn.
    """
    n = max(1, int(frames))
    step = int(round(WIN * FPS))
    xl, xr = MARGIN, W - MARGIN - BASE_W
    segs, side = [], None
    for k in range(0, n, step):
        idx = list(range(k, min(n, k + step), SAMPLE))
        cl, cr = [], []
        for i in idx:
            m = load(i)
            if m is None:
                continue
            s = m.resize((W // 4, H // 4), Image.BILINEAR)
            cl.append(_frac(s.crop((xl // 4, TOP // 4, (xl + BASE_W) // 4,
                                    (TOP + BASE_W) // 4))))
            cr.append(_frac(s.crop((xr // 4, TOP // 4, (xr + BASE_W) // 4,
                                    (TOP + BASE_W) // 4))))
        left = sum(cl) / max(1, len(cl))
        right = sum(cr) / max(1, len(cr))
        if side is None:
            side = "L" if left <= right else "R"
        else:                       # trễ: chỉ đổi góc khi góc kia sạch hơn rõ rệt
            cur, oth = (left, right) if side == "L" else (right, left)
            if oth < cur - SWITCH:
                side = "R" if side == "L" else "L"
        if tag and tag.get("x", 0) < W / 2 and (k / FPS) >= tag["t0"] - 0.5 and \
                (k / FPS) <= tag["t1"] + 0.5:
            side = "R"
        low = min(left, right)
        if low > HIDE:
            w, alpha = BASE_W, 0.0
        elif low > OK:
            w, alpha = int(round(BASE_W * 0.62)), 0.70
        else:
            w, alpha = BASE_W, 0.85
        seg = {"t0": round(k / FPS, 3), "t1": round(min(n, k + step) / FPS, 3),
               "x": xl if side == "L" else xr, "y": TOP, "w": w, "h": w,
               "alpha": alpha}
        same = ("x", "y", "w", "alpha")
        if segs and all(segs[-1][f] == seg[f] for f in same):
            segs[-1]["t1"] = seg["t1"]
        else:
            segs.append(seg)
    return {"frames": n, "segments": segs,
            "starts": [s["t0"] for s in segs]}


def _icon(w):
    if w not in _bare:
        _bare[w] = (Image.open(SRC).convert("RGBA")
                    .resize((int(w), int(w)), Image.LANCZOS))
    return _bare[w]


def _put(img, seg, mul):
    a = seg["alpha"] * mul
    if a <= 0.01 or seg["w"] < 8:
        return
    ic = _icon(seg["w"]).copy()
    ic.putalpha(ic.getchannel("A").point(lambda v: int(v * a)))
    img.alpha_composite(ic, (int(seg["x"]), int(seg["y"])))


def draw(img, t, sch):
    """Dán watermark của đoạn đang chiếu, chuyển góc bằng cross-fade 0,4 s."""
    segs = sch.get("segments") or []
    if not segs:
        return
    i = max(0, bisect.bisect_right(sch.get("starts", []), t) - 1)
    seg = segs[i]
    if seg["alpha"] <= 0.01:
        return
    if i > 0 and t - seg["t0"] < FADE:
        p = clamp((t - seg["t0"]) / FADE)
        prev = segs[i - 1]
        if abs(prev["x"] - seg["x"]) > 60:      # đổi hẳn góc: cắt, không mờ chồng 2 logo
            _put(img, seg, p)
        else:
            if prev["alpha"] > 0.01:
                _put(img, prev, 1 - p)
            _put(img, seg, p)
    else:
        _put(img, seg, 1)


def layout(sch):
    """Vị trí phổ biến nhất (tính theo số giây) + lịch đầy đủ để đối chiếu."""
    segs = [s for s in sch["segments"] if s["alpha"] > 0.01] or sch["segments"]
    tot = {}
    for s in segs:
        key = (s["x"], s["y"], s["w"])
        tot[key] = tot.get(key, 0.0) + (s["t1"] - s["t0"])
    x, y, w = max(tot, key=tot.get)
    return {"file": str(SRC), "x": int(x), "y": int(y), "w": int(w), "h": int(w),
            "rule": "góc trên ít người phủ nhất, đoạn >= 3 s; >15% thu nhỏ, >35% ẩn",
            "segments": [{"t0": s["t0"], "t1": s["t1"], "x": s["x"], "y": s["y"],
                          "w": s["w"], "alpha": s["alpha"]} for s in sch["segments"]]}
