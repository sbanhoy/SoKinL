#!/usr/bin/env python3
"""Font cho bộ 14 (backdrop-flip-lockup-behind-head, 110 «client»): Inter Tight (SIL OFL 1.1) nét 600, chữ l đuôi cong (cv05), dùng kèm ép ngang 0,904.

Đo trên khung 45-55 của gốc, từng chữ cái: c rộng hơn 6,5%, e 5,6%; đỉnh chữ t cao bằng đỉnh chữ l và sát trái hơn 0,049 em; đầu mút chữ e cắt ngang;
chấm i to hơn, thấp hơn. Dấu tiếng Việt giữ nguyên hình, chỉ dời theo tâm chữ.
Mã U+E000 là chữ t thấp như Inter Tight, dùng sau nguyên âm mang dấu sắc để dấu không đâm vào chữ t cao («nhất», «tốt»).
  python lam.py <InterTight-VF.ttf> <thư mục ra>
"""
import copy, importlib.util, os, sys, unicodedata
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

s = importlib.util.spec_from_file_location("khoi_cong", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../khoi-cong/lam.py"))
cong = importlib.util.module_from_spec(s); s.loader.exec_module(cong)
E = 2048; NET = 600; DINH = 1490
RONG = {"c": 1.065, "e": 1.056, "o": 1.06, "a": 1.02, "d": 1.02, "b": 1.02, "p": 1.02, "q": 1.02}
LE = {"c": (-.019, -.0437), "e": (-.020, -.032), "o": (-.019, -.038), "t": (-.049, -.049), "l": (0, -.003)}   # (dời nét, thêm bước) theo em
CHAM = dict(tam=.673, rong=.157, cao=.149)


def sua(t):
    gf = t["glyf"]; cm = t.getBestCmap(); gs = t.getGlyphSet(); ve = {}
    for u, ten in cm.items():
        c = chr(u); b = cong.goc(c)
        if ten in ve or not c.isalpha() or c != c.lower() or b not in "abcdeilopqt" or (u > 0x24F and not 0x1EA0 <= u <= 0x1EF9): continue
        r = DecomposingRecordingPen(gs); gs[ten].draw(r); p = TTGlyphPen(None); r.replay(p); g = p.glyph(); g.recalcBounds(gf); ve[ten] = (b, g, t["hmtx"][ten][0])
    co_cham = {cm.get(ord(c)) for c in "iịį"}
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
                    if b == "t" and abs(y - 1384) < 4: y = DINH
                    if b == "e" and abs(y - 299) < 4 and x > 1000: x, y = x + 9, 386
                    if b == "e" and abs(y - 328) < 4 and 780 < x < 860: x, y = x + 6, 386
                    x = x0 + (x - x0) * k
                elif b == "i" and ten in co_cham and y0 > 1100: y = CHAM["tam"] * E + (y - (y0 + y1) / 2) * CHAM["cao"] * E / (y1 - y0); x = (a + z) / 2 + (x - (a + z) / 2) * CHAM["rong"] * E / (z - a)
                else: x += nua
                P[i] = (x + d[0] * E, y)
        P.toInt(); g.recalcBounds(gf); gf[ten] = g; t["hmtx"][ten] = (round(buoc + 2 * nua + d[1] * E), g.xMin)


if __name__ == "__main__":
    vf, ra = sys.argv[1:3]; t = TTFont(vf); cong.duoi_cong(t); t = instantiateVariableFont(t, {"wght": NET}, inplace=False); sua(t)
    gf = t["glyf"]; g = copy.deepcopy(gf[t.getBestCmap()[ord("t")]]); thu_tu = t.getGlyphOrder() + ["t.thap"]
    for i, (x, y) in enumerate(g.coordinates):
        g.coordinates[i] = (x + round(.035 * E), 1384 if abs(y - DINH) < 4 else y)
    g.recalcBounds(gf); b, l = t["hmtx"][t.getBestCmap()[ord("t")]]; t["hmtx"]["t.thap"] = (b + round(.035 * E), l + round(.035 * E)); gf["t.thap"] = g; t.setGlyphOrder(thu_tu)
    for c in t["cmap"].tables:
        if c.isUnicode() and c.format != 14: c.cmap[0xE000] = "t.thap"
    cong.moc.dat_ten(t, "Khoi Dung VN", NET, False); f = f"{ra}/KhoiDungVN-{NET}.ttf"; t.save(f); print(f)
