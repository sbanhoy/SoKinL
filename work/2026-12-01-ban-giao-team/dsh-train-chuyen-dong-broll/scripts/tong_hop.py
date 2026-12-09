#!/usr/bin/env python3
"""tong_hop.py: gom số đo trong do-duoc/ thành MỘT bảng so sánh (hàng = chỉ số, cột = video + trung vị nhóm).

Đọc <tag>_cat.tsv, <tag>_broll.tsv, <tag>_cd.tsv, <tag>_nhan_hinh.tsv của mọi tag có trong thư mục.
Nhóm: A = P06..P11 (bộ tác giả của skill, Ankush Goyal), Bs = S1 S2 S3 B3 (reel Arthur Brooks có dựng hình).
Không đo lại gì; chỉ đọc file. Ví dụ:
  "$MTH_PY" -I tong_hop.py --do-duoc ../do-duoc --ra ../do-duoc/tong-hop.tsv
"""
import argparse
import glob
import json
import os

import numpy as np

THU_TU = ["v4", "l1v3", "P06", "P07", "P08", "P09", "P10", "P11", "B3", "S1", "S2", "S3", "B5"]
NHOM = {"A_tv": ["P06", "P07", "P08", "P09", "P10", "P11"], "Bs_tv": ["S1", "S2", "S3", "B3"]}


def doc_tom(path):
    out = {}
    if not os.path.exists(path):
        return out
    for line in open(path, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if p[0] == "tom" and len(p) >= 3:
            try:
                out[p[1]] = float(p[2])
            except ValueError:
                pass
    return out


def doc_cd(path_cd, path_nhan):
    out = {}
    if not os.path.exists(path_cd):
        return out
    cs, nh = [], []
    for line in open(path_cd, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if p[0] == "cs":
            cs.append([float(x) if x not in ("nan", "") else np.nan for x in p[1:10]])
        elif p[0] == "nhan":
            r = json.loads(p[2])
            for k, v in r.items():
                if isinstance(v, (int, float)):
                    out[f"cd_{p[1]}_{k}"] = float(v)
    if os.path.exists(path_nhan) and cs:
        for line in open(path_nhan, encoding="utf-8"):
            p = line.rstrip("\n").split("\t")
            if len(p) >= 3 and p[0] != "t0":
                nh.append((float(p[0]), float(p[1]), p[2]))
        C = np.array(cs)
        lab = np.array([next((n for a, b, n in nh if a <= t < b), "?") for t in C[:, 0]])
        for n in ("aroll", "quay-that", "do-hoa"):
            m = lab == n
            if m.sum():
                c = C[m]
                out[f"{n}_zoom_ge1_%"] = round(float((np.abs(c[:, 1]) >= 1.0).mean() * 100), 1)
                out[f"{n}_may_dong_%"] = round(float(((np.abs(c[:, 1]) >= 1.0) | (c[:, 2] >= 1.5)).mean() * 100), 1)
                out[f"{n}_vat_dong_%"] = round(float((c[:, 4] >= 3.0).mean() * 100), 1)
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--do-duoc", required=True)
    ap.add_argument("--ra", required=True)
    a = ap.parse_args()
    tags = [t for t in THU_TU if os.path.exists(os.path.join(a.do_duoc, f"{t}_cat.tsv"))]
    tags += sorted({os.path.basename(p)[:-8] for p in glob.glob(os.path.join(a.do_duoc, "*_cat.tsv"))} - set(tags))
    data = {}
    for t in tags:
        d = {}
        d.update({f"cat_{k}": v for k, v in doc_tom(os.path.join(a.do_duoc, f"{t}_cat.tsv")).items()})
        d.update({f"br_{k}": v for k, v in doc_tom(os.path.join(a.do_duoc, f"{t}_broll.tsv")).items()})
        d.update(doc_cd(os.path.join(a.do_duoc, f"{t}_cd.tsv"), os.path.join(a.do_duoc, f"{t}_nhan_hinh.tsv")))
        data[t] = d
    keys = []
    for t in tags:
        for k in data[t]:
            if k not in keys:
                keys.append(k)
    cols = tags + list(NHOM)
    with open(a.ra, "w", encoding="utf-8") as fh:
        fh.write("chi_so\t" + "\t".join(cols) + "\n")
        for k in keys:
            vals = [data[t].get(k) for t in tags]
            grp = []
            for g, mem in NHOM.items():
                xs = [data[t][k] for t in mem if t in data and k in data[t]]
                grp.append(round(float(np.median(xs)), 2) if xs else None)
            fh.write(k + "\t" + "\t".join("" if v is None else f"{v:g}" for v in vals + grp) + "\n")
    print(f"{a.ra}\t{len(keys)} chỉ số × {len(cols)} cột")


if __name__ == "__main__":
    main()
