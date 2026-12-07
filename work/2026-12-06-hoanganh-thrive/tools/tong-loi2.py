#!/usr/bin/env python3
"""Gop loi2/<id>.json thanh loi2/TONG.md: moi video mot muc, loi kem [mm:ss].

Moc tinh theo giay bat dau cua TUNG CAU (whisper segment), khong phai theo tu,
de doc duoc nhu van ban.
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOI2 = os.path.join(ROOT, "loi2")


def mmss(s):
    s = int(max(0, round(s)))
    return "%02d:%02d" % (s // 60, s % 60)


def main():
    ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt"), encoding="utf-8")
           if l.strip()]
    meta = {}
    for line in open(os.path.join(ROOT, "meta.tsv"), encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) >= 4:
            meta[p[0]] = {"tieu_de": p[1], "ngay": p[2], "giay": p[3]}
    presets = json.load(open(os.path.join(ROOT, "presets.json"), encoding="utf-8"))
    co_bo = {}
    for b in presets:
        co_bo.setdefault(b["video_id"], []).append(b["ten_bo"])

    dong = ["# Tổng hợp lời nói — @hoanganh_thrive", "",
            "Mỗi video một mục. Lời chép có mốc `[mm:ss]` theo TỪNG CÂU",
            "(whisper `medium`, `--word_timestamps True`, chạy CPU).",
            "Mốc giây của từng từ nằm trong `loi2/<id>.json`.", ""]
    for i, vid in enumerate(ids, 1):
        m = meta.get(vid, {})
        dong += ["## %d. %s" % (i, vid), "",
                 "- Tiêu đề: %s" % (m.get("tieu_de") or "(không có)"),
                 "- Ngày: %s · Dài: %s s" % (m.get("ngay", "?"), m.get("giay", "?")),
                 "- Bộ màu: %s" % (", ".join(co_bo.get(vid) or ["(không đọc được mã nào)"]))]
        p = os.path.join(LOI2, vid + ".json")
        if not os.path.exists(p):
            dong += ["- Lời: (chưa chép)", ""]
            continue
        d = json.load(open(p, encoding="utf-8"))
        if d.get("ghi_chu"):
            dong += ["- Ghi chú: %s" % d["ghi_chu"], ""]
            continue
        segs = d.get("segments") or []
        dong += ["- Số câu: %d · Số từ: %d" % (d.get("so_cau", 0), d.get("so_tu", 0)), ""]
        for s in segs:
            cau = (s.get("cau") or "").strip()
            if cau:
                dong.append("[%s] %s  " % (mmss(s.get("s") or 0), cau))
        dong.append("")
    open(os.path.join(LOI2, "TONG.md"), "w", encoding="utf-8").write("\n".join(dong) + "\n")
    print("xong loi2/TONG.md: %d video" % len(ids))
    return 0


if __name__ == "__main__":
    sys.exit(main())
