#!/usr/bin/env python3
"""Font cho bộ 20 (glow-rays-keyword, 081): Inter Tight (SIL OFL 1.1), mọi chấm (i, j, dấu nặng) thành chấm vuông như gốc.

Đo trên khung 10, 12, 33, 48 của gốc: chữ trùng Inter Tight nét 445, 786, 665, 632; chỉ khác chấm i.
  python lam.py <InterTight-VF.ttf> <thư mục ra>
"""
import importlib.util, os, sys, unicodedata
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

s = importlib.util.spec_from_file_location("khoi_moc", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../khoi-moc/lam.py"))
moc = importlib.util.module_from_spec(s); s.loader.exec_module(moc)


def cham_vuong(t):
    """Glyph `dotaccent` dùng chung cho i, j, dấu nặng: vuông, ngang bằng thân chữ i, đỉnh ngang đỉnh chữ l."""
    gf, cm = t["glyf"], t.getBestCmap(); i = gf["dotlessi"]; than = i.xMax - i.xMin; d = gf["dotaccent"]; cx = (d.xMin + d.xMax) / 2
    dinh = gf[cm[ord("l")]].yMax; cao = round(than * .80); x0, x1 = round(cx - than / 2), round(cx + than / 2); b = TTGlyphPen(None)
    b.moveTo((x0, dinh - cao)); b.lineTo((x0, dinh)); b.lineTo((x1, dinh)); b.lineTo((x1, dinh - cao)); b.closePath(); n = b.glyph(); n.recalcBounds(gf)
    gf["dotaccent"] = n; t["hmtx"]["dotaccent"] = (t["hmtx"]["dotaccent"][0], n.xMin)
    # ậ ệ ộ ợ ự: dấu nặng nằm chung một mảnh với mũ, tách ra rồi thay riêng chấm dưới
    for ma, ten in list(cm.items()):
        if chr(ma) == unicodedata.normalize("NFD", chr(ma)) or "\u0323" not in unicodedata.normalize("NFD", chr(ma)): continue
        r = DecomposingRecordingPen(t.getGlyphSet()); t.getGlyphSet()[ten].draw(r); b = TTGlyphPen(None); vong = []
        for v in r.value: (vong.append([v]) if v[0] == "moveTo" else vong[-1].append(v))
        for v in vong:
            P = [q for _, ds in v for q in ds if q]; ys = [q[1] for q in P]; xs = [q[0] for q in P]
            if max(ys) >= 0 or min(ys) < -.35 * t["head"].unitsPerEm: ds = v
            else:
                c, y = (min(xs) + max(xs)) / 2, max(ys); a, e = round(c - than / 2), round(c + than / 2); ds = [("moveTo", ((a, y - cao),)), ("lineTo", ((a, y),)), ("lineTo", ((e, y),)), ("lineTo", ((e, y - cao),)), ("closePath", ())]
            for ten_lenh, ts in ds: getattr(b, ten_lenh)(*ts)
        g = b.glyph(); g.recalcBounds(gf); gf[ten] = g
    for ten in t.getGlyphOrder():
        if gf[ten].isComposite(): gf[ten].recalcBounds(gf); t["hmtx"][ten] = (t["hmtx"][ten][0], gf[ten].xMin)


if __name__ == "__main__":
    vf, ra = sys.argv[1:3]; os.makedirs(ra, exist_ok=True)
    for net in (445, 650, 786):
        t = instantiateVariableFont(TTFont(vf), {"wght": net}, inplace=False); cham_vuong(t); moc.dat_ten(t, "Khoi Vuong VN", net, False); t.save(f"{ra}/KhoiVuongVN-{net}.ttf"); print(net)
