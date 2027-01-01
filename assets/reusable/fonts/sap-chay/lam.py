"""net.json -> SapChayVN.ttf. Chạy: python lam.py net.json SapChayVN.ttf
Chỉ có chữ HOA (chữ thường trỏ về chữ hoa). Lề từng chữ (LE_) giải từ khoảng hở đo ở 10 từ trong clip gốc."""
import json, sys, unicodedata
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
import os
NET = json.load(open(sys.argv[1])); D = os.path.dirname(os.path.abspath(__file__)); LE_ = json.load(open(f"{D}/le.json")) if os.path.exists(f"{D}/le.json") else {}
ten = lambda c: "uni%04X" % ord(c)
goc = lambda c: {"Đ": "D"}.get(c, unicodedata.normalize("NFD", c)[0])
dt = lambda p: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2
trong = lambda q, p: sum((a[1] > q[1]) != (b[1] > q[1]) and q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0] for a, b in zip(p, p[1:] + p[:1])) % 2
bb = lambda v: (min(x for p in v for x, _ in p), max(x for p in v for x, _ in p))
G, W = {}, {}
for c, v in NET.items():
    g = goc(c); t, f = LE_.get(g, [6, 6]); x0, x1 = bb(NET[g]) if g in NET else bb(v); dx = t - x0  # dấu và móc không đổi lề của thân
    b = TTGlyphPen(None)
    for p in v:
        lo = sum(trong(p[0], q) for q in v if q is not p) % 2; p = [(round(x + dx), round(y)) for x, y in p]
        if (dt(p) < 0) == bool(lo): p = p[::-1]
        b.moveTo(p[0]); [b.lineTo(z) for z in p[1:]]; b.closePath()
    G[ten(c)] = b.glyph(); them = max(0, bb(v)[1] - x1 - f) if c in "ƠƯ" or "\u031b" in unicodedata.normalize("NFD", c) else 0; W[ten(c)] = round(t + x1 - x0 + f + them)
r = TTGlyphPen(None).glyph(); G = {".notdef": r, "space": r, **G}; W = {".notdef": 500, "space": 230, **W}
cm = {32: "space", 160: "space"}
for c in NET:
    cm[ord(c)] = ten(c); t = c.lower()
    if len(t) == 1 and t != c: cm[ord(t)] = ten(c)
fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(list(G)); fb.setupCharacterMap(cm); fb.setupGlyf(G); gl = fb.font["glyf"]
fb.setupHorizontalMetrics({n: (W[n], getattr(gl[n], "xMin", 0) or 0) for n in G}); fb.setupHorizontalHeader(ascent=1000, descent=-250)
fb.setupNameTable({"familyName": "SapChayVN", "styleName": "Regular", "uniqueFontIdentifier": "SapChayVN-400", "fullName": "SapChayVN", "psName": "SapChayVN-Regular", "version": "Version 1.0"})
fb.setupOS2(sTypoAscender=1000, sTypoDescender=-250, usWinAscent=1100, usWinDescent=300, sCapHeight=715, sxHeight=715); fb.setupPost(); fb.save(sys.argv[2]); print(len(G), "glyph")
