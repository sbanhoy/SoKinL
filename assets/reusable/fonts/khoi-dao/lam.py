#!/usr/bin/env python3
"""Khối Đảo VN: font cho bộ 29 (difference-white-behind-head, 020 «Like / Actually»), thân Inter Tight (SIL OFL 1.1).

Đo trên mặt nạ chữ sạch của gốc (khung bật trừ khung tắt), từng chữ cái: nét và độ rộng riêng, e c cắt đầu mút ngang, l đuôi cong, chấm i to,
t nghiêng cao bằng l. Điểm vẽ sửa ở sua.py. Dấu tiếng Việt lấy của Inter Tight cùng nét, dời theo tâm chữ.
  python lam.py <thư mục ra>
"""
import os, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sua
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
import pathops

E = 2048
NHOM = (  # (chữ, nét, ép ngang) ; chữ nào có trong gốc thì đúng số dò
    [("L", 666, .857), ("i", 550, .982), ("k", 617, .883), ("e", 652, .936), ("ocsagdbpq", 645, .936), ("lj", 560, .965), ("tfrnmhuvwxyz", 617, .885), ("ABDEFHIJKMNPRTUVWXYZ", 666, .857), ("OCGQS", 660, .88), ("0123456789", 645, .9)],
    [("A", 686, .995), ("c", 646, .945), ("a", 725, .861), ("l", 614, .975), ("t", 640, .952), ("y", 696, .853), ("oegdbpqs", 648, .943), ("ij", 614, .975), ("nmhurf", 645, .935), ("vwxkz", 690, .86), ("BDEFHIJKLMNPRTUVWXYZ", 686, .845), ("OCGQS", 680, .865), ("0123456789", 660, .89)])
# thêm bước (đơn vị font) để khoảng các chữ trúng gốc khi giãn chữ = GIAN em
GIAN = (-.045, -.045)
THEM = ({"L": -14, "i": 18, "k": 12}, {"A": 9, "c": -3, "t": 31, "a": -1, "l": 33})
DOI = ({}, {"t": 40})   # dời nét sang phải


# cặp không co theo Inter Tight: gốc 020 để «ke» và «Ac» rời đúng bằng bước chữ
_MU = "âấầẩẫậăắằẳẵặêếềểễệôốồổỗộ"
# nới riêng chữ Việt (01/01/2027, thử câu khó): gạch đ chạm mũ chữ sau, móc Ơ Ư liền vào thân chữ hoa sau
NOI = [("đ", _MU, 70)] + [(c, "IÍÌỈĨỊHNMEÊẾỀỂỄỆFLKBDPRUOÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢCG", 80) for c in "ƠỚỜỞỠỢƯỨỪỬỮỰ"]
CAP = ([("k", "eéèẻẽẹêếềểễệ", 0)] + NOI, [("A", "cC", 0)] + NOI)


def bo_co(t, cap):
    from fontTools.otlLib.builder import buildPairPosGlyphs, buildValue
    cm = t.getBestCmap(); doi = {(cm[ord(a)], cm[ord(b)]): (buildValue({"XAdvance": v}), None) for a, bs, v in cap for b in bs if ord(b) in cm}
    gp = t["GPOS"].table; so = sorted({i for f in gp.FeatureList.FeatureRecord if f.FeatureTag == "kern" for i in f.Feature.LookupListIndex}); n = 0
    for i in so:
        lk = gp.LookupList.Lookup[i]; loai = lk.SubTable[0].ExtSubTable.LookupType if lk.LookupType == 9 else lk.LookupType
        if loai != 2: continue
        moi = buildPairPosGlyphs(doi, t.getReverseGlyphMap())
        if lk.LookupType == 9:
            from fontTools.ttLib.tables import otTables as ot
            bao = []
            for m in moi: e = ot.ExtensionPos(); e.Format = 1; e.ExtensionLookupType = 2; e.ExtSubTable = m; bao.append(e)
            moi = bao
        lk.SubTable[0:0] = moi; lk.SubTableCount = len(lk.SubTable); n += 1
    assert n, "không thấy bảng co cặp"


