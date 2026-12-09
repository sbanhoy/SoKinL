#!/usr/bin/env python3
"""QC 5 (07/12): vai tro theo luat anh Long — tac gia noi A (nen) -> B (chu) -> C (nhan).

Kiem: moi the co vai_tro; theo thu tu the hien (t_hien) vai tro dung nen, chu, nhan;
moi the co ten tac gia noi (mau_noi du so the, cung thu tu). In do tuong phan
nen/chu (WCAG) de team biet bo nao chu kho doc — chi ghi chu, khong fail.
Chay: python3 tools/kiem-vai-tro.py
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VAI = ["nen", "chu", "nhan"]


def lum(h):
    c = [int(h[k:k + 2], 16) / 255 for k in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def tuong_phan(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def main():
    pre = json.load(open(os.path.join(ROOT, "presets.json"), encoding="utf-8"))
    loi, thap = [], []
    for b in pre:
        the = sorted(b["mau"], key=lambda m: m["t_hien"])
        vai = [m.get("vai_tro") for m in the]
        if vai != VAI[:len(the)]:
            loi.append("%s bo %s: vai tro %s" % (b["video_id"], b["thu_tu"], vai))
        if [m.get("ten_mau") for m in the] != list(b.get("mau_noi") or []) or None in b.get("mau_noi", [None]):
            loi.append("%s bo %s: ten noi %s khong khop the %s"
                       % (b["video_id"], b["thu_tu"], b.get("mau_noi"), [m.get("ten_mau") for m in the]))
        r = tuong_phan(the[0]["hex"], the[1]["hex"])
        if r < 3.0:
            thap.append("%s (%s/%s %.1f)" % (b["ten_bo"], the[0]["hex"], the[1]["hex"], r))
    if loi:
        print("LOI %d:" % len(loi))
        for x in loi:
            print("  - " + x)
        return 1
    print("OK %d bo co vai tro nen/chu/nhan dung thu tu tac gia noi; tuong phan nen/chu < 3:1: %d bo%s"
          % (len(pre), len(thap), (" — " + "; ".join(thap)) if thap else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
