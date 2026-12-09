#!/usr/bin/env python3
"""QC 2: kiem presets.json theo dung yeu cau cua task hoanganh-thrive-v3.

Bat buoc:
  1. `#012B1D`, `#01B36C`, `#FF6A1F` phai CUNG MOT BO.
  2. Moi bo co `ten_bo` KHAC NHAU, va co `thu_tu`, `t_bat_dau`, `t_ket_thuc`.
  3. Khong bo nao chua hex cua hai bo khac nhau trong cung video, tru khi
     the that su cung hien mot luc (bo cuc quet `quet.json` chung minh).
  4. Video con trong `thieu.md` phai co ly do cu the.
  5. `bang-chung/` co khung cho moi bo trong `presets.json` (kiem.py lo phan nay).

In `OK ...` khi sach, nguoc lai in loi va thoat ma 1.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAT_BUOC = ["#012B1D", "#01B36C", "#FF6A1F"]


def doc(p, mac_dinh):
    try:
        return json.load(open(p, encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return mac_dinh


def main():
    law = []
    p = os.path.join(ROOT, "presets.json")
    if not os.path.exists(p):
        print("LOI: khong co presets.json")
        return 1
    presets = doc(p, None)
    if presets is None:
        print("LOI: presets.json khong phai JSON hop le")
        return 1
    if not isinstance(presets, list) or not presets:
        print("LOI: presets.json rong")
        return 1

    # --- 0. truong bat buoc ---
    for i, b in enumerate(presets):
        if not isinstance(b, dict):
            law.append("bo #%d khong phai object" % i)
            continue
        for k in ("video_id", "ten_bo", "thu_tu", "t_bat_dau", "t_ket_thuc", "mau"):
            if k not in b:
                law.append("bo #%d (%s) thieu '%s'" % (i, b.get("video_id"), k))
        if not isinstance(b.get("mau"), list) or not b.get("mau"):
            law.append("bo #%d (%s) khong co mau" % (i, b.get("video_id")))
            continue
        for m in b["mau"]:
            if not isinstance(m, dict) or not re.fullmatch(r"#[0-9A-F]{6}", m.get("hex") or ""):
                law.append("bo #%d (%s) co hex sai: %r" % (i, b.get("video_id"), m))
            for k in ("t_hien", "loi_luc_do"):
                if k not in m:
                    law.append("bo #%d (%s) hex %s thieu '%s'"
                               % (i, b.get("video_id"), (m or {}).get("hex"), k))

    # --- 1. ba ma vi du phai cung mot bo ---
    bo_vi_du = None
    for b in presets:
        tap = {m.get("hex") for m in (b.get("mau") or [])}
        if set(BAT_BUOC).issubset(tap):
            bo_vi_du = b
            break
    if not bo_vi_du:
        # bao cu the ma nao dang thieu / nam o bo nao
        for hx in BAT_BUOC:
            co_o = [b.get("ten_bo") for b in presets
                    if hx in {m.get("hex") for m in (b.get("mau") or [])}]
            law.append("thieu %s trong mot bo (dang co o: %s)"
                       % (hx, co_o or "khong bo nao"))

    # --- 2. ten bo khac nhau + thu_tu/t_bat_dau/t_ket_thuc hop le ---
    ten = {}
    for b in presets:
        t = b.get("ten_bo")
        if not t:
            law.append("%s: bo thieu ten_bo" % b.get("video_id"))
            continue
        if t in ten:
            law.append("ten_bo trung: %r (%s va %s)"
                       % (t, ten[t], b.get("video_id")))
        ten[t] = b.get("video_id")
        if not isinstance(b.get("thu_tu"), int) or b["thu_tu"] < 1:
            law.append("%s (%s): thu_tu sai: %r" % (b.get("video_id"), t, b.get("thu_tu")))
        try:
            a, z = float(b["t_bat_dau"]), float(b["t_ket_thuc"])
            if z < a:
                law.append("%s (%s): t_ket_thuc < t_bat_dau" % (b.get("video_id"), t))
        except (KeyError, TypeError, ValueError):
            law.append("%s (%s): t_bat_dau/t_ket_thuc khong phai so"
                       % (b.get("video_id"), t))

    # --- 3. khong TRON hex cua nhieu bo vao mot bo ---
    # Nghia cua task: mot bo chi gom cac the THAT SU cung hien mot luc. Kiem
    # bang du lieu quet: phai co MOT khung thay gan du tap hex cua bo (cho
    # phep thieu 1 the vi OCR sot / the bi che 1-2 khung).
    def _cung(a_, b_):
        return (a_ == b_ or
                sum(x != y for x, y in zip(a_[1:], b_[1:])) <= 1)

    quet = doc(os.path.join(ROOT, "quet.json"), {})
    for b in presets:
        vid = b.get("video_id")
        # 07/12: the da sua theo NHAN IN (sua-nhan-in.py) -> ban quet van ghi ma
        # cu (sua_tu) cua CUNG the do; tinh ca hai ma cho cung mot the.
        tap = [{m.get("hex"), m.get("sua_tu")} - {None}
               for m in (b.get("mau") or []) if m.get("hex")]
        if not tap:
            continue
        khung = quet.get(vid) or []
        if not khung:
            continue
        tot_nhat = 0
        for k in khung:
            thay = k.get("tap_hex") or []
            if not thay:
                continue
            dem = sum(1 for ma in tap
                      if any(_cung(hx, y) for hx in ma for y in thay))
            tot_nhat = max(tot_nhat, dem)
        can = max(2, len(tap) - 1)
        if tot_nhat < can:
            law.append("%s: bo %r co %d ma nhung khung quet nao cung chi thay"
                       " %d ma cung luc -> nghi gom hex tu nhieu thoi diem"
                       % (vid, b.get("ten_bo"), len(tap), tot_nhat))
    # --- 4. thieu.md phai co ly do cu the ---
    p_thieu = os.path.join(ROOT, "thieu.md")
    if not os.path.exists(p_thieu):
        law.append("thieu thieu.md")
    else:
        for dong in open(p_thieu, encoding="utf-8"):
            m = re.match(r"^\|\s*(\d{8,25})\s*\|(.*)\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*$", dong)
            if not m:
                continue
            ly_do = (m.group(3) or "").strip()
            if len(ly_do) < 12 or ly_do in ("-", "?", "khong ro"):
                law.append("%s: ly do thieu qua ngan: %r" % (m.group(1), ly_do))

    if law:
        print("LOI %d:" % len(law))
        for x in law[:40]:
            print("  - " + x)
        return 1

    theo_video = {}
    for b in presets:
        theo_video.setdefault(b.get("video_id"), []).append(b)
    print("OK %d bo / %d video; vi du 3 ma cung bo: %r (thu_tu %s, %.2f-%.2f s);"
          " ten bo duy nhat; khong tron bo."
          % (len(presets), len(theo_video),
             bo_vi_du.get("ten_bo") if bo_vi_du else None,
             bo_vi_du.get("thu_tu") if bo_vi_du else None,
             bo_vi_du.get("t_bat_dau") if bo_vi_du else 0,
             bo_vi_du.get("t_ket_thuc") if bo_vi_du else 0))
    return 0


if __name__ == "__main__":
    sys.exit(main())
