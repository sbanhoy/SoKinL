"""Thử ngược bộ kiểm: làm hỏng font theo 6 kiểu, bộ kiểm phải báo lỗi cả 6. python kiem_am.py <thư mục Poppins gốc>"""
import sys
import tempfile
from array import array
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates

from kiem import kiem_tep

O_DAY = Path(__file__).parent


def bit_long(f):
    g = f["glyf"]["uni01A1"]
    diem, cuoi, co = g.getCoordinates(f["glyf"])
    doan = [(a, b + 1) for a, b in zip([0] + [e + 1 for e in cuoi[:-1]], cuoi)]
    a, b = max(doan, key=lambda d: max(p[0] for p in diem[d[0]:d[1]]) - min(p[0] for p in diem[d[0]:d[1]]))
    g.coordinates, g.flags = GlyphCoordinates(list(diem)[a:b]), array("B", list(co)[a:b])
    g.endPtsOfContours, g.numberOfContours = [b - a - 1], 1
    g.recalcBounds(f["glyf"])


def trao_dau(f):
    for bang in {id(t.cmap): t.cmap for t in f["cmap"].tables if t.isUnicode()}.values():
        for x, y in ("ẩẫ", "ổỗ", "ấầ", "ủũ"):
            bang[ord(x)], bang[ord(y)] = bang[ord(y)], bang[ord(x)]


def thay_hinh_goc(f):
    for t in "ngm":
        f["glyf"].glyphs[t] = f["glyf"]["o"]


def noi_be_ngang(f):
    for ch in "ạộưế":
        ten = f.getBestCmap()[ord(ch)]
        f["hmtx"][ten] = (int(f["hmtx"][ten][0] * 1.6), f["hmtx"][ten][1])


def lech_dau(f):
    for ch in "ảỏẻủ":
        f["glyf"][f.getBestCmap()[ord(ch)]].components[-1].x -= 250


def bo_kern(f):
    del f["GPOS"]


def main():
    if loi := kiem_tep(O_DAY / "PoppinsVN-ExtraBold.ttf", sys.argv[1]):
        sys.exit(f"font lành đã có lỗi, phép thử ngược chưa có nghĩa: {loi[:3]}")
    hong = 0
    for pha in (bit_long, trao_dau, thay_hinh_goc, noi_be_ngang, lech_dau, bo_kern):
        with tempfile.TemporaryDirectory() as thu_muc:
            tep = Path(thu_muc) / "PoppinsVN-ExtraBold.ttf"
            f = TTFont(O_DAY / tep.name)
            pha(f)
            f.save(tep)
            loi = kiem_tep(tep, sys.argv[1])
        hong += not loi
        print(("bắt được " if loi else "LỌT      ") + pha.__name__, loi[:2])
    sys.exit(1 if hong else 0)


if __name__ == "__main__":
    main()
