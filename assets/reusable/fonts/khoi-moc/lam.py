#!/usr/bin/env python3
"""Font cho bộ 9 (scene-pinned-weight-drop, 045 «Social / hangout / spot»): Inter Tight (SIL OFL 1.1) có chữ t vẽ mới và chấm i vuông.

Gốc dùng font thương mại (dáng Coolvetica). Đo trên khung 28 của gốc: mọi chữ trùng Inter Tight nét 750 / 670 nghiêng / 170 kéo rộng, trừ chữ t:
cụt tay trái, chân vòng thành móc đi ngược lên tới dưới thanh ngang. Dòng mảnh thì chấm i là vạch vuông cao bằng chữ l.
  python lam.py <InterTight-VF.ttf> <InterTight-Italic-VF.ttf> <thư mục ra>
"""
import sys, os
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

E = 2048
# số đo chữ t theo em, gốc 0 = mép trái nét đứng, chân chữ: dày nét, đỉnh, thanh ngang trên, dưới, mép phải, đỉnh móc, mép trong móc, đáy ruột, đáy chữ
DUNG = dict(net=.1718, dinh=.694, tren=.544, duoi=.419, phai=.4526, moc=.3588, trong=.286, ruot=.138, day=-.0095, xo=0)
NGHIENG = dict(net=.152, dinh=.682, tren=.543, duoi=.441, phai=.443, moc=.356, trong=.301, ruot=.128, day=-.0095, xo=.17)
K = .58  # độ căng cung, hơi vuông hơn cung tròn (0,552)


def ve_t(t, d, le, rong):
    """le: lề trái, rong: lề phải (em)."""
    but = TTGlyphPen(None); q = Cu2QuPen(but, .6, reverse_direction=False)
    p = lambda x, y: ((le + x + d["xo"] * y) * E, y * E)
    P, N, T, D, R = d["phai"], d["net"], d["trong"], d["day"], d["ruot"]
    g = P / 2; h = D + .222; gi = (N + T) / 2; hi = R + .062   # cung ngoài, cung ruột bắt đầu ở độ cao h, hi
    q.moveTo(p(0, d["dinh"])); q.lineTo(p(N, d["dinh"])); q.lineTo(p(N, d["tren"])); q.lineTo(p(P, d["tren"])); q.lineTo(p(P, d["duoi"])); q.lineTo(p(N, d["duoi"]))
    q.lineTo(p(N, hi)); q.curveTo(p(N, hi - K * (hi - R)), p(gi - K * (gi - N), R), p(gi, R)); q.curveTo(p(gi + K * (T - gi), R), p(T, hi - K * (hi - R)), p(T, hi))
    q.lineTo(p(T, d["moc"])); q.lineTo(p(P, d["moc"])); q.lineTo(p(P, h)); q.curveTo(p(P, h - K * (h - D)), p(g + K * g, D), p(g, D)); q.curveTo(p(g - K * g, D), p(0, h - K * (h - D)), p(0, h)); q.closePath()
    gl = but.glyph(); gl.coordinates.toInt(); gl.recalcBounds(t["glyf"]); t["glyf"]["t"] = gl; t["hmtx"]["t"] = (round((le + P + rong) * E), gl.xMin)


def cham_vuong(t):
    """Chấm của i, ị, j (nét mảnh): vạch vuông rộng bằng nét, từ 0,60 tới đỉnh chữ l."""
    gf, cm = t["glyf"], t.getBestCmap(); dinh = gf[cm[ord("l")]].yMax
    for ch in "ij":
        for ten in {cm[ord(ch)]}:
            g = gf[ten]
            if g.isComposite():   # chấm là mảnh ghép dùng chung: tách ra để dấu khác không đổi
                from fontTools.pens.recordingPen import DecomposingRecordingPen
                r = DecomposingRecordingPen(t.getGlyphSet()); t.getGlyphSet()[ten].draw(r); b = TTGlyphPen(None); r.replay(b); g = b.glyph(); g.recalcBounds(gf); gf[ten] = g
            dau = 0; net = gf[cm[ord("l")]].xMax - gf[cm[ord("l")]].xMin
            for cuoi in list(g.endPtsOfContours):
                I = range(dau, cuoi + 1); dau = cuoi + 1; ys = [g.coordinates[i][1] for i in I]; xs = [g.coordinates[i][0] for i in I]
                if min(ys) < .5 * E: continue
                c = (min(xs) + max(xs)) / 2; goc = [(c - net / 2, .60 * E), (c - net / 2, dinh), (c + net / 2, dinh), (c + net / 2, .60 * E)]; n = len(I)
                for j, i in enumerate(I): g.coordinates[i] = goc[min(3, j * 4 // n)]; g.flags[i] = 1
            g.coordinates.toInt(); g.recalcBounds(gf); t["hmtx"][ten] = (t["hmtx"][ten][0], g.xMin)


def dat_ten(t, ten, net, xien):
    for n in list(t["name"].names):
        if n.nameID in (1, 3, 4, 6, 16, 17, 21, 22, 25): t["name"].removeNames(nameID=n.nameID)
    for i, s in ((1, ten), (3, f"{ten}-{net}{'i' if xien else ''}"), (4, ten), (6, f"{ten.replace(' ', '')}-{net}{'Italic' if xien else ''}")): t["name"].setName(s, i, 3, 1, 0x409)


def lam(vf, net, ra, d=None, le=0, phai=0, vuong=False, xien=False):
    t = instantiateVariableFont(TTFont(vf), {"wght": net}, inplace=False)
    if d: ve_t(t, d, le, phai)
    if vuong: cham_vuong(t)
    dat_ten(t, "Khoi Moc VN", net, xien); t.save(ra); print(ra)


if __name__ == "__main__":
    dung, nghieng, ra = sys.argv[1:4]; os.makedirs(ra, exist_ok=True)
    lam(dung, 750, f"{ra}/KhoiMocVN-750.ttf", DUNG, le=.028, phai=.045)
    lam(nghieng, 670, f"{ra}/KhoiMocVN-Italic-670.ttf", NGHIENG, le=.018, phai=.045, xien=True)
    lam(dung, 170, f"{ra}/KhoiMocVN-170.ttf", vuong=True)
