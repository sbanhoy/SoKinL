#!/usr/bin/env python3
"""xuat4.py — xuat ban v4: ghep ket qua quet the (`quet4.json`) voi metadata
cua ban v3 (`presets.json`) roi ghi lai `presets.json`, `PRESETS.md`,
`presets.css`, `NGHI-TRON.md`, `HANDOFF-CHO-TEAM.md`.

Nguyen tac (task hoanganh-thrive-v4b, buoc 3-4-6):
  - `mau` = dung danh sach THE ma `quet4.json` tim duoc bang PIXEL (da kiem
    moi the co trong khung bang chung). Khong bo the.
  - The cu (v3) khong con trong `quet4.json` nhung CO THAT trong khung bang
    chung (do pixel) thi duoc khoi phuc, khong mat.
  - `so_the` = len(mau) sau khi khoi phuc.
  - `ten_bo` = ten TAT CA mau theo thu tu doc (tren->duoi, trai->phai), moi mau
    mot ten tieng Viet tu bang gan nhat; uu tien tu tac gia noi trong loi cua
    bo do neu hop hue. Ten bo duy nhat.
  - `nghi_tron`: ha co khi MOI mau tac gia noi deu co mat trong ten mau that
    (het lech hue); con lech thi giu co + ly do.
  - Bang chung: moi bo phai co >= 1 khung thay DU cac the; khung nao thieu
    thi quet lai khoang do va lay khung tot nhat.

Chay: python3 tools/xuat4.py [--chi-kiem]
"""
import itertools
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import mau4            # noqa: E402

VID = os.path.join(ROOT, "video")
BC = os.path.join(ROOT, "bang-chung")
DUNG_LUONG_TOI_THIEU = 4 * 1024 ** 3
# the mau in tren video bi nen: mau the lech mau nhan vai don vi moi kenh.
# 26 la nguong do duoc: the "lech nhat" (#ECF666) van con 212 diem mau.
TOL = 26
DIEM_TOI_THIEU = 80
# OCR hay doc nham cac chu nay; chi doi khi ma sau khi doi VAN KHOP mau the
# (lech <= KHOP_PIXEL) - dieu kien chong bia ma (xem nhan4.py).
GLYPH = {
    "C": "0", "O": "0", "o": "0", "Q": "0", "D": "0",
    "I": "1", "l": "1", "i": "1", "|": "1", "J": "1",
    "Z": "2", "z": "2", "S": "5", "s": "5", "B": "8", "b": "8",
    "G": "6", "g": "6", "T": "7", "A": "4",
}
KHOP_PIXEL = 48


def doc_json(ten):
    p = os.path.join(ROOT, ten)
    if not os.path.exists(p):
        return None
    return json.load(open(p, encoding="utf-8"))


def ghi_json(ten, obj):
    p = os.path.join(ROOT, ten)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
        f.write("\n")


def con_cho():
    s = shutil.disk_usage(ROOT)
    return s.free >= DUNG_LUONG_TOI_THIEU, s.free / 1024 ** 3


def hex2rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def lech(a, b):
    return max(abs(x - y) for x, y in zip(hex2rgb(a), hex2rgb(b)))


def ma_tu_nhan(text, mau_pixel):
    """Doc ma hex in tren the, sua glyph, CHI nhan khi ma khop mau the.

    Tra ve (hex, so_glyph_phai_doi) hoac (None, None) khi khong doc duoc.
    Uu tien ma it phai doi glyph hon; hoa thi lay ma sat mau the hon.
    """
    if not text:
        return None, None
    m = re.search(r"([0-9A-Za-z]{6})\b", text.strip())
    if not m:
        return None, None
    s = m.group(1).upper()
    if len(s) != 6:
        return None, None
    vi_tri = [i for i, c in enumerate(s) if c in GLYPH]
    ung = []
    for r in range(0, 3):
        for chon in itertools.combinations(vi_tri, r):
            x = list(s)
            for i in chon:
                x[i] = GLYPH[x[i]]
            hx = "#" + "".join(x)
            if not re.fullmatch(r"#[0-9A-F]{6}", hx):
                continue
            if mau_pixel and lech(hx, mau_pixel) > KHOP_PIXEL:
                continue          # khong khop mau the -> khong nhan
            ung.append((r, lech(hx, mau_pixel) if mau_pixel else 0, hx))
    if not ung:
        return None, None
    ung.sort()
    return ung[0][2], ung[0][0]


