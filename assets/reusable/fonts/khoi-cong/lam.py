#!/usr/bin/env python3
"""Font cho bộ 12 (giant-word-behind-small-front, 024 «million / dollar»): Inter Tight (SIL OFL 1.1) nét 545, chữ l đuôi cong (cv05).

Đo trên khung 40 của gốc (cỡ 337): o rộng hơn 6,3%, chữ có bụng d/b/p/q rộng hơn 2%, đỉnh nét đứng thấp hơn 0,009 em, chữ l d b h k cao hơn 0,011 em,
chấm i to và thấp hơn, l nằm sát trái hơn, lề phải i rộng hơn. Dấu tiếng Việt giữ nguyên hình, chỉ dời theo tâm chữ.
  python lam.py <InterTight-VF.ttf> <thư mục ra>
"""
import importlib.util, os, sys, unicodedata
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

s = importlib.util.spec_from_file_location("khoi_moc", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../khoi-moc/lam.py"))
moc = importlib.util.module_from_spec(s); s.loader.exec_module(moc)
E = 2048; NET = 545
RONG = {"o": 1.063, "d": 1.02, "b": 1.02, "p": 1.02, "q": 1.02}
CAO_X, CAO_L = -.0092, .0113
LE = {"o": (-.0155, -.0155), "l": (-.0222, .0032), "i": (0, .0133)}   # (dời nét, thêm bước) theo em
CHAM = dict(tam=.678, rong=.148, cao=.141)


def goc(c):
    d = unicodedata.normalize("NFD", c); return "d" if c == "đ" else d[0]


def duoi_cong(t):
    G = t["GSUB"].table; cm = t.getBestCmap()
    for f in G.FeatureList.FeatureRecord:
        if f.FeatureTag == "cv05":
            for i in f.Feature.LookupListIndex:
                for q in G.LookupList.Lookup[i].SubTable:
                    m = getattr(getattr(q, "ExtSubTable", q), "mapping", {})
                    if cm[108] in m: r = m[cm[108]]
    for c in t["cmap"].tables:
        if 108 in c.cmap: c.cmap[108] = r


def sua(t):
    gf = t["glyf"]; cm = t.getBestCmap(); xem = set(); gs = t.getGlyphSet(); ve = {}
    for u, ten in cm.items():
        c = chr(u); b = goc(c)
        if ten in xem or not c.isalpha() or c != c.lower() or b not in "bdhiklmnopqru" or (u > 0x24F and not 0x1EA0 <= u <= 0x1EF9): continue
        xem.add(ten); r = DecomposingRecordingPen(gs); gs[ten].draw(r); p = TTGlyphPen(None); r.replay(p); g = p.glyph(); g.recalcBounds(gf); ve[ten] = (b, g, t["hmtx"][ten][0])
    xh = 1118
    for ten, (b, g, buoc) in ve.items():
        P = g.coordinates; dau = 0; V = []
        for cuoi in g.endPtsOfContours:
            I = range(dau, cuoi + 1); dau = cuoi + 1; ys = [P[i][1] for i in I]; xs = [P[i][0] for i in I]; V.append((I, min(xs), max(xs), min(ys), max(ys)))
        chinh = [v for v in V if v[3] < 700 and v[4] > 150]; x0 = min(v[1] for v in chinh); x1 = max(v[2] for v in chinh); k = RONG.get(b, 1)
        d = LE.get(b, (0, 0)); nua = (x1 - x0) * (k - 1) / 2
        for I, a, z, y0, y1 in V:
            la = y0 < 700 and y1 > 150
            for i in I:
                x, y = P[i]
                if la:
                    x = x0 + (x - x0) * k
                    if y == xh and b in "imnrupq": y += CAO_X * E
                    if y == 1490 and b in "ldbhk": y += CAO_L * E
                elif b == "i" and y0 > 1100 and y1 - y0 < 330 and abs((z - a) / (y1 - y0) - 1) < .25 and ten in (cm[ord("i")], cm[0x1ECB], cm.get(0x12F)):
                    y = CHAM["tam"] * E + (y - (y0 + y1) / 2) * CHAM["cao"] * E / (y1 - y0); x = (a + z) / 2 + (x - (a + z) / 2) * CHAM["rong"] * E / (z - a)
                else: x += nua
                P[i] = (x + d[0] * E, y)
        P.toInt(); g.recalcBounds(gf); gf[ten] = g; t["hmtx"][ten] = (round(buoc + 2 * nua + d[1] * E), g.xMin)


if __name__ == "__main__":
    vf, ra = sys.argv[1:3]; t = TTFont(vf); duoi_cong(t); t = instantiateVariableFont(t, {"wght": NET}, inplace=False); sua(t)
    moc.dat_ten(t, "Khoi Cong VN", NET, False); f = f"{ra}/KhoiCongVN-{NET}.ttf"; t.save(f); print(f)
