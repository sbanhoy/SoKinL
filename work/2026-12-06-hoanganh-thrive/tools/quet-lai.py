#!/usr/bin/env python3
"""quet-lai.py — quet lai `quet.json` (ban ghi "khung nao thay the mau nao")
bang bo do the cua v4.

Vi sao: `kiem-mau-mau.py` (bo kiem v3, giu nguyen) dung `quet.json` de chung
minh mot bo khong gom hex tu nhieu thoi diem. `quet.json` cu do `vet.py` (v3)
ghi, trong do `tap_hex` la ma DOC TU NHAN bang OCR cua ban v3 — da sai o mot
so the (vd the vang in `#C6FF01` bi doc thanh `#E0F354`, the do `#F02B0B` thanh
`#83F080`), nen khi `presets.json` da sua dung ma thi bo kiem bao "tron" du
thuc te ba the do nam canh nhau trong CUNG mot khung.

Ban nay quet lai toan bo 15 video o 4 fps:
  - tim the mau bang hinh hoc + mau phang (`the4.dem`);
  - moi the tim duoc gan ve MOT O THE da biet cua video do (`quet4.json`:
    toa do + ma in tren the) theo IoU; nho vay `tap_hex` la MA IN TREN THE
    chu khong phai mau trung vi bi nhieu camera;
  - the khong khop o nao (boi canh moi) thi gan theo mau gan nhat trong tap
    ma cua video (lech <= 45/kenh), khong bia ma moi.

Ghi `quet.json`; ban cu giu o `quet-v3.json` (khong xoa).
Chay: python3 tools/quet-lai.py [video_id]
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import the4            # noqa: E402

VID = os.path.join(ROOT, "video")
FPS = 4
DUNG_LUONG_TOI_THIEU = 4 * 1024 ** 3
TOL_MA = 45


def doc_json(ten, mac_dinh):
    p = os.path.join(ROOT, ten)
    if not os.path.exists(p):
        return mac_dinh
    return json.load(open(p, encoding="utf-8"))


def lech(a, b):
    return max(abs(int(a[i:i + 2], 16) - int(b[i:i + 2], 16)) for i in (1, 3, 5))


def iou(a, b):
    x0 = max(a["x"], b["x"])
    y0 = max(a["y"], b["y"])
    x1 = min(a["x"] + a["w"], b["x"] + b["w"])
    y1 = min(a["y"] + a["h"], b["y"] + b["h"])
    if x1 <= x0 or y1 <= y0:
        return 0.0
    gian = (x1 - x0) * (y1 - y0)
    hop = a["w"] * a["h"] + b["w"] * b["h"] - gian
    return gian / float(hop) if hop > 0 else 0.0


def o_the(vid, quet4, giay):
    """O the cua video ma tai thoi diem `giay` dang trong khung."""
    ra = []
    for b in quet4:
        if b["video_id"] != vid:
            continue
        if b["t_bat_dau"] - 0.5 <= giay <= b["t_ket_thuc"] + 0.5:
            for t in b["the"]:
                if t.get("x") is None:
                    continue
                ra.append({"x": t["x"], "y": t["y"], "w": t["w"], "h": t["h"],
                           "hex": t["hex"]})
    return ra


def quet_video(vid, quet4, ma_cua_video):
    tmp = tempfile.mkdtemp(prefix="ql-", dir="/tmp")
    try:
        r = subprocess.run(
            ["ffmpeg", "-v", "error", "-nostdin", "-y", "-i",
             os.path.join(VID, vid + ".mp4"), "-vf", "fps=%d" % FPS,
             os.path.join(tmp, "f%05d.png")],
            capture_output=True, text=True)
        fs = sorted(f for f in os.listdir(tmp) if f.endswith(".png"))
        if r.returncode != 0 and not fs:
            raise RuntimeError("ffmpeg: %s" % (r.stderr or "")[-200:])
        ra = []
        for f in fs:
            t = (int(f[1:6]) - 1) / float(FPS)
            im = Image.open(os.path.join(tmp, f)).convert("RGB")
            so, cum, the = the4.dem(im)
            o = o_the(vid, quet4, t) or o_the(vid, quet4, 0)
            tap = []
            for c in (cum or []):
                tot = max(o, key=lambda k: iou(c, k)) if o else None
                if tot is not None and iou(c, tot) >= 0.30:
                    hx = tot["hex"]
                else:
                    # o the moi (boi canh chua quet): lay ma gan nhat trong
                    # tap ma video nay, KHONG bia ma
                    gan = sorted((lech(c["hex"], m), m) for m in ma_cua_video)
                    if not gan or gan[0][0] > TOL_MA:
                        continue
                    hx = gan[0][1]
                if hx not in tap:
                    tap.append(hx)
            ra.append({"t": round(t, 2), "tap_hex": tap,
                       "the": [c["hex"] for c in (cum or [])]})
        return ra
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    chi = sys.argv[1] if len(sys.argv) > 1 else None
    quet4 = doc_json("quet4.json", [])
    presets = doc_json("presets.json", [])
    if not quet4 or not presets:
        print("LOI: thieu quet4.json hoac presets.json")
        return 1
    st = shutil.disk_usage(ROOT)
    if st.free < DUNG_LUONG_TOI_THIEU:
        print("DUNG: chi con %.1f GB (< 4 GB)" % (st.free / 1024 ** 3))
        return 2

    cu_p = os.path.join(ROOT, "quet.json")
    cu_b = os.path.join(ROOT, "quet-v3.json")
    if os.path.exists(cu_p) and not os.path.exists(cu_b):
        shutil.copy(cu_p, cu_b)
    quet = doc_json("quet-v3.json", {})

    vids = sorted({b["video_id"] for b in presets})
    if chi:
        vids = [v for v in vids if v == chi]
    for i, vid in enumerate(vids, 1):
        ma_cua_video = sorted({t["hex"] for b in quet4 if b["video_id"] == vid
                               for t in b["the"]},
                              key=lambda s: s) + sorted({m["hex"] for b in presets
                                                         if b["video_id"] == vid
                                                         for m in b["mau"]})
        ma_cua_video = list(dict.fromkeys(ma_cua_video))
        ra = quet_video(vid, quet4, ma_cua_video)
        quet[vid] = ra
        json.dump(quet, open(cu_p, "w", encoding="utf-8"), ensure_ascii=False)
        so = sum(1 for k in ra if k["tap_hex"])
        print("[%d/%d] %s: %d khung (%d khung thay the)"
              % (i, len(vids), vid, len(ra), so), flush=True)
    print("xong: quet.json (%d video); ban cu o quet-v3.json" % len(quet))
    return 0


if __name__ == "__main__":
    sys.exit(main())
