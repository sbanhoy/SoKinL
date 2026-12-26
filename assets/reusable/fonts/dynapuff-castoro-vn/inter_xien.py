"""Inter bản Display (opsz 32) nét 750 bẻ nghiêng 9 độ, giữ «a» hai tầng như chữ «That» gốc.
python inter_xien.py <Inter[opsz,wght].ttf> <ra.ttf>"""
import math, sys
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont

DO = 9
f = instantiateVariableFont(TTFont(sys.argv[1]), {"opsz": 32, "wght": 750}, overlap=OverlapMode.REMOVE)
gs, t = f.getGlyphSet(), math.tan(math.radians(DO))
moi = {}
for ten in f.getGlyphOrder():
    ghi = DecomposingRecordingPen(gs); gs[ten].draw(ghi)
    but = TTGlyphPen(None); ghi.replay(TransformPen(but, (1, 0, t, 1, 0, 0))); moi[ten] = but.glyph()
for ten, g in moi.items():
    f["glyf"].glyphs[ten] = g; g.recalcBounds(f["glyf"])
    f["hmtx"][ten] = (f["hmtx"][ten][0], getattr(g, "xMin", 0))
for bang in ("fpgm", "prep", "cvt ", "gasp", "STAT", "DSIG"):
    if bang in f: del f[bang]
f["post"].italicAngle = -DO
for r in list(f["name"].names):
    if r.nameID in (1, 3, 4, 6, 16):
        f["name"].setName(r.toUnicode().replace("Inter", "InterXienVN"), r.nameID, r.platformID, r.platEncID, r.langID)
f["maxp"].recalc(f); f.save(sys.argv[2])
