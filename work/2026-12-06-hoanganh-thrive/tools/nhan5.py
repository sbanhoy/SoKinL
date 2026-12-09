#!/usr/bin/env python3
"""nhan5.py — doc nhan hex `#RRGGBB` in o day THE MAU, ban v5.

Khac `nhan4.doc_the`:
  - v4 chi tim nhan trong 18% cuoi CHINH the. Nhung co video (vd
    `7710224812471258375`) nhan nam tren MOT TAM TRANG RIENG ngay duoi the,
    nen v4 khong bao gio doc duoc -> ra `nguon: "pixel"` hang loat.
  - Ban nay nhan vao ANH TRUNG VI cua ca o LAN vung duoi the (the + 30% chieu
    cao), roi thu 3 dai: trong day the, ngay duoi the, va ca vung mo rong.
    Nhan chi duoc CHAP NHAN khi ma doc ra KHOP mau pixel cua the
    (`nhan4.chuoi_hex`, lech <= 48/kenh) -> khong bia ma.
  - Khong co ung vien nao -> lay mau trung vi ruot the, `nguon: "pixel"`.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import nhan4   # noqa: E402

ZOOMS = (6, 8, 4, 10, 12)
# Font cua kenh ve cap ky tu nay giong nhau; chi doi khi ma sau khi doi VAN
# KHOP mau the hon (dieu kien chong bia ma, nhu `xuat4.ma_tu_nhan`).
CAP = {"8": "B", "B": "8", "0": "D", "D": "0", "1": "I", "I": "1",
       "5": "S", "S": "5", "6": "G", "G": "6", "2": "Z", "Z": "2"}


def _dai(w, h):
    """Cac dai co the chua nhan cua the w x h (toa do trong anh trung vi)."""
    ra = [
        (0, int(h * 0.86), w, max(10, int(h * 0.14))),        # trong day the
        (0, int(h * 0.78), w, max(12, int(h * 0.22))),        # rong hon
        (0, h + 1, w, max(12, int(h * 0.16))),                # duoi the
        (0, h, w, max(16, int(h * 0.34))),                    # ca vung duoi
        (0, int(h * 0.66), w, max(16, int(h * 0.34))),         # nua duoi the
    ]
    return ra


def doc_nhan(im_rong, hex_pixel, w, h, so_bien_the=40):
    """Doc nhan cua the w x h nam o goc tren trai cua `im_rong`.

    `im_rong` phai la anh trung vi phu CA vung duoi the (>= h * 1.30).
    Tra ve dict {hex, nguon, do_tin_cay, text, mau_pixel, bien_the, so_lan}.
    """
    px = nhan4.mau_trung_vi(im_rong, {"x": 0, "y": 0, "w": w, "h": h})
    px = hex_pixel or px
    ung = []
    n = 0
    het = False
    for box in _dai(w, h):
        x, y, bw, bh = (max(0, int(v)) for v in box)
        if y >= im_rong.height:
            continue
        c = im_rong.crop((x, y, x + bw, min(im_rong.height, y + bh)))
        if c.width < 8 or c.height < 5:
            continue
        for z in ZOOMS:
            if het:
                break
            up = c.resize((c.width * z, c.height * z), Image.LANCZOS)
            for tag, im2 in (("p", up),
                             ("auto", ImageOps.autocontrast(up.convert("L"))),
                             ("inv", ImageOps.invert(up.convert("L")))):
                n += 1
                if n > so_bien_the:
                    het = True
                    break
                txt = nhan4.ocr_img(im2)
                if not txt:
                    continue
                r = nhan4.chuoi_hex(txt, px)
                if r:
                    ung.append((txt, "%s%d" % (tag, z), r[0], r[1], r[2]))
        if any(u[3] == 0 and u[4] <= 2 for u in ung):
            break
    if not ung:
        return {"hex": px, "nguon": "pixel", "do_tin_cay": 0.45,
                "text": "", "mau_pixel": px, "bien_the": None, "so_lan": 0}
    dem = {}
    for txt, tag, ma, doi, lech in ung:
        dem.setdefault(ma, []).append((doi, lech, txt, tag))
    # sua cap glyph giong nhau (8<->B...): chi nhan neu ma moi KHOP pixel hon
    import itertools
    for ma in list(dem):
        rgb = [int(px[i:i + 2], 16) for i in (1, 3, 5)]
        goc = ma[1:]
        vi_tri = [i for i, c in enumerate(goc) if c in CAP]
        tot = (sum(abs(int(ma[1 + 2 * i:3 + 2 * i], 16) - rgb[i])
                   for i in range(3)), 0, ma)
        for r in (1, 2):
            for chon in itertools.combinations(vi_tri, r):
                x = list(goc)
                for i in chon:
                    x[i] = CAP[x[i]]
                moi = "#" + "".join(x)
                try:
                    d2 = sum(abs(int(moi[1 + 2 * i:3 + 2 * i], 16) - rgb[i])
                             for i in range(3))
                except ValueError:
                    continue
                if d2 < tot[0]:
                    tot = (d2, 0, moi)
        if tot[2] != ma and tot[2] in dem:
            continue
        if tot[2] != ma:
            dem[tot[2]] = dem.pop(ma)
    xep = sorted(((min(d[1] for d in v), min(d[0] for d in v), -len(v), ma)
                  for ma, v in dem.items()))
    lech, doi, _, ma = xep[0]
    so_lan = len(dem[ma])
    tin = 0.9 if doi == 0 and lech <= 4 else (0.75 if doi == 0 else
                                              max(0.55, 0.82 - 0.06 * doi))
    if lech > 12:
        tin = min(tin, 0.55)
    text, tag = dem[ma][0][2], dem[ma][0][3]
    return {"hex": ma, "nguon": "ocr", "do_tin_cay": round(tin, 2),
            "text": text[:48], "mau_pixel": px, "bien_the": tag,
            "so_lan": so_lan}
