"""Hai phông nghiêng của bộ 65 (camera-pullback-stack), cắt từ phông OFL rồi bẻ nghiêng.
python xien_65.py <Inter[opsz,wght].ttf> <PlusJakartaSans-Italic[wght].ttf> <thư mục ra>
InterXienVN-580: Inter Display (opsz 32) nét 580 nghiêng 9 độ, gần «Is The» gốc (đầu nét cắt ngang).
JakartaXienVN-600: Plus Jakarta Sans Italic nét 600 nghiêng thêm 5 độ, gần «Of Opportunity» gốc."""
import math, sys
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont

CAN = "ăâđêôơưắằẳẵặấầẩẫậếềểễệốồổỗộớờởỡợứừửữựýỳỷỹỵ"
def cat(nguon, truc, do, cu, moi_ten, ra):
    f = instantiateVariableFont(TTFont(nguon), truc, overlap=OverlapMode.REMOVE)
    thieu = [c for c in CAN + CAN.upper() if ord(c) not in f.getBestCmap()]
    if thieu: raise SystemExit(f"{nguon} thiếu chữ Việt: {thieu}")
    gs, t, moi = f.getGlyphSet(), math.tan(math.radians(do)), {}
    for ten in f.getGlyphOrder():
        ghi = DecomposingRecordingPen(gs); gs[ten].draw(ghi)
        but = TTGlyphPen(None); ghi.replay(TransformPen(but, (1, 0, t, 1, 0, 0))); moi[ten] = but.glyph()
    for ten, g in moi.items():
        f["glyf"].glyphs[ten] = g; g.recalcBounds(f["glyf"]); f["hmtx"][ten] = (f["hmtx"][ten][0], getattr(g, "xMin", 0))
    for bang in ("fpgm", "prep", "cvt ", "gasp", "STAT", "DSIG"):
        if bang in f: del f[bang]
    f["post"].italicAngle = f["post"].italicAngle - do
    for r in list(f["name"].names):
        if r.nameID in (1, 3, 4, 6, 16): f["name"].setName(r.toUnicode().replace(cu, moi_ten).replace(cu.replace(" ", ""), moi_ten), r.nameID, r.platformID, r.platEncID, r.langID)
    f["maxp"].recalc(f); f.save(ra); print(ra)

cat(sys.argv[1], {"opsz": 32, "wght": 580}, 9, "Inter", "InterXienVN", sys.argv[3] + "/InterXienVN-580.ttf")
cat(sys.argv[2], {"wght": 600}, 5, "Plus Jakarta Sans", "JakartaXienVN", sys.argv[3] + "/JakartaXienVN-600.ttf")
