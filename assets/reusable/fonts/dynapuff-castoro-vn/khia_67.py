"""Phông của bộ 67 (rolling-word-slots): Inter Display (opsz 32) nét 600, chữ N vẽ lại có khía mực cong ở hai góc như «Now» gốc.
python khia_67.py <Inter[opsz,wght].ttf> <tệp ra>"""
import sys
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont

CAN = "ăâđêôơưắằẳẵặấầẩẫậếềểễệốồổỗộớờởỡợứừửữựýỳỷỹỵ"
f = instantiateVariableFont(TTFont(sys.argv[1]), {"opsz": 32, "wght": 600}, overlap=OverlapMode.REMOVE)
thieu = [c for c in CAN + CAN.upper() if ord(c) not in f.getBestCmap()]
if thieu: raise SystemExit(f"thiếu chữ Việt: {thieu}")
cao = f["OS/2"].sCapHeight; k = cao / 344  # số đo dưới đây là px trên khung gốc, N cao 344
# nửa chữ N, tính từ tâm (x phải, y xuống); nửa kia là đối xứng tâm
NUA = [(-66.5, -172), (67, 73), (71.5, 83), (75, 92), (77, 99.5), (82, 99), (80.2, 84), (79, 62), (79, -172), (135.5, -172), (135.5, 172)]
ten = f.getBestCmap()[ord("N")]; le = f["hmtx"][ten][1]; but = TTGlyphPen(None)
diem = NUA + [(-x, -y) for x, y in NUA]
for i, (x, y) in enumerate(diem):
    p = (round(le + (135.5 + x) * k), round(cao / 2 - y * k)); (but.lineTo if i else but.moveTo)(p)
but.closePath(); g = but.glyph(); f["glyf"].glyphs[ten] = g; g.recalcBounds(f["glyf"]); f["hmtx"][ten] = (round(2 * le + 271 * k), le)
for bang in ("fpgm", "prep", "cvt ", "gasp", "STAT", "DSIG"):
    if bang in f: del f[bang]
for r in list(f["name"].names):
    if r.nameID in (1, 3, 4, 6, 16): f["name"].setName(r.toUnicode().replace("Inter", "InterKhiaVN"), r.nameID, r.platformID, r.platEncID, r.langID)
f["maxp"].recalc(f); f.save(sys.argv[2]); print(sys.argv[2])
