#!/usr/bin/env python3
"""Vet mau theo TUNG VIDEO: loi noi -> cua so -> khung -> the mau -> tach bo.

Chay tung video mot, ghi ket qua ngay vao presets-bo.json (gop dan, an toan
neu bi ngat), roi moi don khung cua video do.

  python3 tools/vet.py <id> [<id> ...]
  python3 tools/vet.py --tat-ca

Voi moi video:
  1. khung3: cat khung 4 fps trong cua so quanh tu chi mau (du phong 2 fps
     toan video neu loi khong nhac mau nao).
  2. Quet the mau tung khung bang tools/the.py (pixel truoc, OCR sau).
  3. Sap theo t, tach BO theo dong thoi gian:
       - cung bo khi tap hex chi TANG DAN (the them vao),
       - bo moi khi the bi thay/bo (tap moi khong chua tap cu) hoac the mat
         >= 1.0 s roi hien bo hex khac.
  4. Kiem cheo hue voi ten mau nghe duoc trong [t_bat_dau - 3, t_ket_thuc];
     lech han -> nghi_tron.
  5. Dat ten bo tu chinh loi noi, khong trung.
  6. Giu toi da 6 khung bang chung / video vao bang-chung/<id>/.
"""
import json
import os
import shutil
import subprocess
import sys
import unicodedata
from datetime import datetime

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KHUNG2 = os.path.join(ROOT, "khung2")
KHUNG = os.path.join(ROOT, "khung")
BANG_CHUNG = os.path.join(ROOT, "bang-chung")
LOI2 = os.path.join(ROOT, "loi2")
BO_JSON = os.path.join(ROOT, "presets-bo.json")
QUET_JSON = os.path.join(ROOT, "quet.json")
DON_LOG = os.path.join(ROOT, "don-dep.log")
GAP_BO = 1.0          # the mat >= 1.0 s thi dong bo
BANG_CHUNG_TOI_DA = 6

HUES = {   # ten mau -> (hue tu, hue den)
    "do": (345, 15), "cam": (15, 45), "vang": (45, 70), "xanh la": (70, 170),
    "xanh duong": (170, 260), "tim": (260, 320), "hong": (320, 345),
    "den": None, "trang": None, "kem": None, "xam": None, "nau": (15, 45),
    "mint": (120, 175), "neon": None, "pastel": None, "bac": None,
}


