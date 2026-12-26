"""Thêm đủ dấu tiếng Việt cho font OFL thiếu dấu (DynaPuff, Castoro Italic).
python viet_hoa_net.py <vao.ttf> <ra.ttf> <kieu: dyna|castoro> "<Tên họ mới>" [wght=500,wdth=100]
Dấu có sẵn giữ nguyên; hỏi, nặng, móc, trăng vẽ mới bằng nét bút có bề dày theo font.
Tính ở không gian đứng (chữ nghiêng kéo thẳng lại), dùng hinh.py của poppins-vn."""
import math, os, sys, unicodedata
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "poppins-vn"))
import pathops
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont
from shapely.affinity import scale as sco, translate as doi
from shapely.geometry import MultiPoint, Point, box
from shapely.ops import unary_union
from hinh import KY_TU_VIET, da_giac, do_nghieng

THANH = {"sac": "́", "huyen": "̀", "hoi": "̉", "nga": "̃", "nang": "̣"}
MU, TRANG, MOC = "̂", "̆", "̛"
# khe: hở giữa dấu và dấu/thân · thu: cỡ thanh đứng cùng mũ · day: nét dày/mảnh của dấu vẽ mới (0 = đo từ dấu sắc)
KIEU = {
    "dyna": dict(khe=34, thu=0.80, day=(96, 84), hoi=(236, 262), hoi_day=(64, 60), moc=(120, 150), nang=0.92, nang_khe=62),
    "castoro": dict(khe=24, thu=0.84, day=(52, 26), hoi=(150, 200), hoi_day=(52, 26), moc=(88, 150), nang=1.0, nang_khe=95),
}


def cong(p, n=14):
    """Chuỗi điểm trên các đoạn bezier bậc ba nối tiếp: [p0, c1, c2, p1, c1, c2, p2...]"""
    ra = [p[0]]
    for i in range(0, len(p) - 1, 3):
        a, b, c, d = p[i:i + 4]
        for k in range(1, n + 1):
            t = k / n; u = 1 - t
            ra.append(tuple(u**3 * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t**3 * d[j] for j in (0, 1)))
    return ra


def but(diem, day):
    """Nét bút tròn đầu, bề dày đổi dần theo day(t)."""
    n = len(diem) - 1
    tron = [Point(p).buffer(day(i / n) / 2, 24) for i, p in enumerate(diem)]
    return unary_union([unary_union([a, b]).convex_hull for a, b in zip(tron, tron[1:])])


class Bo:
    def __init__(self, f, k):
        self.f, self.k, self.tan = f, k, do_nghieng(f)
        self.gs, self.cmap = f.getGlyphSet(), dict(f.getBestCmap())
        self.moi = {}

    def h(self, ch):
        return da_giac(self.gs, self.cmap[ord(ch)], self.tan)

    def duong(self, ten, dx=0.0, dy=0.0, s=1.0):
        """Đường gốc của glyph (giữ nét cong), dời ở không gian đứng."""
        p = pathops.Path()
        self.gs[ten].draw(TransformPen(p.getPen(glyphSet=self.gs), (s, 0, 0, s, dx + self.tan * dy, dy)))
        return p

    def tu_hinh(self, g):
        p = pathops.Path(); pen = p.getPen()
        for d in getattr(g, "geoms", [g]):
            for v in [d.exterior, *d.interiors]:
                pts = [(x + self.tan * y, y) for x, y in list(v.simplify(0.35).coords)[:-1]]
                pen.moveTo(pts[0]); [pen.lineTo(q) for q in pts[1:]]; pen.closePath()
        return p


