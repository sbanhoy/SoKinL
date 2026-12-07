#!/usr/bin/env python3
"""quet4.py — dem SO THE cua tung bo mau bang PIXEL (khong phu thuoc OCR), va
doc hex tung the bang nhan4.

Voi moi bo trong presets.json (co t_bat_dau..t_ket_thuc):
  1. cat khung 4 fps trong khoang do (ffmpeg), giai nen ra /tmp;
  2. moi khung: tim the mau bang pixel (the.tim_the), gom cum (the.gom_cum);
  3. `so_the` = so the lon nhat cung thuoc MOT cum trong mot khung
     (dung nghia "so the phang nhin thay nhieu nhat cung luc");
  4. moi vi tri the: gop cac khung, dung anh TRUNG VI theo thoi gian de OCR
     (nhan 11 px chi doc duoc khi nhieu duoc lam sach), roi nhan4.doc_the;
  5. giu khung co nhieu the nhat lam bang chung.

Ghi quet4.json + bang-chung/<video>/bo<n>-t<t>.png; xoa khung tam ngay sau
moi bo (dọn cuốn chiếu).

  python3 tools/quet4.py             # moi bo trong presets.json
  python3 tools/quet4.py <video_id>  # chi mot video
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from collections import defaultdict

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import the4 as TH4        # noqa: E402

import nhan4              # noqa: E402

VID = os.path.join(ROOT, "video")
BC = os.path.join(ROOT, "bang-chung")
FPS = 4
DUNG_LUONG_TOI_THIEU = 4 * 1024 ** 3   # GB -> nhu v3: dung khi o < 4 GB


def con_cho():
    s = shutil.disk_usage(ROOT)
    return s.free >= DUNG_LUONG_TOI_THIEU, s.free / 1024 ** 3


def cat(vid, a, b, outdir):
    dai = max(0.3, b - a)
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-nostdin", "-y", "-ss", "%.3f" % a,
         "-t", "%.3f" % dai, "-i", os.path.join(VID, vid + ".mp4"),
         "-vf", "fps=%d" % FPS, os.path.join(outdir, "f%04d.png")],
        capture_output=True, text=True)
    fs = sorted(f for f in os.listdir(outdir) if f.endswith(".png"))
    if r.returncode != 0 and not fs:
        raise RuntimeError("ffmpeg: %s" % (r.stderr or "")[-200:])
    return fs


def khop(a, b):
    """Cung mot the qua cac khung: tam lech it, hoac chong nhau dang ke.

    Khong dung `x/y/w/h` tuyet doi: the mau in bang ti le khung hinh, video
    co luc bi crop/nhay 1-2 px nen cung mot the co the lech 10-15 px va rong
    hep hon vai phan tram.
    """
    ax, ay = a["x"] + a["w"] / 2.0, a["y"] + a["h"] / 2.0
    bx, by = b["x"] + b["w"] / 2.0, b["y"] + b["h"] / 2.0
    if abs(ax - bx) <= 0.16 * max(a["w"], b["w"]) and \
            abs(ay - by) <= 0.16 * max(a["h"], b["h"]):
        return True
    x0 = max(a["x"], b["x"])
    y0 = max(a["y"], b["y"])
    x1 = min(a["x"] + a["w"], b["x"] + b["w"])
    y1 = min(a["y"] + a["h"], b["y"] + b["h"])
    if x1 <= x0 or y1 <= y0:
        return False
    gian = (x1 - x0) * (y1 - y0)
    hop = a["w"] * a["h"] + b["w"] * b["h"] - gian
    return hop > 0 and gian / float(hop) >= 0.30


def quet_bo(p, chi_tiet=False):
    vid = p["video_id"]
    a, b = float(p["t_bat_dau"]), float(p["t_ket_thuc"])
    tmp = tempfile.mkdtemp(prefix="q4-", dir="/tmp")
    try:
        fs = cat(vid, a, b, tmp)
        khung = []          # (ten, [the])
        for f in fs:
            im = Image.open(os.path.join(tmp, f)).convert("RGB")
            arr = np.asarray(im, dtype=np.int16)
            so, cum, the = TH4.dem(im)
            khung.append({"f": f, "the": the, "cum": [cum] if cum else [],
                          "so": so})
        so_the = max([k["so"] for k in khung] or [0])
        rong_khung = Image.open(os.path.join(tmp, fs[0])).width if fs else 720
        # vi tri the: CHI lay the thuoc CUM LON NHAT cua khung (cum = cac the
        # cung kieu nam canh nhau). Nho vay do vat hinh chu nhat phang trong
        # canh (tu ke, man hinh, cua) khong bi tinh la the mau.
        vi_tri = []          # list dict {x,y,w,h, crops:[(f,arr)]}
        for k in khung:
            if not k["cum"]:
                continue
            for c in k["cum"][0]:
                if c["w"] < 0.06 * rong_khung:
                    continue
                for v in vi_tri:
                    if khop(v, c):
                        v["n"] += 1
                        v["crops"].append((k["f"], c))
                        break
                else:
                    vi_tri.append({"x": c["x"], "y": c["y"], "w": c["w"],
                                   "h": c["h"], "n": 1,
                                   "crops": [(k["f"], c)]})
        # chi giu the xuat hien >= 2 khung (the mau that dung yen vai giay)
        vi_tri = [v for v in vi_tri if v["n"] >= 2]
        vi_tri.sort(key=lambda v: (v["y"] // (v["h"] // 2 or 1), v["x"]))
        ra_the = []
        for v in vi_tri:
            crops = []
            for f, c in v["crops"]:
                arr = np.asarray(Image.open(os.path.join(tmp, f)).convert("RGB"))
                crops.append(arr[c["y"]:c["y"] + c["h"], c["x"]:c["x"] + c["w"]])
            med = None
            if len(crops) >= 2:
                mh = min(c.shape[0] for c in crops)
                mw = min(c.shape[1] for c in crops)
                stack = np.stack([c[:mh, :mw] for c in crops]).astype(np.float32)
                med = Image.fromarray(np.median(stack, axis=0).astype(np.uint8))
            im0 = Image.open(os.path.join(tmp, v["crops"][-1][0])).convert("RGB")
            t = {"x": v["x"], "y": v["y"], "w": v["w"], "h": v["h"],
                 "hex": v["crops"][-1][1]["hex"]}
            r = nhan4.doc_the(im0, t, anh_trung_vi=med)
            r.update({"x": v["x"], "y": v["y"], "w": v["w"], "h": v["h"],
                      "so_khung": v["n"]})
            ra_the.append(r)
        # khung bang chung: khung co nhieu the nhat, va co con tro? giu khung dau
        tot = max(khung, key=lambda k: (k["so"], -fs.index(k["f"])))
        os.makedirs(os.path.join(BC, vid), exist_ok=True)
        ten_bc = "bo%s-t%06.2f.png" % (p["thu_tu"], a)
        shutil.copy(os.path.join(tmp, tot["f"]), os.path.join(BC, vid, ten_bc))
        return {"video_id": vid, "thu_tu": p["thu_tu"], "t_bat_dau": a,
                "t_ket_thuc": b, "so_khung": len(fs), "so_the": so_the,
                "the": ra_the, "bang_chung": "bang-chung/%s/%s" % (vid, ten_bc)}
    finally:
        for f in os.listdir(tmp):
            os.unlink(os.path.join(tmp, f))
        os.rmdir(tmp)


def main():
    loc = sys.argv[1] if len(sys.argv) > 1 else None
    presets = json.load(open(os.path.join(ROOT, "presets.json"), encoding="utf-8"))
    presets.sort(key=lambda p: (p["video_id"], p["thu_tu"]))
    ra = []
    p_ra = os.path.join(ROOT, "quet4.json")
    if os.path.exists(p_ra) and loc is None:
        ra = json.load(open(p_ra, encoding="utf-8"))
    da = {(x["video_id"], x["thu_tu"]) for x in ra}
    for p in presets:
        if loc and p["video_id"] != loc:
            continue
        if (p["video_id"], p["thu_tu"]) in da:
            continue
        du, gb = con_cho()
        if not du:
            sys.stderr.write("DUNG: o con %.1f GB < 4 GB\n" % gb)
            break
        try:
            r = quet_bo(p)
        except Exception as e:
            print("%s bo%s LOI: %s" % (p["video_id"], p["thu_tu"], e), flush=True)
            continue
        ra.append(r)
        json.dump(ra, open(p_ra, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("%s bo%-2s so_the=%d doc=%d/%d  %s" % (
            p["video_id"], p["thu_tu"], r["so_the"],
            sum(1 for t in r["the"] if t["nguon"] == "ocr"), len(r["the"]),
            " ".join(t["hex"] for t in r["the"])), flush=True)
    print("TONG %d bo" % len(ra))
    return 0


if __name__ == "__main__":
    sys.exit(main())
