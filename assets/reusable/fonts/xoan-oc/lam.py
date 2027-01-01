"""XoanOcVN: Playfair Display (SIL OFL 1.1) nét 740, ép ngang 0,95, siết lề; H O C U S P thay bằng nét dò từ cụm gốc (O xoắn ốc, H đầu từ có đuôi vẩy).
python lam.py PlayfairDisplay-VF.ttf net.json XoanOcVN.ttf"""
import json, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
EP, NET_, SIET = .95, 740, 26
t = instantiateVariableFont(TTFont(sys.argv[1]), {"wght": NET_}); N = json.load(open(sys.argv[2])); g, hm, cm = t["glyf"], t["hmtx"], t.getBestCmap()
for b in ("GPOS", "GSUB", "GDEF", "STAT", "MVAR", "HVAR", "avar", "fpgm", "prep", "cvt ", "gasp"):
    if b in t: del t[b]
tam = lambda n: (g[n].xMin + g[n].xMax) / 2
cu = {n: (tam(n) * EP, g[n].xMax * EP) for n in "OU"}
for n in g.keys():
    q = g[n]
    if hasattr(q, "program"): q.removeHinting()
    if q.isComposite():
        for c in q.components: c.x = round(c.x * EP)
    elif q.numberOfContours > 0:
        q.coordinates.scale((EP, 1)); q.coordinates.toInt(); q.recalcBounds(g)
for c in "0123456789":  # số thẳng hàng với chữ hoa thay số kiểu cổ
    n = cm[ord(c)]
    if n + ".lf" in g.keys(): g[n] = g[n + ".lf"]; hm[n] = hm[n + ".lf"]
SAT = {n for c, n in cm.items() if chr(c).isalnum()}
MOC = {}
for n in ("O", "U"):  # tách riêng cái móc của Ơ Ư: điểm nằm bên phải thân cũ
    MOC[n] = g[n + "horn"]
dt = lambda p: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2
trong = lambda q, p: sum((a[1] > q[1]) != (b[1] > q[1]) and q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0] for a, b in zip(p, p[1:] + p[:1])) % 2
def ve(but, v, dx):
    for p in v:
        lo = sum(trong(p[0], q) for q in v if q is not p) % 2; p = [(round(x + dx), round(y)) for x, y in p]
        if (dt(p) < 0) == bool(lo): p = p[::-1]
        but.moveTo(p[0]); [but.lineTo(z) for z in p[1:]]; but.closePath()
moi, W = {}, {}
for n, d in N.items():
    b = TTGlyphPen(None); ve(b, d["net"], d["trai"]); moi[n] = b.glyph(); W[n] = round(d["trai"] + d["rong"] + d["phai"])
b = TTGlyphPen(None); d = N["H.vay"]; ve(b, d["net"], d["trai"] + 100); moi["H.vay2"] = b.glyph(); W["H.vay2"] = W["H.vay"] + 100  # sau dấu cách: chừa chỗ cho đuôi
# móc ơ ư vẽ lại: nét cong thon bám vai phải
def moc(n):
    d = N[n]; r = d["trai"] + d["rong"]; but = TTGlyphPen(None); ve(but, d["net"], d["trai"])
    P = [(r - 74, 560), (r - 20, 590), (r + 22, 640), (r + 26, 700), (r + 4, 724), (r - 4, 760), (r + 28, 784), (r + 66, 768), (r + 82, 724), (r + 66, 650), (r + 14, 580), (r - 58, 530)] if n == "O" else [(r - 62, 690), (r - 6, 700), (r + 20, 716), (r + 8, 744), (r + 12, 782), (r + 44, 796), (r + 76, 776), (r + 84, 734), (r + 62, 690), (r + 10, 664), (r - 50, 662)]
    ve(but, [P], 0); return but.glyph()
for n in "OU": moi[n + "horn"] = moc(n); W[n + "horn"] = W[n] + 62
for n in g.keys():
    q = g[n]
    if q.isComposite():
        goc = q.components[0].glyphName
        if goc in ("O", "U", "Ohorn", "Uhorn"):
            dx = N[goc[0]]["trai"] + N[goc[0]]["rong"] / 2 - cu[goc[0]][0]
            for c in q.components[1:]: c.x = round(c.x + dx)
thu = t.getGlyphOrder()
if "H.vay" not in thu: t.setGlyphOrder(thu + ["H.vay", "H.vay2"]); g.glyphOrder = t.getGlyphOrder()
for n in list(thu):
    a, l = hm[n]
    hm[n] = (round(a * EP), round(l * EP))
for n, q in moi.items(): g[n] = q; q.recalcBounds(g); hm[n] = (W[n], q.xMin)
for n in SAT:
    q = g[n]
    if n in moi: continue
    if q.isComposite():
        goc = q.components[0].glyphName
        if goc in moi: hm[n] = (W[goc], hm[goc][1]); continue
        hm[n] = (hm[n][0] - 2 * SIET, hm[n][1] - SIET); [setattr(c, "x", c.x - (0 if i == 0 and goc in SAT else SIET)) for i, c in enumerate(q.components)]
    elif q.numberOfContours > 0: q.coordinates.translate((-SIET, 0)); hm[n] = (hm[n][0] - 2 * SIET, hm[n][1] - SIET)
for n in g.keys(): g[n].recalcBounds(g); hm[n] = (hm[n][0], getattr(g[n], "xMin", 0) or 0)
hm["space"] = (round(70 * 708 / 454), 0)
chu = sorted(n for n in SAT)
addOpenTypeFeaturesFromString(t, f"@C=[{' '.join(chu)}]; feature ccmp {{ lookup V {{ ignore sub @C H'; sub space H' by H.vay2; sub H' by H.vay; }} V; }} ccmp;")
o = subset.Options(); o.layout_features = ["*"]; o.name_IDs = ["*"]; k = subset.Subsetter(o); k.populate(unicodes={*range(0x20, 0x7F), *range(0xA0, 0x180), 0x1A0, 0x1A1, 0x1AF, 0x1B0, *range(0x1EA0, 0x1EFA), *range(0x2010, 0x2027), 0x20AB}); k.subset(t)
for r in list(t["name"].names):
    if r.nameID not in (0, 13, 14): t["name"].removeNames(nameID=r.nameID)
for i, v in ((1, "XoanOcVN"), (2, "Bold"), (3, "XoanOcVN-740"), (4, "XoanOcVN Bold"), (6, "XoanOcVN-Bold")): t["name"].setName(v, i, 3, 1, 0x409)
t.save(sys.argv[3]); print("xong")
