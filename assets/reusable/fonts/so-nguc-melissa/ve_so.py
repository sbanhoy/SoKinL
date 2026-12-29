"""Vẽ bộ số của cụm «Este 19» (bộ 33 Melissa) theo số đo khung gốc 106 và 172, đặt trên Outfit Black (OFL).
Số 1, 9 khớp mặt nạ gốc 99%; 0 đo ở «10 A.M»; 6 là 9 xoay nửa vòng; 2 3 4 5 7 8 giữ của Outfit (gốc không có mẫu).
Chạy: python ve_so.py Outfit-900-so.ttf SoNguc-900.ttf (cần fonttools)"""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
CAO = 712; T = CAO / 335.7; DAY = 381.5  # ảnh đo phóng 4 lần, chân số ở y 381,5
def pt(x, y, x0): return ((x - x0) * T, (DAY - y) * T)
def elip(p, cx, cy, rx, ry, thang=0, nguoc=False, k=0.5523):
    """vòng kín; thang = nửa đoạn thẳng đứng ở hai bên (số 0 bo kiểu viên thuốc)"""
    a = [(cx - rx, cy + thang), ((cx - rx, cy + thang + k * ry), (cx - k * rx, cy + thang + ry), (cx, cy + thang + ry)), ((cx + k * rx, cy + thang + ry), (cx + rx, cy + thang + k * ry), (cx + rx, cy + thang)),
         (cx + rx, cy - thang), ((cx + rx, cy - thang - k * ry), (cx + k * rx, cy - thang - ry), (cx, cy - thang - ry)), ((cx - k * rx, cy - thang - ry), (cx - rx, cy - thang - k * ry), (cx - rx, cy - thang))]
    m = (lambda q: (2 * cx - q[0], q[1])) if nguoc else (lambda q: q)
    p.moveTo(m(a[0]))
    for s in a[1:]: p.curveTo(*map(m, s)) if isinstance(s[0], tuple) else p.lineTo(m(s))
    p.closePath()
def mot(p, x0):
    q = [pt(x, y, x0) for x, y in [(232.8, 45.8), (326.5, 45.8), (326.5, 381.5), (233.5, 381.5), (233.5, 144.8), (178.5, 173), (140, 103.8)]]
    p.moveTo(q[0]); [p.lineTo(z) for z in q[1:]]; p.closePath()
def chin(p, x0, bien=lambda q: q):
    P = lambda x, y: bien(pt(x, y, x0)); cx, cy, rx, ry, k = 466.88, 158.75, 130.25, 120.75, 0.56
    p.moveTo(P(cx - rx, cy)); p.curveTo(P(cx - rx, cy - k * ry), P(cx - k * rx, cy - ry), P(cx, cy - ry)); p.curveTo(P(cx + k * rx, cy - ry), P(cx + rx, cy - k * ry), P(cx + rx, cy))
    ex, ey, br, bl, jx, jy = 568.38, 239.88, 477.62, 376.5, 438.5, 278.88
    p.curveTo(P(cx + rx, cy + 35.88), P(ex + (ex - br) * .18, ey - (DAY - ey) * .18), P(ex, ey)); p.lineTo(P(br, DAY)); p.lineTo(P(bl, DAY)); p.lineTo(P(jx, jy))
    p.curveTo(P(jx - 55, jy - 8), P(cx - rx, cy + k * ry * .9), P(cx - rx, cy)); p.closePath()
    c = bien(pt(467.62, 160.38, x0)); elip(p, c[0], c[1], 33.12 * T, 33.12 * T, nguoc=True)
def khong(p):
    elip(p, 312, 356, 272, 242, thang=128); elip(p, 304, 356, 74, 74, thang=106, nguoc=True)
f = TTFont(sys.argv[1]); bang = f.getBestCmap(); g = f["glyf"]
def dat(ch, ve, rong):
    but = TTGlyphPen(None); ve(Cu2QuPen(but, 0.6, reverse_direction=False)); n = bang[ord(ch)]; g[n] = but.glyph(); g[n].recalcBounds(g); f["hmtx"][n] = (round(rong), g[n].xMin)
B = 10 / T  # khe hai bên
dat("1", lambda p: mot(p, 140 - B), (186.5 + 2 * B) * T)
R9 = (260.5 + 2 * B) * T
dat("9", lambda p: chin(p, 336.63 - B), R9)
dat("6", lambda p: chin(p, 336.63 - B, lambda q: (R9 - q[0], CAO - q[1])), R9)
dat("0", khong, 594)
for b in ("GPOS", "GSUB", "STAT", "prep"):
    if b in f: del f[b]
for r in f["name"].names:
    if r.nameID in (1, 3, 4, 6, 16): r.string = "SoNguc" if r.nameID != 6 else "SoNguc-Black"
f.save(sys.argv[2])
