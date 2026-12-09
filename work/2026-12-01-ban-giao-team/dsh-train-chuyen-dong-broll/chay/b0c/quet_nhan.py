#!/usr/bin/env python3
"""quet_nhan.py: quét nhãn HÌNH THẬT của ứng viên lưới mới (B0c) bằng chính công cụ B0b.

Gọi do_cat.py + do_broll.py của ../..//scripts (không sửa script, không đoán):
  cat  -> nhan-do/raw/<tag>_cat.tsv
  broll-> nhan-do/raw/<tag>_broll.tsv  và  nhan-do/raw/<tag>_nhan.tsv (t0 t1 nhan ma)

NHÃN NÀY CHỈ ĐỂ CHỌN ĐOẠN VÀ ĐỂ CHẠY THỬ SCRIPT, KHÔNG phải đáp án của bài B0c
(đáp án thật là người soi bằng mắt, ghi ở dap-an-mat/<lưới>.tsv).

Chạy:  source ~/mth-env/env.sh && "$MTH_PY" -I quet_nhan.py --ref 03,08,13 [--v4]
"""
import argparse
import os
import subprocess
import sys

D = os.path.dirname(os.path.abspath(__file__))
S = os.path.abspath(os.path.join(D, "..", "..", "scripts"))
RAW = os.path.join(D, "nhan-do", "raw")
REF_DIR = os.path.abspath(os.path.join(D, "..", "..", "..", "..", "..",
                                       "skills", "minimal-talking-head", "Reference folder"))
LUOT3 = os.path.abspath(os.path.join(D, "..", "..", "..", "..", "..",
                                     "work", "2026-11-30-mth-luot3-kin", "output"))


def chay(video, tag):
    os.makedirs(RAW, exist_ok=True)
    cat = os.path.join(RAW, f"{tag}_cat.tsv")
    bro = os.path.join(RAW, f"{tag}_broll.tsv")
    nhan = os.path.join(RAW, f"{tag}_nhan.tsv")
    for cmd in (
        [sys.executable, "-I", os.path.join(S, "do_cat.py"), "--video", video, "--ra", cat],
        [sys.executable, "-I", os.path.join(S, "do_broll.py"), "--video", video, "--cat", cat,
         "--ra", bro, "--ra-nhan", nhan],
    ):
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode != 0:
            print(f"LOI {tag}: {r.stderr.strip()[:200]}", file=sys.stderr)
            return None
    return nhan


def tom(nhan):
    rows = []
    for line in open(nhan, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) >= 3 and p[0] != "t0":
            rows.append((float(p[0]), float(p[1]), p[2]))
    if not rows:
        return 0, 0, 0.0
    dai = rows[-1][1]
    n_noi = sum(b - a for a, b, l in rows if l == "aroll")
    n_kh = sum(b - a for a, b, l in rows if l != "aroll")
    return n_noi, n_kh, dai


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ref", default="", help="danh sách số ref, vd 03,08,13")
    ap.add_argument("--luot3", default="", help="danh sách bản lượt 3, vd v1,v2,v3,v4")
    a = ap.parse_args()
    viec = []
    for x in [y.strip() for y in a.ref.split(",") if y.strip()]:
        viec.append((f"ref_{x}", os.path.join(REF_DIR, f"ref_{x}.mp4")))
    for x in [y.strip() for y in a.luot3.split(",") if y.strip()]:
        viec.append((x, os.path.join(LUOT3, f"final_master_1080x1920.{x}.mp4")))
    if not viec:
        print("không có việc nào", file=sys.stderr)
        return 2
    for tag, video in viec:
        if not os.path.exists(video):
            print(f"THIEU {video}", file=sys.stderr)
            continue
        nhan = chay(video, tag)
        if not nhan:
            continue
        noi, kh, dai = tom(nhan)
        print(f"{tag}\tdai={dai:.1f}s\tnguoi-noi={noi:.1f}s ({100 * noi / dai:.0f}%)\t"
              f"khac={kh:.1f}s ({100 * kh / dai:.0f}%)\t{nhan}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