def lam(vao, ra, kieu, ho, truc=""):
    f = TTFont(vao)
    if "fvar" in f:
        f = instantiateVariableFont(f, {a: float(b) for a, b in (x.split("=") for x in truc.split(","))}, overlap=OverlapMode.REMOVE)
    k = KIEU[kieu]; bo = Bo(f, k); cm = bo.cmap
    than = lambda c: "ı" if c == "i" else c
    day, manh = k["day"]
    # ---- hình dấu: mỗi dấu là (hình ở gốc: tâm x = 0, chân y = 0)
    def chuan(g):
        b = g.bounds; return doi(g, -(b[0] + b[2]) / 2, -b[1])
    def tu_chu(ch, goc):
        t = cm.get(ord(ch))
        g = f["glyf"][t]
        assert g.isComposite(), ch
        c = [c for c in g.components if "comb" in c.glyphName or c.glyphName.startswith("uni03")][0]
        hh = da_giac(bo.gs, c.glyphName, bo.tan, 1, c.x - bo.tan * c.y, c.y)
        return hh
    DAU = {}
    for n, ch in (("sac", "á"), ("huyen", "à"), ("nga", "ã"), ("mu", "â")):
        DAU[n] = chuan(tu_chu(ch, "a"))
    w, hh = k["hoi"]; day0, manh0 = day, manh; day, manh = k["hoi_day"]; r = w / 2 - day / 2
    vong = [(-r, hh - day / 2 - r * 0.95), (-r, hh - day / 2 - r * 0.2), (-r * 0.5, hh - manh / 2), (0, hh - manh / 2),
            (r * 0.62, hh - manh / 2), (r, hh - manh / 2 - r * 0.45), (r, hh - manh / 2 - r),
            (r, hh * 0.40), (r * 0.02, hh * 0.44), (r * 0.02, manh / 2)]
    DAU["hoi"] = chuan(but(cong(vong), lambda t: manh + (day - manh) * math.sin(math.pi * min(1, t * 1.15)) ** 2 if day - manh > 20 else day))
    day, manh = day0, manh0
    if ord("ă") in cm:
        DAU["trang"] = chuan(tu_chu("ă", "a"))
    else:
        rb = (DAU["mu"].bounds[2] - DAU["mu"].bounds[0]) / 2
        DAU["trang"] = chuan(but(cong([(-rb, 118), (-rb * 0.8, 10), (rb * 0.8, 10), (rb, 118)], 24), lambda t: 24 + (day - 24) * math.sin(math.pi * t)))
    ch_nang = da_giac(bo.gs, cm[0x323] if 0x323 in cm else cm[ord(".")], bo.tan, k["nang"])
    b = ch_nang.bounds; NANG = doi(ch_nang, -(b[0] + b[2]) / 2, -b[3])

    def neo(c):
        """(tâm x, chân y) của dấu trên chữ c, đọc từ chữ có dấu mà font đã có."""
        for dau, m in (("mu", MU), ("sac", "́"), ("hai", "̈")):
            x = unicodedata.normalize("NFC", c + m)
            if len(x) == 1 and ord(x) in cm and f["glyf"][cm[ord(x)]].isComposite():
                g = tu_chu(x, c).bounds
                y = g[1]
                if dau != "sac":
                    s = unicodedata.normalize("NFC", c + "́")
                    if ord(s) in cm: y = tu_chu(s, c).bounds[1]
                return (g[0] + g[2]) / 2, y
        g = bo.h(than(c)).bounds
        return (g[0] + g[2]) / 2, g[3] + 60

    def nang(c, th):
        g = bo.h(c); x0, _, x1, _ = g.bounds
        cx = (x0 + x1) / 2
        if c == "y":   # đẩy khỏi đuôi
            day_ = -k["nang_khe"]
            cx = x0 + 0.80 * (x1 - x0)
            d = doi(NANG, cx, day_)
            while d.distance(g) < k["khe"] + 6: d = doi(d, 3, 0)
            return d
        return doi(NANG, cx, -k["nang_khe"])

    def truot(vat, g, huong, khe):
        for i in range(400):
            q = doi(g, huong[0] * i * 2, huong[1] * i * 2)
            if q.distance(vat) >= khe: return q
        raise ValueError("không đặt được dấu")

    order = list(f.getGlyphOrder()); glyf = f["glyf"]; hmtx = f["hmtx"]
    dem = 0
    def ghi(ch, duongs, rong):
        nonlocal dem
        tong = pathops.Path()
        for d in duongs: d.draw(tong.getPen(glyphSet=bo.gs))
        tong.simplify(fix_winding=True, clockwise=True)
        p = TTGlyphPen(None)
        from fontTools.pens.cu2quPen import Cu2QuPen
        tong.draw(Cu2QuPen(p, 0.5))
        ten = f"uni{ord(ch):04X}"
        cho[ten] = (ch, p.glyph(), rong); dem += 1
    cho = {}

    def moc(c):
        """Hình móc cho o u O U, mọc từ vai phải."""
        g = bo.h(c); x0, y0, x1, y1 = g.bounds; mw, mh = k["moc"]
        if c in "oO":
            sx, sy = x0 + 0.80 * (x1 - x0), y0 + 0.86 * (y1 - y0)
        else:
            dinh = g.intersection(box(x0 - 9, y1 - 0.10 * (y1 - y0), x1 + 9, y1))  # đỉnh thân phải, không lấy đuôi dưới
            x1 = dinh.bounds[2]
            sx, sy = x1 - day * 0.55, y1 - day * 0.55
        ex = x1 + mw * (0.45 if c in "oO" else 0.72)
        ey = max(sy + mh * 0.95, y1 + mh * 0.42)
        d = cong([(sx, sy), (sx + (ex - sx) * 0.7, sy - mh * 0.06), (ex, sy + (ey - sy) * 0.35), (ex - mw * 0.06, ey)], 20)
        return but(d, lambda t: manh + (day * 1.06 - manh) * min(1, t * 1.25))

    can = [c for c in dict.fromkeys(KY_TU_VIET) if ord(c) not in cm]
    for ch in can:
        if ch == "₫": continue
        nfd = unicodedata.normalize("NFD", ch); c, dau = nfd[0], nfd[1:]
        if ch in "đĐ":
            g = bo.h("d" if ch == "đ" else "D"); x0, y0, x1, y1 = g.bounds
            t = "d" if ch == "đ" else "D"; gay = max(manh, 34)
            if ch == "đ":
                y = y0 + 0.80 * (y1 - y0); lat = [q for q in g.intersection(MultiPoint([(x0 - 50, y - 2), (x1 + 50, y + 2)]).envelope).bounds]
                a, b_ = lat[0] - 95, lat[2] + 62
            else:
                y = (y0 + y1) / 2; a, b_ = x0 - 30, x0 + 0.48 * (x1 - x0)
            ghi(ch, [bo.duong(cm[ord(t)]), bo.tu_hinh(but([(a, y), (b_, y)], lambda _: gay))], hmtx[cm[ord(t)]][0]); continue
        co_nang = THANH["nang"] in dau
        th = [n for n, m in THANH.items() if m in dau and n != "nang"]
        goc = than(c) if not (co_nang and len(dau) == 1) else c
        ds = [bo.duong(cm[ord(goc)])]; vat = bo.h(goc); rong = hmtx[cm[ord(goc)]][0]
        cx, cy = neo(c); hinh = []
        if MOC in dau:
            m = moc(c); hinh.append(m); rong = max(rong, rong + (m.bounds[2] - vat.bounds[2]) * 0.55); vat = unary_union([vat, m])
        mu = "mu" if MU in dau else "trang" if TRANG in dau else None
        if mu:
            g = doi(DAU[mu], cx, cy); hinh.append(g)
            for n in th:
                s = k["thu"]; q = chuan(sco(DAU[n], s, s, origin=(0, 0))); b = g.bounds
                if mu == "mu" and n != "nga":
                    q = doi(q, (b[0] + b[2]) / 2, b[1] + 0.62 * (b[3] - b[1]))
                    q = truot(g, q, (1, 0.12), k["khe"])
                    lui = min(0.36 * (q.bounds[2] - b[2]), 46)
                    if lui > 0: hinh[-1] = doi(g, -lui, 0); q = doi(q, -lui, 0)
                else:
                    q = truot(g, doi(q, (b[0] + b[2]) / 2, b[1] + 0.2 * (b[3] - b[1])), (0, 1), k["khe"])
                hinh.append(q)
        else:
            for n in th:
                q = truot(bo.h(goc), doi(DAU[n], cx, cy), (0, 1), min(k["khe"], 24))
                if MOC in dau: q = truot(vat, q, (-0.5, 0.86), k["khe"])
                hinh.append(q)
        if co_nang: hinh.append(nang(c, th))
        ds += [bo.tu_hinh(g) for g in hinh]
        ghi(ch, ds, rong)
    for ten, (ch, g, rong) in cho.items():
        glyf.glyphs[ten] = g
        if ten not in order: order.append(ten)
        f.setGlyphOrder(order); glyf.glyphOrder = order; glyf._reverseGlyphOrder = {}
        g.recalcBounds(glyf); hmtx[ten] = (int(round(rong)), g.xMin)
        for b in f["cmap"].tables:
            if b.isUnicode(): b.cmap[ord(ch)] = ten
    cu = f["name"].getDebugName(16) or f["name"].getDebugName(1)
    for r in list(f["name"].names):
        if r.nameID in (1, 3, 4, 6, 16):
            f["name"].setName(r.toUnicode().replace(cu, ho).replace(cu.replace(" ", ""), ho.replace(" ", "")), r.nameID, r.platformID, r.platEncID, r.langID)
    if "DSIG" in f: del f["DSIG"]
    f["maxp"].recalc(f); f.save(ra)
    con = [c for c in KY_TU_VIET if ord(c) not in TTFont(ra).getBestCmap() and c != "₫"]
    print(ra, "thêm", dem, "còn thiếu", "".join(con) or "không")


if __name__ == "__main__":
    lam(*sys.argv[1:])
