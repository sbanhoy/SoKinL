"""Chỉnh điểm vẽ của Inter Tight cho giống chữ gốc 020 («Like», «Actually»). Dùng chung cho lúc dò khớp và lúc xuất font."""
import functools, os
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../melissaorta/")


@functools.lru_cache(None)
def vf(xien): return TTFont(F + ("InterTight-Italic-VF.ttf" if xien else "InterTight-VF.ttf"))


@functools.lru_cache(None)
def duoi(xien):
    t = vf(xien); G = t["GSUB"].table; m = {}
    for f in G.FeatureList.FeatureRecord:
        if f.FeatureTag == "cv05":
            for i in f.Feature.LookupListIndex:
                for q in G.LookupList.Lookup[i].SubTable: m.update(getattr(getattr(q, "ExtSubTable", q), "mapping", {}))
    return m


@functools.lru_cache(4000)
def but(ten, xien, net):
    gs = vf(xien).getGlyphSet(location={"wght": net}); r = DecomposingRecordingPen(gs); gs[ten].draw(r); return tuple(r.value), gs[ten].width


def ten(c, xien):
    n = vf(xien).getBestCmap()[ord(c)]; return duoi(xien).get(n, n) if c == "l" else n


# nét đã dò khớp cho từng chữ gốc (đứng, nghiêng); chữ không có trong gốc dùng mục ""
NET = ({"L": 666, "i": 550, "k": 617, "e": 652, "": 625}, {"A": 686, "c": 646, "t": 640, "a": 640, "l": 614, "y": 696, "": 640})


def dich(c, xien, x, y):
    """Thân chữ thường thấp hơn Inter 0,011 em (gốc 0,535 em), bụng tròn thấp hơn 0,006 em."""
    if c.islower() and c not in "l" and 900 < y < 1180:
        d = 18 if xien else 22
        y -= min(1, (y - 900) / 200) * d * (1 if y < 1120 else (.45 if xien else .68))
    return x, y


def sua_diem(c, xien, V):
    """V: các viền [(lệnh, [điểm])]. Chỉ số điểm của Inter Tight không đổi theo nét nên sửa theo chỉ số."""
    P = [[list(p) for _, a in v for p in a] for v in V]

    def dat(j, **m):
        for i, (x, y) in m.items():
            i = int(i[1:])
            if x is not None: P[j][i][0] = x
            if y is not None: P[j][i][1] = y
    if xien == 0:
        if c == "k":
            dat(0, _0=(None, 400), _1=(None, 693), _2=(368, 693), _3=(777, None), _4=(1120, None), _5=(604, 598), _6=(545, 598)); dat(2, _0=(831, 0), _1=(452, 520), _2=(588, 689), _3=(1155, 0))
        if c == "e":
            for p in P[0]:
                if abs(p[1] - 483) < 9: p[1] = 492
                elif abs(p[1] - 667) < 9: p[1] = 691
                elif 180 < p[1] < 232 and 390 < p[0] < 760: p[1] += 10
            k = [i for i, p in enumerate(P[0]) if abs(p[1] - 309) < 9 and p[0] > 1000][0]; P[0][k - 1] = [806, 368]; P[0][k] = [1086, 368]; P[0][k + 1] = [1040, 196]
        if c == "L":
            for p in P[0]:
                if p[0] > 700: p[0] += 17
        if c in "ij":                                   # chấm tròn to, thấp: đường kính 0,1455 em, tâm cao 0,667 em
            j = max(range(len(P)), key=lambda j: min(p[1] for p in P[j])); xs = [p[0] for p in P[j]]; ys = [p[1] for p in P[j]]; m = (min(xs) + max(xs)) / 2; n = (min(ys) + max(ys)) / 2
            for p in P[j]: p[0] = m + (p[0] - m) * 302 / (max(xs) - min(xs)); p[1] = 1367 + (p[1] - n) * 298 / (max(ys) - min(ys))
    else:
        if c == "A":
            dat(0, _0=(227, 0), _1=(-93, 0), _2=(620, 1490), _3=(932, 1490), _4=(1163, 0), _5=(875, 0), _6=(737, 1154), _7=(729, 1154)); dat(1, _0=(330, 559), _1=(930, 559), _2=(930, 287), _3=(280, 287))
        if c == "c":
            for p in P[0]:
                if 300 < p[0] < 800 and 800 < p[1] < 930: p[1] -= 10
                elif 420 < p[0] < 800 and 190 < p[1] < 340: p[1] += 5
                if abs(p[1] - 718) < 9: p[0] += 4; p[1] = 743
                elif abs(p[1] - 395) < 9: p[0] -= 4; p[1] = 373
        if c == "t":                                    # cao bằng chữ l, thanh ngang dày hơn
            for p in P[0]:
                if p[1] < 950: p[0] -= 6; p[1] = 866
            for p in P[1]:
                if p[1] > 1300: p[0] += 18; p[1] = 1490
        if c == "l":                                    # đuôi ngắn cắt xiên, đáy phẳng
            return [[("moveTo", [P[0][0]]), ("lineTo", [P[0][1]]), ("lineTo", [P[0][2]]), ("lineTo", [[330, 322]]), ("qCurveTo", [[322, 274], [343, 224], [392, 224]]), ("lineTo", [[458, 224]]), ("lineTo", [[424, 0]]), ("lineTo", [[236, 0]]), ("qCurveTo", [[100, 0], [22, 110], [49, 279]]), ("closePath", [])]]
        if c == "y":                                    # đuôi phẳng, đầu mút cắt xiên
            d = [p for p in P[0] if p[1] > 200]; r = [p for p in P[0] if abs(p[1] + 122) < 12][0]
            return [[("moveTo", [[-64, -390]]), ("lineTo", [[-18, -146]]), ("lineTo", [[120, -146]]), ("qCurveTo", [[230, -146], [276, -77]]), ("lineTo", [[304, -30]])] + [("lineTo", [p]) for p in d] + [("lineTo", [r]), ("qCurveTo", [[r[0] - 62, -236], [360, -390], [150, -390]]), ("closePath", [])]]
    ra = []
    for v, p in zip(V, P):
        i = 0; w = []
        for op, a in v: w.append((op, p[i:i + len(a)])); i += len(a)
        ra.append(w)
    return ra


def viet(c, xien, net=None):
    """Viền một chữ không dấu sau khi sửa, và bề rộng bước."""
    net = net or NET[xien].get(c, NET[xien][""]); lenh, rong = but(ten(c, xien), xien, round(net)); V = []
    for op, a in lenh:
        if op == "moveTo": V.append([])
        V[-1].append((op, [dich(c, xien, *p) for p in a]))
    return sua_diem(c, xien, V), rong


def vien(c, xien, net, n=8):
    """Viền đã phẳng hoá (đơn vị font) của một chữ không dấu."""
    ra = []; v = []
    for op, a in (q for w in viet(c, xien, net)[0] for q in w):
        if op == "moveTo": v = [a[0]]
        elif op == "lineTo": v.append(a[0])
        elif op == "qCurveTo":
            p0 = v[-1]
            for i, q in enumerate(a[:-1]):
                e = a[-1] if i == len(a) - 2 else ((q[0] + a[i + 1][0]) / 2, (q[1] + a[i + 1][1]) / 2)
                v += [((1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * q[0] + t * t * e[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * q[1] + t * t * e[1]) for t in (j / n for j in range(1, n + 1))]; p0 = e
        else: ra.append(v)
    return ra
