#!/usr/bin/env python3
"""Ghép font cho bộ 1 (heavy-lowercase-interlock-rise): thân Outfit, chữ N của Be Vietnam Pro Black, chữ c của Gabarito Black, chữ g, t vẽ mới (đều SIL OFL 1.1).

Gốc (006 «Now this home is worth catching») dùng một font thương mại kiểu Gilroy, không có trong 1.518 tệp Google Fonts đã chấm. Đo trên khung gốc:
chữ thường cao 0,77 chữ hoa, nét đứng của h, t cao bằng chữ hoa, đuôi g ngắn (0,32 thân chữ), chấm i sát thân, nét đứng dày 0,345 thân chữ.
  python lam.py <Outfit[wght].ttf> <BeVietnamPro-Black.ttf> <Gabarito[wght].ttf> <ra.ttf> [đậm thường] [đậm hoa]
"""
import os, sys, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dynapuff-castoro-vn"))
from fontTools.misc.transform import Transform
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
import viet_hoa_net as V
from hinh import ButDaGiac
from viet_hoa_net import cong, da_giac

HOA, XG, S = 710, 490, 1.115      # cao chữ hoa; thân chữ thường của Outfit; phóng thân chữ thường
X = XG * S                         # 546
DUOI = 0.70                        # ép đuôi p q y j
THUONG = [*"abcdefghijklmnopqrstuvwxyz", "dotlessi", "uni0131", "uni0237", "dcroat"]
V.KIEU["khoi"] = dict(khe=20, thu=0.80, day=(104, 88), hoi=(196, 214), hoi_day=(66, 62), moc=(120, 150), nang=0.95, nang_khe=52)


def y_moi(y, dinh):
    if y < -20: return y * S * DUOI
    if y <= XG + 14: return y * S
    return (XG + 14) * S + (y - XG - 14) * (HOA - (XG + 14) * S) / max(1, dinh - XG - 14)


def nan(g, glyf, cham):
    dinh, dau = g.yMax, 0
    for cuoi in g.endPtsOfContours:
        d = range(dau, cuoi + 1); ys = [g.coordinates[i][1] for i in d]; xs = [g.coordinates[i][0] for i in d]
        if cham and min(ys) > XG:     # chấm i, j: tròn 206, hở thân 16
            r = 206 / (max(xs) - min(xs)); cx = (max(xs) + min(xs)) / 2
            for i in d:
                x, y = g.coordinates[i]; g.coordinates[i] = (cx * S + (x - cx) * r, X + 16 + (y - min(ys)) * r)
        else:
            for i in d:
                x, y = g.coordinates[i]; g.coordinates[i] = (x * S, y_moi(y, dinh))
        dau = cuoi + 1
    g.coordinates.toInt(); g.recalcBounds(glyf)


def tu_font(t, ten, f, ch, sx, sy, le=None):
    bo, cm = f.getGlyphSet(), f.getBestCmap(); r = DecomposingRecordingPen(bo); bo[cm[ord(ch)]].draw(r)
    but = TTGlyphPen(None); r.replay(TransformPen(but, Transform(sx, 0, 0, sy, 0, 0)))
    g = but.glyph(); g.coordinates.toInt(); g.recalcBounds(t["glyf"]); t["glyf"][ten] = g
    t["hmtx"][ten] = (round(f["hmtx"][cm[ord(ch)]][0] * sx), g.xMin)


def ve_g(t):
    """g: bầu của chữ a kéo lên cho hở, thêm đuôi cắt chéo như gốc."""
    bo, cm = t.getGlyphSet(), t.getBestCmap(); a = da_giac(bo, cm[ord("a")]); x0, _, x1, y1 = a.bounds
    r = x1 - x0; k = r / 596; net = t["glyf"]["l"].xMax - t["glyf"]["l"].xMin
    from shapely.affinity import scale
    but = ButDaGiac(bo); bo[cm[ord("a")]].draw(but)   # ruột bầu: da_giac lấp lỗ nên lấy riêng
    ruot = min((Polygon(v).buffer(0) for v in but.vien), key=lambda q: q.area)
    keo = lambda q: scale(q, 1, (y1 - 23) / (y1 + 12), origin=(0, y1))
    than = keo(a).difference(box(x1 - net, -50, x1 + 9, 110)).difference(keo(ruot))
    p = lambda x, y: (x0 + x * k, y)
    ngoai = cong([p(50, -109), p(120, -152), p(200, -174), p(285, -174), p(478, -174), p(596, -90), p(596, 106)], 24)
    trong = cong([p(136, 7), p(180, -14), p(230, -19), p(280, -19), p(370, -19), (x1 - net, 20), (x1 - net, 106)], 24)
    duoi = Polygon(ngoai + [(x1, 130), (x1 - net, 130)] + trong[::-1]).buffer(0)
    h = unary_union([than, duoi]).buffer(0)
    from fontTools.pens.cu2quPen import Cu2QuPen
    b = V.Bo(t, V.KIEU["khoi"]); d = b.tu_hinh(h); d.simplify(fix_winding=True, clockwise=True)
    but = TTGlyphPen(None); d.draw(Cu2QuPen(but, 0.5)); g = but.glyph(); g.recalcBounds(t["glyf"])
    t["glyf"]["g"] = g; t["hmtx"]["g"] = (t["hmtx"]["a"][0], g.xMin)


