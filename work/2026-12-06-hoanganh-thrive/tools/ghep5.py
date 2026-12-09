#!/usr/bin/env python3
"""ghep5.py — Buoc 3 + 5 cua task v5: doi chieu HAI CHIEU "mau duoc noi" voi
"the mau tim duoc", roi dat ten bo.

Vao:
  - `ghep/<id>.json`  (buoc 1: `lay-ten-mau.py`) — danh sach mau TAC GIA NOI,
    moi mau co `ten`, `t_noi` (moc bat dau noi), `chu_goc`, `cau`.
  - `the-luoi.json`   (buoc 2+4: `the5.py`) — cac BO the mau tim bang pixel,
    moi the co `hex`, `t_hien`, `khung_bang_chung`.

Cach doi chieu:
  1. Voi moi mau duoc noi, tim the MOI XUAT HIEN trong cua so
     [t_noi - 1.0, t_noi + 2.5] (dung luat task). The da duoc mau khac chiem
     thi khong lay lan nua -> ghep 1-1, theo thu tu xuat hien.
  2. `khop_hue`: ten tac gia noi co cung ho mau voi hex cua the?
     (do, cam, vang, xanh la, xanh duong, tim, hong; den/trang/xam/kem theo do
     sang). Ten noi ma khong khop ho -> van ghep nhung co `khop_hue: false` va
     ghi vao `lech_hue` de nguoi soi.
  3. Mau duoc noi ma KHONG tim duoc the -> `thieu_the`, xuat 3 khung quanh
     `t_noi` vao `qc-mat/thieu-the/`.
  4. The co ma KHONG duoc noi -> `the_khong_noi` (van giu the, chi canh bao).
  5. `ten_mau[]` = dung ten tac gia noi (da sua chinh ta) khi khop hue; ten bo
     = cac ten do theo thu tu xuat hien, duy nhat.
  6. `loi_luc_do` = cau tac gia noi luc bo hien (khong de rong).

Ghi lai `ghep/<id>.json` (muc `bo`) va `ghep-tat-ca.json` (tong hop).
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import vet as V          # noqa: E402  (hue_cua, bo_dau)

GHEP = os.path.join(ROOT, "ghep")
QCMAT = os.path.join(ROOT, "qc-mat")
THIEU_THE = os.path.join(QCMAT, "thieu-the")
VID = os.path.join(ROOT, "video")
CUA_SO_TRUOC = 1.0
CUA_SO_SAU = 2.5

# ho mau cua ten tac gia noi -> tap hue chap nhan (do)
# Nguong rong co chu y: ten mau cua tac gia la cam giac, khong phai so do.
# Chi bao LECH khi khac HAN (vd noi "tim" ma the la vang) — tranh bao dong
# gia tren cac mau sat ranh gioi (hue 257 giua xanh duong va tim).
HUE_TEN = {
    # Nguong RONG co chu y: ten mau tac gia noi la cam giac, khong phai so do.
    # Chi bao LECH khi khac HAN (noi "tim" ma the la vang), khong bat oan mau
    # sat ranh gioi (hue 330 giua hong va do, hue 210 giua xanh duong va tim).
    "do": lambda h, mx: h is not None and (h >= 330 or h <= 22),
    "cam": lambda h, mx: h is not None and 2 <= h < 55,
    "vang": lambda h, mx: h is not None and 35 <= h < 80,
    "xanh la": lambda h, mx: h is not None and 60 <= h < 185,
    # "xanh" mot minh: tac gia hay dung chung cho ca ho xanh, khong bat loi
    "xanh": lambda h, mx: h is not None and 55 <= h < 285,
    "xanh duong": lambda h, mx: h is not None and 160 <= h < 285,
    "tim": lambda h, mx: h is not None and 240 <= h < 340,
    "hong": lambda h, mx: h is not None and (h >= 295 or h <= 12),
    # mau khong hue: phan theo DO SANG, va THE RAT TOI van la "den" du hue
    # lech nhe (video nen lam hue nhay)
    "den": lambda h, mx: mx < 0.22,
    "xam": lambda h, mx: (h is None and 0.22 <= mx < 0.93) or mx < 0.45,
    "trang": lambda h, mx: mx >= 0.90,
    "kem": lambda h, mx: mx >= 0.78,
    "nau": lambda h, mx: h is not None and 5 <= h < 55,
    "bac": lambda h, mx: mx >= 0.60,
    # "xanh neon"/"xanh pastel" la ten ghep (chi do choi/do dam), khong phai ho
    "xanh neon": lambda h, mx: h is not None and 55 <= h < 285,
    # "pastel" = nhat/pha trang: chap nhan ca mau it bao hoa, khong chi ho xanh
    "xanh pastel": lambda h, mx: (h is not None and 40 <= h < 320) or mx >= 0.55,
    # "neon" mot minh: tac gia chi do choi, khong chi ho mau -> chap nhan moi ho
    "neon": lambda h, mx: True,
}


def chuan(s):
    return V.bo_dau(s).strip()


def ho_cua_ten(ten):
    """Ho mau chinh cua mot ten tac gia noi (bo tu bo nghia)."""
    c = chuan(ten)
    for k in ("xanh la", "xanh duong", "xanh navy", "xanh cobalt", "xanh azure",
              "xanh royal", "xanh acid", "xanh neon", "xanh pastel", "xanh mint",
              "xanh thep", "xanh bang ha", "xanh ai cap", "xanh da troi",
              "xanh xa phia", "xanh dai duong", "xanh nuoc bien", "trang kem",
              "trang nga", "trang suong", "trang tuyet", "trang may",
              "den than", "xam bac", "tim dien", "tim than"):
        if c.startswith(k):
            return {"xanh la": "xanh la", "xanh duong": "xanh duong",
                    "xanh navy": "xanh duong", "xanh cobalt": "xanh duong",
                    "xanh azure": "xanh duong", "xanh royal": "xanh duong",
                    "xanh acid": "xanh la", "xanh neon": "xanh neon",
                    "xanh ai cap": "xanh duong",
                    "xanh mint": "xanh la", "xanh pastel": "xanh pastel",
                    "xanh thep": "xanh duong", "xanh bang ha": "xanh duong",
                    "xanh ai cap": "xanh duong", "xanh da troi": "xanh duong",
                    "xanh xa phia": "xanh duong", "xanh dai duong": "xanh duong",
                    "xanh nuoc bien": "xanh duong", "trang kem": "kem",
                    "trang nga": "kem", "trang suong": "trang",
                    "trang tuyet": "trang", "trang may": "trang",
                    "den than": "den", "xam bac": "xam", "tim dien": "tim",
                    "tim than": "tim"}[k]
    if c.startswith("xanh"):
        # "xanh" MOT MINH: tac gia dung chung cho ca ho xanh -> ho "xanh"
        # (nguong rong nhat). Cac ten gop da xu ly o vong tren.
        return "xanh la" if c == "xanh la" else (
            "xanh" if c == "xanh" else "xanh duong")
    for k in ("nau", "bac"):
        if c == k or c.startswith(k + " "):
            return k
    for k in HUE_TEN:
        if c == k or c.startswith(k + " "):
            return k
    return None


def khop(ten, hex_):
    ho = ho_cua_ten(ten)
    h, mx = V.hue_cua(hex_)
    if not ho:
        return None
    return bool(HUE_TEN[ho](h, mx))


def lech_hue(ten, hex_):
    """Mo ta ngan vi sao ten tac gia noi lech ho mau cua the."""
    ho = ho_cua_ten(ten)
    h, mx = V.hue_cua(hex_)
    that = V.hue_cua(hex_)
    if h is None:
        that_s = "xam/den/trang (mau khong co hue, sang %.2f)" % mx
    else:
        that_s = "hue %.0f do" % h
    return "noi %r (%s) nhung the %s co %s" % (ten, ho, hex_, that_s)


def cat_khung(vid, t, out_dir, tien_to):
    """Cat 3 khung quanh t (t-0.5, t, t+0.8) de lam bang chung thieu the."""
    os.makedirs(out_dir, exist_ok=True)
    ra = []
    for n, dt in enumerate((-0.5, 0.0, 0.8), 1):
        tt = max(0.0, t + dt)
        ten = "%s-t%05.2f-%d.png" % (tien_to, t, n)
        r = subprocess.run(
            ["ffmpeg", "-v", "error", "-nostdin", "-y", "-ss", "%.3f" % tt,
             "-i", os.path.join(VID, vid + ".mp4"), "-frames:v", "1",
             os.path.join(out_dir, ten)], capture_output=True, text=True)
        p = os.path.join(out_dir, ten)
        if os.path.exists(p) and os.path.getsize(p) > 0:
            ra.append("qc-mat/thieu-the/%s" % ten)
    return ra


def ghep_video(vid, ds_noi, d_the):
    """Ghep 1-1 mau duoc noi -> the moi xuat hien trong cua so."""
    the = []
    for b in d_the.get("bo") or []:
        for t in b["the"]:
            the.append({"bo": b["thu_tu"], "hex": t["hex"],
                        "t_hien": t.get("t_hien", b["t_bat_dau"]),
                        "t_bat_dau": b["t_bat_dau"],
                        "t_ket_thuc": b["t_ket_thuc"],
                        "hang": t["hang"], "cot": t["cot"],
                        "nguon": t["nguon"],
                        "khung_bang_chung": t["khung_bang_chung"]})
    the.sort(key=lambda z: (z["t_hien"], z["hang"], z["cot"]))
    da = set()
    ket = []
    for x in ds_noi:
        a, b = x["t_noi"] - CUA_SO_TRUOC, x["t_noi"] + CUA_SO_SAU
        ung = [t for i, t in enumerate(the) if i not in da and a <= t["t_hien"] <= b]
        # Uu tien the hien SOM NHAT trong cua so (tac gia noi ten mau dung luc
        # the HIEN len), roi moi den gan t_noi. Cua so sau 2.5 s de chiu sai
        # moc whisper; the hien sau t_noi la the cua cau SAU, khong phai cua
        # ten vua noi.
        ung.sort(key=lambda t: (max(0.0, t["t_hien"] - x["t_noi"]),
                                abs(t["t_hien"] - x["t_noi"]),
                                t["hang"], t["cot"]))
        y = dict(x)
        if ung:
            t = ung[0]
            da.add(the.index(t))
            y.update({"hex": t["hex"], "t_hien": t["t_hien"],
                      "bo": t["bo"], "nguon_the": t["nguon"],
                      "khop_hue": khop(x["ten"], t["hex"]),
                      "khung_bang_chung": t["khung_bang_chung"]})
            if y["khop_hue"] is False:
                y["lech_hue"] = lech_hue(x["ten"], t["hex"])
        else:
            y.update({"hex": None, "t_hien": None, "bo": None,
                      "khop_hue": None, "thieu_the": True})
            y["khung_thieu"] = cat_khung(
                vid, x["t_noi"], THIEU_THE,
                "%s-%s" % (vid, re.sub(r"[^\w]+", "-", chuan(x["ten"]))[:24]))
        ket.append(y)
    khong_noi = []
    for i, t in enumerate(the):
        if i in da:
            continue
        khong_noi.append({"hex": t["hex"], "t_hien": t["t_hien"],
                          "bo": t["bo"], "hang": t["hang"], "cot": t["cot"],
                          "nguon": t["nguon"]})
    return ket, khong_noi, the


def ten_bo(ds_noi_ghep, ds_the):
    """`ten_bo` = ten TAC GIA NOI theo thu tu XUAT HIEN cua the, duy nhat.

    Giu ca ten co `khop_hue: false` (lech hue da ghi rieng o `lech_hue`):
    ten bo phai la ten tac gia noi, khong phai ten tu dat.
    """
    ten = []
    for x in sorted(ds_noi_ghep, key=lambda z: (z["t_hien"] or 9e9)):
        if x.get("thieu_the"):
            continue
        t = x.get("ten_hien_thi") or x["ten"]
        if t not in ten:
            ten.append(t)
    if not ten:
        # khong co ten nao khop: dat theo sac do that cua cac the
        for m in ds_the:
            t = V.ten_bo_tu([], [m["hex"]], 0)
            t = t.split(" - ")[0].lower()
            if t not in ten:
                ten.append(t)
    return " - ".join(x[:1].upper() + x[1:] for x in ten)


def main():
    chi = [a for a in sys.argv[1:] if not a.startswith("-")]
    # tieu de / ngay tu meta.jsonl (de xuat PRESETS.md)
    meta = {}
    pm = os.path.join(ROOT, "meta.jsonl")
    if os.path.exists(pm):
        for dong in open(pm, encoding="utf-8"):
            try:
                m = json.loads(dong)
            except json.JSONDecodeError:
                continue
            vid = str(m.get("id") or m.get("video_id") or "")
            if vid:
                meta[vid] = {"tieu_de": m.get("title") or m.get("tieu_de") or "",
                             "ngay": (m.get("create_time") or m.get("ngay") or "")[:10]}
    g_meta = meta
    p_the = os.path.join(ROOT, "the-luoi.json")
    if not os.path.exists(p_the):
        print("LOI: thieu the-luoi.json (chay tools/the5.py truoc)")
        return 1
    d_the = json.load(open(p_the, encoding="utf-8"))
    vids = sorted(d_the)
    if chi:
        vids = [v for v in vids if v in set(chi)]
    os.makedirs(THIEU_THE, exist_ok=True)
    tong = {"mau_noi": 0, "ghep": 0, "thieu_the": 0, "the_khong_noi": 0,
            "lech_hue": 0, "bo": 0, "video": 0}
    for i, vid in enumerate(vids, 1):
        p_g = os.path.join(GHEP, vid + ".json")
        if not os.path.exists(p_g):
            print("[%d/%d] %s: KHONG co ghep/%s.json (bo qua)" % (i, len(vids), vid, vid))
            continue
        g = json.load(open(p_g, encoding="utf-8"))
        ds_noi = g.get("mau_noi") or []
        ds_ghep, khong_noi, the = ghep_video(vid, ds_noi, d_the[vid])
        # bo: chi giu bo co it nhat 1 the duoc noi/giu
        bo = []
        for b in d_the[vid]["bo"]:
            the_b = [x for x in ds_ghep
                     if x.get("bo") in b.get("goc_bo", [b["thu_tu"]])]
            noi_b = [x for x in the_b if not x.get("thieu_the")]
            if not noi_b:
                continue
            loi = ""
            for x in sorted(noi_b, key=lambda z: z["t_hien"]):
                if x.get("cau"):
                    loi = x["cau"]
                    break
            if not loi:
                for x in sorted(ds_noi, key=lambda z: z["t_noi"]):
                    if b["t_bat_dau"] - 3 <= x["t_noi"] <= b["t_ket_thuc"]:
                        loi = x["cau"]
                        break
            bo.append({
                "video_id": vid, "bo_goc": b["thu_tu"], "thu_tu": b["thu_tu"],
                "t_bat_dau": b["t_bat_dau"], "t_ket_thuc": b["t_ket_thuc"],
                "so_the": b["so_the"],
                "tap_hex": sorted({t["hex"] for t in b["the"]}),
                "ten_mau": [x.get("ten_hien_thi") or x["ten"]
                            for x in sorted(noi_b, key=lambda z: z["t_hien"])],
                "mau": [{"hex": t["hex"], "nguon": t["nguon"],
                         "do_tin_cay": t["do_tin_cay"],
                         "mau_pixel": t["mau_pixel"],
                         "t_hien": t.get("t_hien", b["t_bat_dau"]),
                        "hang": t["hang"],
                         "cot": t["cot"],
                         "khung_bang_chung": t["khung_bang_chung"],
                         "ten_noi": next((x.get("ten_hien_thi") or x["ten"]
                                         for x in noi_b if x["hex"] == t["hex"]),
                                        None)}
                        for t in b["the"]],
                "bang_chung": b["bang_chung"],
                "goc_bo": [b["thu_tu"]],
                "loi_luc_do": loi,
                "the_khong_noi": [t["hex"] for t in b["the"]
                                  if not any(x["hex"] == t["hex"] for x in noi_b)],
            })
        # bo: gop bo la tap con lien ke cua bo sau (luat task buoc 4)
        bo = gop_bo_con(bo)
        for n, b in enumerate(bo, 1):
            b["thu_tu"] = n
            b["ten_bo"] = ten_bo([x for x in ds_ghep
                                  if x.get("bo") in b["goc_bo"]], b["mau"])
            b["ten_bo"] = duy_nhat_ten(b["ten_bo"], b["video_id"])
            _ten_da.add(b["ten_bo"])
            b.pop("goc_bo", None)
        for b in bo:
            b["tieu_de"] = g_meta.get(vid, {}).get("tieu_de") or ""
            b["ngay"] = g_meta.get(vid, {}).get("ngay") or ""
        g["bo"] = bo
        g["the_khong_noi"] = [x for x in khong_noi
                              if any(x["bo"] in b.get("goc_bo", [])
                                     for b in d_the[vid]["bo"])]
        g["thieu_the"] = [x for x in ds_ghep if x.get("thieu_the")]
        g["lech_hue"] = [x for x in ds_ghep if x.get("khop_hue") is False]
        json.dump(g, open(p_g, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        tong["mau_noi"] += len(ds_noi)
        tong["ghep"] += sum(1 for x in ds_ghep if not x.get("thieu_the"))
        tong["thieu_the"] += sum(1 for x in ds_ghep if x.get("thieu_the"))
        tong["the_khong_noi"] += len(g["the_khong_noi"])
        tong["lech_hue"] += len(g["lech_hue"])
        tong["bo"] += len(bo)
        tong["video"] += 1
        print("[%d/%d] %s: noi %d / ghep %d / thieu the %d / the khong noi %d"
              % (i, len(vids), vid, len(ds_noi), tong["ghep"],
                 sum(1 for x in ds_ghep if x.get("thieu_the")),
                 len(g["the_khong_noi"])), flush=True)
    json.dump(tong, open(os.path.join(GHEP, "tong-hop.json"), "w",
                         encoding="utf-8"), ensure_ascii=False, indent=1)
    print("xong: ghep/*.json; %s" % json.dumps(tong, ensure_ascii=False))
    return 0


def gop_bo_con(bo):
    """Bo chi la giai doan dau cua bo sau (tap con, lien nhau) -> GOP.

    Luat task buoc 4. Vi du `0041AD 08D3F8` gop vao bo co them the xanh la.
    Tra ve list bo da gop; `thu_tu` duoc danh lai o `main`.
    """
    ra = []
    for b in bo:
        gop = False
        for a in ra:
            ta, tb = set(a["tap_hex"]), set(b["tap_hex"])
            if ta < tb and b["t_bat_dau"] <= a["t_ket_thuc"] + 1.5:
                for m in a["mau"]:
                    if m["hex"] not in tb:
                        b["mau"].append(m)
                b["mau"].sort(key=lambda z: z["t_hien"])
                b["so_the"] = len(b["mau"])
                b["tap_hex"] = sorted(tb | ta)
                b["t_bat_dau"] = min(b["t_bat_dau"], a["t_bat_dau"])
                b["ten_mau"] = a["ten_mau"] + [t for t in b["ten_mau"]
                                              if t not in a["ten_mau"]]
                b["goc_bo"] = a["goc_bo"] + b["goc_bo"]
                ra[ra.index(a)] = b
                gop = True
                break
        if not gop:
            ra.append(b)
    return ra


# ten bo da dung trong lan chay nay (de ten duy nhat toan cuc, khong chi trong
# mot video: hai bo cung tap hex o hai video khac nhau van phai khac ten)
_ten_da = set()


def duy_nhat_ten(ten, vid):
    """Ten bo phai duy nhat toan cuc; trung thi them so thu tu."""
    p = os.path.join(ROOT, "presets.json")
    ds = []
    if os.path.exists(p):
        ds = json.load(open(p, encoding="utf-8"))
    da = {b["ten_bo"] for b in ds if b.get("ten_bo") and
          b.get("video_id") != vid} | _ten_da
    if ten not in da:
        return ten
    n = 2
    while "%s (%d)" % (ten, n) in da:
        n += 1
    return "%s (%d)" % (ten, n)


if __name__ == "__main__":
    sys.exit(main())