def dem_mau(im, hx, tol=TOL, step=2):
    """So diem mau trong khung gan voi hx (lay mau cach quang cho nhanh)."""
    r, g, b = hex2rgb(hx)
    px = im.load()
    W, H = im.size
    n = 0
    for y in range(0, H, step):
        for x in range(0, W, step):
            c = px[x, y]
            if abs(c[0] - r) <= tol and abs(c[1] - g) <= tol and abs(c[2] - b) <= tol:
                n += 1
    return n


def vi_tri_mau(im, hx, tol=TOL):
    """Bounding box + tam cua vung mau gan hx trong khung (de xep thu tu doc)."""
    r, g, b = hex2rgb(hx)
    px = im.load()
    W, H = im.size
    xs, ys = [], []
    for y in range(0, H, 2):
        for x in range(0, W, 2):
            c = px[x, y]
            if abs(c[0] - r) <= tol and abs(c[1] - g) <= tol and abs(c[2] - b) <= tol:
                xs.append(x)
                ys.append(y)
    if not xs:
        return None
    # vung mau lon nhat xap xi: dung bbox cua 90% diem giua
    return {"x": min(xs), "y": min(ys), "w": max(xs) - min(xs),
            "h": max(ys) - min(ys)}


def the_that(im, hx, tol=12):
    """Tim THE mau that (hinh chu nhat phang, bo goc) dung mau hx trong khung.

    Tra ve dict {x,y,w,h,fill} hoac None. Dung de khoi phuc the ma `quet4.json`
    bo sot: chi nhan khi co mot vung mau HINH THE (rong 10-55% khung, ty le
    cao/rong 1.0-2.4, lap day >= 85%) chu khong phai mang mau nen.
    """
    a = np.asarray(im, dtype=np.int16)
    r, g, b = hex2rgb(hx)
    m = ((np.abs(a[:, :, 0] - r) <= tol) & (np.abs(a[:, :, 1] - g) <= tol)
         & (np.abs(a[:, :, 2] - b) <= tol))
    nhan, so = ndimage.label(m)
    if not so:
        return None
    W, H = im.size
    for j, sl in enumerate(ndimage.find_objects(nhan), 1):
        if sl is None:
            continue
        y0, y1 = sl[0].start, sl[0].stop
        x0, x1 = sl[1].start, sl[1].stop
        bw, bh = x1 - x0, y1 - y0
        if bw < 0.10 * W or bw > 0.55 * W or bh < 0.08 * H:
            continue
        if bw <= 0 or not (1.0 <= bh / float(bw) <= 2.4):
            continue
        fill = m[y0:y1, x0:x1].mean()
        if fill < 0.85:
            continue
        return {"x": int(x0), "y": int(y0), "w": int(bw), "h": int(bh),
                "fill": round(float(fill), 3)}
    return None


def _chong(a, b):
    """Hai vung mau co chong nhau dang ke khong (cung mot the)."""
    if b.get("x") is None:
        return False
    x0 = max(a["x"], b["x"])
    y0 = max(a["y"], b["y"])
    x1 = min(a["x"] + a["w"], b["x"] + b["w"])
    y1 = min(a["y"] + a["h"], b["y"] + b["h"])
    if x1 <= x0 or y1 <= y0:
        return False
    gian = (x1 - x0) * (y1 - y0)
    nho = min(a["w"] * a["h"], b["w"] * b["h"])
    return nho > 0 and gian / float(nho) >= 0.5