def ve_t(t):
    """t: chân phẳng cắt thẳng, thanh ngang nhô đều hai bên, đo ở «worth»."""
    net = t["glyf"]["l"].xMax - t["glyf"]["l"].xMin; a = 72  # mép trái nét đứng
    thanh = box(a - 55, 402, a + net + 80, X); dung = box(a, 170, a + net, 680)
    ngoai = cong([(a, 200), (a, 60), (a + 70, -6), (a + 200, -6)], 24)
    chan = Polygon(ngoai + [(a + net + 100, -4), (a + net + 100, 186), (a + net + 22, 186)] + cong([(a + net + 22, 186), (a + net + 6, 186), (a + net, 192), (a + net, 210)], 6)).buffer(0)
    from fontTools.pens.cu2quPen import Cu2QuPen
    d = V.Bo(t, V.KIEU["khoi"]).tu_hinh(unary_union([thanh, dung, chan])); d.simplify(fix_winding=True, clockwise=True)
    but = TTGlyphPen(None); d.draw(Cu2QuPen(but, 0.5)); g = but.glyph(); g.recalcBounds(t["glyf"]); n = t.getBestCmap()[ord("t")]
    t["glyf"][n] = g; t["hmtx"][n] = (a + net + 100 + 18, g.xMin)


def noi_s(t, r=1.07):
    n = t.getBestCmap()[ord("s")]; g = t["glyf"][n]; g.coordinates.scale((r, 0.98)); g.coordinates.toInt(); g.recalcBounds(t["glyf"]); t["hmtx"][n] = (round(t["hmtx"][n][0] * r), g.xMin)


RONG_MANH = {**dict.fromkeys("bcdeopqag", 1.10), "u": 1.085, "n": 1.01, "h": 1.01, "m": 1.01, "r": 1.02, "s": 1.04}   # 072: đo riêng từng chữ của «bunch», phần còn lại suy theo dáng


def noi_manh(t):
    cm = t.getBestCmap(); glyf, hmtx = t["glyf"], t["hmtx"]
    for c, r in RONG_MANH.items():
        n = cm[ord(c)]; g = glyf[n]; g.coordinates.scale((r, 1)); g.coordinates.toInt(); g.recalcBounds(glyf); hmtx[n] = (round(hmtx[n][0] * r), g.xMin)


def main(outfit, bvp, gab, ra, dam=800, dam_hoa=875, dam_c=880, net=900):
    """net < 900: bản mảnh cho dòng một bộ 15 (072 «A bunch»), N giữ của Outfit vì Be Vietnam Pro chỉ có bản Black."""
    mo = lambda w: instantiateVariableFont(TTFont(outfit), {"wght": w}, overlap=OverlapMode.REMOVE)
    t, h = mo(dam), mo(dam_hoa); glyf, hmtx, cm = t["glyf"], t["hmtx"], t.getBestCmap()
    for c in range(65, 91):
        n = cm[c]; glyf[n] = h["glyf"][n]; hmtx[n] = h["hmtx"][n]
    if net == 900: tu_font(t, cm[ord("N")], TTFont(bvp), "N", HOA / 740 * 0.985, HOA / 740)
    thuong = {cm[ord(c)] for c in "abcdefghijklmnopqrstuvwxyz"} | {cm[c] for c in (0x131, 0x237) if c in cm}
    ghep = {n: glyf[n] for n in t.getGlyphOrder() if glyf[n].isComposite()}
    for n in thuong:
        if not glyf[n].isComposite():
            nan(glyf[n], glyf, n in (cm[ord("i")], cm[ord("j")])); hmtx[n] = (round(hmtx[n][0] * S), glyf[n].xMin)
    for n, g in ghep.items():
        goc = g.components[0].glyphName
        if goc not in thuong: continue
        for k in g.components[1:]:
            m = glyf[k.glyphName]; k.x = round(k.x * S + (S - 1) * (m.xMin + m.xMax) / 2)
            if m.yMin + k.y > 300: k.y = round(k.y + X - XG - 24)
        g.recalcBounds(glyf); hmtx[n] = (round(hmtx[n][0] * S), g.xMin)
    if net == 900: G = instantiateVariableFont(TTFont(gab), {"wght": dam_c}, overlap=OverlapMode.REMOVE)
    if net == 900: gx = G["glyf"][G.getBestCmap()[ord("x")]].yMax; tu_font(t, cm[ord("c")], G, "c", X / gx, X / gx)
    ve_g(t); ve_t(t); noi_s(t)
    if net != 900: noi_manh(t)
    for b in ("GSUB", "GPOS", "STAT", "prep", "gasp", "avar", "MVAR", "HVAR"):
        if b in t: del t[b]
    with tempfile.NamedTemporaryFile(suffix=".ttf") as tam:
        t.save(tam.name); V.lam(tam.name, ra, "khoi", "MelKhoiThoVN")
    f = TTFont(ra)
    for r in f["name"].names:
        if r.nameID in (1, 3, 4, 6, 16): r.string = "MelKhoiThoVN"
        if r.nameID in (2, 17): r.string = "Regular"
    f["OS/2"].usWeightClass = int(net); f.save(ra)


if __name__ == "__main__":
    a = sys.argv[1:]; main(*a[:4], *[float(v) for v in a[4:]])
