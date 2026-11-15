#!/usr/bin/env python3
"""Bảng đăng ký hàm vẽ theo `type` trong plan và hàm mô tả layout tương ứng."""
import fx_bigtext
import fx_cards
import fx_logos

RENDERERS = {
    "chu_sau_dau": fx_bigtext.draw_chu_sau_dau,
    "tuong_chu": fx_bigtext.draw_tuong_chu,
    "chu_roi": fx_bigtext.draw_chu_roi,
    "icon_dap": fx_logos.draw_icon_dap,
    "the_pip": fx_cards.draw_the_pip,
    "the_qr": fx_cards.draw_the_qr,
}
HIDE_WM = ("chu_sau_dau", "tuong_chu", "icon_dap", "the_pip", "the_qr")
_DESCRIBE = {
    "chu_sau_dau": fx_bigtext.describe,
    "tuong_chu": fx_bigtext.describe,
    "chu_roi": fx_bigtext.describe,
    "icon_dap": fx_logos.describe,
    "the_pip": fx_cards.describe,
    "the_qr": fx_cards.describe,
}


def describe(ev, ctx):
    fn = _DESCRIBE.get(ev["type"])
    return fn(ev, ctx) if fn else {}