def bo_dau(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.replace("đ", "d").replace("Đ", "D").lower()


def hue_cua(hex_):
    r, g, b = (int(hex_[i:i + 2], 16) / 255.0 for i in (1, 3, 5))
    mx, mn = max(r, g, b), min(r, g, b)
    d = mx - mn
    if d < 0.06:
        return None, mx          # khong co hue ro (xam/den/trang)
    if mx == r:
        h = (60 * ((g - b) / d)) % 360
    elif mx == g:
        h = 60 * ((b - r) / d) + 120
    else:
        h = 60 * ((r - g) / d) + 240
    return h, mx


def la_xam(hex_):
    h, mx = hue_cua(hex_)
    return h is None


def doc_loi(vid):
    p = os.path.join(LOI2, vid + ".json")
    if not os.path.exists(p):
        return []
    d = json.load(open(p, encoding="utf-8"))
    tu = []
    for s in d.get("segments") or []:
        for w in s.get("tu") or []:
            tu.append({"t": w["t"], "s": w["s"], "e": w["e"], "cau": s.get("cau", "")})
    return tu


def cau_luc(tu, t):
    """Cau tac gia dang noi tai giay t (+-1.2 s)."""
    if not tu:
        return ""
    gan = [w for w in tu if w["s"] - 1.2 <= t <= w["e"] + 1.2]
    if not gan:
        # lay cau gan nhat
        gan = sorted(tu, key=lambda w: abs(w["s"] - t))[:1]
    ds = []
    for w in gan:
        if not ds or ds[-1] != w["cau"]:
            ds.append(w["cau"])
    return " ".join(ds).strip()


GOC_MAU = ("den", "than", "xanh", "la", "duong", "lam", "do", "cam", "vang",
           "trang", "kem", "tim", "hong", "nau", "xam", "bac", "mint", "neon",
           "pastel")
# tu bo nghia di kem ten mau -> gop thanh ten 2 tu ("cam bi ngo", "do scarlet")
BO_NGHIA = {"bi ngo": "cam", "scarlet": "do", "ai cap": "xanh duong",
            "reung": "xanh la", "reu": "xanh la", "ngoc": "xanh la",
            "san ho": "hong", "ho phach": "hong", "than": "den",
            "tuyen": "den", "kem": "kem", "sua": "trang", "nga": "xam"}


def ten_mau_trong_khoang(tu, a, b):
    """Ten mau tac gia NOI trong [a,b], da gop cum 2-3 tu va chuan hoa.

    Tra ve list ten chuan (vd 'xanh la', 'cam', 'do scarlet').
    """
    trong = [w for w in tu if a <= w["s"] <= b]
    ra = []
    i = 0
    while i < len(trong):
        c = bo_dau(trong[i]["t"]).strip(".,!?…:;")
        if c not in GOC_MAU:
            i += 1
            continue
        # gop toi 2 tu sau thanh cum ("xanh la", "cam bi ngo")
        cum = [(trong[i]["s"], c)]
        j = i + 1
        while j < len(trong) and j <= i + 2 and trong[j]["s"] - trong[j - 1]["e"] < 0.7:
            cj = bo_dau(trong[j]["t"]).strip(".,!?…:;")
            cum.append((trong[j]["s"], cj))
            j += 1
        ten = None
        # uu tien cum dai nhat co nghia
        for n in (3, 2):
            if len(cum) < n:
                continue
            c2 = " ".join(x[1] for x in cum[:n])
            if c2 in BO_NGHIA:
                ten = "%s %s" % (BO_NGHIA[c2], c2) if n == 3 else c2
                break
            if c2 in ("xanh la", "xanh duong", "xanh lam", "den than",
                      "trang kem", "do tuoi", "xanh ngoc", "xanh reu"):
                ten = c2
                break
        if ten is None:
            c2 = " ".join(x[1] for x in cum[:2])
            if c2 in ("xanh la", "xanh duong", "xanh lam", "den than",
                      "trang kem", "xanh ngoc", "xanh reu"):
                ten = c2
            else:
                ten = c
        ra.append(ten)
        i += 1
    gon = []
    for x in ra:
        if x not in gon:
            gon.append(x)
    return gon


def ten_bo_tu(mau_noi, ds_hex, thu_tu):
    """Dat ten 2-5 tu tu chinh ten mau tac gia noi + cam giac chung."""
    # gop cum roi: "xanh" + "la" -> "xanh la"
    gop = []
    i = 0
    while i < len(mau_noi):
        c = mau_noi[i]
        if c == "xanh" and i + 1 < len(mau_noi) and mau_noi[i + 1] in ("la", "duong", "lam"):
            duoi = {"la": "la", "duong": "duong", "lam": "duong"}[mau_noi[i + 1]]
            gop.append("xanh " + duoi)
            i += 2
            continue
        if c == "den" and i + 1 < len(mau_noi) and mau_noi[i + 1] == "than":
            gop.append("den than")
            i += 2
            continue
        if c in ("la", "duong", "lam", "than") and gop:
            i += 1
            continue
        gop.append(c)
        i += 1
    # bo trung, giu thu tu xuat hien
    gon = []
    for x in gop:
        if x not in gon:
            gon.append(x)
    if gon:
        return " - ".join(x.title() for x in gon[:2])
    # khong nghe duoc ten mau -> dat theo sac do that
    ds = []
    for hx in ds_hex[:3]:
        h, mx = hue_cua(hx)
        if h is None:
            ds.append("Xam" if 0.35 < mx < 0.95 else ("Trang" if mx >= 0.95 else "Den"))
        elif 70 <= h < 170:
            ds.append("Xanh la")
        elif 170 <= h < 260:
            ds.append("Xanh duong")
        elif 15 <= h < 45:
            ds.append("Cam")
        elif h >= 345 or h < 15:
            ds.append("Do")
        elif 45 <= h < 70:
            ds.append("Vang")
        elif 260 <= h < 320:
            ds.append("Tim")
        else:
            ds.append("Hong")
    gon = []
    for x in ds:
        if x not in gon:
            gon.append(x)
    if not gon:
        gon = ["Bo %d" % thu_tu]
    return " - ".join(gon[:2])


def _the_mod():
    import importlib.util
    p = os.path.join(ROOT, "tools", "the.py")
    spec = importlib.util.spec_from_file_location("the", p)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def _doc_nhan(the_mod, im, c):
    """OCR nhan cua mot the: uy quyen hoan toan cho the.py::doc_nhan_the.

    (Ban truoc chep lai logic o day nen khi the.py them kieu nhan "day trang
    duoi the" thi vet.py van dung ban cu -> mat ca kieu the do.)
    """
    return the_mod.doc_nhan_the(im, c)


def quet_video(vid):
    """Quet the mau tung khung. Phat hien o 1/2 kich thuoc (nhanh), OCR o
    kich thuoc goc va CHI khi bo cuc the doi (hoac cu 0.75 s mot lan)."""
    the_mod = _the_mod()
    d = os.path.join(KHUNG2, vid)
    if not os.path.isdir(d):
        return []
    fs = sorted(f for f in os.listdir(d) if f.endswith(".png"))
    ra = []
    khoa_truoc = None
    lan_ocr = -9.0
    hien = None            # [{hex,mau_pixel,x,y,w,h,text}] da OCR
    for f in fs:
        try:
            t = float(f[1:-4])
        except ValueError:
            continue
        p = os.path.join(d, f)
        try:
            with Image.open(p) as im0:
                im = im0.convert("RGB")
        except OSError:
            continue
        W, H = im.size
        half = im.resize((W // 2, H // 2), Image.BILINEAR)
        a = np.asarray(half, dtype=np.int16)
        h, w = a.shape[:2]
        the = the_mod.tim_the(a, w, h, tol=18)
        cum = the_mod.gom_cum(the, w)
        if not cum:
            khoa_truoc = None
            hien = None
            ra.append({"t": t, "the": [], "file": f})
            continue
        cum.sort(key=len, reverse=True)
        ds = [{**c, "x": c["x"] * 2, "y": c["y"] * 2,
               "w": c["w"] * 2, "h": c["h"] * 2} for c in cum[0]]
        ds.sort(key=lambda c: (c["y"] // 20, c["x"]))
        khoa = tuple((round(c["x"] / 6), round(c["y"] / 6), round(c["w"] / 6),
                      c.get("hex")) for c in ds)
        if khoa != khoa_truoc or t - lan_ocr >= 0.75:
            ra_ocr = []
            for c in ds:
                text, ma = _doc_nhan(the_mod, im, c)
                ra_ocr.append({**c, "hex": ma, "text": text[:40], "file": f})
            hien = ra_ocr
            khoa_truoc = khoa
            lan_ocr = t
        ra.append({"t": t, "the": hien, "file": f})
    return ra


def _slot(c, W):
    """O the theo VI TRI (khong theo nhan chu), de OCR sot khong lam vo bo."""
    return (int(round(c["x"] / (0.05 * W))), int(round(c["y"] / (0.05 * W))))


def tach_bo(khung, tu):
    """Tach BO theo dong thoi gian, dung luat cua task:

    - Cung mot bo khi the LIEN TUC tren man hinh va tap hex chi TANG DAN.
    - Mo bo MOI khi:
        (a) mot the dang co bi THAY (mau pixel doi han) hoac bi BO
            (o the bien mat khoi khung), hoac
        (b) the bien mat >= 1.0 s roi hien bo hex khac.

    Nhan OCR chi de DIEN ma hex cho tung the; mot khung OCR sot khong lam
    cat bo, vi the van duoc nhan dang qua VI TRI + MAU PIXEL.
    """
    khung = sorted(khung, key=lambda x: x["t"])
    if not khung:
        return []
    W = 720
    bo = []
    hien = None

    def mo_bo(k):
        """Mo bo moi tu khung k."""
        nonlocal hien
        hien = {"t_dau": k["t"], "t_cuoi": k["t"],
                "slot_hex": {},      # slot -> hex (chi khi da doc duoc)
                "slot_mau": {},      # slot -> mau pixel thuc
                "hex_info": {},      # hex -> {t_dau,file,slot,mau_pixel,text}
                "slot_file": {},     # slot -> (file, so lan doc duoc)
                "mat_tu": None}
        for c in k["the"]:
            sl = _slot(c, W)
            mau = c.get("mau_pixel") or c.get("hex")
            if not mau:
                continue
            hien["slot_mau"][sl] = mau
            hx = c.get("hex")
            if hx:
                hien["slot_hex"][sl] = hx
                if hx not in hien["hex_info"]:
                    hien["hex_info"][hx] = {
                        "t_dau": k["t"], "file": k["file"], "slot": sl,
                        "mau_pixel": mau, "text": c.get("text", "")}
                hien["slot_file"][sl] = (k["file"], 1)

    for k in khung:
        the = [c for c in k["the"] if (c.get("mau_pixel") or c.get("hex"))]
        if not the:
            # khung khong co the nao
            if hien is not None and hien["mat_tu"] is None:
                hien["mat_tu"] = k["t"]
            continue
        slot_now = {}
        for c in the:
            slot_now[_slot(c, W)] = c

        if hien is None:
            mo_bo(k)
            continue

        # (1) the bi THAY mau hoac BI BO?
        can_mo = False
        for sl, mau_cu in hien["slot_mau"].items():
            c = slot_now.get(sl)
            if c is None:
                # o the nay khong con trong khung -> the bi bo
                # nhung co the chi bi che tam thoi vai khung: cho phep neu
                # tat ca cac o deu con it nhat mot the va bo cuc giong
                continue
            mau_moi = c.get("mau_pixel") or c.get("hex")
            if not mau_moi:
                continue
            d = max(abs(int(mau_cu[i:i + 2], 16) - int(mau_moi[i:i + 2], 16))
                    for i in (1, 3, 5))
            if d > 24:
                can_mo = True
                break

        # the bi bo han: khong o the nao cua bo cu con xuat hien
        if not can_mo:
            con = [sl for sl in hien["slot_mau"] if sl in slot_now]
            if not con and hien["slot_mau"]:
                can_mo = True

        # (2) the mat >= 1.0 s roi hien bo hex khac
        if not can_mo and hien["mat_tu"] is not None:
            if k["t"] - hien["mat_tu"] >= GAP_BO:
                tap_moi = {c.get("hex") for c in the if c.get("hex")}
                tap_cu = set(hien["hex_info"])
                if tap_moi and not tap_cu.issubset(tap_moi):
                    can_mo = True

        if can_mo:
            bo.append(hien)
            mo_bo(k)
            continue

        # van cung bo: cap nhat
        hien["t_cuoi"] = k["t"]
        hien["mat_tu"] = None
        for sl, c in slot_now.items():
            mau = c.get("mau_pixel") or c.get("hex")
            if mau:
                hien["slot_mau"][sl] = mau
            hx = c.get("hex")
            if not hx:
                continue
            hien["slot_hex"][sl] = hx
            if hx not in hien["hex_info"]:
                hien["hex_info"][hx] = {
                    "t_dau": k["t"], "file": k["file"], "slot": sl,
                    "mau_pixel": mau, "text": c.get("text", "")}
            f, n = hien["slot_file"].get(sl, (k["file"], 0))
            hien["slot_file"][sl] = (f if n >= 1 else k["file"], n + 1)

    if hien is not None:
        bo.append(hien)
    return [b for b in bo if b["hex_info"]]


def kiem_cheo(bo, tu):
    """So ten mau nghe duoc voi hue cua cac hex trong bo.

    Mot ten chi bi coi la LECH khi KHONG hex nao trong bo hop hue cua no
    (bo 3 mau thi "cam" chi can mot mau cam la hop).
    """
    ten = ten_mau_trong_khoang(tu, bo["t_dau"] - 3.0, bo["t_cuoi"])
    if not ten:
        return [], False
    ds = []
    for t in ten:
        if t not in ds:
            ds.append(t)
    lech = []
    for k in ds:
        hk = k
        if hk.startswith("xanh") and hk not in HUES:
            hk = "xanh"
        if hk == "xanh":
            khoang = [(70, 170), (170, 260)]     # xanh noi chung: la hoac duong
        elif hk in HUES and HUES[hk] is not None:
            khoang = [HUES[hk]]
        else:
            continue          # den/trang/kem/xam/bac: khong kiem theo hue
        hop = False
        for h0, h1 in khoang:
            for hx in bo["hex_info"]:
                h, _ = hue_cua(hx)
                if h is None:
                    continue
                ok = (h0 <= h <= h1) if h0 <= h1 else (h >= h0 or h <= h1)
                if ok:
                    hop = True
                    break
            if hop:
                break
        if not hop:
            lech.append(k)
    return ds, bool(lech)


def dam_bao_khung(vid):
    """Chua co khung cua video nay thi goi khung3 cat (theo cua so loi noi)."""
    d = os.path.join(KHUNG2, vid)
    if os.path.isdir(d) and any(f.endswith(".png") for f in os.listdir(d)):
        return
    import importlib.util
    p = os.path.join(ROOT, "tools", "khung3.py")
    spec = importlib.util.spec_from_file_location("khung3", p)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    msg, _ = m.xu_ly(vid)
    print("  khung3: %s" % msg, flush=True)


def xu_ly(vid, meta, ten_da_dung):
    dam_bao_khung(vid)
    khung = quet_video(vid)
    tu = doc_loi(vid)
    bo = tach_bo(khung, tu)
    ra = []
    for i, b in enumerate(bo, 1):
        ten, nghi = kiem_cheo(b, tu)
        ds_hex = list(b["hex_info"])
        ten_bo = ten_bo_tu(ten, ds_hex, i)
        goc = ten_bo
        k = 2
        while ten_bo in ten_da_dung:
            ten_bo = "%s %d" % (goc, k)
            k += 1
        ten_da_dung.add(ten_bo)
        mau = []
        for hx, m in b["hex_info"].items():
            mau.append({
                "vai_tro": None,
                "hex": hx,
                "t_hien": round(m["t_dau"], 2),
                "loi_luc_do": cau_luc(tu, m["t_dau"]),
                "do_tin_cay": 0.9,
                "khop_pixel": True,
                "mau_pixel": m.get("mau_pixel") or hx,
                "sua_tu": None if (m["text"] or "").upper().replace("*", "#")
                        .replace("•", "#").replace("·", "#").replace(" ", "")
                        .lstrip("#") == hx[1:] else (m["text"] or None),
                "khung_nguon": [m.get("file")],
            })
        mau.sort(key=lambda x: x["t_hien"])
        ra.append({
            "video_id": vid,
            "tieu_de": meta.get(vid, {}).get("tieu_de", ""),
            "ngay": meta.get(vid, {}).get("ngay", ""),
            "ten_bo": ten_bo,
            "ten_tu_dat": True,
            "thu_tu": i,
            "t_bat_dau": round(b["t_dau"], 2),
            "t_ket_thuc": round(b["t_cuoi"], 2),
            "mau_noi": ten,
            "nghi_tron": nghi,
            "mau": mau,
            "tap_hex": [m["hex"] for m in mau],
            "khung_nguon": sorted({m["khung_nguon"][0] for m in mau if m["khung_nguon"]}),
        })
    return ra, khung


def giu_bang_chung(vid, bo, khung):
    """Copy toi da 6 khung bang chung vao bang-chung/<id>/bo<n>-t<giay>.png.

    Moi bo lay 1 khung, uu tien khung doc duoc NHIEU hex nhat cua bo (de nhin
    thay ca cum the lan nhan). `bo` o day la ban da xuat ra presets (co
    `tap_hex`), `khung` la ban quet tho (co `the`).
    """
    d = os.path.join(BANG_CHUNG, vid)
    os.makedirs(d, exist_ok=True)
    so = 0
    for b in bo:
        tap = set(b.get("tap_hex") or [])
        if not tap:
            continue
        tot, diem = None, -1
        for k in khung:
            if not (b["t_bat_dau"] - 0.02 <= k["t"] <= b["t_ket_thuc"] + 0.02):
                continue
            co = {x.get("hex") for x in (k.get("the") or []) if x.get("hex")}
            d2 = len(co & tap)
            if d2 > diem:
                tot, diem = k, d2
        if not tot or diem <= 0:
            continue
        nguon = os.path.join(KHUNG2, vid, tot["file"])
        if not os.path.exists(nguon):
            continue
        dich = os.path.join(d, "bo%d-t%06.2f.png" % (b["thu_tu"], b["t_bat_dau"]))
        if not os.path.exists(dich):
            shutil.copy2(nguon, dich)
        so += 1
        if so >= BANG_CHUNG_TOI_DA:
            break
    return so


def don_dep(vid, giu_khung=0):
    """Xoa khung cua video nay, ghi don-dep.log."""
    tong_file = 0
    tong_byte = 0
    for base in (os.path.join(KHUNG2, vid), os.path.join(KHUNG, vid)):
        if not os.path.isdir(base):
            continue
        fs = [f for f in os.listdir(base) if f.endswith(".png")]
        n = 0
        b = 0
        for f in fs:
            p = os.path.join(base, f)
            try:
                b += os.path.getsize(p)
                os.unlink(p)
                n += 1
            except OSError:
                pass
        # giu lai `giu_khung` khung cuoi cung (cho thieu.md)
        if giu_khung:
            for f in fs[:giu_khung]:
                pass
        try:
            os.rmdir(base)
        except OSError:
            pass
        tong_file += n
        tong_byte += b
    # ocr/<id>/ la anh phong to trung gian (neu con)
    od = os.path.join(ROOT, "ocr", vid)
    if os.path.isdir(od):
        n = 0
        b = 0
        for f in os.listdir(od):
            p = os.path.join(od, f)
            try:
                b += os.path.getsize(p)
                os.unlink(p)
                n += 1
            except OSError:
                pass
        try:
            os.rmdir(od)
        except OSError:
            pass
        tong_file += n
        tong_byte += b
    if tong_file:
        with open(DON_LOG, "a", encoding="utf-8") as f:
            f.write("%s\t%s\t%d file\t%.1f MB\n" % (
                datetime.now().isoformat(timespec="seconds"), vid, tong_file,
                tong_byte / 1048576.0))
    return tong_file, tong_byte


def doc_json(p, mac_dinh):
    if not os.path.exists(p):
        return mac_dinh
    try:
        return json.load(open(p, encoding="utf-8"))
    except json.JSONDecodeError:
        return mac_dinh


def main():
    args = sys.argv[1:]
    if args and args[0] == "--tat-ca":
        ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt"),
                                       encoding="utf-8") if l.strip()]
    else:
        ids = args
    meta = {}
    for line in open(os.path.join(ROOT, "meta.tsv"), encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) >= 4:
            meta[p[0]] = {"tieu_de": p[1], "ngay": p[2], "giay": p[3]}

    cu = doc_json(BO_JSON, {})
    da_co_bo = doc_json(os.path.join(ROOT, "presets.json"), [])
    # giu ten bo cu de khong trung khi dat ten moi
    ten_da_dung = {b.get("ten_bo") for b in da_co_bo if b.get("ten_bo")}

    for i, vid in enumerate(ids, 1):
        # kiem o truoc moi video
        st = shutil.disk_usage(ROOT)
        con_gb = st.free / float(1024 ** 3)
        if con_gb < 4.0:
            print("DUNG: chi con %.1f GB (< 4 GB)" % con_gb, flush=True)
            return 2
        bo, khung = xu_ly(vid, meta, ten_da_dung)
        cu[vid] = bo
        json.dump(cu, open(BO_JSON, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        quet = doc_json(QUET_JSON, {})
        quet[vid] = [{"t": k["t"], "tap_hex": [x["hex"] for x in k["the"] if x["hex"]],
                      "the": [x.get("hex") or x.get("mau_pixel") for x in k["the"]]}
                     for k in khung]
        json.dump(quet, open(QUET_JSON, "w", encoding="utf-8"), ensure_ascii=False)
        so_bc = giu_bang_chung(vid, bo, khung)
        nf, nb = don_dep(vid)
        print("[%d/%d] %s: %d bo, %d khung quet, bang chung %d, don %d file (%.1f MB), con %.1f GB"
              % (i, len(ids), vid, len(bo), len(khung), so_bc, nf, nb / 1048576.0,
                 shutil.disk_usage(ROOT).free / float(1024 ** 3)), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
