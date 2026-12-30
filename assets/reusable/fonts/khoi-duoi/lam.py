#!/usr/bin/env python3
"""Font cho bộ 11 (three-clusters-around-head, 089): Inter Tight (SIL OFL 1.1), chữ l có đuôi, chấm i và j đặt lại, chữ t móc như Khối Móc (bộ 9, cùng họ font gốc).

Đo trên khung 80 của gốc: mọi chữ trùng Inter Tight, trừ chân chữ l đậm chìa sang phải và chấm i (đậm: thấp và to hơn; mảnh: cao hơn).
  python lam.py <InterTight-VF.ttf> <thư mục ra>
"""
import importlib.util, os, sys
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

s = importlib.util.spec_from_file_location("khoi_moc", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../khoi-moc/lam.py"))
moc = importlib.util.module_from_spec(s); s.loader.exec_module(moc)
E = 2048


def l_duoi(t, chia=.05, cao=.112):
    """chân chữ l chìa sang phải `chia` em, cao `cao` em, góc trong bo nhẹ."""
    gf = t["glyf"]; ten = t.getBestCmap()[ord("l")]; g = gf[ten]; x0, x1, y1 = g.xMin, g.xMax, g.yMax; r = .03 * E; c, h = chia * E, cao * E
    b = TTGlyphPen(None); q = Cu2QuPen(b, .6, reverse_direction=False)
    q.moveTo((x0, 0)); q.lineTo((x0, y1)); q.lineTo((x1, y1)); q.lineTo((x1, h + r)); q.curveTo((x1, h + r * .45), (x1 + r * .45, h), (x1 + r, h)); q.lineTo((x1 + c, h)); q.lineTo((x1 + c, 0)); q.closePath()
    n = b.glyph(); n.coordinates.toInt(); n.recalcBounds(gf); gf[ten] = n; t["hmtx"][ten] = (round(t["hmtx"][ten][0] + c * .75), n.xMin)


def cham(t, tam, rong, cao):
    """Chấm của i, j, ị: tâm cao `tam`, rộng `rong`, cao `cao` (em)."""
    gf, cm = t["glyf"], t.getBestCmap()
    for ch in "ijị":
        ten = cm[ord(ch)]; r = DecomposingRecordingPen(t.getGlyphSet()); t.getGlyphSet()[ten].draw(r); b = TTGlyphPen(None); r.replay(b); g = b.glyph(); g.recalcBounds(gf); gf[ten] = g; dau = 0
        for cuoi in list(g.endPtsOfContours):
            I = range(dau, cuoi + 1); dau = cuoi + 1; xs = [g.coordinates[i][0] for i in I]; ys = [g.coordinates[i][1] for i in I]
            if min(ys) < .5 * E: continue
            cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
            for i in I: g.coordinates[i] = (cx + (g.coordinates[i][0] - cx) * rong * E / (max(xs) - min(xs)), tam * E + (g.coordinates[i][1] - cy) * cao * E / (max(ys) - min(ys)))
        g.coordinates.toInt(); g.recalcBounds(gf); t["hmtx"][ten] = (t["hmtx"][ten][0], g.xMin)


def lam(vf, net, ra, dam):
    t = instantiateVariableFont(TTFont(vf), {"wght": net}, inplace=False)
    if dam: moc.ve_t(t, moc.DUNG, .028, .045); l_duoi(t); cham(t, .661, .187, .179)
    else: cham(t, .739, .105, .105)
    moc.dat_ten(t, "Khoi Duoi VN", net, False); t.save(ra); print(ra)


if __name__ == "__main__":
    vf, ra = sys.argv[1:3]; os.makedirs(ra, exist_ok=True)
    lam(vf, 780, f"{ra}/KhoiDuoiVN-780.ttf", True)
    lam(vf, 280, f"{ra}/KhoiDuoiVN-280.ttf", False)
