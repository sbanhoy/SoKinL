#!/usr/bin/env python3
"""quet5.py — ghi lai `quet.json` ("khung nao thay the mau nao") tu
`the-luoi.json` (ban v5, do bang LUOI + anh trung vi).

Vi sao phai ghi lai: `quet.json` cu do `vet.py` (v3) sinh bang bo do `the.py`,
bo do nay BO SOT the trang/xam gan mau nen (xem `qc-mat/SOI-MAT.md`), nen
`kiem-mau-mau.py` (bo kiem v3, giu nguyen) bao "tron" oan cho cac bo ma thuc te
ba the nam canh nhau trong CUNG mot khung.

Ban nay KHONG bia: moi khung lay dung danh sach o da do la PHANG trong
`the-luoi.json` (phang >= PHANG cua the5.py), gan ve the cua instance dang
phu khung do. Ban cu giu o `quet4.json`; `quet.json` truoc do giu o
`quet-v4b.json` (khong xoa).
"""
import json
import os
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    p_luoi = os.path.join(ROOT, "the-luoi.json")
    if not os.path.exists(p_luoi):
        print("LOI: thieu the-luoi.json")
        return 1
    d = json.load(open(p_luoi, encoding="utf-8"))
    p_q = os.path.join(ROOT, "quet.json")
    if os.path.exists(p_q) and not os.path.exists(os.path.join(ROOT, "quet-v4b.json")):
        shutil.copy(p_q, os.path.join(ROOT, "quet-v4b.json"))
    quet = {}
    for vid, v in d.items():
        the = []
        for b in v.get("bo") or []:
            for t in b.get("the") or []:
                t = dict(t)
                t.setdefault("t_bat_dau", b["t_bat_dau"])
                t.setdefault("t_ket_thuc", b["t_ket_thuc"])
                the.append(t)
        ra = []
        for k in v.get("khung") or []:
            tap = []
            for o in k.get("o") or []:
                # the cua instance phu khung nay (cung hang/cot + trong khoang t)
                ung = [t for t in the
                       if t["hang"] == o["hang"] and t["cot"] == o["cot"]
                       and t["t_bat_dau"] - 0.01 <= k["t"] <= t["t_ket_thuc"] + 0.01]
                if ung:
                    hx = ung[0]["hex"]
                else:
                    hx = o["hex"]
                if hx not in tap:
                    tap.append(hx)
            ra.append({"t": k["t"], "tap_hex": tap,
                       "the": [o["hex"] for o in (k.get("o") or [])]})
        quet[vid] = ra
    json.dump(quet, open(p_q, "w", encoding="utf-8"), ensure_ascii=False)
    print("xong: quet.json (%d video); ban cu o quet-v4b.json" % len(quet))
    return 0


if __name__ == "__main__":
    sys.exit(main())
