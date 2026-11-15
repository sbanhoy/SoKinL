#!/usr/bin/env python3
"""Khung hình phong cách bản tin: punch zoom ở mỗi chỗ cắt, nhãn NGUỒN góc trên trái,
và biết cảnh nào phủ toàn khung (để ẩn nhãn / watermark). Không trỏ job nào.
"""
import json
from pathlib import Path

from PIL import Image

import lib_style as S
from lib_brand import F, H, W, clamp, rgba

TAG_Y = 180           # nhãn NGUỒN nằm dưới thanh TikTok, trên vùng ngực
HIDE_WM_TYPES = ("the_logo",)
_tcache = {}


def fullframe_map():
    """{type: fullframe} đọc thẳng từ catalog của engine."""
    out = {}
    for p in sorted((Path(__file__).parent / "catalog").glob("*.json")):
        try:
            data = json.load(open(p, encoding="utf-8"))
        except Exception:  # catalog hỏng thì bỏ qua, không làm chết render
            continue
        for k, v in data.items():
            if isinstance(v, dict):
                out[k] = bool(v.get("fullframe"))
    return out


FULL = fullframe_map()


def punch_list(plan, prep):
    """Mốc zoom ở mỗi ranh giới đoạn (luân phiên 1.00 / 1.07); [] nếu plan không bật."""
    if not plan.get("punch"):
        return []
    segs = json.load(open(Path(prep) / "segments.json", encoding="utf-8"))["segments"]
    return [{"t": round(float(s["new_start"]), 3), "zoom": 1.07 if k % 2 else 1.0}
            for k, s in enumerate(segs)]


def zoom_at(t, plist):
    """Hệ số zoom tại giây t: mốc gần nhất đã qua."""
    z = 1.0
    for p in plist:
        if t + 1e-6 >= p["t"]:
            z = p["zoom"]
    return z


def apply_punch(img, t, plist):
    """Zoom quanh tâm khung, không hở mép (cắt đúng tỉ lệ rồi phóng lại)."""
    z = zoom_at(t, plist)
    if z <= 1.001:
        return img
    w, h = W / float(z), H / float(z)
    x0, y0 = (W - w) / 2.0, (H - h) / 2.0
    return img.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + w, y0 + h))


def tag_rect(tag):
    """Hộp nhãn NGUỒN: pill trắng mờ góc trên trái, y 180–236, x từ 64."""
    key = tag["text"]
    if key not in _tcache:
        font = F(27, "body", 600)
        _tcache[key] = {"x": 64, "y": TAG_Y, "w": int(font.getlength(key)) + 60, "h": 56}
    return dict(_tcache[key])


def tag_visible(t, tag, events):
    """Nhãn chỉ hiện trong khoảng khai báo và không đè cảnh phủ toàn khung."""
    if not tag or not (tag["t0"] - 0.02 <= t <= tag["t1"] + 0.02):
        return False
    return not any(FULL.get(e["type"]) and e["t0"] - 0.2 <= t <= e["t1"] + 0.2
                   for e in events)


def draw_tag(img, t, tag, events):
    """Vẽ nhãn NGUỒN kiểu kiểu 06: pill trắng mờ, chữ navy, mờ dần 2 đầu."""
    if not tag_visible(t, tag, events):
        return None
    r = tag_rect(tag)
    a = clamp(min((t - tag["t0"]) / 0.25, (tag["t1"] - t) / 0.25))
    lay = S.pill(tag["text"], F(27, "body", 600), fg=rgba("navy"),
                 fill=(255, 255, 255, 216), hair=S.HAIR, padx=30, h=r["h"])
    S.paste(img, lay, r["x"], r["y"], a)
    return r


def hide_wm(t, events):
    """Watermark ẩn ở cảnh thẻ logo (nền đen, không cần đóng dấu)."""
    return any(e["type"] in HIDE_WM_TYPES and e["t0"] <= t <= e["t1"] for e in events)


def layout_extra(punch, tag):
    """Phần layout riêng của phong cách bản tin; plan F0 không có thì trả {}."""
    out = {}
    if punch:
        out["punch"] = punch
    if tag:
        out["source_tag"] = dict(tag, **tag_rect(tag))
    return out