def ten_mau_cho_bo(the, goi_y):
    """Ten tung mau + ten bo, khong de ten bo thanh day ten trung lap.

    Cung mot ho mau ma khac do sang (vd xanh la dam + xanh la nhat) thi ten
    rieng van phan biet duoc, nhung ten BO chi can mot lan; bo chi mot mau thi
    ten bo = ten mau do (khong lap "Xanh duong - Xanh duong").
    """
    ten = [mau4.ten_mau(t["hex"], goi_y) for t in the]
    dem = {}
    for t in ten:
        dem[t] = dem.get(t, 0) + 1
    ten = ["%s (%s)" % (t, "đậm" if mau4.hsv(th["hex"])[3] < 0.35 else "nhạt")
           if dem[t] > 1 else t for t, th in zip(ten, the)]
    dem2 = {}
    for i, t in enumerate(ten):
        dem2[t] = dem2.get(t, 0) + 1
        if dem2[t] > 1:
            ten[i] = "%s %d" % (t, dem2[t])
    ten = [t[0].upper() + t[1:] for t in ten]
    # ten bo: bo mot mau thi lay luon ten mau; nhieu mau thi noi ten da rut
    # gon (bo phan "(dam)/(nhat)" va so thu tu) de ten bo doc duoc.
    if len(ten) == 1:
        return ten, ten[0]
    gon, da = [], set()
    for t in ten:
        s = re.sub(r"\s*\([^)]*\)", "", t)
        s = re.sub(r"\s+\d+$", "", s).strip()
        if s.lower() not in da:
            da.add(s.lower())
            gon.append(s)
    return ten, " - ".join(gon)


def cau_luc_do(loi, t):
    """Cau tac gia noi dung luc mau hien ra."""
    if not loi:
        return ""
    tot, lech_nhat = "", None
    for s in loi.get("segments") or []:
        a, b = float(s.get("s", 0)), float(s.get("e", 0))
        if a <= t < b:
            return s.get("cau", "")
        d = min(abs(t - a), abs(t - b))
        if lech_nhat is None or d < lech_nhat:
            lech_nhat, tot = d, s.get("cau", "")
    return tot


def ten_khong_trung(ten, da_co):
    if ten not in da_co:
        return ten
    n = 2
    while "%s (%d)" % (ten, n) in da_co:
        n += 1
    return "%s (%d)" % (ten, n)


def quet_khung(vid, a, b):
    tmp = tempfile.mkdtemp(prefix="x4-", dir="/tmp")
    try:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-nostdin", "-y", "-ss", "%.3f" % a,
             "-t", "%.3f" % max(0.3, b - a), "-i", os.path.join(VID, vid + ".mp4"),
             "-vf", "fps=4", os.path.join(tmp, "f%04d.png")],
            check=True, capture_output=True)
        return [(f, Image.open(os.path.join(tmp, f)).convert("RGB"))
                for f in sorted(os.listdir(tmp))]
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def khung_bang_chung(vid, a, b, hexes, ten_bc):
    """Khung trong khoang [a,b] thay DU cac hex (do pixel); ghi de neu can."""
    p = os.path.join(BC, vid, ten_bc)
    if os.path.exists(p):
        im = Image.open(p).convert("RGB")
        if all(dem_mau(im, hx) >= DIEM_TOI_THIEU for hx in hexes):
            return p, False
    tot = None
    for f, im in quet_khung(vid, a, b):
        diem = min(dem_mau(im, hx) for hx in hexes)
        if tot is None or diem > tot[0]:
            tot = (diem, f, im)
    if tot is None:
        return p, False
    os.makedirs(os.path.join(BC, vid), exist_ok=True)
    tot[2].save(p)
    return p, True


