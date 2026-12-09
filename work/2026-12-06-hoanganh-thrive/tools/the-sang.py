#!/usr/bin/env python3
"""the-sang.py — do THE SANG (trang, xam bac, kem) ma bo do v4 bo sot.

Vi sao v4 sot: `the.py`/`the4.py` doi `std <= 6` va luong tu mau buoc 8; the
gan trang tren nen tuong sang co std 2-5 nhung khi luong tu buoc 8 thi hai
mau chenh 1-2 don vi roi vao hai bin khac nhau, mask bi xe lam 2 -> khong
thanh hinh chu nhat. Ngoai ra vung mask de bi "an" vao nen tuong.

Ban nay KHONG do lai toan khung. Task chi dinh: the luon cung kich thuoc,
xep luoi 2 cot cach deu, nen tu cac the DA BIET cua video suy ra kich thuoc
the + buoc luoi, roi THU tung o lan can (trai/phai/tren/duoi, cung buoc).

Mot o duoc nhan la THE khi:
  1. la hinh chu nhat PHANG mot mau: lap day >= 0.90 sau khi bu 4 goc bo,
     std trong loi <= 6;
  2. co DAI NHAN o day the: hang nao do trong 70-98% chieu cao co >= 5%
     diem lech mau nen >= 25 (chu `#xxxxxx` hoac gach ngan), trong khi nua
     tren the phang (dev <= 0.03);
  3. khac mau NEN XUNG QUANH >= 6 o mot kenh (khong nhan mang mau tuong);
  4. co mat on dinh qua cac khung cua bo (>= 40% khung, mau lech <= 6).

Chay: python3 tools/the-sang.py <video_id> [--in]   (--in: in moi o da thu)
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VID = os.path.join(ROOT, "video")
TOL_MAU = 8          # pixel duoc coi la "cung mau the"
TOL_NHAN = 25        # lech mau du de coi la net chu
LAP_DAY = 0.90
STD_MAX = 6.0
NEN_LECH = 6
TY_LE = (0.85, 2.6)
FPS = 3


def doc_json(ten, mac_dinh=None):
    p = os.path.join(ROOT, ten)
    if not os.path.exists(p):
        return mac_dinh
    return json.load(open(p, encoding="utf-8"))


def hex2rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def rgb2hex(t):
    return "#%02X%02X%02X" % tuple(int(round(v)) for v in t[:3])


def lech(a, b):
    return max(abs(x - y) for x, y in zip(hex2rgb(a), hex2rgb(b)))


# ---------------------------------------------------------------- luoi the
def _cum(gia_tri, lech_toi_da=12):
    """Gom cac toa do gan nhau thanh cum; tra ve trung vi moi cum."""
    gt = sorted(gia_tri)
    cum = [[gt[0]]]
    for v in gt[1:]:
        if v - cum[-1][-1] <= lech_toi_da:
            cum[-1].append(v)
        else:
            cum.append([v])
    return [float(np.median(c)) for c in cum]


def luoi_the(the):
    """Suy ra (rong, cao, cot_x[], hang_y[], buoc_x, buoc_y) tu cac the da biet."""
    if not the:
        return None
    w = float(np.median([t["w"] for t in the]))
    h = float(np.median([t["h"] for t in the]))
    cx = _cum([t["x"] for t in the])
    cy = _cum([t["y"] for t in the])
    dx = float(np.median([b - a for a, b in zip(cx, cx[1:])])) if len(cx) > 1 else w + 14
    dy = float(np.median([b - a for a, b in zip(cy, cy[1:])])) if len(cy) > 1 else h + 22
    return {"w": w, "h": h, "cx": cx, "cy": cy, "dx": dx, "dy": dy}


def o_ung_vien(luoi, W, H, da_co, lech_o=14):
    """Cac o luoi chua co the, trong pham vi 2 buoc quanh luoi da biet."""
    cx, cy, dx, dy = luoi["cx"], luoi["cy"], luoi["dx"], luoi["dy"]
    w, h = int(round(luoi["w"])), int(round(luoi["h"]))
    xs = []
    for c in cx:
        for k in (-2, -1, 0, 1, 2):
            xs.append(c + k * dx)
    ys = []
    for c in cy:
        for k in (-2, -1, 0, 1, 2):
            ys.append(c + k * dy)
    xs = sorted({int(round(x)) for x in xs if 0 <= x <= W - w})
    ys = sorted({int(round(y)) for y in ys if 0 <= y <= H - h})
    ra = []
    for y in ys:
        for x in xs:
            if x + w > W or y + h > H:
                continue
            if any(abs(x - t["x"]) <= lech_o and abs(y - t["y"]) <= lech_o
                   and abs(w - t["w"]) <= 0.25 * t["w"] for t in da_co):
                continue
            ra.append({"x": x, "y": y, "w": w, "h": h})
    return ra


# ------------------------------------------------------- do mot o the
def do_o(a, o):
    """Do mot o: tra ve dict {hex, fill, std, nhan, nen_lech} hoac None."""
    H, W = a.shape[:2]
    x, y, w, h = o["x"], o["y"], o["w"], o["h"]
    if x < 0 or y < 0 or x + w > W or y + h > H or w < 40 or h < 40:
        return None
    sub = a[y:y + h, x:x + w]
    # loi the: bo vien 8% de khong dinh bo goc
    iy, ix = max(2, int(h * 0.08)), max(2, int(w * 0.08))
    loi = sub[iy:h - iy, ix:w - ix]
    mau = np.median(loi.reshape(-1, 3), axis=0)
    d = np.abs(sub - mau).max(axis=2)
    mask = d <= TOL_MAU
    # bu 4 goc bo
    fill = float(mask.mean())
    if fill < LAP_DAY:
        goc = 0
        for cx in (0, w - 1):
            for cy in (0, h - 1):
                for k in range(1, 13):
                    gx = min(max(cx + (k if cx == 0 else -k), 0), w - 1)
                    gy = min(max(cy + (k if cy == 0 else -k), 0), h - 1)
                    if not mask[gy, gx]:
                        goc += 1
        fill = (float(mask.sum()) + goc) / float(w * h)
    if fill < LAP_DAY:
        return None
    # phang: std cua phan loi nam trong mask
    px = loi[mask[iy:h - iy, ix:w - ix]]
    if px.size < 300:
        return None
    std = float(px.std(axis=0).max())
    if std > STD_MAX:
        return None
    # ty le thuon
    if not (TY_LE[0] <= h / float(w) <= TY_LE[1]):
        return None
    # dai nhan o day the
    dev = (d > TOL_NHAN).mean(axis=1)          # ty le diem lech theo hang
    y0b, y1b = int(h * 0.70), max(int(h * 0.70) + 2, int(h * 0.98))
    nhan = float(dev[y0b:y1b].max()) if y1b <= h else 0.0
    tren = float(dev[int(h * 0.05):int(h * 0.60)].mean()) if h > 20 else 1.0
    if nhan < 0.05 or tren > 0.03:
        return None
    # mau nen quanh the (vong ngoai 4-10 px, tru vung the)
    m = 10
    ry0, ry1 = max(0, y - m), min(H, y + h + m)
    rx0, rx1 = max(0, x - m), min(W, x + w + m)
    vong = a[ry0:ry1, rx0:rx1]
    vm = np.ones(vong.shape[:2], dtype=bool)
    vm[max(0, y - ry0):max(0, y + h - ry0), max(0, x - rx0):max(0, x + w - rx0)] = False
    if vm.sum() < 50:
        return None
    nen = np.median(vong[vm].reshape(-1, 3), axis=0)
    nen_lech = float(np.abs(nen - mau).max())
    if nen_lech < NEN_LECH:
        return None
    return {"hex": rgb2hex(mau), "rgb": [float(v) for v in mau],
            "fill": round(fill, 3), "std": round(std, 2),
            "nhan": round(nhan, 3), "nen_lech": round(nen_lech, 1)}


# ------------------------------------------------------- quet mot video
def khung_video(vid):
    """Tach khung o FPS vao /tmp, tra ve list (t, mang numpy)."""
    tmp = tempfile.mkdtemp(prefix="sang-", dir="/tmp")
    try:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-nostdin", "-y", "-i",
             os.path.join(VID, vid + ".mp4"), "-vf", "fps=%d" % FPS,
             os.path.join(tmp, "f%05d.png")], check=True, capture_output=True)
        fs = sorted(f for f in os.listdir(tmp) if f.endswith(".png"))
        ra = []
        for f in fs:
            t = (int(f[1:6]) - 1) / float(FPS)
            with Image.open(os.path.join(tmp, f)) as im0:
                im = im0.convert("RGB")
                ra.append((t, np.asarray(im, dtype=np.int16)))
        return ra
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def quet_video(vid, in_chi_tiet=False):
    quet4 = doc_json("quet4.json", [])
    presets = doc_json("presets.json", [])
    the_cua_video = [dict(t) for b in quet4 if b["video_id"] == vid for t in b["the"]]
    bo_cua_video = [b for b in quet4 if b["video_id"] == vid]
    if len(the_cua_video) < 2:
        return []
    luoi = luoi_the(the_cua_video)
    khung = khung_video(vid)
    if not khung:
        return []
    H, W = khung[0][1].shape[:2]
    if in_chi_tiet:
        print("luoi: w=%d h=%d dx=%.1f dy=%.1f cot=%s hang=%s"
              % (luoi["w"], luoi["h"], luoi["dx"], luoi["dy"],
                 [int(c) for c in luoi["cx"]], [int(c) for c in luoi["cy"]]))
    ra = []
    for bo in bo_cua_video:
        # chi loai cac o DA CO THE trong CHINH bo nay: cung mot o luoi co the
        # la the o bo truoc, nhung bo nay the do hien ra muon hon.
        ung = o_ung_vien(luoi, W, H, [t for t in bo["the"] if t.get("x") is not None])
        if in_chi_tiet:
            print("bo%s: %d o thu" % (bo["thu_tu"], len(ung)))
        a, b = float(bo["t_bat_dau"]), float(bo["t_ket_thuc"])
        fs = [(t, arr) for t, arr in khung if a - 1e-6 <= t <= b + 1e-6]
        if len(fs) < 2:
            continue
        for o in ung:
            do = []
            for t, arr in fs:
                d = do_o(arr, o)
                if d:
                    do.append((t, d))
            if len(do) < max(2, int(0.40 * len(fs))):
                continue
            # mau on dinh qua cac khung
            rgbs = np.array([d["rgb"] for _, d in do])
            if float(np.abs(rgbs - np.median(rgbs, axis=0)).max()) > 6:
                continue
            hx = rgb2hex(np.median(rgbs, axis=0))
            mau_pixel = rgb2hex(np.median(rgbs, axis=0))
            ra.append({"video_id": vid, "thu_tu": bo["thu_tu"], "x": o["x"], "y": o["y"],
                       "w": o["w"], "h": o["h"], "hex": hx, "mau_pixel": mau_pixel,
                       "nguon": "pixel", "so_khung": len(do), "so_khung_bo": len(fs),
                       "t_dau": do[0][0], "t_cuoi": do[-1][0],
                       "fill": float(np.median([d["fill"] for _, d in do])),
                       "std": float(np.median([d["std"] for _, d in do])),
                       "nhan": float(np.median([d["nhan"] for _, d in do])),
                       "nen_lech": float(np.median([d["nen_lech"] for _, d in do])),
                       "khung_bang_chung": bo.get("bang_chung")})
            if in_chi_tiet:
                print("  bo%s O MOI (%d,%d,%d,%d) %s fill=%.3f std=%.1f nhan=%.2f nen=%.0f"
                      " thay %d/%d khung (%.2f-%.2f)"
                      % (bo["thu_tu"], o["x"], o["y"], o["w"], o["h"], hx,
                         ra[-1]["fill"], ra[-1]["std"], ra[-1]["nhan"],
                         ra[-1]["nen_lech"], len(do), len(fs),
                         ra[-1]["t_dau"], ra[-1]["t_cuoi"]))
    return ra


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    vid = sys.argv[1]
    ra = quet_video(vid, in_chi_tiet=True)
    print(json.dumps(ra, ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
