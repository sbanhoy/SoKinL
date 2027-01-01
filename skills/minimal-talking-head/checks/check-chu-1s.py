# -*- coding: utf-8 -*-
"""L9 (anh Long 31/12/2026): mỗi chữ phải hiện trên màn hình ≥ 1 giây.
  python checks/check-chu-1s.py <plan.json> [--giay 1.0]
Đọc plan.json: mỗi chữ hiện từ khung `f` tới lúc khối chữ của nó tắt (`to` của khối; thiếu thì đầu khối kế, rồi cuối cảnh).
Thoát 0 = đạt, 1 = có chữ quá ngắn, 2 = không đọc được hoặc không có chữ nào."""
import argparse
import json
import sys


def chu_hien(plan):
    """→ [(số khung hiện, nhãn cảnh, chữ, khung bắt đầu)]"""
    ra = []
    for s in plan["scenes"]:
        khoi = s.get("blocks") or []
        cuoi = s["from"] + s["dur"]
        for i, b in enumerate(khoi):
            het = b.get("to") or (khoi[i + 1]["from"] if i + 1 < len(khoi) else cuoi)
            het = min(het, cuoi)
            for w in (w for dong in b["lines"] for g in dong["segs"] for w in g["words"]):
                ra.append((het - w["f"], s.get("row", s.get("n")), w["t"], w["f"]))
    return ra


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("plan")
    ap.add_argument("--giay", type=float, default=1.0)
    a = ap.parse_args(argv)
    try:
        with open(a.plan, encoding="utf-8") as f:
            plan = json.load(f)
        fps, chu = plan.get("fps") or 30, chu_hien(plan)
    except (OSError, ValueError, KeyError, TypeError) as ex:
        print("LỖI: không đọc được kế hoạch: %r" % (ex,))
        return 2
    if not chu:
        print("LỖI: kế hoạch không có chữ nào")
        return 2
    ngan = sorted(x for x in chu if x[0] < round(a.giay * fps))
    for d, r, t, f in ngan:
        print("  cảnh %s «%s» khung %d: %.2f s" % (r, t, f, d / fps))
    print("%s L9 chữ hiện ≥ %.1f s | %d chữ, %d quá ngắn, ngắn nhất %.2f s" % ("FAIL" if ngan else "PASS", a.giay, len(chu), len(ngan), min(chu)[0] / fps))
    return 1 if ngan else 0


if __name__ == "__main__":
    sys.exit(main())
