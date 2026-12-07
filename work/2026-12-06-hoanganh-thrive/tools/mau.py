#!/usr/bin/env python3
"""Trich ma mau tu khung hinh + OCR -> presets.json / thieu.json.

Luật chặt để không nhận chữ đọc nhầm thành mã màu (Coffee -> #C0FFEE,
access -> #ACCE55, Google -> #60091E):

  1. Nhan phai co dau '#' hoac '•' NGAY TRUOC 6 ky tu (nhan that cua kenh
     luon in '#RRGGBB'; OCR hay doc '#' thanh '•').
  2. Phai tim thay O MAU THAT trong khung: vung chu nhat mau phang, lon hon
     1.4% khung, do lap day >= 0.90, nam phia tren nhan, mau trung khop hex
     (lech <= 12 moi kenh). Khong tim thay = bo.
  3. Ban goc OCR duoc giu neu da khop; neu khong thi thu cac bien the
     (O<->0, I<->1, B<->8, S<->5, G<->6, Z<->2) va chi nhan bien the khop o mau.
  4. Mot video co the co nhieu bo; hai mau cung bo khi xuat hien o cung khung.
"""
import json
import os
import re
import sys
from collections import defaultdict
from itertools import product

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KHUNG = os.path.join(ROOT, "khung")
OCR = os.path.join(ROOT, "ocr")

# chi nhan khi co '#' hoac '•' sat truoc
# Nhan that cua kenh: '#RRGGBB' (OCR hay doc '#' thanh '•'/'·').
# Chi nhan chuoi 6-7 ky tu khi (a) co dau # hoac • ngay truoc, HOAC (b) chuoi
# toan ky tu HOA 0-9A-F (truong hop OCR mat dau #: 'A11121' <- '#A11121').
# Nho (b) ma khong nham chu thuong thanh ma mau: Coffee, access, lslble.
TOKEN_RE = re.compile(r"(?<![0-9A-Za-z])([#•·]?\s*)([0-9A-Fa-fOoIlSsBbGgZzDd]{6,7})(?![0-9A-Za-z])")
RGB_RE = re.compile(r"rgb\s*\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)", re.I)
BIEN_THE = {
    "0": "0O", "O": "0O", "o": "0O", "D": "0D",
    "1": "1I", "I": "1I", "l": "1I",
    "8": "8B", "B": "8B", "b": "8B",
    "5": "5S", "S": "5S", "s": "5S",
    "6": "6G", "G": "6G",
    "2": "2Z", "Z": "2Z", "z": "2Z",
    "9": "9G",
}
HEX_OK = set("0123456789ABCDEF")
TOI_DA_BIEN_THE = 256
MIN_TI_LE = 0.014          # o mau chiem it nhat 1.4% khung
MIN_LAP_DAY = 0.90
TOL = 12                   # lech cho phep moi kenh giua hex va o mau that
VAI_TRO = [
    (r"background|nền|nen|bg", "background"),
    (r"primary|chính|chinh|main", "primary"),
    (r"secondary|phụ|phu", "secondary"),
    (r"accent|nhấn|nhan", "accent"),
    (r"text|chữ|chu", "text"),
    (r"border|viền|vien", "border"),
]


def hex_rgb(hx):
    return np.array([int(hx[i:i + 2], 16) for i in (1, 3, 5)])


def bien_the(t):
    lua = []
    for c in t:
        s = "".join(ch for ch in BIEN_THE.get(c, c.upper()) if ch in HEX_OK)
        if not s:
            return []
        lua.append(s)
    ra = []
    for combo in product(*lua):
        ra.append("".join(combo))
        if len(ra) >= TOI_DA_BIEN_THE:
            break
    return ra


def tim_o_mau(a, hex_list, ln):
    """Tim o mau phang khop mot trong hex_list, o phia tren nhan (xap xi).

    Tra ve (hex_khop, mau_thuc, do_lap_day) hoac None.
    """
    H, W = a.shape[:2]
    # cua so rong quanh nhan: o mau co the lech ngang so voi nhan (canh trai)
    x0 = max(0, int((ln["x"] - 0.10) * W))
    x1 = min(W, int((ln["x"] + ln["w"] + 0.14) * W))
    y0 = max(0, int((ln["y"] - 0.30) * H))
    y1 = min(H, int((ln["y"] + 0.02) * H))
    if x1 <= x0 or y1 <= y0:
        return None
    sub = a[y0:y1, x0:x1]
    tong = W * H
    for hx in hex_list:
        target = hex_rgb(hx)
        mask = (np.abs(sub - target) <= TOL).all(axis=2)
        n = int(mask.sum())
        if n < MIN_TI_LE * tong:
            continue
        # vung mau co the bi chia cat boi chu/nhan khac: lay thanh phan
        # lien thong lon nhat thay vi bbox cua toan bo pixel khop mau
        from scipy import ndimage
        nhan, so = ndimage.label(mask)
        if so == 0:
            continue
        co = np.bincount(nhan.ravel())
        co[0] = 0
        k = int(co.argmax())
        m2 = nhan == k
        n2 = int(m2.sum())
        if n2 < MIN_TI_LE * tong:
            continue
        ys, xs = np.nonzero(m2)
        bw = int(xs.max() - xs.min() + 1)
        bh = int(ys.max() - ys.min() + 1)
        if bw < 12 or bh < 12:
            continue
        lap_day = n2 / float(bw * bh)
        if lap_day < MIN_LAP_DAY:
            continue
        if not (0.45 <= bw / float(bh) <= 1.15):
            continue
        px = sub[ys, xs]
        m = px.mean(axis=0).round().astype(int)
        return hx, "#%02X%02X%02X" % (m[0], m[1], m[2]), round(lap_day, 3)
    return None


