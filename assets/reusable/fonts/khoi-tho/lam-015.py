#!/usr/bin/env python3
"""Hai nét thêm của Khối Thô cho bộ 26 (still-quote-anchor, 015 «The plans of the diligent / lead to profit. / Proverbs 21:5»).

Gốc là font thương mại cùng họ với 006 và 072. Chữ đứng yên qua 8 cảnh nên tách được chữ sạch, đo từng chữ cái (1/1000 em, cỡ 75 px):
đậm: nét đứng 134, chữ hoa và nét lên cùng cao 700, thân phẳng 540, bụng tròn 560, chấm i tròn 160 sát thân, f t tay ngắn cắt chéo.
mảnh: nét đều 37, bụng tròn 570 x 573, 1 2 5 P r e v vẽ lại bằng nét bút theo khung gốc.
  python lam-015.py <Outfit[wght].ttf> <thư mục ra> [540|100]
"""
import importlib.util, math, os, sys
D = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("khoi_tho", os.path.join(D, "lam.py")); K = importlib.util.module_from_spec(_s); _s.loader.exec_module(K)
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from shapely.affinity import scale, translate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
V, cong, da_giac = K.V, K.cong, K.da_giac
TRON = 64

# bề ngang từng chữ so với Khối Thô chưa nới; (dời trái, thêm bước) đo từ khoảng cách các cặp chữ của gốc
RONG = {540: {**dict.fromkeys("bdpqa", 1.095), "o": 1.068, "c": 1.03, "e": 1.081, **dict.fromkeys("nhum", 1.0), **dict.fromkeys("ilı", .975)},
        100: {**dict.fromkeys("bdpqag", 1.105), "o": 1.087, "c": 1.08, **dict.fromkeys("nhumr", 1.04)}}
LE = {540: {"T": (0, 0), "a": (2, -9), "q": (2, -9), "c": (-10, 0), "d": (7, -3), "e": (1, 17), "f": (29, 8), "g": (5, -20), "h": (-10, 5), "b": (-10, -2), "k": (-10, 0), "i": (-7, 2), "ı": (-7, 2), "l": (-5, 6), "n": (-1, 20), "m": (-1, 20), "u": (-3, 8),
            "o": (-16, -2), "p": (-20, -5), "r": (0, -27), "s": (11, 41), "t": (13, -10), ".": (-8, -8)},
      100: {"P": (0, 11), "b": (-6, -1), "e": (5, 12), "o": (-24, -43), "c": (-15, -15), **dict.fromkeys("adgq", (-15, -15)), **dict.fromkeys("hnmkliı", (-6, -3)), "r": (19, -11), "s": (5, 5), "v": (-18, -14), "1": (19, 5), "2": (0, 19), "5": (15, 15), ":": (-14, 1)}}
KHOANG = {540: 78, 100: 72}
# (thân phẳng, bụng tròn, nét lên) trước -> sau; chân tròn
CAO = {540: ((536, 547, 710), (540, 560, 701), -16), 100: ((513, 524, 710), (537, 557, 698), -16)}


def noi(y, w):
    a, b, day = CAO[w]
    if y < -60: return y
    if y < 0: return y * day / -11
    p = [(0, 0), *zip(a, b)]
    for (x0, y0), (x1, y1) in zip(p, p[1:]):
        if y <= x1: return y0 + (y - x0) * (y1 - y0) / (x1 - x0)
    return y + b[2] - a[2]


