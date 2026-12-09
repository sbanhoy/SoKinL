#!/usr/bin/env python3
"""nhan.py: tạo file NHÃN đoạn (TSV t0 t1 nhan ma) cho do_cat.py, do_chuyen_dong.py, do_broll.py.

Không đo gì; chỉ đổi nguồn nhãn về một dạng chung. Nhãn: aroll, broll, anh, fs, trans, ? (chưa biết).
Ba nguồn:
  --manifest scene_manifest.json         nhãn do người dựng KHAI (mã cảnh Remotion: HOOK/BODY/SPK/BR1..4/IMG/FS/TRANS)
  --index index.json --ma P07 --dai 46.87 nhãn của bộ Inspiration Guide (235 animation), khoảng trống = '?'
  --mat VIDEO --cat cat.tsv              nhãn THẬT theo hình: mỗi khối của do_cat.py lấy 3 khung, có mặt người
                                          rộng ≥ --mat-rong (mặc định 12 % bề ngang) ở ≥ 2/3 khung → aroll, không → khac
Lưu ý: nhãn khai (--manifest) có thể sai sự thật (vd cảnh khai BR1 nhưng vẫn là A-roll). Muốn biết hình thật
thì dùng --mat, hoặc do_broll.py (cột 'mat_lon').

Ví dụ:
  "$MTH_PY" -I nhan.py --manifest work/remotion/scene_manifest.json --ra do-duoc/v4_nhan.tsv
  "$MTH_PY" -I nhan.py --index "Inspiration Guide/index.json" --ma P07 --dai 46.87 --ra do-duoc/P07_nhan.tsv
  "$MTH_PY" -I nhan.py --mat reel.mp4 --cat do-duoc/reel_cat.tsv --ra do-duoc/reel_nhan.tsv
"""
import argparse
import json
import subprocess
import sys

import numpy as np

MA = {"HOOK": "aroll", "BODY": "aroll", "SPK": "aroll", "BR1": "broll", "BR2": "broll", "BR3": "broll",
      "BR4": "broll", "IMG1": "anh", "IMG2": "anh", "FS1": "fs", "FS2": "fs", "FS3": "fs", "FS4": "fs",
      "TRANS": "trans"}


def tu_manifest(path):
    j = json.load(open(path, encoding="utf-8"))
    rows = []
    for s in j["scenes"]:
        code = s.get("code", "?")
        rows.append((s["t0_ms"] / 1000.0, s["t1_ms"] / 1000.0, MA.get(code, "?"), f"{s.get('id', '')}:{code}"))
    return rows


def tu_index(path, ma, dai):
    items = [x for x in json.load(open(path, encoding="utf-8")) if x.get("video") == ma]
    items.sort(key=lambda x: x["t0"])
    rows, t = [], 0.0
    for x in items:
        cat = x["cat"].split("-", 1)[1] if "-" in x["cat"] else x["cat"]
        lab = MA.get(cat, "?")
        st = str(x.get("src_type", ""))
        if cat == "TRANS" and "trên A-roll" in st:
            lab = "aroll"
        if x["t0"] > t + 0.05:
            rows.append((t, x["t0"], "?", "khoang-trong"))
        a = max(t, x["t0"])
        if x["t1"] > a:
            rows.append((a, x["t1"], lab, f"{x['id']}:{cat}"))
            t = x["t1"]
    if dai and dai > t + 0.05:
        rows.append((t, dai, "?", "khoang-trong"))
    return rows


def khung_luc(video, t, rong=360):
    cmd = ["ffmpeg", "-v", "error", "-nostdin", "-ss", f"{t:.3f}", "-i", video, "-frames:v", "1",
           "-vf", f"scale={rong}:-2:flags=area,format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    h = len(raw) // rong
    return np.frombuffer(raw[: h * rong], np.uint8).reshape(h, rong) if h else None


def casc_mat():
    """B0d: frontal (cũ) + profileface cho cả hai phía (ảnh gốc = mặt quay phải, ảnh lật = quay trái).
    Giữ nguyên scaleFactor/minNeighbors/minSize của bản cũ; không có minSize trên nên không bỏ gì."""
    import cv2
    goc = cv2.data.haarcascades
    return [(cv2.CascadeClassifier(goc + "haarcascade_frontalface_default.xml"), False),
            (cv2.CascadeClassifier(goc + "haarcascade_profileface.xml"), True)]


def co_mat(g, casc_list, mat_rong, min_neighbors=5):
    import cv2
    m = int(g.shape[1] * mat_rong)
    for c, lat in casc_list:
        for img in ((g, cv2.flip(g, 1)) if lat else (g,)):
            fc = c.detectMultiScale(img, scaleFactor=1.1, minNeighbors=min_neighbors, minSize=(m, m))
            if len(fc):
                return True
    return False


def tu_mat(video, cat_tsv, mat_rong):
    casc_list = casc_mat()
    rows = []
    for line in open(cat_tsv, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if not p or p[0] != "khoi":
            continue
        t0, t1 = float(p[2]), float(p[3])
        co = 0
        for f in (0.25, 0.5, 0.75):
            g = khung_luc(video, t0 + f * (t1 - t0))
            if g is None:
                continue
            if co_mat(g, casc_list, mat_rong, 5):
                co += 1
        rows.append((t0, t1, "aroll" if co >= 2 else "khac", f"khoi{p[1]}:mat{co}/3"))
    return rows


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--manifest")
    ap.add_argument("--index")
    ap.add_argument("--ma", help="mã video trong index.json, vd P07")
    ap.add_argument("--dai", type=float, default=None, help="độ dài video (s) để lấp khoảng cuối")
    ap.add_argument("--mat", help="video để gắn nhãn theo mặt người")
    ap.add_argument("--cat", help="TSV của do_cat.py (dùng với --mat)")
    ap.add_argument("--mat-rong", type=float, default=0.12, help="mặt rộng tối thiểu, tỉ lệ bề ngang khung")
    ap.add_argument("--ra", required=True)
    a = ap.parse_args()
    if a.manifest:
        rows = tu_manifest(a.manifest)
    elif a.index and a.ma:
        rows = tu_index(a.index, a.ma, a.dai)
    elif a.mat and a.cat:
        rows = tu_mat(a.mat, a.cat, a.mat_rong)
    else:
        ap.error("cần --manifest, hoặc --index + --ma, hoặc --mat + --cat")
    with open(a.ra, "w", encoding="utf-8") as fh:
        fh.write("t0\tt1\tnhan\tma\n")
        for r in rows:
            fh.write(f"{r[0]:.3f}\t{r[1]:.3f}\t{r[2]}\t{r[3]}\n")
    tong = {}
    for r in rows:
        tong[r[2]] = tong.get(r[2], 0.0) + r[1] - r[0]
    T = sum(tong.values()) or 1.0
    for k, v in sorted(tong.items()):
        print(f"{k}\t{v:.2f}\ts\t{100 * v / T:.1f}\t%")
    print(f"so_doan\t{len(rows)}", file=sys.stderr)


if __name__ == "__main__":
    main()