def goc(c):
    d = unicodedata.normalize("NFD", c); return {"đ": "d", "Đ": "D"}.get(c, d[0])


def ve(V, kx, dx, gf):
    o = pathops.Path(); q = o.getPen()
    for v in V:
        for op, a in v: getattr(q, op)(*[(x * kx + dx, y) for x, y in a])
    o.simplify(fix_winding=True, clockwise=True); b = TTGlyphPen(None); o.draw(Cu2QuPen(b, .4)); g = b.glyph(); g.coordinates.toInt(); g.recalcBounds(gf); return g


def tach(lenh):
    V = []
    for op, a in lenh:
        if op == "moveTo": V.append([])
        V[-1].append((op, a))
    return V


def hop(V):
    X = [p[0] for v in V for _, a in v for p in a]; return min(X), max(X)


def lam(xien, ra):
    t = instantiateVariableFont(TTFont(sua.F + ("InterTight-Italic-VF.ttf" if xien else "InterTight-VF.ttf")), {"wght": 640}, inplace=False)
    gf, hm, cm = t["glyf"], t["hmtx"], t.getBestCmap(); BANG = {c: (w, k) for nhom, w, k in NHOM[xien] for c in nhom}; xong = set()
    for u, n in sorted(cm.items()):
        c = chr(u); b = goc(c)
        if b not in BANG or (u > 0x24F and not 0x1EA0 <= u <= 0x1EF9) or n in xong or unicodedata.category(c)[0] not in "LN": continue
        if unicodedata.normalize("NFKC", c) != c: continue
        xong.add(n); w, k = BANG[b]; them = THEM[xien].get(b, 0); dx = DOI[xien].get(b, 0)
        if c == b: V, rong = sua.viet(c, xien, w)
        else:
            lenh, rong = sua.but(n, xien, w); V = tach(lenh); G = tach(sua.but(cm[ord(b)], xien, w)[0]); m = len(G)
            if len(V) > m and [[op for op, _ in v] for v in V[:m]] == [[op for op, _ in v] for v in G] and all(abs(p[0] - q[0]) < 2 and abs(p[1] - q[1]) < 2 for v, g in zip(V, G) for (_, a), (_, e) in zip(v, g) for p, q in zip(a, e)):
                than = sua.viet(b, xien, w)[0]; cu = sum(hop(V[:m])) / 2; dau = V[m:]
            else: than = [[(op, [sua.dich(b, xien, *p) for p in a]) for op, a in v] for v in V]; dau = []; cu = 0
            ha = 20 if c.islower() else 0; tam = (hop(than)[0] + hop(than)[1]) / 2
            # dấu giữ nguyên bề ngang, chỉ dời: tâm dấu so với tâm chữ co theo k
            D = []
            if dau:
                cx = (hop(dau)[0] + hop(dau)[1]) / 2; d = tam * k + (cx - cu) * k - cx
                D = [[(op, [((p[0] + d) / k, p[1] - (ha if p[1] > 1000 else 0)) for p in a]) for op, a in v] for v in dau]
            V = than + D
        g = ve(V, k, dx, gf); gf[n] = g; hm[n] = (round(rong * (.84 if b == 'A' else k) + them), g.xMin)
        if b == "l" and c == b and sua.duoi(xien).get(n): pass
    bo_co(t, CAP[xien])
    ten = "Khoi Dao VN"
    for r in list(t["name"].names):
        if r.nameID in (1, 3, 4, 6, 16, 17, 21, 22, 25): t["name"].removeNames(nameID=r.nameID)
    so = 620 if xien else 600
    for i, s in ((1, ten), (3, f"{ten}-{so}{'i' if xien else ''}"), (4, ten), (6, f"KhoiDaoVN-{so}{'Italic' if xien else ''}")): t["name"].setName(s, i, 3, 1, 0x409)
    t["OS/2"].usWeightClass = so; f = f"{ra}/KhoiDaoVN-{'Italic-' if xien else ''}{so}.ttf"; t.save(f); print(f, len(xong), "chữ")


if __name__ == "__main__":
    for x in (0, 1): lam(x, sys.argv[1])
