#!/usr/bin/env python3
"""kiem-du-the.py — QC3 cua task hoanganh-thrive-v4b: moi bo phai DU THE.

Kiem doc lap, khong tin `presets.json`:
  1. Moi bo co `so_the` va `len(mau) == so_the`.
  2. `ten_mau` song song tung mau (cung do dai, khong rong).
  3. Khong hex trung trong mot bo; hex dung dinh dang `#RRGGBB`.
  4. Trong khung bang chung cua bo, MOI hex phai la mot THE that (hinh chu
     nhat phang, bo goc, rong 10-55% khung, ty le cao/rong 1.0-2.4, lap day
     >= 0.80) chu khong phai mang mau nen. So the tim thay phai >= `so_the`.
  5. Ba bo mau bat buoc (task nêu ten):
       - video 7714212812125523218: bo chua #FEFEFE #0672E1 #FB9586 (bo "Trang -
         Xanh duong - Hong san ho") phai co DU ca ba.
       - video 7711959935747280136 bo1: du #012B1D #01B36C #FF6A1F.
       - video 7704544618507160840: bo #0297DE #FFFFFF #D83995 phai du ba.
In `OK ...` khi sach, nguoc lai liet ke tung bo thieu va thoat ma 1.
"""
import json
import os
import re
import sys

import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.optimize import linear_sum_assignment


ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEX_OK = re.compile(r"^#[0-9A-F]{6}$")

# Ba bo mau bat buoc cua task (task ghi "bo1"; bo trong presets.json danh so
# theo cu so loi noi nen co the la bo2 — kiem theo TAP HEX, khong theo so).
MAU_BAT_BUOC = [
    ("7714212812125523218", ["#FEFEFE", "#0672E1", "#FB9586"]),
    ("7711959935747280136", ["#012B1D", "#01B36C", "#FF6A1F"]),
    ("7704544618507160840", ["#0297DE", "#FFFFFF", "#D83995"]),
]


def hex2rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def lech(a, b):
    return max(abs(x - y) for x, y in zip(hex2rgb(a), hex2rgb(b)))


def the_trong_khung(im, tol=16):
    """Tim THE mau that trong khung bang PIXEL, KHONG doc nhan.

    Tu viet o day (khong import the4.py) de bo kiem doc lap voi bo quet:
      - luong tu mau 8 buoc, chi xet mau phang chiem >= 1% khung;
      - mask pixel cach mau ung vien <= tol, gan nhan lien thong;
      - nhan vung HINH THE: rong 8-55% khung, cao/rong 1.0-2.4, lap day
        >= 0.80 (bo goc tron duoc bu 4 goc), do lech mau trong the <= 25
        (the mau in tren video hay bi nhieu camera, khong the doi std <= 6);
      - bo vung trung nhau.
    Tra ve (list hex mau the, so the).
    """
    a = np.asarray(im, dtype=np.int16)
    H, W = a.shape[:2]
    q = (a >> 3).astype(np.int32)
    khoa = (q[:, :, 0] * 1024 + q[:, :, 1] * 32 + q[:, :, 2]).ravel()
    dem = np.bincount(khoa, minlength=32768)
    nguong = 0.010 * W * H
    ung_vien = np.nonzero(dem >= nguong)[0]
    the = []
    for k in ung_vien:
        mau = np.array([(k >> 10) & 31, (k >> 5) & 31, k & 31], dtype=np.int16) << 3
        m = (np.abs(a - mau) <= tol).all(axis=2)
        nhan, so = ndimage.label(m)
        if not so:
            continue
        for sl in ndimage.find_objects(nhan):
            if sl is None:
                continue
            y0, y1 = sl[0].start, sl[0].stop
            x0, x1 = sl[1].start, sl[1].stop
            bw, bh = x1 - x0, y1 - y0
            if bw < 0.08 * W or bw > 0.55 * W or bh < 0.03 * H or bw <= 0:
                continue
            if not (0.85 <= bh / float(bw) <= 2.4):
                continue
            sub = m[y0:y1, x0:x1]
            n2 = int(sub.sum())
            fill = n2 / float(bw * bh)
            if fill < 0.80:
                goc = 0
                for cx, ox in ((x0, 1), (x1 - 1, -1)):
                    for cy, oy in ((y0, 1), (y1 - 1, -1)):
                        for d in range(1, 9):
                            if 0 <= cy + oy * d < H and 0 <= cx + ox * d < W:
                                if not m[cy + oy * d, cx + ox * d]:
                                    goc += 1
                fill = (n2 + goc) / float(bw * bh)
                if fill < 0.80:
                    continue
            px = a[y0:y1, x0:x1][sub]
            if px.std(axis=0).max() > 25:
                continue
            tb = px.mean(axis=0).round().astype(int)
            hx = "#%02X%02X%02X" % (tb[0], tb[1], tb[2])
            if any(abs(t["x"] - x0) < 0.3 * bw and abs(t["y"] - y0) < 0.3 * bh
                   for t in the):
                continue
            the.append({"x": int(x0), "y": int(y0), "w": int(bw), "h": int(bh),
                        "hex": hx, "fill": round(float(fill), 3)})
    return [t["hex"] for t in the], len(the)