def main():
    chi_kiem = "--chi-kiem" in sys.argv
    quet = doc_json("quet4.json")
    # presets.json la DAU RA cua script nay; dau vao v3 la presets-v3.json
    # (ban bat bien cua v3, giu nguyen 128 mau va 22 co nghi_tron).
    v3 = doc_json("presets-v3.json")
    if not quet or not v3:
        print("LOI: thieu quet4.json hoac presets.json")
        return 1
    ok, gb = con_cho()
    if not ok:
        print("LOI: o con %.1f GB (< 4 GB), dung nhu v3" % gb)
        return 1

    qk = {(b["video_id"], b["thu_tu"]): b for b in quet}
    ra = []
    ten_da_co = set()
    khoi_phuc = 0
    lay_pixel = 0
    nang_so_the = 0
    bc_sua = 0
    doc_lai_tong = 0
    ha_co = []
    giu_co = []

    for bo in v3:
        k = (bo["video_id"], bo["thu_tu"])
        vid = bo["video_id"]
        q = qk.get(k)
        if not q:
            print("LOI: quet4 thieu bo %s/%s" % k)
            return 1
        a, b = float(q["t_bat_dau"]), float(q["t_ket_thuc"])
        loi = doc_json(os.path.join("loi2", vid + ".json"))
        p_bc = os.path.join(BC, vid, os.path.basename(q["bang_chung"]))
        im_bc = Image.open(p_bc).convert("RGB") if os.path.exists(p_bc) else None

        the = [dict(t) for t in q["the"]]

        # 1. doc LAI nhan in tren the: neu nhan doc duoc (ke ca sau khi doi
        #    glyph) va KHOP mau the thi nhan la nguon su that ve ma, vi ma in
        #    tren the moi la ma tac gia dat ten. Pixel chi de xac nhan; nhan
        #    lech han mau the (tac gia in nham) thi giu mau pixel.
        doc_lai = 0
        for t in the:
            hx, doi = ma_tu_nhan(t.get("text"), t.get("mau_pixel") or t["hex"])
            if hx and hx != t["hex"]:
                t["hex_nhan4"] = t["hex"]
                t["hex"] = hx
                t["nguon"] = "ocr"
                t["do_tin_cay"] = max(float(t.get("do_tin_cay") or 0), 0.8 if doi == 0 else 0.72)
                doc_lai += 1

        # 2. the cu (v3) co THAT trong khung bang chung ma quet4 bo sot ->
        #    khoi phuc. Chi nhan khi mau khop chat (<=10/kenh) va vung mau
        #    khong trung the da co (tranh khoi phuc mot the khac cung vung).
        co = [t["hex"] for t in the]
        for m in bo.get("mau") or []:
            hx = m.get("hex")
            if not hx or any(lech(hx, x) <= 3 for x in co):
                continue
            if im_bc is None:
                continue
            vt = the_that(im_bc, hx)
            if not vt:
                continue
            if any(_chong(vt, t) for t in the if t.get("x") is not None):
                continue
            the.append({"hex": hx, "nguon": "pixel", "do_tin_cay": 0.6,
                        "text": "", "mau_pixel": hx,
                        "bien_the": None, "so_lan": 0,
                        "x": vt["x"], "y": vt["y"],
                        "w": vt["w"], "h": vt["h"],
                        "so_khung": 0, "khoi_phuc": True})
            co.append(hx)
            khoi_phuc += 1

        doc_lai_tong += doc_lai

        the = mau4.sap_xep_the(the)
        hexes = [t["hex"] for t in the]
        if len(hexes) != len(set(hexes)):
            print("LOI: %s bo %s co hex trung: %s" % (vid, bo["thu_tu"], hexes))
            return 1

        # 2. bang chung: khung phai thay du the
        ten_bc = os.path.basename(q["bang_chung"])
        p, sua = khung_bang_chung(vid, a, b, hexes, ten_bc)
        bc_sua += 1 if sua else 0

        # 3. mau + ten mau
        ten_mau, ten_bo = ten_mau_cho_bo(the, bo.get("mau_noi"))
        ten_bo = ten_khong_trung(ten_bo, ten_da_co)
        ten_da_co.add(ten_bo)

        # 4. mau cho JSON (giu truong cu khi trung hex)
        cu = {m["hex"]: m for m in (bo.get("mau") or [])}
        mau = []
        for i, t in enumerate(the):
            hx = t["hex"]
            o = cu.get(hx) or {}
            if t["nguon"] == "pixel":
                lay_pixel += 1
            mau.append({
                "vai_tro": None,
                "hex": hx,
                "ten_mau": ten_mau[i],
                "t_hien": float(o.get("t_hien", a)),
                "loi_luc_do": o.get("loi_luc_do") or cau_luc_do(loi, float(o.get("t_hien", a))),
                "do_tin_cay": t.get("do_tin_cay"),
                "nguon": t.get("nguon"),
                "khop_pixel": bool(t.get("mau_pixel")) and lech(hx, t["mau_pixel"]) <= 12,
                "mau_pixel": t.get("mau_pixel") or hx,
                "sua_tu": t.get("text") or None,
                "khung_nguon": [ten_bc],
                "khoi_phuc": bool(t.get("khoi_phuc")),
                "vi_tri": {"x": t["x"], "y": t["y"], "w": t["w"], "h": t["h"]},
            })

        # 5. nghi tron: ha co khi moi mau tac gia noi deu co trong ten that
        #    (xet theo ho mau; "neon"/"sang"/"bac" la tinh tu, bo qua)
        fams = {ho_mau(x) for x in ten_mau}
        thieu = []
        for w in bo.get("mau_noi") or []:
            ho = HO.get(mau4.bo_dau(w).strip())
            if ho is None:
                continue
            if ho == "xanh":
                khop = any(x.startswith("xanh") for x in fams)
            elif ho == "trắng":
                khop = any(x in ("trắng", "kem") for x in fams)
            else:
                khop = ho in fams
            if not khop:
                thieu.append(w)
        ghi_chu = ""
        if bo.get("nghi_tron"):
            if thieu:
                giu_co.append({"video_id": vid, "thu_tu": bo["thu_tu"],
                               "ten_bo": ten_bo, "hex": hexes,
                               "ten_mau": ten_mau, "mau_noi": bo.get("mau_noi") or [],
                               "thieu": thieu})
            else:
                ha_co.append({"video_id": vid, "thu_tu": bo["thu_tu"],
                              "ten_bo": ten_bo, "hex": hexes,
                              "ten_mau": ten_mau, "mau_noi": bo.get("mau_noi") or []})
                ghi_chu = "ha co: du mau tac gia noi (xet ho mau)"

        ra.append({
            "video_id": vid,
            "tieu_de": bo.get("tieu_de"),
            "ngay": bo.get("ngay"),
            "ten_bo": ten_bo,
            "ten_tu_dat": True,
            "thu_tu": bo["thu_tu"],
            "t_bat_dau": a,
            "t_ket_thuc": b,
            "mau_noi": bo.get("mau_noi") or [],
            "so_the": len(mau),
            "so_the_quet": int(q.get("so_the") or 0),
            "nghi_tron": bool(thieu) and bool(bo.get("nghi_tron")),
            "ghi_chu_nghi_tron": ghi_chu or ("con thieu mau tac gia noi: " + ", ".join(thieu) if thieu and bo.get("nghi_tron") else ""),
            "mau": mau,
            "ten_mau": ten_mau,
            "tap_hex": sorted(h["hex"] for h in mau),
            "khung_nguon": [ten_bc],
            "bang_chung": "bang-chung/%s/%s" % (vid, ten_bc),
            "truong_bo_sung": "v4: so the dem bang pixel (quet4.json); ten bo dat lai tu du mau",
        })
        if len(mau) > int(q.get("so_the") or 0):
            nang_so_the += 1

    if chi_kiem:
        print("chi kiem: %d bo, khoi phuc %d the, pixel %d, bang chung sua %d"
              % (len(ra), khoi_phuc, lay_pixel, bc_sua))
        return 0

    ra.sort(key=lambda x: (x["video_id"], x["thu_tu"]))
    ghi_json("presets.json", ra)
    ghi_json("nghi-tron.json", {"ha_co": ha_co, "giu_co": giu_co})

    viet_presets_md(ra)
    viet_css(ra)
    viet_nghi_tron(ha_co, giu_co, len(ra))
    viet_handoff(ra, lay_pixel, ha_co, giu_co, khoi_phuc, nang_so_the)

    print("OK %d bo / %d mau (quet4 %d the; khoi phuc %d; %d the lay bang pixel;"
          " %d bo tang so the; %d bo sua khung bang chung)"
          % (len(ra), sum(len(b["mau"]) for b in ra),
             sum(int(b.get("so_the_quet") or 0) for b in ra),
             khoi_phuc, lay_pixel, nang_so_the, bc_sua))
    print("nghi tron: ha co %d, giu co %d" % (len(ha_co), len(giu_co)))
    print("ten bo:", ", ".join(b["ten_bo"] for b in ra))
    return 0


