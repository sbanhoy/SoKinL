#!/usr/bin/env python3
"""NemSerifVN 900 nghiêng, cho bộ 6 (brick-block-spring, gốc 088 chữ «So»): Source Serif 4 Black Italic cỡ quang học 60 (SIL OFL 1.1).

Gốc dùng một font thương mại, đã quét 1.300 kiểu của Google Fonts mà không có. Source Serif 4 gần cấu trúc nhất và đủ dấu Việt;
chữ S được vót nhọn hai chân nêm cho giống gốc. Tên đổi vì «Source» là tên giữ riêng của Adobe.
  python lam.py <SourceSerif4-Italic[opsz,wght].ttf> <ra.ttf>
"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

TEN = "NemSerifVN"
# điểm vẽ của S (bản 900, opsz 60): chân nêm dưới trái và trên phải, từ cụt thành nhọn, đáy phẳng
NEM_S = {0: (6, 2), 1: (52, 226), 2: (58, 226), 3: (164, 16), 4: (166, 16), 5: (172, 16), 6: (180, 16), 51: (159, -16), 52: (98, -16), 53: (46, -8),
         24: (347, 668), 25: (408, 668), 26: (452, 662), 27: (494, 654), 28: (450, 434), 29: (444, 434), 30: (334, 636),
         31: (333, 636), 32: (331, 636), 33: (328, 636)}


def main(vao, ra):
    t = instantiateVariableFont(TTFont(vao), {"opsz": 60, "wght": 900})
    glyf = t["glyf"]
    s = glyf["S"]
    if len(s.coordinates) != 54:
        raise SystemExit("Chữ S khác bản đã đo, xem lại NEM_S")
    for i, p in NEM_S.items():
        s.coordinates[i] = p
    s.recalcBounds(glyf)
    chu = {*range(0x20, 0x7F), *range(0xA0, 0x180), 0x1A0, 0x1A1, 0x1AF, 0x1B0, *range(0x300, 0x304), 0x306, 0x309, 0x31B, 0x323,
           *range(0x1EA0, 0x1EFA), *range(0x2010, 0x2027), 0x20AB}
    o = subset.Options()
    o.layout_features = ["kern", "mark", "mkmk", "ccmp", "locl"]
    o.name_IDs = ["*"]
    k = subset.Subsetter(o)
    k.populate(unicodes=chu)
    k.subset(t)
    for r in list(t["name"].names):
        if r.nameID in (0, 13, 14):
            continue
        t["name"].removeNames(nameID=r.nameID)
    for i, v in ((1, TEN), (2, "Black Italic"), (3, f"{TEN}-900"), (4, f"{TEN} Black Italic"), (6, f"{TEN}-BlackItalic")):
        t["name"].setName(v, i, 3, 1, 0x409)
    t.save(ra)


if __name__ == "__main__":
    main(*sys.argv[1:3])