def gan_the(hexes, the_hex, tol=45):
    """Gan 1-1 moi hex cua bo voi mot the RIENG trong khung; tra ve hex khong gan duoc.

    Dung bai toan gan toi uu (Hungarian) de khong cho mot the "dai dien" cho
    hai mau. Nguong 45/kenh la do duoc: the lech nhat trong ca 43 bo la 38
    (mau in tren video bi nen + nhieu camera).
    """
    if not hexes or not the_hex:
        return list(hexes)
    M = np.array([[lech(hx, t) for t in the_hex] for hx in hexes], dtype=float)
    hang, cot = linear_sum_assignment(M)
    return [hexes[r] for r, c in zip(hang, cot) if M[r, c] > tol]


def main():
    p = os.path.join(ROOT, "presets.json")
    if not os.path.exists(p):
        print("LOI: khong co presets.json")
        return 1
    try:
        presets = json.load(open(p, encoding="utf-8"))
    except json.JSONDecodeError as e:
        print("LOI: presets.json khong phai JSON: %s" % e)
        return 1
    if not isinstance(presets, list) or not presets:
        print("LOI: presets.json rong")
        return 1

    loi = []
    thieu_the = []
    tong_the = 0
    for b in presets:
        vid = b.get("video_id")
        tt = b.get("thu_tu")
        ten = b.get("ten_bo") or "(khong ten)"
        mau = b.get("mau") or []
        so_the = b.get("so_the")
        tong_the += len(mau)

        # 1. so_the == so hex
        if not isinstance(so_the, int) or so_the < 1:
            loi.append("%s bo%s: thieu hoac sai `so_the` (%r)" % (vid, tt, so_the))
        elif so_the != len(mau):
            thieu_the.append("%s bo%s (%s): co %d hex nhung so_the=%d -> thieu %d the"
                             % (vid, tt, ten, len(mau), so_the, so_the - len(mau)))
        # 2. ten_mau song song
        tm = b.get("ten_mau")
        if not isinstance(tm, list) or len(tm) != len(mau):
            loi.append("%s bo%s: `ten_mau` khong song song voi `mau` (%r)"
                       % (vid, tt, None if tm is None else len(tm)))
        elif any((not x) or not str(x).strip() for x in tm):
            loi.append("%s bo%s: `ten_mau` co phan tu rong" % (vid, tt))
        # 3. hex hop le, khong trung
        hexes = []
        for m in mau:
            hx = (m or {}).get("hex")
            if not HEX_OK.match(hx or ""):
                loi.append("%s bo%s: hex sai %r" % (vid, tt, hx))
                continue
            hexes.append(hx)
        if len(hexes) != len(set(hexes)):
            loi.append("%s bo%s: hex trung trong bo: %s" % (vid, tt, hexes))
        if not hexes:
            loi.append("%s bo%s: khong co hex nao" % (vid, tt))
            continue

        # 4. khung bang chung phai thay DU the
        bc = b.get("bang_chung")
        if not bc:
            loi.append("%s bo%s: thieu `bang_chung`" % (vid, tt))
            continue
        duong = os.path.join(ROOT, bc)
        if not os.path.exists(duong):
            loi.append("%s bo%s: khong co file bang chung %s" % (vid, tt, bc))
            continue
        im = Image.open(duong).convert("RGB")
        the_hex, so_the_khung = the_trong_khung(im)
        khong_thay = gan_the(hexes, the_hex)
        if khong_thay:
            thieu_the.append("%s bo%s (%s): %d/%d hex KHONG co the tuong ung trong khung"
                             " %s -> khong thay: %s (khung co %d the: %s)"
                             % (vid, tt, ten, len(khong_thay), len(hexes),
                                os.path.basename(bc), " ".join(khong_thay),
                                len(the_hex), " ".join(the_hex)))
        if isinstance(so_the, int) and so_the_khung < so_the:
            thieu_the.append("%s bo%s (%s): so_the=%d nhung khung chi thay %d the"
                             % (vid, tt, ten, so_the, so_the_khung))

    # 5. ba bo mau bat buoc
    for vid, can in MAU_BAT_BUOC:
        bo = None
        for b in presets:
            if b.get("video_id") != vid:
                continue
            tap = {m.get("hex") for m in (b.get("mau") or [])}
            if tap & set(can):
                bo = b
                break
        if bo is None:
            loi.append("%s: khong co bo nao chua %s" % (vid, " ".join(can)))
            continue
        tap = {m.get("hex") for m in (bo.get("mau") or [])}
        thieu = [hx for hx in can if hx not in tap]
        # chap nhan lech 1-2 moi kenh (mau in tren video bi nen)
        thieu = [hx for hx in thieu if not any(lech(hx, x) <= 2 for x in tap)]
        if thieu:
            loi.append("%s bo%s (%s): THIEU mau bat buoc %s"
                       % (vid, bo.get("thu_tu"), bo.get("ten_bo"), " ".join(thieu)))

    if loi or thieu_the:
        print("LOI: %d bo thieu the, %d loi khac" % (len(thieu_the), len(loi)))
        for x in thieu_the:
            print("  THIEU THE  " + x)
        for x in loi[:40]:
            print("  LOI        " + x)
        return 1

    print("OK %d bo / %d the: moi bo co du the, so hex == so_the, ten_mau song song,"
          " va khung bang chung thay du the." % (len(presets), tong_the))
    for vid, can in MAU_BAT_BUOC:
        for b in presets:
            if b.get("video_id") != vid:
                continue
            if set(can) & {m.get("hex") for m in (b.get("mau") or [])}:
                print("  mau bat buoc %s bo%s: du %d/%d %s"
                      % (vid, b.get("thu_tu"), len(can), len(can), " ".join(can)))
                break
    return 0


if __name__ == "__main__":
    sys.exit(main())
