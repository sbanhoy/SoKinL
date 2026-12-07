#!/usr/bin/env python3
"""Doc nhan hex cua THE MAU, ban v4: nhieu bien the + thay the glyph + doi chieu pixel.

Khac `the.py` (v3):
  - Nhan chi 11 px nen OCR chi doc duoc khi phong to + nen phang. Ban nay
    thu nhieu bien the: cat dai nhan (trong the / ngay duoi the), phong 3x/4x/6x/8x,
    dao mau, tuong phan, va anh TRUNG VI theo thoi gian (nhieu khung cung the).
  - Chu so `0` cua font trong video co gach cheo -> Vision doc thanh "C"/"O".
    Bang GLYPH duoi day doi cac ky tu hay bi doc nham ve chu so hex, nhung
    CHI chap nhan khi ma sau khi doi KHOP mau pixel cua the (lech <= TOL).
    Khong bao gio nhan ma khong khop pixel: do la dieu kien chong bia ma.
  - Nguon: "ocr" khi doc duoc chuoi hex (ke ca sau khi doi glyph),
    "pixel" khi phai lay mau trung vi cua the.
"""
import json
import os
import re
import subprocess
import tempfile

import numpy as np
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OCR_BIN = os.path.join(ROOT, "tools", "ocr")
HEX_OK = set("0123456789ABCDEF")

# ky tu OCR hay nham -> chu so hex tuong ung
GLYPH = {
    "C": "0", "O": "0", "o": "0", "Q": "0", "D": "0",
    "I": "1", "l": "1", "i": "1", "|": "1", "!": "1", "J": "1",
    "Z": "2", "z": "2",
    "S": "5", "s": "5",
    "B": "8", "b": "8",
    "G": "6", "g": "6",
    "T": "7",
    "A": "4",
    "E": "E", "F": "F",
}


def _ocr_file(path):
    try:
        r = subprocess.run([OCR_BIN, path], capture_output=True, text=True)
        d = json.loads(r.stdout.splitlines()[0])
        return " ".join(it.get("text", "") for it in d.get("items", [])).strip()
    except Exception:
        return ""


def ocr_img(im):
    tmp = tempfile.mkdtemp(prefix="n4-", dir="/tmp")
    p = os.path.join(tmp, "c.png")
    try:
        im.convert("RGB").save(p)
        return _ocr_file(p)
    finally:
        for f in os.listdir(tmp):
            os.unlink(os.path.join(tmp, f))
        os.rmdir(tmp)


def dai_nhan(t):
    """Cac dai co the chua nhan hex cua the `t` (x,y,w,h)."""
    h = max(12, int(t["h"] * 0.18))
    rong = max(12, int(t["h"] * 0.30))
    return [
        (t["x"], t["y"] + t["h"] - h, t["w"], h),                  # trong day the
        (t["x"], t["y"] + t["h"] - rong, t["w"], rong),            # rong hon
        (t["x"], t["y"] + t["h"] + 1, t["w"], max(12, int(t["h"] * 0.16))),  # duoi the
    ]


def bien_the_anh(im, box):
    """Sinh cac bien the anh cua mot dai nhan (uu tien bien the re truoc)."""
    x, y, w, h = (max(0, int(v)) for v in box)
    c = im.crop((x, y, x + w, y + h))
    if c.width < 6 or c.height < 4:
        return
    for z in (4, 6, 3, 8):
        up = c.resize((c.width * z, c.height * z), Image.LANCZOS)
        yield "p%d" % z, up
        g = up.convert("L")
        yield "auto%d" % z, ImageOps.autocontrast(g)
        yield "inv%d" % z, ImageOps.invert(g)


def chuoi_hex(text, mau_pixel, tol_kenh=48):
    """Tra ve (hex, so_glyph_doi, lech) tot nhat trong text, hoac None.

    Nhan the co the bi OCR dinh them ky tu cua dau `#` (vd "0OFA241"), nen
    voi token 7 ky tu thu bo dau / bo cuoi. Chi nhan ung vien khi mau cua ma
    gan mau THE (lech moi kenh <= tol_kenh): do la chot chong bia ma. Nguong
    rong vi video nen toi da (yuv420p) lam mau the lech vai chuc don vi.
    """
    if not text:
        return None
    rgb = np.array([int(mau_pixel[i:i + 2], 16) for i in (1, 3, 5)])
    tok = re.findall(r"[#•*·]?\s*([0-9A-Fa-fOoIlSsBbGgZzDdCcQqJjTt]{6,7})(?![0-9A-Za-z])", text)
    tot = None
    for t in tok:
        bien = [t]
        if len(t) == 7:
            bien += [t[1:], t[:-1]]
        for b in bien:
            for ma, doi in _sinh(b):
                rgb2 = np.array([int(ma[i:i + 2], 16) for i in (1, 3, 5)])
                d = np.abs(rgb2 - rgb)
                if int(d.max()) > tol_kenh:
                    continue
                diem = int(d.sum())
                if tot is None or diem < tot[2]:
                    tot = (ma, doi, diem)
    if not tot:
        return None
    return tot[0], tot[1], tot[2]


