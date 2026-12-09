#!/usr/bin/env python3
"""Xuat PRESETS.md, presets.css, thieu.md, loi/TONG.md tu presets.json/thieu.json.

Tach rieng khoi mau.py de chay lai phan trinh bay ma khong phai OCR lai.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def doc_json(ten, mac_dinh):
    p = os.path.join(ROOT, ten)
    if not os.path.exists(p):
        return mac_dinh
    return json.load(open(p, encoding="utf-8"))


def slug(s, dai=28):
    s = s.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:dai].strip("-")


def viet_presets_md(presets):
    dong = ["# Preset phoi mau — @hoanganh_thrive", "",
            "Moi dong la mot bo mau doc tu khung hinh video (ma hex in tren the mau trong video).",
            "`tin cay` = diem 0..1 = 0.55 + 0.25*(so khung lap lai) + 0.20*(do lap day o mau).",
            "Mau chi duoc ghi khi tim thay O MAU THAT trong khung va lech <= 12 moi kenh so voi ma OCR doc.", "",
            "| # | Video | Tieu de | Mau | Tin cay |",
            "|---|---|---|---|---|"]
    for i, p in enumerate(presets, 1):
        mau = " ".join(
            ("%s `%s`" % (m["vai_tro"], m["hex"]) if m.get("vai_tro") else "`%s`" % m["hex"])
            for m in p["mau"])
        td = (p.get("tieu_de") or "").replace("|", "/")[:64]
        if p.get("ten_bo"):
            td = "%s (%s)" % (td, p["ten_bo"])
        dong.append("| %d | [%s](https://www.tiktok.com/@hoanganh_thrive/video/%s) | %s | %s | %.2f |"
                    % (i, p["video_id"], p["video_id"], td, mau, p.get("do_tin_cay") or 0))
    dong += ["", "Tong: **%d bo** / %d video co ma." % (len(presets), len(presets))]
    return "\n".join(dong) + "\n"


def viet_css(presets):
    ra = ["/* presets.css — bien mau doc tu video @hoanganh_thrive.",
          "   Sinh tu presets.json; ten bien: --hoanganh-<id>-<vai-tro>. */", ":root {"]
    for p in presets:
        vid = p["video_id"]
        dem = {}
        for m in p["mau"]:
            vt = m.get("vai_tro") or "mau"
            dem[vt] = dem.get(vt, 0) + 1
            ten = vt if dem[vt] == 1 else "%s-%d" % (vt, dem[vt])
            ra.append("  --hoanganh-%s-%s: %s;" % (vid, ten, m["hex"]))
    ra.append("}")
    return "\n".join(ra) + "\n"


def viet_thieu_md(thieu):
    dong = ["# Video khong tim ra ma mau", "",
            "Moi dong: video, ly do, 3 khung tieu bieu de xem thu cong.",
            "Duong dan khung tinh tu thu muc goc cua task.", "",
            "| Video | Tieu de | Ly do | 3 khung |",
            "|---|---|---|---|"]
    for t in thieu:
        td = (t.get("tieu_de") or "").replace("|", "/")[:52]
        khung = "<br>".join("`%s`" % k for k in t.get("khung", []))
        dong.append("| %s | %s | %s | %s |" % (t["video_id"], td, t.get("ly_do", ""), khung))
    dong += ["", "Tong: **%d video** khong co ma mau doc duoc." % len(thieu)]
    return "\n".join(dong) + "\n"


def viet_tong(ids, presets, thieu, meta):
    theo = {p["video_id"]: p for p in presets}
    thieu_theo = {t["video_id"]: t for t in thieu}
    dong = ["# Tong hop loi noi — @hoanganh_thrive", "",
            "%d video. Moi muc: id, tieu de, ngay, loi (tu loi/<id>.txt)." % len(ids), ""]
    for i, vid in enumerate(ids, 1):
        loi = ""
        p = os.path.join(ROOT, "loi", vid + ".txt")
        if os.path.exists(p):
            loi = open(p, encoding="utf-8").read().strip()
        m = meta.get(vid, {})
        dong += ["## %d. %s" % (i, vid), "",
                 "- Tieu de: %s" % (m.get("tieu_de") or "(khong co)"),
                 "- Ngay: %s · Thoi luong: %s s" % (m.get("ngay", "?"), m.get("giay", "?")),
                 "- Mau: %s" % ("co trong presets.json" if vid in theo
                                else "khong doc duoc (xem thieu.md: %s)" % thieu_theo.get(vid, {}).get("ly_do", "")),
                 "", "> " + (loi.replace("\n", " ") if loi else "(khong co loi)"), ""]
    return "\n".join(dong) + "\n"


def main():
    ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt"), encoding="utf-8") if l.strip()]
    meta = {}
    mp = os.path.join(ROOT, "meta.tsv")
    if os.path.exists(mp):
        for line in open(mp, encoding="utf-8"):
            p = line.rstrip("\n").split("\t")
            if len(p) >= 4:
                meta[p[0]] = {"tieu_de": p[1], "ngay": p[2], "giay": p[3]}
    presets = doc_json("presets.json", [])
    thieu = doc_json("thieu.json", [])
    open(os.path.join(ROOT, "PRESETS.md"), "w", encoding="utf-8").write(viet_presets_md(presets))
    open(os.path.join(ROOT, "presets.css"), "w", encoding="utf-8").write(viet_css(presets))
    open(os.path.join(ROOT, "thieu.md"), "w", encoding="utf-8").write(viet_thieu_md(thieu))
    open(os.path.join(ROOT, "loi", "TONG.md"), "w", encoding="utf-8").write(
        viet_tong(ids, presets, thieu, meta))
    print("xuat xong: PRESETS.md (%d) presets.css thieu.md (%d) loi/TONG.md (%d)"
          % (len(presets), len(thieu), len(ids)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
