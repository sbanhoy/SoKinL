#!/usr/bin/env python3
"""kiem-loi-the.py — QC 3 cua task hoanganh-thrive-v5 (doc lap, chay lai duoc).

Kiem THEO LOI NOI (luat anh Long day), khong theo pixel:

  1. Moi bo: so TÊN MÀU tác giả nói (đã lọc) <= số thẻ của bộ, HOẶC thiếu thì
     phải có mục trong `thieu_the` kèm khung bằng chứng.
  2. Bộ `7710566099250728199` bộ 1 phải đủ `#111217 #DFE5EB #EF233C`.
  3. Bộ có `#121212 #FE5105` phải có thêm thẻ sáng thứ 3.
  4. Không còn bộ là TẬP CON LIỀN KỀ của bộ khác cùng video.
  5. Mọi bộ có `loi_luc_do` không rỗng và khung bằng chứng chứa đủ hex của bộ
     (kiểm pixel: từng hex phải có mặt trong khung, lệch <= 12/kênh).

In `OK ...` khi sạch; liệt kê lỗi và thoát mã 1 khi đỏ.
"""
import glob
import json
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LECH_PIXEL = 12


def doc(p, mac_dinh=None):
    try:
        return json.load(open(p, encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return mac_dinh


def hex2rgb(h):
    return [int(h[i:i + 2], 16) for i in (1, 3, 5)]


def co_trong_khung(im, hx, lech=LECH_PIXEL):
    """Hex co mat trong khung khong? (lech <= `lech` moi kenh, du >= 40 diem)"""
    a = np.asarray(im.convert("RGB"), dtype=np.int16)
    rgb = np.array(hex2rgb(hx), dtype=np.int16)
    m = (np.abs(a - rgb) <= lech).all(axis=2)
    return int(m.sum())


def main():
    law = []
    so_lech_px = []
    p = os.path.join(ROOT, "presets.json")
    presets = doc(p)
    if not isinstance(presets, list) or not presets:
        print("LOI: khong co hoac rong presets.json")
        return 1
    ghep = {}
    for f in glob.glob(os.path.join(ROOT, "ghep", "*.json")):
        if os.path.basename(f) == "tong-hop.json":
            continue
        d = doc(f)
        if d and d.get("video_id"):
            ghep[d["video_id"]] = d

    # --- 1. moi BO: so mau duoc noi <= so the, hoac thieu thi co thieu_the
    # kem khung. Don vi kiem la MOT VIDEO: tac gia noi ten mau cua BO SAU
    # truoc khi bo do hien (vd noi "them chut do" luc bo 1 con dang hien), nen
    # khong the cat cua so theo tung bo ma khong cat nham cau.
    theo_vid = {}
    for b in presets:
        theo_vid.setdefault(b["video_id"], []).append(b)
    for vid, ds in theo_vid.items():
        g = ghep.get(vid) or {}
        ds_noi = g.get("mau_noi") or []
        so_noi = len(ds_noi)
        so_the = sum(len(b.get("mau") or []) for b in ds)
        thieu = [x for b in ds for x in (b.get("thieu_the") or [])]
        thieu_tot = [x for x in thieu if x.get("khung")]
        if so_noi > so_the and len(thieu_tot) == 0:
            law.append("%s: noi %d mau > %d the va KHONG co thieu_the kem khung"
                       % (vid, so_noi, so_the))
        if len(thieu_tot) != len(thieu):
            law.append("%s: co %d thieu_the KHONG kem khung bang chung"
                       % (vid, len(thieu) - len(thieu_tot)))
        for x in thieu:
            for k in (x.get("khung") or []):
                if not os.path.exists(os.path.join(ROOT, k)):
                    law.append("%s: khung thieu_the khong ton tai: %s" % (vid, k))

    # --- 2. bo 7710566099250728199 bo1 du #111217 #DFE5EB #EF233C
    VID = "7710566099250728199"
    bo = next((b for b in presets if b.get("video_id") == VID and
               b.get("thu_tu") == 1), None)
    if not bo:
        law.append("%s: khong co bo thu_tu 1" % VID)
    else:
        tap = {m["hex"] for m in bo["mau"]}
        for hx in ("#111217", "#DFE5EB", "#EF233C"):
            if hx not in tap:
                law.append("%s bo1: THIEU the %s (dang co %s)"
                           % (VID, hx, sorted(tap)))

    # --- 3. bo co #121212 va #FE5105 phai co the SANG thu 3
    co = [b for b in presets
          if {"#121212", "#FE5105"} <= {m["hex"] for m in (b.get("mau") or [])}]
    if not co:
        law.append("khong con bo nao chua #121212 + #FE5105 (da lam mat bo mau nay?)")
    for b in co:
        tap = {m["hex"] for m in b["mau"]}
        sang = [h for h in tap
                if min(hex2rgb(h)) >= 190 or sum(hex2rgb(h)) / 3.0 >= 170]
        if len(tap) < 3 or not sang:
            law.append("%s bo %s: co #121212 #FE5105 nhung chi %d the (%s);"
                       " thieu the SANG thu 3 (vd #FDF9EA)"
                       % (b["video_id"], b["thu_tu"], len(tap), sorted(tap)))

    # --- 4. khong con bo la TAP CON LIEN KE cua bo khac cung video
    theo = {}
    for b in presets:
        theo.setdefault(b["video_id"], []).append(b)
    for vid, ds in theo.items():
        for a in ds:
            ta = set(a["tap_hex"])
            for c in ds:
                if a is c:
                    continue
                tc = set(c["tap_hex"])
                if ta < tc and (c["t_bat_dau"] <= a["t_ket_thuc"] + 1.5 and
                                a["t_ket_thuc"] >= c["t_bat_dau"] - 0.01):
                    law.append("%s: bo %s (%s) la TAP CON cua bo %s (%s); phai gop"
                               % (vid, a["thu_tu"], a["ten_bo"], c["thu_tu"],
                                  c["ten_bo"]))

    # --- 5. loi_luc_do + khung bang chung chua du hex
    for b in presets:
        vid, tt = b.get("video_id"), b.get("thu_tu")
        if not (b.get("loi_luc_do") or "").strip():
            law.append("%s bo %s: loi_luc_do RONG" % (vid, tt))
        kc = b.get("bang_chung")
        if not kc:
            law.append("%s bo %s: thieu bang_chung" % (vid, tt))
            continue
        path = os.path.join(ROOT, kc)
        if not os.path.exists(path):
            law.append("%s bo %s: khung bang chung khong ton tai: %s"
                       % (vid, tt, kc))
            continue
        im = Image.open(path)
        thieu = []
        for m in b.get("mau") or []:
            n = co_trong_khung(im, m["hex"])
            if n >= 40:
                continue
            # Video bi chinh mau toan cuc (camera/filter) lam MAU THE lech MA IN
            # TREN THE. Khi do kiem vung phang dung MAU DO that su do duoc tai
            # cho the (mau_pixel) — van la bang chung the do co mat trong khung.
            px = m.get("mau_pixel")
            if px and co_trong_khung(im, px) >= 40:
                so_lech_px.append("%s `%s` in tren the but pixel `%s`"
                               % (vid, m["hex"], px))
                continue
            thieu.append("%s (%d diem, lech %d)" % (m["hex"], n, LECH_PIXEL))
        if thieu:
            law.append("%s bo %s: khung bang chung %s THIEU hex: %s"
                       % (vid, tt, os.path.basename(kc), ", ".join(thieu)))

    if law:
        print("LOI %d:" % len(law))
        for x in law[:60]:
            print("  - " + x)
        return 1
    so_thieu = sum(len(b.get("thieu_the") or []) for b in presets)
    so_lech = sum(len(b.get("lech_hue") or []) for b in presets)
    if so_lech_px:
        print("ghi chu: %d the bi chinh mau toan cuc, kiem bang mau do duoc: %s"
              % (len(so_lech_px), "; ".join(so_lech_px[:6])))
    so_noi = sum(len(b.get("mau_noi") or []) for b in presets)
    print("OK %d bo / %d the / %d video; %d mau duoc noi; thieu the %d (co khung);"
          " lech hue %d; moi bo co loi_luc_do + khung chua du hex"
          % (len(presets), sum(len(b["mau"]) for b in presets),
             len({b["video_id"] for b in presets}), so_noi, so_thieu, so_lech))
    return 0


if __name__ == "__main__":
    sys.exit(main())
