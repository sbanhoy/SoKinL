#!/usr/bin/env python3
"""QC 4 (07/12, chat linh nghiem thu): moi ma trong presets.json phai DUNG NHAN
tac gia in tren the (luat anh Long: lay ma tac gia cong bo tren hinh, khong lay
mau do pixel).

Dap an doc lap: qc-mat/nhan-doc-mat.json — nhan doc bang mat tren anh trung vi
nhieu khung, phong 5-10 lan. Khong dung dau ra cua bo do DSH.
Chay: python3 tools/kiem-nhan-in.py  -> in OK, thoat 0; lech thi thoat 1.
"""
import json
import os
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    dap = json.load(open(os.path.join(ROOT, "qc-mat", "nhan-doc-mat.json"), encoding="utf-8"))
    # dung_ma: the tac gia in nham nhan, anh Long chot dung mau that (07/12)
    can = Counter((x["video_id"], x["thu_tu"], x.get("dung_ma") or x["nhan_in"]) for x in dap["the"])
    pre = json.load(open(os.path.join(ROOT, "presets.json"), encoding="utf-8"))
    co = Counter((b["video_id"], b["thu_tu"], m["hex"]) for b in pre for m in b["mau"])
    loi = []
    for k, n in (can - co).items():
        loi.append("thieu ma in %s bo %s %s (x%d)" % (k[0], k[1], k[2], n))
    for k, n in (co - can).items():
        loi.append("ma KHONG phai nhan in %s bo %s %s (x%d)" % (k[0], k[1], k[2], n))
    nguon = Counter(m.get("nguon") for b in pre for m in b["mau"])
    if nguon.get("pixel"):
        loi.append("con %d the lay ma tu pixel" % nguon["pixel"])
    if loi:
        print("LOI %d:" % len(loi))
        for x in loi:
            print("  - " + x)
        return 1
    print("OK %d the = nhan tac gia in (doc mat); nguon: %s"
          % (sum(co.values()), dict(nguon)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
