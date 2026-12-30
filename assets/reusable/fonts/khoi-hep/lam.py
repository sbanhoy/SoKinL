#!/usr/bin/env python3
"""Font cho bộ 13 (world-anchored-behind-head, 113 «Show / YOU off / tonight»): Inter Tight (SIL OFL 1.1), dùng kèm ép ngang 0,904 (đứng) và 0,941 (nghiêng).

Đo trên khung 82 của gốc, từng chữ cái: so với chữ h, w thì S rộng hơn 8%, o rộng hơn 7,5%; chữ HOA tròn (O) rộng hơn chữ thẳng (U, Y) 3,5%;
chữ thường cao (h k l b d) cao thêm 0,010 em. Bản nghiêng (khung 104): đỉnh chữ t cao thêm 0,075 em, bằng đỉnh chữ h. Dấu tiếng Việt co giãn cùng chữ.
  python lam.py <InterTight-VF.ttf> <InterTight-Italic-VF.ttf> <thư mục ra>
"""
import importlib.util, os, sys, unicodedata
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

s = importlib.util.spec_from_file_location("khoi_moc", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../khoi-moc/lam.py"))
moc = importlib.util.module_from_spec(s); s.loader.exec_module(moc)
E = 2048
RONG = {"S": 1.08, "o": 1.075, "d": 1.02, "b": 1.02, "p": 1.02, "q": 1.02, "O": 1.035, "C": 1.035, "G": 1.035, "Q": 1.035}
CAO = .010; T_CAO = .075


def goc(c):
    d = unicodedata.normalize("NFD", c); return {"đ": "d", "Đ": "D"}.get(c, d[0])


def sua(t, xien):
    gf = t["glyf"]; cm = t.getBestCmap(); gs = t.getGlyphSet(); ve = {}
    for u, ten in cm.items():
        c = chr(u)
        if ten in ve or not c.isalpha() or (u > 0x24F and not 0x1EA0 <= u <= 0x1EF9): continue
        b = goc(c)
        if b not in RONG and b not in "hklbdt": continue
        r = DecomposingRecordingPen(gs); gs[ten].draw(r); p = TTGlyphPen(None); r.replay(p); g = p.glyph(); g.recalcBounds(gf); ve[ten] = (b, g, t["hmtx"][ten][0])
    dinh = gf[cm[ord("h")]].yMax; dt = gf[cm[ord("t")]].yMax
    for ten, (b, g, buoc) in ve.items():
        P = g.coordinates; k = 1 if xien else RONG.get(b, 1)
        for i in range(len(P)):
            x, y = P[i]
            if not xien and b in "hklbd" and abs(y - dinh) < 3: y += CAO * E
            if xien and b == "t" and abs(y - dt) < 3: y += T_CAO * E; x += T_CAO * E * .17
            P[i] = (x * k, y)
        P.toInt(); g.recalcBounds(gf); gf[ten] = g; t["hmtx"][ten] = (round(buoc * k), g.xMin)


if __name__ == "__main__":
    dung, nghieng, ra = sys.argv[1:4]
    for vf, net, xien in ((dung, 520, False), (nghieng, 540, True)):
        t = instantiateVariableFont(TTFont(vf), {"wght": net}, inplace=False); sua(t, xien); moc.dat_ten(t, "Khoi Hep VN", net, xien); f = f"{ra}/KhoiHepVN-{'Italic-' if xien else ''}{net}.ttf"; t.save(f); print(f)