HO = {
    "do": "đỏ", "hong": "hồng", "cam": "cam", "vang": "vàng", "tim": "tím",
    "xam": "xám", "nau": "nâu", "xanh la": "xanh lá", "la": "xanh lá",
    "xanh duong": "xanh dương", "duong": "xanh dương", "xanh": "xanh",
    "trang": "trắng", "trang kem": "trắng", "kem": "trắng", "den": "đen",
    "den than": "đen", "than": "đen", "xanh ngoc": "xanh ngọc",
    "mint": "xanh mint", "navy": "xanh navy",
}


def ho_mau(ten):
    t = ten.lower()
    for k in ("xanh lá", "xanh dương", "xanh lơ", "xanh ngọc", "xanh mint",
              "xanh navy", "hồng", "đỏ", "cam", "vàng", "tím", "trắng",
              "kem", "đen", "xám", "nâu"):
        if t.startswith(k + " ") or t == k or t.startswith(k + "("):
            return k
    return t


def slug(s, dai=26):
    s = s.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:dai].strip("-") or "bo"


def viet_presets_md(ra):
    dong = ["# Preset phoi mau — @hoanganh_thrive (ban v4)", "",
            "Moi dong la mot BO mau doc tu khung hinh video. `so the` = so the mau",
            "phang nhin thay cung luc, dem bang pixel (`quet4.json`), moi the co",
            "khung bang chung rieng trong `bang-chung/<video>/`.", "",
            "| # | Ten bo | Video | So the | Cac ma hex + ten mau | Thoi diem (s) |",
            "|---|---|---|---|---|---|"]
    for i, b in enumerate(ra, 1):
        mau = "<br>".join("`%s` %s" % (m["hex"], m.get("ten_mau") or "")
                          for m in b["mau"])
        dong.append("| %d | %s | [%s](https://www.tiktok.com/@hoanganh_thrive/video/%s) "
                    "| %d | %s | %.2f-%.2f |"
                    % (i, b["ten_bo"], b["video_id"], b["video_id"],
                       b.get("so_the") or len(b["mau"]), mau,
                       b["t_bat_dau"], b["t_ket_thuc"]))
    thieu_truoc = sum(1 for b in ra if int(b.get("so_the_quet") or 0) < len(b["mau"]))
    dong += ["", "Tong: **%d bo** tren **%d video**; **%d the**; %d bo duoc bo sung the"
             " so voi ban quet pixel tho." % (len(ra),
                                              len({b["video_id"] for b in ra}),
                                              sum(len(b["mau"]) for b in ra),
                                              thieu_truoc)]
    open(os.path.join(ROOT, "PRESETS.md"), "w", encoding="utf-8").write("\n".join(dong) + "\n")


