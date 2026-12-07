#!/usr/bin/env python3
"""Kiem tra ket qua: doc lap, chay lai duoc, khong phu thuoc thu tu chay.

Yeu cau (theo acceptance cua task):
  - moi id trong ids.txt co video/<id>.mp4 >= 100 KB
  - moi id co loi/<id>.txt va ocr/<id>.json
  - moi id hoac co trong presets.json hoac co dong trong thieu.md
In 'OK n/N' khi sach, nguoc lai liet ke loi va thoat ma 1.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MIN_BYTES = 100 * 1024


def doc_ids():
    p = os.path.join(ROOT, "ids.txt")
    if not os.path.exists(p):
        return []
    return [l.strip() for l in open(p, encoding="utf-8") if l.strip()]


def main():
    ids = doc_ids()
    loi = []
    if not ids:
        print("LOI: ids.txt rong hoac khong ton tai")
        return 1

    p_presets = os.path.join(ROOT, "presets.json")
    if not os.path.exists(p_presets):
        print("LOI: thieu presets.json")
        return 1
    try:
        presets = json.load(open(p_presets, encoding="utf-8"))
    except json.JSONDecodeError as e:
        print("LOI: presets.json khong phai JSON: %s" % e)
        return 1
    co_preset = {p.get("video_id") for p in presets if p.get("mau")}

    p_thieu = os.path.join(ROOT, "thieu.md")
    co_thieu = set()
    if os.path.exists(p_thieu):
        txt = open(p_thieu, encoding="utf-8").read()
        # moi dong cua bang thieu.md bat dau bang `| <id> |`
        for m in re.finditer(r"^\|\s*(\d{8,25})\s*\|", txt, re.M):
            co_thieu.add(m.group(1))

    rong = []
    for vid in ids:
        mp4 = os.path.join(ROOT, "video", vid + ".mp4")
        if not os.path.exists(mp4):
            loi.append("%s: thieu video/%s.mp4" % (vid, vid))
        elif os.path.getsize(mp4) < MIN_BYTES:
            loi.append("%s: video chi %d byte (< 100 KB)" % (vid, os.path.getsize(mp4)))
        p_loi = os.path.join(ROOT, "loi", vid + ".txt")
        p_loi2 = os.path.join(ROOT, "loi2", vid + ".json")
        if not os.path.exists(p_loi):
            loi.append("%s: thieu loi/%s.txt" % (vid, vid))
        elif os.path.getsize(p_loi) == 0:
            # Video khong co track tieng thi loi rong la dung su that, nhung phai
            # co ghi chu giai thich moi duoc chap nhan.
            p_gc = os.path.join(ROOT, "loi", vid + ".ghi-chu.txt")
            if os.path.exists(p_gc) and os.path.getsize(p_gc) > 0:
                rong.append(vid)
            else:
                loi.append("%s: loi/%s.txt rong va khong co ghi-chu.txt" % (vid, vid))
        # Loi co moc TUNG TU (yeu cau moi cua task v3)
        if not os.path.exists(p_loi2) or os.path.getsize(p_loi2) < 40:
            loi.append("%s: thieu loi2/%s.json (loi co moc tung tu)" % (vid, vid))
        else:
            try:
                d2 = json.load(open(p_loi2, encoding="utf-8"))
                if not isinstance(d2.get("segments"), list):
                    loi.append("%s: loi2/%s.json khong co segments" % (vid, vid))
            except json.JSONDecodeError:
                loi.append("%s: loi2/%s.json hong" % (vid, vid))
        p_ocr = os.path.join(ROOT, "ocr", vid + ".json")
        if not os.path.exists(p_ocr) or os.path.getsize(p_ocr) == 0:
            loi.append("%s: thieu hoac rong ocr/%s.json" % (vid, vid))
        if vid not in co_preset and vid not in co_thieu:
            loi.append("%s: khong co trong presets.json lan thieu.md" % vid)

    # bang-chung/ phai co khung cho MOI bo trong presets.json
    thieu_bc = 0
    for p in presets:
        vid = p.get("video_id")
        tt = p.get("thu_tu")
        if tt is None:
            continue
        d = os.path.join(ROOT, "bang-chung", vid)
        if not os.path.isdir(d):
            loi.append("%s: thieu bang-chung/ cho bo thu_tu %s" % (vid, tt))
            thieu_bc += 1
            continue
        if not any(f.startswith("bo%s-" % tt) for f in os.listdir(d)):
            loi.append("%s: bang-chung/ khong co khung bo%s" % (vid, tt))
            thieu_bc += 1

    if loi:
        print("LOI %d/%d:" % (len(set(l.split(':')[0] for l in loi)), len(ids)))
        for l in loi:
            print("  " + l)
        return 1

    so_mau = sum(len(p["mau"]) for p in presets)
    the_video = {p["video_id"] for p in presets}
    print("OK %d/%d (presets %d bo tren %d video / %d mau; thieu %d video;"
          " loi rong %d; bang chung %d bo)"
          % (len(ids), len(ids), len(presets), len(the_video), so_mau,
             len(co_thieu), len(rong), len(presets) - thieu_bc))
    return 0


if __name__ == "__main__":
    sys.exit(main())
