#!/usr/bin/env python3
"""Kiem doc lap: do the mau trong khung hinh ma KHONG dung OCR.

The mau cua kenh la o chu nhat dac, vien bo tron, chiem ~2-6% dien tich khung,
mau phang. Script tim vung mau phang lien tuc, loc theo dien tich + ty le canh,
roi so mau tim duoc voi presets.json. Muc dich: bat nhung the mau ma OCR bo sot.
"""
import json
import os
import sys
from collections import Counter

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KHUNG = os.path.join(ROOT, "khung")


def vung_phang(im, buoc=4):
    """Tra ve list (hex, dien_tich_ti_le, w, h) cua vung mau phang lon."""
    w, h = im.size
    nho = im.resize((w // buoc, h // buoc), Image.BILINEAR).convert("RGB")
    W, H = nho.size
    px = nho.load()
    da = [[False] * W for _ in range(H)]
    ra = []
    for y in range(H):
        for x in range(W):
            if da[y][x]:
                continue
            c0 = px[x, y]
            # bo qua mau gan trang/xam cua nen phong
            ngan = []
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < W and 0 <= yy < H:
                        ngan.append(px[xx, yy])
            if len(ngan) < 5:
                continue
            # BFS theo mau gan c0
            hang = [(x, y)]
            da[y][x] = True
            tv = []
            while hang:
                cx, cy = hang.pop()
                tv.append((cx, cy))
                if len(tv) > 6000:
                    break
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    xx, yy = cx + dx, cy + dy
                    if 0 <= xx < W and 0 <= yy < H and not da[yy][xx]:
                        c = px[xx, yy]
                        if max(abs(c[i] - c0[i]) for i in range(3)) <= 10 \
                                and max(abs(c[i] - px[cx, cy][i]) for i in range(3)) <= 10:
                            da[yy][xx] = True
                            hang.append((xx, yy))
            if len(tv) < 60:
                continue
            xs = [p[0] for p in tv]
            ys = [p[1] for p in tv]
            bw, bh = max(xs) - min(xs) + 1, max(ys) - min(ys) + 1
            lap_day = len(tv) / float(bw * bh)
            ti_le = len(tv) / float(W * H)
            if lap_day < 0.86 or not (0.018 <= ti_le <= 0.085):
                continue
            if not (0.55 <= bw / float(bh) <= 0.95):
                continue
            tong = [sum(px[p[0], p[1]][i] for p in tv) / len(tv) for i in range(3)]
            ra.append(("#%02X%02X%02X" % tuple(round(v) for v in tong),
                       round(ti_le, 3), bw, bh))
    return ra


def dmax(a, b):
    return max(abs(int(a[i:i + 2], 16) - int(b[i:i + 2], 16)) for i in (1, 3, 5))


def main():
    presets = json.load(open(os.path.join(ROOT, "presets.json")))
    theo_video = {}
    for p in presets:
        theo_video.setdefault(p["video_id"], []).extend(m["hex"] for m in p["mau"])
    ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt")) if l.strip()]
    sot = {}
    for vid in ids:
        d = os.path.join(KHUNG, vid)
        if not os.path.isdir(d):
            continue
        fs = sorted(f for f in os.listdir(d) if f.endswith(".png"))
        thay = []
        for f in fs:
            try:
                im = Image.open(os.path.join(d, f))
            except OSError:
                continue
            for hx, ti_le, bw, bh in vung_phang(im):
                if any(dmax(hx, k) <= 12 for k in thay):
                    continue
                thay.append(hx)
        co = theo_video.get(vid, [])
        # the mau that thi phai khop voi mot ma trong presets (hoac cung ho mau)
        lech = [hx for hx in thay if not any(dmax(hx, k) <= 16 for k in co)]
        if lech:
            sot[vid] = lech[:6]
        print("%s: the %d / presets %d / lech %d" % (vid, len(thay), len(co), len(lech)), flush=True)
    json.dump(sot, open(os.path.join(ROOT, "kiem-the-mau.json"), "w"),
              ensure_ascii=False, indent=1)
    tong = sum(len(v) for v in sot.values())
    print("== video co the mau khong khop presets: %d video / %d mau" % (len(sot), tong))
    return 0


if __name__ == "__main__":
    sys.exit(main())