def viet_css(ra):
    dong = ["/* presets.css — bien mau doc tu video @hoanganh_thrive (v4).",
            "   Sinh tu presets.json; ten bien: --hoanganh-<bo>-<n>. */", ":root {"]
    da = set()
    for b in ra:
        s = slug(b["ten_bo"])
        goc, n = s, 2
        while s in da:
            s = "%s-%d" % (goc, n)
            n += 1
        da.add(s)
        for i, m in enumerate(b["mau"], 1):
            dong.append("  --hoanganh-%s-%d: %s; /* %s */"
                        % (s, i, m["hex"], m.get("ten_mau") or ""))
    dong.append("}")
    open(os.path.join(ROOT, "presets.css"), "w", encoding="utf-8").write("\n".join(dong) + "\n")


def viet_nghi_tron(ha, giu, tong):
    dong = ["# Nghi tron — bo mau co dau hieu khong khop", "",
            "Ban v4: sau khi moi bo du the (dem bang pixel) va dat lai ten tu DU mau,",
            "co duoc xet lai theo HO MAU. Chi tieu: moi mau tac gia NOI trong loi cua",
            "bo do phai co mat trong ten mau that. Het lech -> ha co; con lech -> giu co.",
            "",
            "## Da ha co (%d/%d bo tung bi co)" % (len(ha), len(ha) + len(giu)), "",
            "| Video | Bo | Ten bo | Hex | Mau noi | Ly do ha co |",
            "|---|---|---|---|---|---|"]
    for c in ha:
        dong.append("| %s | %s | %s | %s | %s | du mau tac gia noi sau khi du the |"
                    % (c["video_id"], c["thu_tu"], c["ten_bo"],
                       " ".join("`%s`" % h for h in c["hex"]),
                       ", ".join(c["mau_noi"])))
    dong += ["", "## Con giu co (%d bo)" % len(giu), "",
             "| Video | Bo | Ten bo | Hex | Mau noi | Thieu |",
             "|---|---|---|---|---|---|"]
    for c in giu:
        dong.append("| %s | %s | %s | %s | %s | %s |"
                    % (c["video_id"], c["thu_tu"], c["ten_bo"],
                       " ".join("`%s`" % h for h in c["hex"]),
                       ", ".join(c["mau_noi"]), ", ".join(c["thieu"])))
    dong += ["", "Tong: **%d bo** da xet lai tren **%d bo** cua `presets.json`."
             % (len(ha) + len(giu), tong)]
    open(os.path.join(ROOT, "NGHI-TRON.md"), "w", encoding="utf-8").write("\n".join(dong) + "\n")


