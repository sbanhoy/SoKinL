#!/usr/bin/env python3
"""the4.py — dem THE MAU ban v4: va 2 loi cua `the.py` (v3).

Loi v3:
  1. Bo the trung theo `k.y <= t.y <= k.y+k.h`: hai lan bat cung mot the ma
     lech nhau 1 pixel theo y thi khong bi coi la trung -> mot the thanh 2,
     lam cum bi lech.
  2. `gom_cum` doi hoi hai the cung kich thuoc trong 5%, nhung luoi the cua
     kenh hay co cot rong/hep hon cot kia (vd the trang 143x227 canh the tim
     153x231: lech 7%) -> cum bi che thanh 2 cum, `so_the` bi dem thieu.

Ban nay:
  - bo trung theo tam the (lech tam <= 0.35 canh nho) va theo IoU >= 0.6;
  - gom cum theo khoang cach (<= 22% rong khung) va kich thuoc lech <= 12%;
  - `so_the` = so the trong CUM LON NHAT cua khung (the mau luon in theo bo
    2-4 the canh nhau, khong phai mot o mau le loi).
"""
import os
import sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import the as TH          # noqa: E402

LECH_KICH_THUOC = 0.12
GAP = 0.22
LECH_TAM = 0.35


def _tam(t):
    return t["x"] + t["w"] / 2.0, t["y"] + t["h"] / 2.0


def bo_trung(the):
    """Bo the trung: cung tam (lech <= 35% canh nho) hoac IoU >= 0.6."""
    the = sorted(the, key=lambda t: -t["dien_tich"])
    giu = []
    for t in the:
        tx, ty = _tam(t)
        trung = False
        for k in giu:
            kx, ky = _tam(k)
            if (abs(tx - kx) <= LECH_TAM * min(t["w"], k["w"]) and
                    abs(ty - ky) <= LECH_TAM * min(t["h"], k["h"])):
                trung = True
                break
            # IoU
            x0 = max(t["x"], k["x"])
            y0 = max(t["y"], k["y"])
            x1 = min(t["x"] + t["w"], k["x"] + k["w"])
            y1 = min(t["y"] + t["h"], k["y"] + k["h"])
            if x1 > x0 and y1 > y0:
                gian = (x1 - x0) * (y1 - y0)
                hop = t["w"] * t["h"] + k["w"] * k["h"] - gian
                if hop > 0 and gian / float(hop) >= 0.6:
                    trung = True
                    break
        if not trung:
            giu.append(t)
    return giu


def gom_cum(the, W):
    """Gom the thanh cum 2-4 the cung bo (canh nhau + cung kich thuoc)."""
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
            if abs(a["w"] - b["w"]) > LECH_KICH_THUOC * max(a["w"], b["w"]):
                continue
            if abs(a["h"] - b["h"]) > LECH_KICH_THUOC * max(a["h"], b["h"]):
                continue
            dx = max(0, max(a["x"], b["x"]) - min(a["x"] + a["w"], b["x"] + b["w"]))
            dy = max(0, max(a["y"], b["y"]) - min(a["y"] + a["h"], b["y"] + b["h"]))
            if dx <= GAP * W and dy <= 0.16 * W:
                ra, rb = tim(i), tim(j)
                if ra != rb:
                    cha[rb] = ra
    nhom = {}
    for i in range(n):
        nhom.setdefault(tim(i), []).append(i)
    return [[the[i] for i in v] for v in nhom.values() if 2 <= len(v) <= 4]


def dem(im):
    """Tra ve (so_the, cum_lon_nhat, tat_ca_the) cua mot khung PIL."""
    a = np.asarray(im.convert("RGB"), dtype=np.int16)
    H, W = a.shape[:2]
    the = bo_trung(TH.tim_the(a, W, H))
    cum = gom_cum(the, W)
    cum.sort(key=len, reverse=True)
    lon = cum[0] if cum else []
    return len(lon), lon, the


def dem_nhanh(a):
    """Chi dem so the (khong OCR), o 1/2 kich thuoc cho nhanh."""
    from PIL import Image
    W, H = a.shape[1], a.shape[0]
    im = Image.fromarray(a.astype(np.uint8)).resize((max(1, W // 2), max(1, H // 2)),
                                                    Image.BILINEAR)
    a2 = np.asarray(im, dtype=np.int16)
    h2, w2 = a2.shape[:2]
    the = bo_trung(TH.tim_the(a2, w2, h2, tol=18))
    cum = gom_cum(the, w2)
    return max([len(c) for c in cum] or [0])