def _sinh(t, toi_da_doi=2):
    """Sinh cac ung vien hex tu mot token OCR (goc + sau khi doi glyph).

    Ky tu vua la chu so hex vua hay bi doc nham (C/O -> 0, D -> 0, B -> 8,
    S -> 5, G -> 6, I/l -> 1, Z -> 2) deu duoc thu CA HAI kha nang, nhung chi
    cho phep toi da `toi_da_doi` vi tri doi de khong bia ma.
    """
    goc = t.upper()
    lua = []
    for c in goc:
        kha = []
        if c in HEX_OK:
            kha.append(c)
        if c in GLYPH:
            g = GLYPH[c]
            if g in HEX_OK and g not in kha:
                kha.append(g)
        if not kha:
            return []
        lua.append(kha)
    ra, thay = [], set()

    def duyet(i, s, doi):
        if doi > toi_da_doi:
            return
        if i == len(lua):
            ma = "#" + s
            if ma not in thay:
                thay.add(ma)
                ra.append((ma, doi))
            return
        for c in lua[i]:
            duyet(i + 1, s + c, doi + (1 if c != goc[i] else 0))

    duyet(0, "", 0)
    ra.sort(key=lambda x: x[1])
    return ra


def mau_trung_vi(im, t):
    """Mau trung vi cua ruot the (bo vien + bo goc bo tron)."""
    a = np.asarray(im.convert("RGB"), dtype=np.int16)
    h, w = a.shape[:2]
    x0 = max(0, t["x"] + int(t["w"] * 0.14))
    x1 = min(w, t["x"] + t["w"] - int(t["w"] * 0.14))
    y0 = max(0, t["y"] + int(t["h"] * 0.14))
    y1 = min(h, t["y"] + t["h"] - int(t["h"] * 0.14))
    if x1 <= x0 or y1 <= y0:
        return t["hex"]
    sub = a[y0:y1, x0:x1].reshape(-1, 3)
    med = np.median(sub, axis=0).round().astype(int)
    return "#%02X%02X%02X" % (med[0], med[1], med[2])


def doc_the(im, t, anh_trung_vi=None, so_bien_the=26):
    """Doc nhan cua mot the. Tra ve {hex, nguon, do_tin_cay, text, mau_pixel}.

    Chien luoc: thu nhanh vai bien the re; neu co ung vien "chac" (khong doi
    glyph, lech <= 2) thi lay luon. Khong thi chay het pin, GOM moi ung vien
    tu moi lan doc (ke ca anh trung vi theo thoi gian), roi chon theo
    (so glyph phai doi, lech mau pixel, so lan doc duoc) - nho vay nhan
    `#FB9586` (lech 1) thang `#F89588` (lech 6, cung 0 glyph doi).
    Khong co ung vien nao khop pixel -> mau trung vi, nguon "pixel".
    """
    px = mau_trung_vi(im, t)
    ung = []      # (text, tag, hex, so_doi, lech)
    n = 0

    def thu(nguon_anh, ten_nguon, zooms, dai_list):
        nonlocal n
        for box in dai_list:
            x, y, w, h = (max(0, int(v)) for v in box)
            for z in zooms:
                n += 1
                if n > so_bien_the:
                    return True
                c = nguon_anh.crop((x, y, x + w, y + h))
                if c.width < 6 or c.height < 4:
                    continue
                up = c.resize((c.width * z, c.height * z), Image.LANCZOS)
                g = up.convert("L")
                for tag, im2 in ((ten_nguon, up),
                                 (ten_nguon + "-inv", ImageOps.invert(g)),
                                 (ten_nguon + "-auto", ImageOps.autocontrast(g))):
                    n += 1
                    if n > so_bien_the:
                        return True
                    txt = ocr_img(im2)
                    if not txt:
                        continue
                    r = chuoi_hex(txt, px)
                    if r:
                        ung.append((txt, "%s%d" % (tag, z), r[0], r[1], r[2]))
        return False

    dai = dai_nhan(t)
    het = thu(im, "p", (4, 6), dai[:1])
    chac = [u for u in ung if u[3] == 0 and u[4] <= 2]
    if not chac and not het:
        het = thu(im, "p", (3, 8), dai)
    chac = [u for u in ung if u[3] == 0 and u[4] <= 2]
    if not chac and not het and anh_trung_vi is not None:
        het = thu(anh_trung_vi, "med", (6, 8, 10), dai)
    chac = [u for u in ung if u[3] == 0 and u[4] <= 2]

    if not chac:
        # chua chac: uu tien ung vien doc duoc nhieu lan (nhieu khung/bien the)
        if ung:
            ung.sort(key=lambda u: (u[3], u[4]))
    dem = {}
    for txt, tag, ma, doi, lech in ung:
        dem.setdefault(ma, []).append((doi, lech))
    if not dem:
        return {"hex": px, "nguon": "pixel", "do_tin_cay": 0.45,
                "text": "", "mau_pixel": px, "bien_the": None, "so_lan": 0}
    # Xep hang: LECH MAU PIXEL la bang chung manh nhat (the mau phang, ma in
    # tren the chinh la mau the), roi moi den so glyph phai doi, roi so lan doc.
    # Font cua kenh ve `B` giong `8` va `0` co gach cheo: neu xep doi-glyph
    # truoc thi `#01281D` se thang `#012B1D` du pixel gan `#012B1D` hon.
    xep = sorted(((min(d[1] for d in v), min(d[0] for d in v), -len(v), ma)
                  for ma, v in dem.items()))
    lech, doi, _, ma = xep[0]
    so_lan = len(dem[ma])
    if doi == 0:
        tin = 0.9 if lech <= 4 else 0.75
    else:
        tin = max(0.55, 0.82 - 0.06 * doi)
    if lech > 12:
        tin = min(tin, 0.55)
    text = next((u[0] for u in ung if u[2] == ma), "")
    tag = next((u[1] for u in ung if u[2] == ma), None)
    return {"hex": ma, "nguon": "ocr", "do_tin_cay": round(tin, 2),
            "text": text[:48], "mau_pixel": px, "bien_the": tag,
            "so_lan": so_lan}
