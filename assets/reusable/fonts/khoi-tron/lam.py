#!/usr/bin/env python3
"""Font cho bộ 16 (weight-contrast-stack, 079 «fewer trips / across / Town»): Lexend (SIL OFL 1.1) ba nét 255, 620, 830.

Gốc là font thương mại, không có trong 2.558 tệp Google Fonts đã chấm. Đo từng chữ cái trên khung 66 đến 72 của gốc (đơn vị 1/1000 em):
nét mảnh dày đều 64, đầu nét tròn; f thấp (675), tay ngắn; r tay dài; w ba đỉnh cao bằng nhau; e hở, đuôi vểnh tròn.
Nét đậm: t chân thẳng cắt phẳng, r tay dài cắt chéo, w đỉnh giữa cao bằng hai bên, chấm i tròn sát thân.
  python lam.py <Lexend-VF.ttf> <thư mục ra>
"""
import math, os, sys
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dynapuff-castoro-vn"))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "khoi-moc"))
import importlib.util
_s = importlib.util.spec_from_file_location("khoi_moc", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../khoi-moc/lam.py"))
moc = importlib.util.module_from_spec(_s); _s.loader.exec_module(moc)
import viet_hoa_net as V

RONG = {255: {**dict.fromkeys("abdpqg", 1.065), "o": 1.027, "c": 1.035, "s": 1.05, **dict.fromkeys("nhmu", 1.03)},
        620: {**dict.fromkeys("abdpqg", 1.02), "s": 1.015, "e": 1.03}, 830: {"o": .987, "n": 1.02, "h": 1.02, "u": 1.02, "m": 1.02, "T": .906, "e": 1.02}}


# lề chữ, 1/1000 em: (dời nét, thêm bước). Đo từng chữ cái của gốc; chữ nét đứng còn lại suy theo cùng dáng.
LE = {255: {"r": (-9, -3), "w": (0, 10), "s": (6, 6)},
      620: {**dict.fromkeys("bhklmnp", (-25, -25)), "i": (-22, -40), "l": (-25, -45), "m": (-25, -45), "n": (-25, -45), "h": (-25, -45), "r": (-25, 6), "t": (0, 38), "p": (-25, 8)},
      830: {**dict.fromkeys("bhkprt", (-18, -18)), **dict.fromkeys("ilmnh", (-18, -30)), "T": (0, 12), "t": (0, 20)}}


def cung(cx, cy, rx, ry, a, b, n=40):
    return [(cx + rx * math.cos(math.radians(a + (b - a) * i / n)), cy + ry * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]


def bez(p0, p1, p2, p3, n=24):
    return [tuple((1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * c + t ** 3 * d for a, b, c, d in zip(p0, p1, p2, p3)) for t in (i / n for i in range(n + 1))]


def net(d, day=64): return LineString(d).buffer(day / 2, 24)


def ve_manh():
    f = unary_union([net([(96, 32), (96, 555)] + bez((96, 555), (96, 618), (132, 644), (184, 644)) + bez((184, 644), (212, 644), (228, 640), (242, 630)), 63), net([(32, 484), (204, 484)], 62)])
    r = unary_union([net([(105, 32), (105, 492)], 63), net([(105, 330)] + bez((105, 370), (118, 450), (180, 497), (270, 497)) + [(313, 493)], 63)])
    w = net([(42, 489), (198, 31), (350, 489), (504, 31), (658, 489)], 65)
    e = unary_union([net(cung(278, 260, 239, 238, 0, 322) , 64), net([(39, 261), (517, 261)], 63)])
    return {"f": (f, 262), "r": (r, 352), "w": (w, 700), "e": (e, 560)}


def ve_dam(n):
    k = (n - 620) / 210; g = lambda a, b: a + (b - a) * k          # a = đo ở «trips», b = đo hoặc suy ở «Town»
    st, xh = g(127, 193), g(523, 535)
    L = 20; tr = L + g(47, 52); bar = g(112, 150); chan = g(128, 158); ph = tr + st
    t = unary_union([box(L, xh - bar, ph + g(76, 84), xh), box(tr, 150, ph, g(637, 655)),
                     Polygon(bez((tr, 152), (tr, 52), (tr + g(60, 66), 0), (tr + g(145, 160), 0)) + [(ph + g(92, 100), 0), (ph + g(92, 100), chan)] + bez((ph + 28, chan), (ph + 8, chan), (ph, chan + 10), (ph, chan + 30)) + [(tr, chan + 30)])])
    x = 70; e = x + st; d = g(110, 160)                              # r: tay cắt chéo
    tay = Polygon(bez((e - 6, xh - g(66, 74)), (e + 30, xh - 14), (e + 80, xh + 12), (e + g(140, 150), xh + 12)) + bez((e + g(140, 150), xh + 12), (e + g(190, 200), xh + 12), (e + g(225, 235), xh + 2), (e + g(258, 272), xh - 18))
                  + [(e + g(200, 190), xh - g(130, 178))] + bez((e + g(200, 190), xh - g(130, 178)), (e + g(170, 170), xh - d - 2), (e + g(150, 140), xh - d - 2), (e + g(130, 120), xh - d - 2)) + bez((e + g(130, 120), xh - d - 2), (e + 50, xh - d - 2), (e, xh - g(180, 230)), (e, g(270, 230))) + [(e - 30, g(270, 230)), (e - 30, xh - g(66, 74))])
    r = unary_union([box(x, 0, e, xh), tay.buffer(0)])
    c = g(420, 451) + 8; s = c - 451                                  # w: đỉnh giữa bằng hai bên; nét 620 thon hơn
    b = g(150, 205); f = [(0 if k > .5 else 22, xh), ((0 if k > .5 else 22) + b, xh)]
    A = c - g(400, 451); up = g(146, 198) / 2; nm = g(118, 165)
    w = Polygon([(A, xh), (A + b, xh), (c - g(170, 171), g(178, 240)), (c - up, xh), (c + up, xh), (c + g(170, 171), g(178, 240)), (2 * c - A - b, xh), (2 * c - A, xh), (2 * c - A - g(158, 170), 0), (c + g(88, 66), 0), (c, g(310, 262)), (c - g(88, 66), 0), (A + g(158, 170), 0)])
    return {"t": (t, ph + g(92, 100) + 14), "r": (r, e + g(258, 272) + 10), "w": (w, 2 * c - A + 8 if k > .5 else 2 * c - A + 14)}


def dat(t, ten, hinh, buoc, dam=False):
    hinh = hinh.simplify(.4)
    d = V.Bo(t, V.KIEU[next(iter(V.KIEU))]).tu_hinh(hinh); d.simplify(fix_winding=True, clockwise=True); b = TTGlyphPen(None); d.draw(Cu2QuPen(b, .5)); g = b.glyph(); g.recalcBounds(t["glyf"]); t["glyf"][ten] = g; t["hmtx"][ten] = (round(buoc), g.xMin)


def noi_rong(t, he):
    cm, gf, hm = t.getBestCmap(), t["glyf"], t["hmtx"]; lui = {}
    for c, k in he.items():
        n = cm[ord(c)]; lui[n] = k
    for c, goc in (("ơ", "o"), ("ư", "u"), ("đ", "d")):
        if goc in he: lui[cm[ord(c)]] = he[goc]
    ghep = [n for n in t.getGlyphOrder() if gf[n].isComposite() and gf[n].components[0].glyphName in lui]
    for n, k in lui.items():
        g = gf[n]
        if g.isComposite(): continue
        g.coordinates.scale((k, 1)); g.coordinates.toInt(); g.recalcBounds(gf); hm[n] = (round(hm[n][0] * k), g.xMin)
    for n in ghep:
        g = gf[n]; k = lui[g.components[0].glyphName]
        for q in g.components[1:]:
            m = gf[q.glyphName]; q.x = round(q.x * k + (k - 1) * (m.xMin + m.xMax) / 2)
        g.recalcBounds(gf); hm[n] = (round(hm[n][0] * k), g.xMin)


def doi_le(t, le):
    cm, gf, hm = t.getBestCmap(), t["glyf"], t["hmtx"]; k = {cm[ord(c)]: v for c, v in le.items()}
    if "i" in le: k["dotlessi"] = le["i"]
    ghep = {n: k[gf[n].components[0].glyphName] for n in t.getGlyphOrder() if gf[n].isComposite() and gf[n].components[0].glyphName in k}
    for n, (d, b) in k.items():
        g = gf[n]
        if g.isComposite(): continue
        g.coordinates.translate((d, 0)); g.recalcBounds(gf); hm[n] = (hm[n][0] + b, g.xMin)
    for n, (d, b) in ghep.items():
        g = gf[n]
        for q in g.components[1:]: q.x += d
        g.recalcBounds(gf); hm[n] = (hm[n][0] + b, g.xMin)


def bo_tron(t, day):
    """Nét mảnh: bo tròn đầu nét bằng phép mở hình (co vào rồi nở ra) với bán kính gần nửa nét."""
    from fontTools.pens.recordingPen import RecordingPen
    gf, cm, bo = t["glyf"], t.getBestCmap(), t.getGlyphSet(); can = {n for c, n in cm.items() if chr(c).isalpha() and c < 0x2000}
    for n in list(can): can |= {q.glyphName for q in gf[n].components} if gf[n].isComposite() else set()
    for n in can:
        g = gf[n]
        if g.isComposite() or not g.numberOfContours: continue
        v = []; r = DecomposingRecordingPen(bo); bo[n].draw(r); p = None; vien = []
        for l, a in r.value:
            if l == "moveTo": vien.append([a[0]]); p = a[0]
            elif l == "lineTo": vien[-1].append(a[0]); p = a[0]
            elif l == "qCurveTo":
                P = [p, *a]
                off = P[1:-1]
                dau = p
                for i, o in enumerate(off):
                    cuoi = P[-1] if i == len(off) - 1 else ((o[0] + off[i + 1][0]) / 2, (o[1] + off[i + 1][1]) / 2)
                    for j in range(1, 11): u = j / 10; vien[-1].append(((1 - u) ** 2 * dau[0] + 2 * u * (1 - u) * o[0] + u * u * cuoi[0], (1 - u) ** 2 * dau[1] + 2 * u * (1 - u) * o[1] + u * u * cuoi[1]))
                    dau = cuoi
                p = a[-1]
        h = Polygon()
        for q in vien:
            if len(q) > 2: h = h.symmetric_difference(Polygon(q).buffer(0))
        x0, y0, x1, y1 = h.bounds; ban = min(day * .46, .46 * min(x1 - x0, y1 - y0)); m = h
        for s in (1, .85, .7, .5):
            m = h.buffer(-ban * s, 24).buffer(ban * s, 24)
            if m.area > .955 * h.area and (len(getattr(m, "geoms", [m])) == len(getattr(h, "geoms", [h]))): break
        dat(t, n, m, t["hmtx"][n][0])


def main(vf, ra):
    for w in (255, 620, 830):
        t = instantiateVariableFont(TTFont(vf), {"wght": w}, overlap=OverlapMode.REMOVE); noi_rong(t, RONG[w]); cm, gf = t.getBestCmap(), t["glyf"]
        ghep_e = {n: gf[n] for n in t.getGlyphOrder() if gf[n].isComposite() and gf[n].components[0].glyphName == "e"}; cu = (gf["e"].xMin + gf["e"].xMax) / 2
        if w == 255: bo_tron(t, 64)
        for c, (h, b) in (ve_manh() if w == 255 else ve_dam(w)).items(): dat(t, cm[ord(c)], h, b)
        if w == 255:
            moi = (gf["e"].xMin + gf["e"].xMax) / 2
            for n, g in ghep_e.items():
                for q in g.components[1:]: q.x = round(q.x + moi - cu)
                g.recalcBounds(gf); t["hmtx"][n] = (t["hmtx"]["e"][0], g.xMin)
        if w != 255:                                                   # chấm i tròn, sát thân: đo ở «trips»
            k = (w - 620) / 210; r = 72 + 38 * k; tam = 548 + 6 * k + r; g = gf[cm[ord("i")]]; than = (gf["dotlessi"].xMin + gf["dotlessi"].xMax) / 2
            for c in "ij":
                n = cm[ord(c)]; dl = "dotlessi" if c == "i" else next((x for x in ("dotlessj", "uni0237") if x in gf.keys()), None)
                if dl is None or gf[dl].isComposite(): continue
                r_ = DecomposingRecordingPen(t.getGlyphSet()); t.getGlyphSet()[dl].draw(r_); p = TTGlyphPen(None); r_.replay(p); cx = than if c == "i" else gf[dl].xMax - (gf["dotlessi"].xMax - gf["dotlessi"].xMin) / 2
                q = cung(cx, tam, r / math.cos(math.pi / 8), r / math.cos(math.pi / 8), 0, -360, 8)[:-1]; p.qCurveTo(*q, None); p.closePath(); g = p.glyph(); g.recalcBounds(gf); gf[n] = g; t["hmtx"][n] = (t["hmtx"][n][0], g.xMin)
        for c in "pq":                                                 # chân p ngắn: đo ở «trips», đáy cách chân chữ 0,165 em
            g = gf[cm[ord(c)]]
            for i, (x, y) in enumerate(g.coordinates):
                if y < -100: g.coordinates[i] = (x, y + 55)
            g.recalcBounds(gf)
        doi_le(t, LE[w])
        if w != 255: a, x = t["hmtx"][cm[ord("đ")]]; t["hmtx"][cm[ord("đ")]] = (a + 34, x)   # thanh ngang khỏi chạm chấm i («đi»)
        if w != 255:                                                   # móc ơ ư khỏi chạm chữ sau («rời», «mới»)
            import unicodedata
            for n in {n for c, n in cm.items() if "̛" in unicodedata.normalize("NFD", chr(c)) and unicodedata.normalize("NFD", chr(c))[0] in "ou"}:
                a, x = t["hmtx"][n]; t["hmtx"][n] = (a + 34, x)
        for b in ("STAT", "avar", "MVAR", "HVAR"):
            if b in t: del t[b]
        moc.dat_ten(t, "Khoi Tron VN", w, False); f = f"{ra}/KhoiTronVN-{w}.ttf"; t.save(f); print(f)


if __name__ == "__main__": main(*sys.argv[1:3])