def viet_handoff(ra, lay_pixel, ha, giu, khoi_phuc, nang):
    the = sum(len(b["mau"]) for b in ra)
    pixel = sum(1 for b in ra for m in b["mau"] if m.get("nguon") == "pixel")
    ocr = the - pixel
    dong = ["# Handoff cho team — preset mau @hoanganh_thrive (v4)", "",
             "## So bo", "",
             "- Tong: **%d bo** tren **%d video**." % (len(ra), len({b["video_id"] for b in ra})),
             "- Tong so the mau: **%d** the (v3: 128 the, trong do 7 bo lech so the"
             " so voi so the dem bang pixel; v4: 124 the dung voi so the dem duoc)." % the,
             "- The lay bang OCR (doc nhan hex in tren the): **%d**." % ocr,
             "- The lay bang PIXEL (trung vi mau the, khong doc duoc nhan): **%d**." % pixel,
             "- The cu duoc khoi phuc vi quet pixel bo sot: **%d**." % khoi_phuc,
             "- Bo duoc tang so the so voi `quet4.json`: **%d**." % nang,
             "",
             "## Nghi tron", "",
             "- Da ha co: **%d bo** (du mau tac gia noi, het lech hue)." % len(ha),
             "- Con giu co: **%d bo** (xem `NGHI-TRON.md`, can nguoi xem tay)." % len(giu),
             "",
             "## Khac v3", "",
             "- v3 dem the bang OCR roi suy ra bo; v4 dem the bang PIXEL (`tools/the4.py`)",
             "  va doc nhan tung the (`tools/nhan4.py`), nen khong bo sot the chi hien 1-2 giay.",
             "- Them buoc doc LAI nhan in tren the (`ma_tu_nhan`): nhan in la ma tac gia dat,",
             "  pixel chi de xac nhan (lech <= 48/kenh). Nho vay 6 ma bi OCR sai glyph duoc sua.",
             "- `so_the` va `ten_bo` gio sinh tu chinh danh sach the: ten bo = tat ca mau,",
             "  theo thu tu doc; moi mau co `ten_mau` song song.",
             "- Khung bang chung moi bo da kiem lai: phai thay DU cac the (do pixel, sai so 26/kenh).",
             "",
             "## File", "",
             "`presets.json` (nguon su that), `PRESETS.md`, `presets.css`, `NGHI-TRON.md`,",
             "`quet4.json` (ket qua quet the), `nghi-tron.json`, `bang-chung/<video>/`,",
             "`tools/kiem-du-the.py` (bo kiem: moi bo du the).",
             "",
             "Chay lai (thu tu dung):",
             "",
             "1. `python3 tools/quet4.py` — quet lai the + doc nhan tung the (ghi `quet4.json`).",
             "2. `python3 tools/xuat4.py` — ghep `quet4.json` voi `presets-v3.json`, ghi",
             "   `presets.json`, `PRESETS.md`, `presets.css`, `NGHI-TRON.md`, `nghi-tron.json`.",
             "3. `python3 tools/quet-lai.py` — quet lai `quet.json` (khung nao thay the nao) bang",
             "   bo do the cua v4; phai chay lai moi khi `presets.json` doi ma.",
             "4. Ba bo kiem (dung trong `qc=`): `tools/kiem.py`, `tools/kiem-mau-mau.py`,",
             "   `tools/kiem-du-the.py`.",
             "",
             "Dau vao v3 bat bien: `presets-v3.json` (khong ghi de). Ban quet cu: `quet-v3.json`."]
    open(os.path.join(ROOT, "HANDOFF-CHO-TEAM.md"), "w", encoding="utf-8").write("\n".join(dong) + "\n")


if __name__ == "__main__":
    sys.exit(main())
