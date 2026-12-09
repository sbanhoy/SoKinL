#!/usr/bin/env python3
"""the5.py — tim THE MAU bang LUOI + ANH TRUNG VI THEO THOI GIAN, va loi v4.

Loi cua v4 (`the4.py`, xem `qc-mat/SOI-MAT.md`):
  - The mau cua kenh xep LUOI co dinh (2 cot x 2 hang, cung kich thuoc, cung
    buoc luoi). `the4.gom_cum` chi ghep the "cach nhau <= 22% rong", nen mot
    the SANG/TRANG/XAM NHAT gan mau nen (vd the xam bac `#DFE5EB` in tren
    tuong xam) bi mask tron vao nen -> khong thanh "the", mat han.
  - Nhan hex 11 px doc tung khung mot thi hay sai (video nen, nhieu camera).
    Doc tren ANH TRUNG VI theo thoi gian cua ca bo thi sach (da thu:
    `#007BA7` doc dung ngay lan dau).

Cach lam (buoc 2 + 4 cua task v5):
  1. Hoc LUOI cua video tu cac the "chac chan" (vung phang, lap day cao) o
     2 fps; chi giu o cung KICH THUOC voi o pho bien (the mau cung kich
     thuoc) va nam tren cot/hang that -> loai nen tuong/do vat phang.
  2. Quet 4 fps, moi o: DO PHANG cua ruot o (>= 97% pixel lech <= 10 so voi
     trung vi). Nen tuong khong phang -> loai. Bat duoc ca the trang/xam.
  3. Tach BO theo luat task: the lien tuc + tap hex chi TANG -> cung bo; the
     bi thay (doi hex), bi bo, hoac bien mat >= 1.0 s -> bo moi.
  4. Moi (bo, o): anh TRUNG VI cac khung cua bo -> doc nhan `#RRGGBB`
     (`nhan4.doc_the`: phong 4x-8x, doi glyph, CHI nhan khi khop mau pixel);
     khong doc duoc thi lay mau trung vi ruot (`nguon: "pixel"`).
  5. Khung bang chung cua bo = khung co DU the nhat cua bo.

Ghi `the-luoi.json`.
  python3 tools/the5.py            # moi video co the trong presets.json
  python3 tools/the5.py <id> ...
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import the as TH          # noqa: E402
import nhan5              # noqa: E402

VID = os.path.join(ROOT, "video")
BC = os.path.join(ROOT, "bang-chung")
FPS = 4
DUNG_LUONG_TOI_THIEU = 4 * 1024 ** 3
PHANG = 0.97          # ty le pixel ruot phai lech <= LECH_PHANG so voi trung vi
LECH_PHANG = 10
LAP_DAY = 0.93
GOM_TAM = 26          # px: hai the cung o neu tam lech <= 26 px
GAP_BO = 1.0          # s: ca bo bien mat >= 1.0 s -> bo moi
LECH_MAU = 4          # /kenh: mau trung vi doi qua nguong nay -> the bi THAY
LECH_KICH_THUOC = 0.12


def con_cho():
    s = shutil.disk_usage(ROOT)
    return s.free >= DUNG_LUONG_TOI_THIEU, s.free / 1024 ** 3


def cat(vid, outdir, fps=FPS):
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-nostdin", "-y", "-i",
         os.path.join(VID, vid + ".mp4"), "-vf", "fps=%d" % fps,
         os.path.join(outdir, "f%05d.png")], capture_output=True, text=True)
    fs = sorted(f for f in os.listdir(outdir) if f.endswith(".png"))
    if r.returncode != 0 and not fs:
        raise RuntimeError("ffmpeg: %s" % (r.stderr or "")[-200:])
    return fs


def the_chac(f):
    """The vung phang "chac chan" cua mot khung (de hoc luoi)."""
    im = Image.open(f)
    a = np.asarray(im.convert("RGB"), dtype=np.int16)
    H, W = a.shape[:2]
    ra = []
    for t in TH.tim_the(a, W, H):
        if t["lap_day"] < LAP_DAY:
            continue
        if t["w"] < 0.09 * W or t["h"] < 0.07 * H:
            continue
        ra.append(t)
    return ra


def gom_o(the):
    """Gom cac the cung mot o luoi (tam lech <= GOM_TAM, cung kich thuoc)."""
    o = []
    for t in sorted(the, key=lambda z: -(z["w"] * z["h"])):
        cx, cy = t["x"] + t["w"] / 2.0, t["y"] + t["h"] / 2.0
        for k in o:
            kw = sum(k["ws"]) / len(k["ws"])
            kh = sum(k["hs"]) / len(k["hs"])
            if (abs(cx - k["cx"]) <= GOM_TAM and abs(cy - k["cy"]) <= GOM_TAM and
                    abs(t["w"] - kw) <= LECH_KICH_THUOC * kw and
                    abs(t["h"] - kh) <= LECH_KICH_THUOC * kh):
                k["xs"].append(t["x"])
                k["ys"].append(t["y"])
                k["ws"].append(t["w"])
                k["hs"].append(t["h"])
                k["cx"] = sum(k["xs"]) / len(k["xs"]) + kw / 2.0
                k["cy"] = sum(k["ys"]) / len(k["ys"]) + kh / 2.0
                break
        else:
            o.append({"cx": cx, "cy": cy, "xs": [t["x"]], "ys": [t["y"]],
                      "ws": [t["w"]], "hs": [t["h"]]})
    return o


def sap_luoi(o):
    if not o:
        return []
    xs = sorted({k["x"] for k in o})
    cot = []
    for x in xs:
        if not cot or x - cot[-1][-1] > 30:
            cot.append([x])
        else:
            cot[-1].append(x)
    cot_c = [int(round(sum(c) / len(c))) for c in cot]
    ys = sorted({k["y"] for k in o})
    hang = []
    for y in ys:
        if not hang or y - hang[-1][-1] > 30:
            hang.append([y])
        else:
            hang[-1].append(y)
    hang_c = [int(round(sum(h) / len(h))) for h in hang]
    for k in o:
        k["cot"] = min(range(len(cot_c)), key=lambda j: abs(cot_c[j] - k["x"]))
        k["hang"] = min(range(len(hang_c)), key=lambda q: abs(hang_c[q] - k["y"]))
    o.sort(key=lambda z: (z["hang"], z["cot"]))
    return o


def hoc_luoi(khung):
    tat_ca = []
    for f in khung:
        tat_ca.extend(the_chac(f))
    if not tat_ca:
        return []
    o = gom_o(tat_ca)
    tong = len(khung) or 1
    # Kich thuoc the mau cua kenh = CUM KICH THUOC co TONG SO LAN THAY lon
    # nhat (nen tuong/do vat phang chi hien 1-3 khung, khong phai the mau).
    for k in o:
        k["w_tb"] = sum(k["ws"]) / len(k["ws"])
        k["h_tb"] = sum(k["hs"]) / len(k["hs"])
    cum = []
    for k in sorted(o, key=lambda z: -len(z["xs"])):
        for c in cum:
            if (abs(k["w_tb"] - c["w"]) <= LECH_KICH_THUOC * c["w"] and
                    abs(k["h_tb"] - c["h"]) <= LECH_KICH_THUOC * c["h"]):
                c["o"].append(k)
                c["n"] += len(k["xs"])
                break
        else:
            cum.append({"w": k["w_tb"], "h": k["h_tb"], "o": [k],
                        "n": len(k["xs"])})
    if not cum:
        return []
    tot = max(cum, key=lambda c: c["n"])
    giu = []
    for k in tot["o"]:
        if len(k["xs"]) < max(2, 0.12 * tong):
            continue        # hien qua it khung -> nhieu
        giu.append({"x": int(round(sum(k["xs"]) / len(k["xs"]))),
                    "y": int(round(sum(k["ys"]) / len(k["ys"]))),
                    "w": int(round(k["w_tb"])), "h": int(round(k["h_tb"])),
                    "n_khung": len(k["xs"])})
    return sap_luoi(giu)


def ruot_phang(a, o):
    """The o nay co phai mot mau phang? (hex_trung_vi, ty_le_phang)."""
    H, W = a.shape[:2]
    mx, my = int(o["w"] * 0.16), int(o["h"] * 0.14)
    x0, x1 = max(0, o["x"] + mx), min(W, o["x"] + o["w"] - mx)
    y0, y1 = max(0, o["y"] + my), min(H, o["y"] + o["h"] - my)
    if x1 - x0 < 8 or y1 - y0 < 8:
        return None, 0.0
    sub = a[y0:y1, x0:x1].reshape(-1, 3)
    med = np.median(sub, axis=0)
    phang = float((np.abs(sub - med) <= LECH_PHANG).all(axis=1).mean())
    hex_ = "#%02X%02X%02X" % tuple(int(v) for v in med)
    return hex_, phang


def lech_hex(a, b):
    return max(abs(int(a[i:i + 2], 16) - int(b[i:i + 2], 16)) for i in (1, 3, 5))


def tach_bo(khung_o, t_tat_ca):
    """Tach BO theo luat task (buoc 4).

    `khung_o` = {index khung: {(hang,cot): hex}}.

    - the lien tuc, tap hex chi TANG -> cung bo (them the vao bo);
    - the bi THAY mau (lech > LECH_MAU/kenh) hoac BIEN MAT (khong con) ->
      bo moi bat dau tu khung do; the khac hien lai sau do thi vao bo moi;
    - ca bo bien mat >= GAP_BO giay -> bo moi.
    Tra ve list bo {t_bat_dau, t_ket_thuc, the: {(hang,cot): hex}, khung: [i]}.
    """
    bo = []
    hien_tai = None
    mat_tu = None
    for i in sorted(khung_o):
        t = t_tat_ca[i]
        o = khung_o[i]
        if hien_tai is None:
            if o:
                hien_tai = {"t_bat_dau": t, "t_ket_thuc": t,
                            "the": dict(o), "khung": [i]}
                mat_tu = None
            continue
        # bo da day du: moi the cua bo phai con mat trong khung nay
        thay = [k for k in hien_tai["the"]
                if k not in o or lech_hex(hien_tai["the"][k], o[k]) > LECH_MAU]
        if thay:
            # the bi thay / bien mat -> dong bo, mo bo moi tu khung nay.
            # Nhung neu o moi chi la SUBSET (vai the chua hien lai) thi bo cu
            # van la giai doan cua cung chuoi: danh dau ket thuc bo cu.
            bo.append(hien_tai)
            hien_tai = ({"t_bat_dau": t, "t_ket_thuc": t, "the": dict(o),
                         "khung": [i]} if o else None)
            mat_tu = None if o else t
            continue
        if not o:
            if mat_tu is None:
                mat_tu = t
            if t - mat_tu >= GAP_BO - 1e-9:
                bo.append(hien_tai)
                hien_tai = None
                mat_tu = None
            else:
                hien_tai["t_ket_thuc"] = t
                hien_tai["khung"].append(i)
            continue
        mat_tu = None
        hien_tai["the"].update(o)
        hien_tai["t_ket_thuc"] = t
        hien_tai["khung"].append(i)
    if hien_tai:
        bo.append(hien_tai)
    # bo chi co 1 the sau khi bo khac la phan du cua bo do (the hien cham):
    # gop neu tap cua no la tap con cua bo truoc va cach < 2 s
    return bo


def anh_trung_vi(fs, o, idx, duoi=1.45):
    """Anh TRUNG VI cua vung o (kem phan DUOI the de lay nhan) tren DUNG cac
    khung trong `idx` (index khung)."""
    chon = [fs[i] for i in idx]
    if not chon:
        return None, None
    x, y, w = o["x"], o["y"], o["w"]
    h = int(o["h"] * duoi)
    arr = np.stack([np.asarray(Image.open(f).convert("RGB"), dtype=np.int16)[
        y:y + h, x:x + w] for f in chon])
    med = np.median(arr, axis=0).astype(np.uint8)
    return Image.fromarray(med), chon[len(chon) // 2]


def quet_video(vid):
    tmp = tempfile.mkdtemp(prefix="t5-", dir="/tmp")
    try:
        ten_fs = cat(vid, tmp)
        fs = [os.path.join(tmp, f) for f in ten_fs]
        t_tat_ca = [(int(f[1:6]) - 1) / float(FPS) for f in ten_fs]
        luoi = hoc_luoi(fs[::2])
        if not luoi:
            return {"luoi": [], "bo": [], "khung": []}
        khung_o = {}
        for i, f in enumerate(fs):
            a = np.asarray(Image.open(f).convert("RGB"), dtype=np.int16)
            o_now = {}
            for o in luoi:
                hex_, phang = ruot_phang(a, o)
                if phang < PHANG:
                    continue
                o_now[(o["hang"], o["cot"])] = hex_
            khung_o[i] = o_now
        bo = tach_bo(khung_o, t_tat_ca)
        # gop bo trung: bo sau cung tap hex, cach < 1.5 s -> cung mot bo (nhieu
        # camera lam chroma nhay qua nguong LECH_MAU lam bo bi cat doi)
        gop = []
        for b in bo:
            if gop and set(gop[-1]["the"]) == set(b["the"]) and \
                    all(lech_hex(gop[-1]["the"][k], b["the"][k]) <= 10
                        for k in b["the"]) and \
                    b["t_bat_dau"] - gop[-1]["t_ket_thuc"] <= 1.5:
                gop[-1]["t_ket_thuc"] = b["t_ket_thuc"]
                gop[-1]["khung"] += b["khung"]
                gop[-1]["the"].update(b["the"])
                continue
            gop.append(b)
        bo = gop
        for n0, b in enumerate(bo, 1):
            b["thu_tu"] = n0
            b["t_hien"] = {}
            for k in b["the"]:
                b["t_hien"][k] = next(
                    (round(t_tat_ca[i], 2) for i in b["khung"]
                     if k in khung_o[i]), b["t_bat_dau"])
        os.makedirs(os.path.join(BC, vid), exist_ok=True)
        for cu in os.listdir(os.path.join(BC, vid)):
            if cu.startswith("o"):
                os.unlink(os.path.join(BC, vid, cu))
        ra = []
        for n, b in enumerate(bo, 1):
            the = []
            for (hang, cot), hx in sorted(b["the"].items()):
                o = next(k for k in luoi
                         if (k["hang"], k["cot"]) == (hang, cot))
                idx_o = [i for i in b["khung"]
                         if (hang, cot) in khung_o[i]]
                anh, khung_giua = anh_trung_vi(fs, o, idx_o)
                if anh is None:
                    continue
                d = nhan5.doc_nhan(anh, hx, o["w"], o["h"])
                ten = "bo%d-o%d%d-t%05.2f.png" % (n, hang, cot, b["t_bat_dau"])
                anh.save(os.path.join(BC, vid, ten))
                the.append({
                    "hang": hang, "cot": cot,
                    "x": o["x"], "y": o["y"], "w": o["w"], "h": o["h"],
                    "hex": d["hex"], "nguon": d["nguon"],
                    "do_tin_cay": d["do_tin_cay"], "mau_pixel": d["mau_pixel"],
                    "text": d.get("text", ""), "phang": round(
                        ruot_phang(np.asarray(anh, dtype=np.int16), {
                            "x": 0, "y": 0, "w": o["w"], "h": o["h"]})[1], 3),
                    "khung_bang_chung": "bang-chung/%s/%s" % (vid, ten),
                    "t_hien": b["t_hien"].get((hang, cot), b["t_bat_dau"]),
                })
            # khung bang chung: khung co DU the nhat cua bo
            tot = max(b["khung"], key=lambda i: len(khung_o[i]))
            tt = t_tat_ca[tot]
            ten_bc = "bo%d-t%05.2f.png" % (n, tt)
            shutil.copy(fs[tot], os.path.join(BC, vid, ten_bc))
            ra.append({
                "thu_tu": n, "t_bat_dau": round(b["t_bat_dau"], 2),
                "t_ket_thuc": round(b["t_ket_thuc"], 2),
                "so_the": len(the), "the": the,
                "bang_chung": "bang-chung/%s/%s" % (vid, ten_bc),
                "t_bang_chung": round(tt, 2),
                "phu_hop": min(len(khung_o[i]) for i in b["khung"])
                == len(b["the"]),
            })
        kh = []
        for i in sorted(khung_o):
            kh.append({"t": round(t_tat_ca[i], 2),
                       "o": [{"hang": h, "cot": c, "hex": v}
                             for (h, c), v in sorted(khung_o[i].items())]})
        return {"luoi": luoi, "bo": ra, "khung": kh}
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    chi = [a for a in sys.argv[1:] if not a.startswith("-")]
    st, gb = con_cho()
    if not st:
        print("DUNG: chi con %.1f GB (< 4 GB)" % gb)
        return 2
    presets = json.load(open(os.path.join(ROOT, "presets.json"), encoding="utf-8"))
    vids = sorted({b["video_id"] for b in presets})
    if chi:
        vids = [v for v in vids if v in set(chi)]
    p_out = os.path.join(ROOT, "the-luoi.json")
    ket = {}
    if os.path.exists(p_out):
        ket = json.load(open(p_out, encoding="utf-8"))
    for i, vid in enumerate(vids, 1):
        d = quet_video(vid)
        ket[vid] = d
        json.dump(ket, open(p_out, "w", encoding="utf-8"), ensure_ascii=False)
        print("[%d/%d] %s: luoi %d o, %d bo, so the %s"
              % (i, len(vids), vid, len(d["luoi"]), len(d["bo"]),
                 [b["so_the"] for b in d["bo"]]), flush=True)
    print("xong: the-luoi.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
