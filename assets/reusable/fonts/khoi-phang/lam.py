#!/usr/bin/env python3
"""Font cho bộ 18 (loose-to-tight-type-mix, 082 «I», «that»): Roboto Flex (SIL OFL 1.1), hai nét 330 và 395.

Đo trên khung 44 của gốc: thân chữ trùng Roboto Flex khi hạ nét cao (YTAS 701), trừ ba chỗ: chữ a có đuôi chìa phải, chữ t cao hơn và chân nằm đúng chân dòng.
  python lam.py <RobotoFlex.ttf> <thư mục ra>
"""
import importlib.util, os, sys
import pathops
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont

s = importlib.util.spec_from_file_location("khoi_moc", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../khoi-moc/lam.py"))
moc = importlib.util.module_from_spec(s); s.loader.exec_module(moc)
E = 2048


def dat(t, ten, duong, buoc):
    b = TTGlyphPen(None); duong.draw(Cu2QuPen(b, .6)); g = b.glyph(); g.coordinates.toInt(); g.recalcBounds(t["glyf"]); t["glyf"][ten] = g; t["hmtx"][ten] = (round(buoc), g.xMin)


def duoi_a(t, chia, cao, bo):
    """chân chữ a chìa sang phải `chia` em, dày `cao` em, góc trong bo `bo` em."""
    ten = t.getBestCmap()[ord("a")]; g = t["glyf"][ten]; x = g.xMax; c, h, r = chia * E, cao * E, bo * E
    a = pathops.Path(); t.getGlyphSet()[ten].draw(a.getPen(glyphSet=t.getGlyphSet())); d = pathops.Path(); p = d.getPen()
    p.moveTo((x - .1 * E, 0)); p.lineTo((x + c, 0)); p.lineTo((x + c, h)); p.lineTo((x + r - .012 * E, h)); p.curveTo((x + r * .3 - .012 * E, h), (x - .012 * E, h + r * .3), (x - .012 * E, h + r)); p.lineTo((x - .06 * E, h + r)); p.closePath()
    dat(t, ten, pathops.op(a, d, pathops.PathOp.UNION, fix_winding=True), t["hmtx"][ten][0] + c * .4)
    for n in t.getGlyphOrder():  # á, ạ, ấ dùng chung thân thì cùng bước chữ
        q = t["glyf"][n]
        if q.isComposite() and q.components[0].glyphName == ten: q.recalcBounds(t["glyf"]); t["hmtx"][n] = (t["hmtx"][ten][0], q.xMin)


def chu_t(t, them):
    """chữ t cao thêm `them` em, đáy không lún dưới chân dòng."""
    ten = t.getBestCmap()[ord("t")]; g = t["glyf"][ten]; dinh = g.yMax
    for i, (x, y) in enumerate(g.coordinates): g.coordinates[i] = (x, y + them * E if y > dinh - 10 else max(0, y))
    g.recalcBounds(t["glyf"]); t["hmtx"][ten] = (t["hmtx"][ten][0], g.xMin)


def lam(vf, net, ra):
    t = instantiateVariableFont(TTFont(vf), {"wght": net, "wdth": 102.7, "YTAS": 701, "YTLC": 515, "opsz": 14, "GRAD": 0, "slnt": 0, "XOPQ": None, "YOPQ": None, "XTRA": None, "YTUC": None, "YTDE": None, "YTFI": None}, overlap=OverlapMode.REMOVE)
    duoi_a(t, .042, .082 * (net / 395) ** .5, .05); chu_t(t, .02)
    for b in ("STAT", "avar", "MVAR", "HVAR"):
        if b in t: del t[b]
    moc.dat_ten(t, "Khoi Phang VN", net, False); t.save(ra); print(ra)


if __name__ == "__main__":
    vf, ra = sys.argv[1:3]; os.makedirs(ra, exist_ok=True)
    for n in (330, 395): lam(vf, n, f"{ra}/KhoiPhangVN-{n}.ttf")
