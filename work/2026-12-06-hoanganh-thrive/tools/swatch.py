#!/usr/bin/env python3
"""Do the mau (swatch) trong tung khung hinh bang pixel, khong dung OCR.

The mau cua kenh: o chu nhat mau phang, bo goc, dien tich ~1.8-8.5% khung,
ty le canh ~0.55-0.95, lap day > 0.9. Ket qua: swatch/<id>.json
  {"video_id":..., "frames":[{"file":..., "swatches":["#RRGGBB", ...]}]}

Dung numpy: luong tu hoa 5 bit/kenh, dem theo khoa, roi tinh bbox + do lap day.
Nhanh hon BFS nhieu lan va on dinh hon voi nhieu nen.
"""
import json
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KHUNG = os.path.join(ROOT, "khung")
OUT = os.path.join(ROOT, "swatch")
MIN_TI_LE, MAX_TI_LE = 0.015, 0.09
MIN_LAP_DAY = 0.90
MIN_TY_LE_CANH, MAX_TY_LE_CANH = 0.50, 1.00


def tim_swatch(path):
    with Image.open(path) as im:
        a = np.asarray(im.convert("RGB"), dtype=np.uint8)
    H, W = a.shape[:2]
    q = (a >> 4).astype(np.int32)          # 16 muc / kenh
    khoa = (q[:, :, 0] * 256 + q[:, :, 1] * 16 + q[:, :, 2]).ravel()
    dem = np.bincount(khoa, minlength=4096)
    n = float(H * W)
    ra = []
    for k in np.nonzero(dem)[0]:
        ti_le = dem[k] / n
        if not (MIN_TI_LE <= ti_le <= MAX_TI_LE):
            continue
        ys, xs = np.divmod(np.nonzero(khoa == k)[0], W)
        y0, y1 = ys.min(), ys.max() + 1
        x0, x1 = xs.min(), xs.max() + 1
        bw, bh = x1 - x0, y1 - y0
        if bh == 0 or bw == 0:
            continue
        lap_day = dem[k] / float(bw * bh)
        ty_le_canh = bw / float(bh)
        if lap_day < MIN_LAP_DAY:
            continue
        if not (MIN_TY_LE_CANH <= ty_le_canh <= MAX_TY_LE_CANH):
            continue
        # khong nhan vung dinh sat mep khung (nen phong)
        if x0 <= 2 or y0 <= 2 or x1 >= W - 2 or y1 >= H - 2:
            continue
        px = a[ys, xs]
        m = px.mean(axis=0).round().astype(int)
        # bo mau xam gan trung tinh (tuong, ban, ao) — the mau that thuong
        # co do lech kenh ro rang hoac rat toi / rat sang
        lech = int(max(m) - min(m))
        if 6 <= lech <= 22 and 40 < int(max(m)) < 215:
            continue
        ra.append(("#%02X%02X%02X" % (m[0], m[1], m[2]),
                   round(ti_le, 4), round(lap_day, 3)))
    # gop mau gan trung trong cung khung
    gop = []
    for hx, ti_le, ld in sorted(ra, key=lambda r: -r[1]):
        if any(all(abs(int(hx[i:i + 2], 16) - int(g[i:i + 2], 16)) <= 10
                   for i in (1, 3, 5)) for g in gop):
            continue
        gop.append(hx)
    return sorted(gop)


def main():
    os.makedirs(OUT, exist_ok=True)
    ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt")) if l.strip()]
    for i, vid in enumerate(ids, 1):
        out = os.path.join(OUT, vid + ".json")
        if os.path.exists(out) and os.path.getsize(out) > 20:
            print("[%d/%d] co roi %s" % (i, len(ids), vid), flush=True)
            continue
        d = os.path.join(KHUNG, vid)
        fs = sorted(f for f in os.listdir(d) if f.endswith(".png"))
        frames = []
        for f in fs:
            frames.append({"file": f, "swatches": tim_swatch(os.path.join(d, f))})
        json.dump({"video_id": vid, "frames": frames}, open(out, "w"),
                  ensure_ascii=False)
        n = sum(len(fr["swatches"]) for fr in frames)
        print("[%d/%d] %s: %d khung / %d o mau" % (i, len(ids), vid, len(frames), n),
              flush=True)
    print("xong swatch", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