def net(d, day=37): return LineString(d).buffer(day / 2, 24, cap_style=2, join_style=2)
def cung(cx, cy, rx, ry, a, b, n=72): return [(cx + rx * math.cos(math.radians(a + (b - a) * i / n)), cy + ry * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]


def ve_dam():
    st = 134; X = 540; x = 60; e = x + st
    ngang = lambda a: box(a - 55, 427, a + st + 93, X)
    f = unary_union([ngang(x), box(x, 0, e, 560), Polygon(cong([(x, 540), (x, 665), (x + 55, 722), (x + 152, 722), (x + 190, 722), (x + 220, 714), (x + 248, 700)], 24) + [(x + 220, 604)]
        + cong([(x + 220, 604), (x + 205, 611), (x + 192, 613), (x + 182, 613), (x + 150, 613), (e, 597), (e, 553), (e, 549), (e, 545), (e, 540)], 24)).buffer(0)])
    t = unary_union([ngang(x), box(x, 120, e, 660), Polygon(cong([(x, 140), (x, 40), (x + 52, -16), (x + 140, -16), (x + 178, -16), (x + 212, -8), (x + 241, 8)], 24) + [(x + 213, 107)]
        + cong([(x + 213, 107), (x + 203, 106), (x + 190, 107), (x + 180, 107), (x + 150, 107), (e, 118), (e, 146)], 24)).buffer(0)])
    r = unary_union([box(x, 0, e, X), Polygon([(e - 20, 455), (e, 467)] + cong([(e, 467), (e + 28, 522), (e + 78, 560), (e + 142, 560), (e + 168, 560), (e + 192, 555), (e + 216, 543)], 24) + [(e + 178, 430)]
        + cong([(e + 178, 430), (e + 160, 432), (e + 140, 432), (e + 118, 430), (e + 46, 430), (e, 372), (e, 300)], 24) + [(e - 20, 300)]).buffer(0)])
    c = lambda *p: cong([(a + 20, b) for a, b in p], 24)
    s = Polygon(c((442, 491), (375, 540), (305, 563), (232, 563), (95, 563), (12, 495), (12, 400), (12, 285), (85, 245), (190, 224), (245, 214), (329, 212), (329, 157), (329, 120), (290, 104), (240, 104), (180, 104), (120, 125), (75, 149))
        + c((1, 47), (60, 8), (140, -16), (228, -16), (375, -16), (468, 50), (468, 157), (468, 265), (395, 312), (285, 331), (235, 341), (145, 343), (145, 392), (145, 428), (185, 440), (235, 440), (295, 440), (350, 418), (389, 393))).buffer(0)
    return {"s": (s, 515), "f": (f, x + 300), "t": (t, x + 290), "r": (r, e + 250)}


def ve_manh():
    x = 78
    P = unary_union([net([(x, 0), (x, 678), (x + 294, 678)] + cung(x + 294, 482, 197, 196, 90, -90) + [(x, 286)])])
    r = unary_union([net([(x, 0), (x, 537)]), net(cong([(x, 340), (x + 6, 462), (x + 86, 540), (x + 190, 540), (x + 200, 540), (x + 207, 539), (x + 216, 538)], 24))])
    v = net([(40, 537), (274, 12), (508, 537)]).intersection(box(0, 0, 560, 537))
    e = unary_union([net(cung(320, 271, 268, 268, 0, 331)), box(52, 253, 606, 290)])
    hai = net([(52, 444)] + cung(273, 475, 221, 219, 176, -49) + [(84, 18), (486, 18)])
    hai = hai.intersection(box(0, 0, 700, 720))
    mot = unary_union([net([(50, 612), (182, 683)]), box(163, 0, 200, 698)])
    nam = net([(452, 679), (166, 679), (115, 362)] + cung(290, 222, 219, 219, 141, -180))
    t = unary_union([net([(x, 660), (x, 130)] + cong([(x, 130), (x, 40), (x + 40, 3), (x + 110, 3), (x + 140, 3), (x + 160, 6), (x + 180, 14)], 20)), net([(x - 70, 519), (x + 165, 519)])])
    f = unary_union([net([(x, 0), (x, 560)] + cong([(x, 560), (x, 650), (x + 45, 697), (x + 120, 697), (x + 150, 697), (x + 170, 693), (x + 190, 685)], 20)), net([(x - 70, 519), (x + 165, 519)])])
    s = net(cong([(a + 40, b) for a, b in ((376, 501), (325, 525), (270, 540), (207, 540), (95, 540), (29, 490), (29, 415), (29, 335), (90, 303), (187, 291), (210, 288), (245, 283), (267, 279), (350, 266), (397, 215), (397, 141), (397, 50), (315, 3), (207, 3), (130, 3), (65, 25), (13, 48))], 24))
    hc = unary_union([Point(80, 25).buffer(30, 24), Point(80, 517).buffer(30, 24)])
    return {"s": (s, 500), ":": (hc, 160), ".": (Point(80, 25).buffer(30, 24), 160), "P": (P, 610), "r": (r, 330), "v": (v, 548), "e": (e, 640), "2": (hai, 560), "1": (mot, 275), "5": (nam, 575), "t": (t, 280), "f": (f, 285)}


def dat(t, c, hinh, buoc):
    n = t.getBestCmap()[ord(c)]; d = V.Bo(t, V.KIEU["khoi"]).tu_hinh(hinh.simplify(.3)); d.simplify(fix_winding=True, clockwise=True)
    b = TTGlyphPen(None); d.draw(Cu2QuPen(b, .5)); g = b.glyph(); g.recalcBounds(t["glyf"]); t["glyf"][n] = g; t["hmtx"][n] = (round(buoc), g.xMin)


def ve_g(t, w):
    """g: bụng chữ a thu sát chân, đuôi vòng đo ở «diligent»."""
    bo, cm = t.getGlyphSet(), t.getBestCmap(); day = t["glyf"]["l"].xMax - t["glyf"]["l"].xMin
    b = K.ButDaGiac(bo); bo[cm[ord("a")]].draw(b); v = sorted((Polygon(q).buffer(0) for q in b.vien), key=lambda q: q.area); ruot, ngoai = v[0], v[-1]; x0, _, x1, y1 = ngoai.bounds; k = (x1 - x0) / 583
    than = scale(ngoai, 1, (y1 - (7 if w > 300 else -2)) / (y1 + 16), origin=(0, y1)).difference(box(x1 - day, -60, x1 + 9, 96)).difference(scale(ruot, 1, .985, origin=(0, ruot.bounds[3])))
    p = lambda x, y: (x0 + x * k, y)
    if w > 300:
        ng = cong([p(60, -108), p(130, -158), p(215, -176), p(291, -176), p(470, -176), p(583, -85), p(583, 96)], 24)
        tr = cong([p(112, -6), p(165, -40), p(225, -56), p(283, -56), p(385, -56), (x1 - day, -8), (x1 - day, 96)], 24)
        duoi = Polygon(ng + [(x1, 130), (x1 - day, 130)] + tr[::-1]).buffer(0)
    else:
        duoi = net([(x1 - day / 2, 130), (x1 - day / 2, 80)] + cong([(x1 - day / 2, 80), (x1 - day / 2, -85), p(450, -158), p(300, -158), p(210, -158), p(130, -135), p(72, -88)], 24))
    dat(t, "g", unary_union([than, duoi]).buffer(0), t["hmtx"][cm[ord("a")]][0])


def sau_viet(f, w):
    """Sau khi thêm dấu: thanh ngang chữ đ nằm giữa bụng và đỉnh, đuôi phải ngắn để khỏi chạm chấm i («đi»); nới cặp chữ hoa có tay (T V Y P F) đứng trước chữ có dấu («Tìm» khỏi thành «Tîm»)."""
    import unicodedata
    from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
    t = TTFont(f); cm, gf = t.getBestCmap(), t["glyf"]; d = V.Bo(t, V.KIEU["khoi"]).h("d"); x1 = gf[cm[ord("l")]]; day = x1.xMax - x1.xMin; buoc = t["hmtx"][cm[ord("d")]][0]
    bo = t.getGlyphSet(); b = K.ButDaGiac(bo); bo[cm[ord("d")]].draw(b); h = Polygon()
    for q in b.vien: h = h.symmetric_difference(Polygon(q).buffer(0))
    r = h.bounds[2]; n = 62 if w > 300 else 35; dat(t, "đ", unary_union([h, box(r - day - 110, 626 - n / 2, r + (30 if w > 300 else 45), 626 + n / 2)]), buoc + 22)
    tach = lambda c: unicodedata.normalize("NFD", chr(c)); dau = lambda c: any(k in tach(c) for k in "\u0300\u0309\u0303\u0302\u0306\u0301")
    nhom = lambda g: " ".join(sorted({n for c, n in cm.items() if len(tach(c)) > 1 and tach(c)[0] in g and dau(c)}))
    k = lambda v: str(v); moc = " ".join(sorted({n for c, n in cm.items() if "\u031b" in tach(c)})); cao = " ".join(cm[ord(c)] for c in "bhklt")
    addOpenTypeFeaturesFromString(t, "languagesystem DFLT dflt; languagesystem latn dflt; feature kern { @H=[T V Y P F]; @I=[%s]; @A=[%s]; pos @H @I %s; pos @H @A %s; @C=[%s]; @M=[%s]; pos @C @I 50; pos @M @C 40; } kern;" % (nhom("i"), nhom("aeoưuy"), k(95 if w > 300 else 80), k(40), cao, moc))
    t.save(f)


def main(vf, ra, w):
    V.KIEU["khoi"].update(dict(day=(84, 74), hoi=(176, 196), hoi_day=(60, 56), moc=(112, 140), nang=.95) if w > 300 else dict(day=(37, 36), hoi=(150, 176), hoi_day=(36, 35), moc=(100, 130), nang=1.0))

    def chinh(t):
        gf, hm, cm = t["glyf"], t["hmtx"], t.getBestCmap(); ten = {cm[ord(c)]: c for c in "abcdefghijklmnopqrstuvwxyz"}; ten[cm[0x131]] = "ı"
        for n, c in ten.items():
            g = gf[n]; r = RONG[w].get(c, 1)
            if g.isComposite(): continue
            dau = 0
            for cuoi in g.endPtsOfContours:
                d = range(dau, cuoi + 1); ys = [g.coordinates[i][1] for i in d]; xs = [g.coordinates[i][0] for i in d]; dau = cuoi + 1
                if c in "ij" and min(ys) > 548:                          # chấm tròn sát thân
                    q = (160 if w > 300 else 62) / (max(xs) - min(xs)); cx = (max(xs) + min(xs)) / 2; d0 = 572 if w > 300 else 640
                    for i in d: x, y = g.coordinates[i]; g.coordinates[i] = (cx + (x - cx) * q, d0 + (y - min(ys)) * q)
                else:
                    for i in d: x, y = g.coordinates[i]; g.coordinates[i] = (x * r, noi(y, w))
            g.coordinates.toInt(); g.recalcBounds(gf); hm[n] = (round(hm[n][0] * r), g.xMin)
        for n in t.getGlyphOrder():                                       # chữ có dấu sẵn của Outfit: dời dấu theo thân mới
            g = gf[n]
            if not g.isComposite() or g.components[0].glyphName not in ten: continue
            r = RONG[w].get(ten[g.components[0].glyphName], 1)
            for q in g.components[1:]:
                m = gf[q.glyphName]; q.x = round(q.x * r + (r - 1) * (m.xMin + m.xMax) / 2)
                if m.yMin + q.y > 300: q.y += CAO[w][1][1] - CAO[w][0][1] - (8 if w > 300 else 0)
            g.recalcBounds(gf); hm[n] = (round(hm[n][0] * r), g.xMin)
        cu = {c: (gf[cm[ord(c)]].xMin + gf[cm[ord(c)]].xMax) / 2 for c in "e"}
        for c, (h, b) in (ve_dam() if w > 300 else ve_manh()).items(): dat(t, c, h, b)
        ve_g(t, w)
        for c, xx in cu.items():
            moi = (gf[cm[ord(c)]].xMin + gf[cm[ord(c)]].xMax) / 2
            for n in t.getGlyphOrder():
                g = gf[n]
                if g.isComposite() and g.components[0].glyphName == cm[ord(c)]:
                    for q in g.components[1:]: q.x = round(q.x + moi - xx)
                    g.recalcBounds(gf); hm[n] = (hm[cm[ord(c)]][0], g.xMin)
        for c in (".:;," if w > 300 else ";,"):                                                   # chấm câu: đo ở «profit.», «21:5»
            g = gf[cm[ord(c)]]; q = .92 if w > 300 else .78
            if not g.isComposite(): g.coordinates.scale((q, q)); g.coordinates.toInt(); g.recalcBounds(gf); hm[cm[ord(c)]] = (round(hm[cm[ord(c)]][0] * q), g.xMin)
        g = gf[cm[ord("T")]]                                               # T hẹp hơn: đo ở «The»
        if w > 300: g.coordinates.scale((.97, 1)); g.coordinates.toInt(); g.recalcBounds(gf); hm[cm[ord("T")]] = (round(hm[cm[ord("T")]][0] * .97), g.xMin)
        hm[cm[32]] = (hm[cm[32]][0] + KHOANG[w], 0)
        for c, (a, b) in LE[w].items():
            n = cm[ord(c)] if c != "ı" else cm[0x131]; nh = [n] + [m for m in t.getGlyphOrder() if gf[m].isComposite() and gf[m].components[0].glyphName == n]
            for m in nh:
                g = gf[m]
                if g.isComposite():
                    for q in g.components[1:]: q.x += a
                else: g.coordinates.translate((a, 0))
                g.recalcBounds(gf); hm[m] = (hm[m][0] + b, g.xMin)
    K.ve_g = K.ve_t = K.noi_s = lambda t: None; K.noi_manh = chinh
    f = f"{ra}/KhoiThoVN-{w if w > 300 else 110}.ttf"; K.main(vf, None, None, f, w, w, 880, w if w > 300 else 110)
    sau_viet(f, w)


if __name__ == "__main__": main(sys.argv[1], sys.argv[2], int(sys.argv[3]))