def mau_theo_offset(a, hex_list, ln):
    """Cach cu da hieu chuan: o mau nam ngay tren nhan.

    Lay mau chu dao trong hop (x-0.012, y-0.13, w+0.03, 0.115); nhan la o mau
    khi mau do chiem >= 45% hop va lech <= 24 moi kenh. Dung lam du phong khi
    bo dò linh hoat khong tim thay (the mau bi cat boi vat the khac).
    """
    H, W = a.shape[:2]
    x0 = max(0, int((ln["x"] - 0.012) * W))
    x1 = min(W, int((ln["x"] + ln["w"] + 0.03) * W))
    y0 = max(0, int((ln["y"] - 0.13) * H))
    y1 = min(H, int((ln["y"] - 0.13 + 0.115) * H))
    if x1 <= x0 or y1 <= y0:
        return None
    sub = a[y0:y1, x0:x1]
    q = (sub >> 3).astype(np.int32)
    khoa = (q[:, :, 0] * 1024 + q[:, :, 1] * 32 + q[:, :, 2]).ravel()
    dem = np.bincount(khoa)
    k = int(dem.argmax())
    phu = dem[k] / float(khoa.size)
    if phu < 0.45:
        return None
    ok = sub.reshape(-1, 3)[khoa == k]
    m = ok.mean(axis=0).round().astype(int)
    mau_thuc = "#%02X%02X%02X" % (m[0], m[1], m[2])
    for hx in hex_list:
        if max(abs(int(hx[i:i + 2], 16) - int(mau_thuc[i:i + 2], 16))
               for i in (1, 3, 5)) <= 24:
            return hx, mau_thuc, round(phu, 3)
    return None


def vai_tro(dong):
    t = dong.lower()
    for pat, ten in VAI_TRO:
        if re.search(pat, t):
            return ten
    return None


def doc_khung(vid, f, lines):
    """Tra ve list ban ghi mau tim duoc o khung f."""
    p = os.path.join(KHUNG, vid, f)
    if not os.path.exists(p):
        return []
    with Image.open(p) as im:
        a = np.asarray(im.convert("RGB"), dtype=np.int16)
    ra = []
    for ln in lines:
        text = ln["text"]
        ung_vien = []   # (hex, tho, uu_tien)
        for m in RGB_RE.finditer(text):
            r, g, b = (max(0, min(255, int(x))) for x in m.groups())
            hx = "#%02X%02X%02X" % (r, g, b)
            ung_vien.append((hx, m.group(0), 1))
        for m in TOKEN_RE.finditer(text):
            dau = m.group(1).strip()
            raw = m.group(2)
            if len(raw) == 7 and raw[0] in "1lI":
                raw = raw[1:]
            if len(raw) != 6:
                continue
            # khong co dau # / • thi chuoi phai toan ky tu HOA 0-9A-F
            if not dau and raw != raw.upper():
                continue
            if not dau and any(c not in HEX_OK for c in raw):
                continue
            goc = raw.upper()
            if all(c in HEX_OK for c in goc):
                ung_vien.append(("#" + goc, raw, 3))
            for c in bien_the(raw):
                if c != goc:
                    ung_vien.append(("#" + c, raw, 1))
        if not ung_vien:
            continue
        # uu tien ban goc; chi thu bien the khi ban goc khong co o mau
        ung_vien.sort(key=lambda u: -u[2])
        ds_hex = [u[0] for u in ung_vien[:12]]
        kq = tim_o_mau(a, ds_hex, ln) or mau_theo_offset(a, ds_hex, ln)
        if not kq:
            continue
        hx, mau_thuc, lap_day = kq
        tho = next(u[1] for u in ung_vien if u[0] == hx)
        ra.append({
            "hex": hx, "tho": tho, "khung": f, "conf": ln["conf"],
            "mau_pixel": mau_thuc, "lap_day": lap_day,
            "sua_tu": None if tho.upper().lstrip("#•· ").replace("O", "0") == hx[1:] else tho,
            "vai_tro": vai_tro(text),
            "y": round(ln["y"], 4),
        })
    return ra


