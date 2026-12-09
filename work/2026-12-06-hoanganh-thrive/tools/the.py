#!/usr/bin/env python3
"""Tim THE MAU (2-4 hinh chu nhat bo goc, mot mau phang) trong khung, doc nhan hex.

Khac ban cu (tools/mau.py) o cho: ban cu bat dau tu chu OCR roi di tim o mau,
nen khi OCR sot nhan (Vision fast bo sot chu 11 px) la mat ca the. O day lam
nguoc lai, dung PIXEL truoc:

  1. Luong tu hoa mau (>>3) -> dem tung mau -> ung vien la mau phang lon.
  2. Voi moi mau ung vien: mask pixel >= 90% khop, gan nhan lien thong, giu
     thanh phan co bbox rong >= 8% khung va lap day bbox >= 0.90 (bo goc tron
     lam lap day tut, nen do lai sau khi bu 4 goc).
  3. Gom 2-4 the gan nhau (cach <= 22% rong khung, khong chong nhau) thanh mot
     CUM. Cum chi hop le khi cac the cung kieu (cung rong/cao +-3%).
  4. OCR chi dai nhan o day moi the (phong 3x/4x), chap nhan ma khi ma do khop
     mau the (lech <= 12 moi kenh) - nen khong con chuyen Coffee -> #C0FFEE.

Xuat: tools/the.py <id> <file.png> [<file.png> ...] -> JSON ra stdout.
"""
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OCR_BIN = os.path.join(ROOT, "tools", "ocr")

MIN_RONG = 0.08       # canh the >= 8% rong khung
LAP_DAY = 0.90
TOL = 12
QUANT = 3             # dich phai (>>3 = buoc 8)
MIN_MAU = 0.010       # mau phang phai chiem >= 1% khung moi duoc xet
GAP = 0.22
BIEN_THE = {"0": "0O", "O": "0O", "o": "0O", "D": "0D",
            "1": "1I", "I": "1I", "l": "1I",
            "8": "8B", "B": "8B", "b": "8B",
            "5": "5S", "S": "5S", "s": "5S",
            "6": "6G", "G": "6G",
            "2": "2Z", "Z": "2Z", "z": "2Z",
            "9": "9G"}
HEX_OK = set("0123456789ABCDEF")


def bien_the(t, toi_da=64):
    lua = []
    for c in t:
        s = "".join(ch for ch in BIEN_THE.get(c, c.upper()) if ch in HEX_OK)
        if not s:
            return []
        lua.append(s)
    ra = [""]
    for s in lua:
        ra = [a + b for a in ra for b in s][:toi_da]
    return ra


def tim_the(a, W, H, tol=None):
    """Tra ve list the: {x,y,w,h,hex,dien_tich,lap_day}."""
    tol = TOL + 4 if tol is None else tol
    q = (a >> QUANT).astype(np.int32)
    khoa = (q[:, :, 0] * 1024 + q[:, :, 1] * 32 + q[:, :, 2]).ravel()
    dem = np.bincount(khoa, minlength=32768)
    nguong = MIN_MAU * W * H
    ung_vien = np.nonzero(dem >= nguong)[0]
    toi_thieu = 0.006 * W * H
    the = []
    for k in ung_vien:
        mau = np.array([(k >> 10) & 31, (k >> 5) & 31, k & 31], dtype=np.int16) << QUANT
        m = (np.abs(a - mau) <= tol).all(axis=2)
        nhan, so = ndimage.label(m)
        if not so:
            continue
        co = np.bincount(nhan.ravel())
        co[0] = 0
        for j, sl in enumerate(ndimage.find_objects(nhan), 1):
            if j == 0 or sl is None or co[j] < toi_thieu:
                continue
            y0, y1 = sl[0].start, sl[0].stop
            x0, x1 = sl[1].start, sl[1].stop
            bw, bh = x1 - x0, y1 - y0
            if bw < MIN_RONG * W or bh < 0.03 * H:
                continue
            sub = m[y0:y1, x0:x1]
            n2 = int(sub.sum())
            lap_day = n2 / float(bw * bh)
            if lap_day < LAP_DAY:
                # bo goc tron: bu 4 goc roi do lai
                goc = 0
                for cx, ox in ((x0, 1), (x1 - 1, -1)):
                    for cy, oy in ((y0, 1), (y1 - 1, -1)):
                        for d in range(1, 9):
                            if 0 <= cy + oy * d < H and 0 <= cx + ox * d < W:
                                if not m[cy + oy * d, cx + ox * d]:
                                    goc += 1
                lap_day = (n2 + goc) / float(bw * bh)
                if lap_day < LAP_DAY:
                    continue
            px = a[y0:y1, x0:x1][sub]
            if px.std(axis=0).max() > 6:
                continue
            tb = px.mean(axis=0).round().astype(int)
            the.append({"x": int(x0), "y": int(y0), "w": int(bw), "h": int(bh),
                        "hex": "#%02X%02X%02X" % (tb[0], tb[1], tb[2]),
                        "dien_tich": n2, "lap_day": round(float(lap_day), 3)})
    # bo the trung (the cung vung do 2 mau ung vien khac nhau bat duoc)
    the.sort(key=lambda t: -t["dien_tich"])
    giu = []
    for t in the:
        if any(k["x"] <= t["x"] <= k["x"] + k["w"] and
               k["y"] <= t["y"] <= k["y"] + k["h"] and
               abs(k["w"] - t["w"]) < 0.1 * k["w"] for k in giu):
            continue
        giu.append(t)
    return giu


