# -*- coding: utf-8 -*-
"""Do be ngang chu Be Vietnam Pro (2 file tinh 400 / 800) de bo cuc khoi chu trong plan.json khong vuot 864 px (V05).
Luot 2 (30/11): doi tu Urbanist (font bien thien, thieu 70 ky tu Viet) sang Be Vietnam Pro; weight <= 500 -> file 400, > 500 -> file 800.
be ngang = tong advance (khong tinh kerning) + letter-spacing.
Chay thu: python p3_font.py "memory & focus?" 800 150 <thu-muc-font>
"""
import functools
import os
import sys

from fontTools.ttLib import TTFont

FONT_DIR = None  # dat tu ngoai (build_plan_json.py) truoc khi goi


def _file_for(weight):
    w = 400 if weight <= 500 else 800
    return os.path.join(FONT_DIR, "be-vietnam-pro-%d.ttf" % w)


@functools.lru_cache(maxsize=8)
def _inst_file(path):
    f = TTFont(path)
    cmap = f.getBestCmap()
    hmtx = f["hmtx"].metrics
    upm = f["head"].unitsPerEm
    return cmap, hmtx, upm, f


def _inst(weight):
    return _inst_file(_file_for(weight))


def advance_em(text, weight):
    """tong advance theo em (chua tinh letter-spacing)."""
    cmap, hmtx, upm, _ = _inst(weight)
    tot = 0
    for ch in text:
        g = cmap.get(ord(ch))
        if g is None:
            g = cmap.get(ord("?"))
        tot += hmtx[g][0]
    return tot / upm


def width_px(text, weight, size, tracking_em=-0.03):
    """be ngang hien thi (px) o co `size`: advance + letter-spacing moi ky tu (Chrome cong ca ky tu cuoi)."""
    return (advance_em(text, weight) + tracking_em * len(text)) * size


def metrics():
    _, _, upm, f = _inst(400)
    hh = f["hhea"]
    os2 = f["OS/2"]
    return {
        "upm": upm, "hhea_asc": hh.ascent / upm, "hhea_desc": -hh.descent / upm, "hhea_gap": hh.lineGap / upm,
        "typo_asc": os2.sTypoAscender / upm, "typo_desc": -os2.sTypoDescender / upm,
        "win_asc": os2.usWinAscent / upm, "win_desc": os2.usWinDescent / upm,
        "cap": getattr(os2, "sCapHeight", 0) / upm, "xh": getattr(os2, "sxHeight", 0) / upm,
        "use_typo": bool(os2.fsSelection & (1 << 7)),
    }


if __name__ == "__main__":
    FONT_DIR = sys.argv[4] if len(sys.argv) > 4 else FONT_DIR
    print(metrics())
    t, w, s = sys.argv[1], int(sys.argv[2]), float(sys.argv[3])
    print("%s @%d %gpx -> %.1f px" % (t, w, s, width_px(t, w, s)))
