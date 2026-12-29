#!/usr/bin/env python3
"""Ghép font cho bộ 81 (column-glow-price-grid): thân chữ Lexend Exa, chữ số Manrope (đều SIL OFL 1.1).

Gốc dùng một font thương mại không nhận ra. Đo trên khung gốc: chữ thường cao 0,82 chữ hoa, nét đứng cao bằng chữ hoa,
đuôi ngắn (0,24 chữ hoa), đầu nét cắt chéo, số 3 đỉnh phẳng, số 0 hẹp hai cạnh thẳng.
  python lam.py <LexendExa[wght].ttf> <Manrope[wght].ttf> <ra.ttf> [đậm chữ] [đậm số] [rộng chữ thường] [rộng số]
"""
import sys
from fontTools.misc.transform import Transform
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

THUONG = list("abcdefghijklmnopqrstuvwxyz") + ["dotlessi", "uni0237", "dcroat", "ohorn", "uhorn"]
CAO, DINH, NET, DUOI = 1.06, 540, 740, 0.78  # nâng thân chữ; đỉnh thân, đỉnh nét đứng của Lexend; ép đuôi
THU = 0.86  # cỡ dấu hỏi, sắc, huyền
HOA = 700  # chữ hoa cao 700; nét đứng hạ về đúng mức này


def cong_y(y):
    if y < 0:
        return y * DUOI if y < -20 else y
    if y <= DINH:
        return y * CAO
    return DINH * CAO + (y - DINH) * (HOA - DINH * CAO) / (NET - DINH)


def nan(g, glyf, rong, cham):
    """Nắn nét một chữ thường. cham=True: chữ i, j, dấu chấm trên được dời nguyên khối chứ không ép dẹt."""
    dau = 0
    for cuoi in g.endPtsOfContours:
        ys = [g.coordinates[i][1] for i in range(dau, cuoi + 1)]
        la_cham = cham and min(ys) > DINH
        for i in range(dau, cuoi + 1):
            x, y = g.coordinates[i]
            g.coordinates[i] = (x * rong, y - 52 if la_cham else cong_y(y))
        dau = cuoi + 1
    g.coordinates.toInt()
    g.recalcBounds(glyf)


def main(lex, man, ra, dam=620, dam_so=700, rong=1.04, rong_so=1.0):
    t = instantiateVariableFont(TTFont(lex), {"wght": dam})
    glyf, hmtx = t["glyf"], t["hmtx"]
    xong = [n for n in THUONG if n in glyf.glyphs and not glyf[n].isComposite()]
    for n in xong:
        nan(glyf[n], glyf, rong, n in ("i", "j"))
    nang = DINH * (CAO - 1)
    for n in t.getGlyphOrder():
        g = glyf[n]
        if not g.isComposite() or g.components[0].glyphName not in xong:
            continue
        for k in g.components[1:]:
            y0 = glyf[k.glyphName].yMin + k.y
            k.x = round(k.x * rong + (rong - 1) * (glyf[k.glyphName].xMin + glyf[k.glyphName].xMax) / 2)
            k.y = round(k.y + (nang if y0 > 300 else 0))
            if y0 > 300:
                k.y -= 18  # dấu nằm sát thân chữ để dòng dưới chui lên gần dòng trên
            if k.glyphName in ("hookabovecomb", "acutecomb", "gravecomb"):  # dấu cao nhất: thu nhỏ quanh chân dấu
                d = glyf[k.glyphName]
                k.transform = [[THU, 0], [0, THU]]
                k.x += round((1 - THU) * (d.xMin + d.xMax) / 2)
                k.y += round((1 - THU) * d.yMin)
    for n in t.getGlyphOrder():
        g = glyf[n]
        goc = g.components[0].glyphName if g.isComposite() else n
        g.recalcBounds(glyf)
        if goc in xong:
            hmtx[n] = (round(hmtx[n][0] * rong), getattr(g, "xMin", 0))
    # chữ số
    m = instantiateVariableFont(TTFont(man), {"wght": dam_so})
    bo, cm, ct = m.getGlyphSet(), m.getBestCmap(), t.getBestCmap()
    tl = HOA / m["OS/2"].sCapHeight
    for ch in "0123456789$,.":
        but = TTGlyphPen(None)
        ghi = DecomposingRecordingPen(bo)
        bo[cm[ord(ch)]].draw(ghi)
        ghi.replay(TransformPen(but, Transform(tl * rong_so, 0, 0, tl, 0, 0)))
        n = ct[ord(ch)]
        glyf[n] = but.glyph()
        glyf[n].coordinates.toInt()
        glyf[n].recalcBounds(glyf)
        # lề hai bên nới cho hợp nhịp thưa của Lexend Exa, khỏi phải siết riêng số và chữ
        them = 10 if ch in ",." else 28  # dấu phẩy đứng sát hai số như gốc
        glyf[n].coordinates.translate((them, 0))
        glyf[n].recalcBounds(glyf)
        hmtx[n] = (round(m["hmtx"][cm[ord(ch)]][0] * tl * rong_so) + 2 * them, glyf[n].xMin)
    for b in ("GSUB", "GPOS", "STAT", "prep", "gasp"):
        if b in t:
            del t[b]
    for r in t["name"].names:
        if r.nameID in (1, 3, 4, 6, 16):
            r.string = "MelLexendGiaVN"
        if r.nameID in (2, 17):
            r.string = "Regular"
    t["OS/2"].usWeightClass = 600
    t.save(ra)


if __name__ == "__main__":
    a = sys.argv[1:]
    main(*a[:3], *[float(v) for v in a[3:]])