def co_the_nhanh(a, W, H):
    """Loc re: co >= 2 hinh chu nhat phang cung co khong? (khong OCR)

    Dung cho che do du phong 2 fps toan video: chay o 1/2 kich thuoc, chi tra
    loi co/khong, de khung nao khong co the thi khong ton 0.7 s OCR.
    """
    im_small = np.asarray(Image.fromarray(a.astype(np.uint8)).resize(
        (max(1, W // 2), max(1, H // 2)), Image.BILINEAR), dtype=np.int16)
    h2, w2 = im_small.shape[:2]
    the = tim_the(im_small, w2, h2, tol=18)
    return len(gom_cum(the, w2)) > 0


def gom_cum(the, W):
    """Gom the thanh cum 2-4 the hang xom (cach nhau <= GAP*W)."""
    if len(the) < 2:
        return []
    n = len(the)
    cha = list(range(n))

    def tim(x):
        while cha[x] != x:
            cha[x] = cha[cha[x]]
            x = cha[x]
        return x

    for i in range(n):
        for j in range(i + 1, n):
            a, b = the[i], the[j]
            # giong kich thuoc +-5%
            if abs(a["w"] - b["w"]) > 0.05 * max(a["w"], b["w"]):
                continue
            if abs(a["h"] - b["h"]) > 0.05 * max(a["h"], b["h"]):
                continue
            # gan nhau theo x hoac theo y (luoi 2x2)
            dx = max(0, max(a["x"], b["x"]) - min(a["x"] + a["w"], b["x"] + b["w"]))
            dy = max(0, max(a["y"], b["y"]) - min(a["y"] + a["h"], b["y"] + b["h"]))
            if dx <= GAP * W and dy <= 0.12 * W:
                ra, rb = tim(i), tim(j)
                if ra != rb:
                    cha[rb] = ra
    nhom = {}
    for i in range(n):
        nhom.setdefault(tim(i), []).append(i)
    return [[the[i] for i in v] for v in nhom.values() if 2 <= len(v) <= 4]


def ocr_vung(im, hop, phong):
    """OCR mot vung (x,y,w,h) trong anh goc; tra ve text gop."""
    x, y, w, h = hop
    c = im.crop((max(0, x), max(0, y), max(0, x + w), max(0, y + h)))
    if c.width < 8 or c.height < 4:
        return ""
    c = c.resize((c.width * phong, c.height * phong), Image.LANCZOS)
    tmp = tempfile.mkdtemp(prefix="the-", dir="/tmp/hathanh")
    p = os.path.join(tmp, "c.png")
    try:
        c.save(p)
        r = subprocess.run([OCR_BIN, p], capture_output=True, text=True)
        ra = [it.get("text", "") for it in json.loads(r.stdout.splitlines()[0]).get("items", [])]
        return " ".join(ra)
    except Exception:
        return ""
    finally:
        for f in os.listdir(tmp):
            os.unlink(os.path.join(tmp, f))
        os.rmdir(tmp)


def ma_tu_text(text, mau_the):
    """Chon ma hex trong text ma KHOP mau the (lech <= TOL moi kenh).

    Tra ve ma hex tot nhat, hoac None. Khong bao gio nhan ma khong khop pixel
    the: nho vay "Coffee" khong thanh #C0FFEE.
    """
    if not text:
        return None
    import re
    toks = re.findall(r"[0-9A-Fa-fOoIlSsBbGgZzDd]{6,7}", text)
    ung_vien = []
    for t in toks:
        if len(t) == 7 and t[0] in "1lI":
            t = t[1:]
        if len(t) != 6:
            continue
        goc = t.upper()
        if all(c in HEX_OK for c in goc):
            ung_vien.append("#" + goc)
        for c in bien_the(t):
            if ("#" + c) not in ung_vien:
                ung_vien.append("#" + c)
    rgb_the = np.array([int(mau_the[i:i + 2], 16) for i in (1, 3, 5)])
    tot_nhat, diem_nhat = None, None
    for hx in ung_vien:
        rgb = np.array([int(hx[i:i + 2], 16) for i in (1, 3, 5)])
        d = np.abs(rgb - rgb_the)
        if not (d <= TOL).all():
            continue
        diem = int(d.sum())
        if diem_nhat is None or diem < diem_nhat:
            tot_nhat, diem_nhat = hx, diem
    return tot_nhat


def mau_nhan_chu(text):
    """Doc ma hex tu nhan nam tren NEN TRANG (kieu the trang chu).

    Nhan hex o day mau xam tren nen trang, nen chua chac khop mau the. Chi
    nhan khi chuoi co dau # hoac • ngay truoc (mau that cua kenh luon in #).
    """
    if not text:
        return None
    import re
    m = re.search(r"[#•*·]\s*([0-9A-Fa-fOoIlSsBbGgZzDd]{6})(?![0-9A-Za-z])", text)
    if not m:
        return None
    t = m.group(1).upper()
    for c in bien_the(m.group(1), 8):
        if all(ch in HEX_OK for ch in c):
            return "#" + c
    return None if not all(c in HEX_OK for c in t) else "#" + t


def doc_nhan_the(im, t):
    """OCR nhan hex cua mot the. Tra ve (text, ma_hex).

    Thu lan luot: dai trong day the (nen mau), dai ngay duoi the (kieu the
    trang chu co thanh trang rieng), dai rong hon trong day the. Moi lan thu
    4x/3x/6x/8x; ma chi duoc nhan khi KHOP mau the (lech <= TOL), tru truong
    hop nhan nam tren nen trang thi doc truc tiep chu co dau #.
    """
    hh = max(12, int(t["h"] * 0.18))
    rong = max(12, int(t["h"] * 0.30))
    vung = [
        (t["x"], t["y"] + t["h"] - hh, t["w"], hh),
        (t["x"], t["y"] + t["h"], t["w"], max(12, int(t["h"] * 0.16))),
        (t["x"], t["y"] + t["h"] - rong, t["w"], rong),
    ]
    text = ""
    ma = None
    diem = None
    for k, hop in enumerate(vung):
        for phong in (4, 3, 6, 8):
            t2 = ocr_vung(im, hop, phong)
            m2 = ma_tu_text(t2, t["hex"])
            if m2:
                d2 = sum(abs(int(m2[i:i + 2], 16) - int(t["hex"][i:i + 2], 16))
                         for i in (1, 3, 5))
                if diem is None or d2 < diem:
                    text, ma, diem = t2, m2, d2
                if d2 <= 6:
                    return text, ma
            elif not text:
                text = t2
        if k > 0 or ma is None:
            m3 = mau_nhan_chu(t2)
            if m3:
                d3 = sum(abs(int(m3[i:i + 2], 16) - int(t["hex"][i:i + 2], 16))
                         for i in (1, 3, 5))
                if diem is None or d3 < diem:
                    text, ma, diem = t2, m3, d3
                break
    return text, ma


def phan_tich(p):
    with Image.open(p) as im0:
        im = im0.convert("RGB")
        a = np.asarray(im, dtype=np.int16)
    H, W = a.shape[:2]
    the = tim_the(a, W, H)
    cum = gom_cum(the, W)
    ra = []
    for nhom in cum:
        o = []
        for t in nhom:
            text, ma = doc_nhan_the(im, t)
            o.append({"x": t["x"], "y": t["y"], "w": t["w"], "h": t["h"],
                      "mau_pixel": t["hex"], "hex": ma, "text": text[:40],
                      "lap_day": t["lap_day"]})
        ra.append(o)
    return {"file": os.path.basename(p), "rong": W, "cao": H,
            "so_the": sum(len(c) for c in ra), "cum": ra}


def main():
    os.makedirs("/tmp/hathanh", exist_ok=True)
    for p in sys.argv[1:]:
        print(json.dumps(phan_tich(p), ensure_ascii=False), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