def xu_ly(vid):
    p = os.path.join(OCR, vid + ".json")
    if not os.path.exists(p):
        return None, "khong co ocr"
    d = json.load(open(p))
    theos = []
    for fr in d["frames"]:
        theos.extend(doc_khung(vid, fr["file"], fr["lines"]))
    if not theos:
        # phan biet ro: co chu giong ma mau nhung khong co o mau that
        co_chu = any(TOKEN_RE.search(l["text"]) for fr in d["frames"] for l in fr["lines"])
        if co_chu:
            return None, "co chu giong ma mau nhung khong co o mau phang khop"
        return None, "khong thay ma mau trong ocr"

    # gom theo hex
    gom = defaultdict(list)
    for t in theos:
        gom[t["hex"]].append(t)
    mau = {}
    for hx, ds in gom.items():
        khung = sorted({t["khung"] for t in ds}, key=lambda f: ds[0]["khung"] != f)
        lap_day = max(t["lap_day"] for t in ds)
        mau[hx] = {
            "vai_tro": next((t["vai_tro"] for t in ds if t["vai_tro"]), None),
            "hex": hx,
            "khung_nguon": sorted({t["khung"] for t in ds})[:4],
            "so_khung": len({t["khung"] for t in ds}),
            "mau_pixel": ds[0]["mau_pixel"],
            "lap_day": lap_day,
            "sua_tu": next((t["sua_tu"] for t in ds if t["sua_tu"]), None),
            "do_tin_cay": round(min(1.0, 0.55 + 0.25 * min(1.0, len({t["khung"] for t in ds}) / 3.0)
                                   + 0.20 * lap_day), 2),
        }

    # gom bo: hai mau cung khung => cung bo
    cha = {h: h for h in mau}

    def tim(x):
        while cha[x] != x:
            cha[x] = cha[cha[x]]
            x = cha[x]
        return x

    def noi(a_, b_):
        ra_, rb_ = tim(a_), tim(b_)
        if ra_ != rb_:
            cha[rb_] = ra_

    the_khung = defaultdict(set)
    for t in theos:
        the_khung[t["khung"]].add(t["hex"])
    for bo in the_khung.values():
        bo = [h for h in bo if h in cha]
        for h in bo[1:]:
            noi(bo[0], h)
    nhom = defaultdict(list)
    for h in cha:
        nhom[tim(h)].append(h)
    bo_list = [v for v in nhom.values() if len(v) >= 2]
    if not bo_list:
        bo_list = [list(cha)]
    da = {h for b in bo_list for h in b}
    con = [h for h in cha if h not in da]
    if con:
        max(bo_list, key=len).extend(con)
    return {"bo": bo_list, "theo_mau": mau}, ""


def main():
    rows = {}
    for line in open(os.path.join(ROOT, "meta.tsv"), encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) >= 4:
            rows[p[0]] = {"tieu_de": p[1], "ngay": p[2], "giay": p[3]}
    ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt"), encoding="utf-8") if l.strip()]
    presets, thieu = [], []
    for vid in ids:
        kq, loi = xu_ly(vid)
        if not kq:
            dd = os.path.join(KHUNG, vid)
            fs = sorted(f for f in os.listdir(dd) if f.endswith(".png")) if os.path.isdir(dd) else []
            chon = [fs[i] for i in (0, len(fs) // 2, len(fs) - 1)] if fs else []
            thieu.append({
                "video_id": vid,
                "tieu_de": rows.get(vid, {}).get("tieu_de", ""),
                "ly_do": loi or "khong co ma mau",
                "khung": ["khung/%s/%s" % (vid, f) for f in chon],
            })
            continue
        theo = kq["theo_mau"]
        for so, bo in enumerate(kq["bo"], 1):
            ds = [theo[h] for h in bo if h in theo]
            if not ds:
                continue
            presets.append({
                "video_id": vid,
                "tieu_de": rows.get(vid, {}).get("tieu_de", ""),
                "ngay": rows.get(vid, {}).get("ngay", ""),
                "ten_bo": ("bo-%d" % so) if len(kq["bo"]) > 1 else None,
                "mau": [{"vai_tro": m["vai_tro"], "hex": m["hex"],
                         "do_tin_cay": m["do_tin_cay"],
                         "khop_pixel": True,
                         "mau_pixel": m["mau_pixel"],
                         "sua_tu": m["sua_tu"],
                         "khung_nguon": m["khung_nguon"]} for m in ds],
                "khung_nguon": sorted({k for m in ds for k in m["khung_nguon"]})[:6],
                "do_tin_cay": round(sum(m["do_tin_cay"] for m in ds) / len(ds), 2),
            })
    json.dump(presets, open(os.path.join(ROOT, "presets.json"), "w"),
              ensure_ascii=False, indent=1)
    json.dump(thieu, open(os.path.join(ROOT, "thieu.json"), "w"),
              ensure_ascii=False, indent=1)
    print("presets %d / thieu %d / tong %d" % (len(presets), len(thieu), len(ids)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
