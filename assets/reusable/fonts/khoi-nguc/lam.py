"""KhoiNgucVN-900: từ KhoiThoVN-900 (thân Outfit, SIL OFL 1.1), chỉnh theo khung gốc 011 «¡Atención / Lehigh / Acres»:
nét ngang dày thêm, chữ s hẹp lại, khe từng cặp chữ đo ở ba khung yên, dấu ¡ đứng trên chân chữ.
python lam.py KhoiThoVN-900.ttf KhoiNgucVN-900.ttf [dx dy]  (phần nghìn em mỗi bên)"""
import sys, unicodedata, numpy as np
from fontTools.ttLib import TTFont
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
f = TTFont(sys.argv[1]); U = f["head"].unitsPerEm; DX, DY = [float(v) * U / 1000 for v in (sys.argv[3:5] or (2, 6))]
gl, hm, cm = f["glyf"], f["hmtx"], f.getBestCmap(); goc = lambda c: unicodedata.normalize("NFD", c)[0].replace("đ", "d").replace("Đ", "D")
def day(g):
    """đẩy từng điểm ra ngoài theo pháp tuyến: ngang DX, dọc DY"""
    P = np.array(g.coordinates, float); Q = P.copy(); a = 0
    for b in g.endPtsOfContours:
        p = P[a:b + 1]; n = len(p)
        for i in range(n):
            u = v = None
            for j in range(1, n):
                d = p[i] - p[(i - j) % n]
                if np.hypot(*d) > 1: u = d / np.hypot(*d); break
            for j in range(1, n):
                d = p[(i + j) % n] - p[i]
                if np.hypot(*d) > 1: v = d / np.hypot(*d); break
            if u is None or v is None: continue
            nu, nv = np.array([-u[1], u[0]]), np.array([-v[1], v[0]]); m = nu + nv; k = m @ m
            m = nu if k < .2 else m * min(2 / k, 1.6)   # góc nhọn: không cho vọt quá 1,6 lần
            Q[a + i] = p[i] + m * (DX, DY)
        a = b + 1
    return Q
cao = lambda c: gl[cm[ord(c)]].yMax
H, X = cao("H"), cao("x"); ky = H / (H + 2 * DY)   # giữ chân và đỉnh chữ hoa như cũ
xong = set()
for t in f.getGlyphOrder():
    g = gl[t]
    if g.numberOfContours > 0:
        Q = day(g); Q[:, 1] = (Q[:, 1] + DY) * ky; g.coordinates = type(g.coordinates)([(round(x), round(y)) for x, y in Q]); g.recalcBounds(gl)
ten = {}
for u, t in cm.items(): ten.setdefault(goc(chr(u)), set()).add(t)
def keo(c, kx):
    for t in ten[c]:
        g = gl[t]
        if g.numberOfContours > 0: g.coordinates = type(g.coordinates)([(round(x * kx), y) for x, y in g.coordinates]); g.recalcBounds(gl)
        hm[t] = (round(hm[t][0] * kx), hm[t][1])
# chữ s: League Spartan 800 (SIL OFL 1.1), cao bằng chữ o, rộng 1,02 lần cao; ş š... vẫn lấy theo vì là chữ ghép
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
ls = TTFont(__file__.rsplit("/", 1)[0] + "/LeagueSpartan-800-s.ttf"); gs = ls.getGlyphSet(); q = ls["glyf"][ls.getBestCmap()[115]]; q.recalcBounds(ls["glyf"]); o = gl[cm[111]]; cu = gl[cm[115]]
sy = (o.yMax - o.yMin) / (q.yMax - q.yMin); rong = 1.02 * (o.yMax - o.yMin); sx = rong / (q.xMax - q.xMin); LT = 20
pen = TTGlyphPen(None); gs[ls.getBestCmap()[115]].draw(TransformPen(pen, (sx, 0, 0, sy, LT - q.xMin * sx, o.yMin - q.yMin * sy))); m = pen.glyph(); m.recalcBounds(gl); gl[cm[115]] = m; hm[cm[115]] = (round(rong + 2 * LT - 14), LT)
def khe(c, tr=0, ph=0):   # thêm khe trái, phải, phần nghìn em
    for t in ten.get(c, ()):
        g = gl[t]; T, S = round(tr * U / 1000), round(ph * U / 1000)
        if g.numberOfContours > 0: g.coordinates = type(g.coordinates)([(x + T, y) for x, y in g.coordinates]); g.recalcBounds(gl)
        elif g.isComposite():
            for c_ in g.components:
                if c_.glyphName not in ten.get(c, ()): c_.x += T
        hm[t] = (hm[t][0] + T + S, hm[t][1])
for c, a, b in (("e", 0, 8), ("c", 29, 16), ("o", 0, -5), ("h", 0, -5), ("n", 0, -5), ("m", 0, -5), ("i", 0, -5), ("g", -2, -22), ("s", 4, 0), ("r", 0, 3)): khe(c, a, b)
g = gl[cm[0xA1]]; dy = -g.yMin; g.coordinates = type(g.coordinates)([(x, y + dy) for x, y in g.coordinates]); g.recalcBounds(gl)
for t in f.getGlyphOrder():
    g = gl[t]
    if g.numberOfContours != 0: g.recalcBounds(gl); hm[t] = (hm[t][0], g.xMin)
nhom = lambda *cs: "[" + " ".join(sorted({t for c in cs for t in ten.get(c, ())})) + "]"
em = lambda v: round(v * U / 1000)
addOpenTypeFeaturesFromString(f, f"""feature kern {{
 pos {nhom('A')} {nhom('t')} {em(-54)};
 pos {nhom('A')} {nhom('c','o','e','d','q','g')} {em(-68)};
 pos {nhom('L')} {nhom('e','o','c','d','q','a')} {em(-33)};
 pos {nhom('¡')} {nhom('A')} {em(-29)};
}} kern;""")
for r in f["name"].names:
    if r.nameID in (1, 4, 16): r.string = "Khoi Nguc VN"
    if r.nameID == 6: r.string = "KhoiNgucVN-900"
f.save(sys.argv[2]); print("em", U, "H", H, "x", X, "ky %.4f" % ky)
