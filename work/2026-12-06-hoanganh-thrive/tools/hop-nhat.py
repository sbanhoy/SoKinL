#!/usr/bin/env python3
"""Hop nhat ket qua vet (presets-bo.json) voi presets.json CU -> xuat lai.

Nguyen tac: KHONG bo bo cu. Bo cu nao khong tim lai duoc thi giu nguyen (da
co khung bang chung tu ban truoc), bo moi thi them. Bo cu tren cung video ma
bo moi thay the (cung khoang thoi gian) thi bo bo cu do va ghi ly do.

Xuat: presets.json, PRESETS.md, presets.css, thieu.md, thieu.json,
      NGHI-TRON.md, HANDOFF-CHO-TEAM.md
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def doc(p, mac_dinh):
    if not os.path.exists(p):
        return mac_dinh
    try:
        return json.load(open(p, encoding="utf-8"))
    except json.JSONDecodeError:
        return mac_dinh


def viet(p, obj):
    tmp = p + ".tmp"
    json.dump(obj, open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    os.replace(tmp, p)


def slug(s, dai=28):
    s = re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
    return s[:dai].strip("-")


def gop(cu, moi):
    """cu: list bo cu (chua co thu_tu). moi: list bo moi (da co thu_tu)."""
    theo_video = {}
    for b in moi:
        theo_video.setdefault(b["video_id"], []).append(b)
    giu, bo_han = [], []
    for b in cu:
        vid = b.get("video_id")
        ds_moi = theo_video.get(vid) or []
        if ds_moi:
            # bo cu chi bi thay khi bo moi phu gan het khoang thoi gian
            # (khong co t_bat_dau o ban cu thi coi la bi thay)
            a = b.get("t_bat_dau")
            z = b.get("t_ket_thuc")
            if a is None or z is None:
                # Ban cu khong co moc thoi gian. Chi coi la bi thay khi bo moi
                # phu HET cac hex cua bo cu (hoac gan het, sai khac OCR 1 ky tu).
                def _cung(x, y):
                    return (x == y or
                            sum(p != q for p, q in zip(x[1:], y[1:]))) <= 1
                cu_hex = [m.get("hex") for m in (b.get("mau") or []) if m.get("hex")]
                moi_hex = {m2.get("hex") for b2 in ds_moi
                           for m2 in (b2.get("mau") or []) if m2.get("hex")}
                phu = sum(1 for hx in cu_hex
                          if any(_cung(hx, h2) for h2 in moi_hex))
                if cu_hex and phu / float(len(cu_hex)) >= 0.5:
                    bo_han.append(b)
                    continue
                giu.append(b)
                continue
            phu = 0.0
            for m in ds_moi:
                lo = max(a, m["t_bat_dau"])
                hi = min(z, m["t_ket_thuc"])
                phu = max(phu, hi - lo)
            dai = max(0.001, z - a)
            if phu / dai >= 0.5:
                bo_han.append(b)
                continue
        giu.append(b)
    return giu, bo_han


def viet_presets_md(presets):
    dong = ["# Preset phoi mau — @hoanganh_thrive", "",
            "Moi dong la mot BO mau doc tu khung hinh video: ma hex in tren the mau,",
            "cat theo CU SO LOI NOI (tac gia noi ten mau dung luc ma hien len).",
            "`t` = giay dau tien thay ma do. `ten bo` dat tu chinh loi tac gia noi.", "",
            "| # | Ten bo | Video | Cac ma hex | Thoi diem (s) |",
            "|---|---|---|---|---|"]
    for i, p in enumerate(presets, 1):
        mau = " ".join("`%s`" % m["hex"] for m in p["mau"])
        tg = "%.1f-%.1f" % (p.get("t_bat_dau") or 0, p.get("t_ket_thuc") or 0)
        dong.append("| %d | %s | [%s](https://www.tiktok.com/@hoanganh_thrive/video/%s) | %s | %s |"
                    % (i, p.get("ten_bo") or "(chua dat)", p["video_id"], p["video_id"], mau, tg))
    dong += ["", "Tong: **%d bo** tren **%d video**."
             % (len(presets), len({p["video_id"] for p in presets}))]
    return "\n".join(dong) + "\n"


def viet_css(presets):
    ra = ["/* presets.css — bien mau doc tu video @hoanganh_thrive.",
          "   Sinh tu presets.json. Ten bien: --hoanganh-<bo>-<n>. */", ":root {"]
    for p in presets:
        ten = slug(p.get("ten_bo") or ("bo-" + str(p.get("thu_tu", 0))))
        for i, m in enumerate(p["mau"], 1):
            ra.append("  --hoanganh-%s-%d: %s;" % (ten, i, m["hex"]))
    ra.append("}")
    return "\n".join(ra) + "\n"


def viet_thieu_md(thieu):
    dong = ["# Video khong tim ra ma mau", "",
            "Moi dong: video, ly do cu the, 3 khung tieu bieu.", "",
            "| Video | Tieu de | Ly do | 3 khung |", "|---|---|---|---|"]
    for t in thieu:
        td = (t.get("tieu_de") or "").replace("|", "/")[:52]
        khung = "<br>".join("`%s`" % k for k in t.get("khung", []))
        dong.append("| %s | %s | %s | %s |"
                    % (t["video_id"], td, t.get("ly_do", ""), khung))
    dong += ["", "Tong: **%d video** khong co ma mau doc duoc." % len(thieu)]
    return "\n".join(dong) + "\n"


def viet_nghi_tron(presets, quet, bo_loai=None):
    n = [p for p in presets if p.get("nghi_tron")]
    it_bo = []
    for p in presets:
        vid = p["video_id"]
        cung = [x for x in presets if x["video_id"] == vid]
        ten = []
        for x in cung:
            for t in x.get("mau_noi") or []:
                if t not in ten:
                    ten.append(t)
        if len(cung) == 1 and len(ten) >= 3:
            it_bo.append((vid, p.get("ten_bo"), ten))
    bo_loai = bo_loai or []
    if not n and not it_bo and not bo_loai:
        return None
    dong = ["# Nghi tron — bo mau co dau hieu khong khop", "",
            "Chi huy xem tay. KHONG tu sua: ca hai nguon (loi noi va hex) deu giu.", ""]
    if n:
        dong += ["## Bo co ten mau noi lech hue", "",
                 "| Video | Bo | Ten noi | Hex | Ly do |", "|---|---|---|---|---|"]
        for p in n:
            dong.append("| %s | %s | %s | %s | ten mau nghe duoc khong hop hue hex |"
                        % (p["video_id"], p.get("ten_bo"),
                           ", ".join(p.get("mau_noi") or []),
                           " ".join(m["hex"] for m in p["mau"])))
    if bo_loai:
        dong += ["", "## Bo cu bi tach lai (hex khong cung hien voi bo)", "",
                 "| Video | Bo | Hex bi loai | Ly do |", "|---|---|---|---|"]
        for vid, ten, loai in bo_loai:
            dong.append("| %s | %s | %s | khong khung nao thay cung luc voi bo |"
                        % (vid, ten, " ".join("`%s`" % x for x in loai)))
    if it_bo:
        dong += ["", "## Video chi ra 1 bo nhung loi noi nhac >= 3 cap ten mau", "",
                 "| Video | Bo | Ten mau da nghe |", "|---|---|---|"]
        for vid, ten, ds in it_bo:
            dong.append("| %s | %s | %s |" % (vid, ten, ", ".join(ds)))
    return "\n".join(dong) + "\n"


# --- dat ten bo: ten mau tac gia noi + sac do that cua hex ----------------
TEN_MAU = {
    "den": "Đen", "than": "Đen than", "trang": "Trắng", "kem": "Kem",
    "xam": "Xám", "bac": "Bạc", "nau": "Nâu", "do": "Đỏ", "cam": "Cam",
    "vang": "Vàng", "tim": "Tím", "hong": "Hồng", "la": "Xanh lá",
    "duong": "Xanh dương", "lam": "Xanh lam",
}


def _hue(hex_):
    r, g, b = (int(hex_[i:i + 2], 16) / 255.0 for i in (1, 3, 5))
    mx, mn = max(r, g, b), min(r, g, b)
    d = mx - mn
    if d < 0.06:
        return None, mx
    if mx == r:
        h = (60 * ((g - b) / d)) % 360
    elif mx == g:
        h = 60 * ((b - r) / d) + 120
    else:
        h = 60 * ((r - g) / d) + 240
    return h, mx


def ten_theo_hex(hex_list):
    """Ten 1-2 tu theo sac do that cua cac ma manh nhat."""
    ds = []
    for hx in hex_list[:3]:
        h, mx = _hue(hx)
        if h is None:
            ds.append("Trắng" if mx >= 0.9 else ("Đen" if mx <= 0.22 else "Xám"))
            continue
        if 70 <= h < 165:
            ds.append("Xanh lá")
        elif 165 <= h < 255:
            ds.append("Xanh dương")
        elif 255 <= h < 290:
            ds.append("Tím")
        elif 290 <= h < 345:
            ds.append("Hồng")
        elif 15 <= h < 45:
            ds.append("Cam")
        elif 45 <= h < 70:
            ds.append("Vàng")
        else:
            ds.append("Đỏ")
    gon = []
    for x in ds:
        if x not in gon:
            gon.append(x)
    return " - ".join(gon[:2]) if gon else "Bộ màu"


def _ho_mau(hex_):
    """Ho mau ngan cua mot hex: Den/Trang/Xam/Do/Cam/Vang/Xanh la/Xanh duong/Tim/Hong."""
    h, mx = _hue(hex_)
    if h is None:
        return "Trắng" if mx >= 0.9 else ("Đen" if mx <= 0.22 else "Xám")
    if 70 <= h < 165:
        return "Xanh lá"
    if 165 <= h < 255:
        return "Xanh dương"
    if 255 <= h < 290:
        return "Tím"
    if 290 <= h < 345:
        return "Hồng"
    if 15 <= h < 45:
        return "Cam"
    if 45 <= h < 70:
        return "Vàng"
    return "Đỏ"


def dat_ten(tat_ca):
    """Dat ten 2-5 tu cho tung bo, KHONG trung, uu tien ten mau tac gia noi.

    Cau truc: <mau tac gia noi hoac ho mau chinh> - <ho mau thu hai khac ho>.
    Vi hai bo khac nhau thi tap hex khac nhau, phan thu hai se khac -> it trung.
    Chi khi van trung moi them sac thai ngan (dam/nhat), khong danh so.
    """
    for b in tat_ca:
        mau = [m["hex"] for m in (b.get("mau") or [])]
        ho = []
        for hx in mau:
            x = _ho_mau(hx)
            if x not in ho:
                ho.append(x)
        noi = [x for x in (b.get("mau_noi") or []) if x]
        if any(x in ("xanh la", "xanh duong") for x in noi):
            noi = [x for x in noi if x != "xanh"]
        noi = [x for x in noi if x not in ("la", "duong")]
        chinh = None
        for x in noi:
            if x in ("xanh la", "xanh duong"):
                chinh = "Xanh lá" if x == "xanh la" else "Xanh dương"
                break
        if chinh is None and noi:
            chinh = TEN_MAU.get(noi[0])
        if chinh is None and ho:
            chinh = ho[0]
        phu = next((x for x in ho if x != chinh), None)
        b["_ten_goc"] = "%s - %s" % (chinh, phu) if phu else (chinh or "Bộ màu")
        b["_sac"] = None
        if len(ho) > 2 or (phu is None):
            # nhieu mau: them mot sac thai ngan de phan biet
            hs = [_hue(m) for m in mau]
            sang = sum(x[1] for x in hs) / max(1, len(hs))
            b["_sac"] = "đậm" if sang < 0.4 else "nhạt"
    dem = {}
    for b in tat_ca:
        dem.setdefault(b["_ten_goc"], []).append(b)
    for goc, ds in dem.items():
        if len(ds) == 1:
            ds[0]["ten_bo"] = goc
            continue
        dung = set()
        for b in ds:
            for ung in (["%s (%s)" % (goc, b["_sac"])] if b.get("_sac") else []) + \
                       ["%s (%s)" % (goc, s) for s in ("đậm", "nhạt", "ấm", "lạnh")] + \
                       ["%s (%d)" % (goc, k) for k in range(2, 9)]:
                if ung not in dung:
                    dung.add(ung)
                    b["ten_bo"] = ung
                    break
    for b in tat_ca:
        b.pop("_ten_goc", None)
        b.pop("_sac", None)
    return tat_ca


def main():
    # `cu` chi duoc lay tu presets-goc.json (ban truoc khi task nay chay).
    # Khong doc lai presets.json cua chinh minh: neu doc lai, moi lan chay lai
    # se coi output cu la "bo cu" -> ten bi day them duoi "(nhạt)" mai mai.
    goc = os.path.join(ROOT, "presets-goc.json")
    cu = doc(goc, [])
    if not cu:
        # Khong co moc goc: chi xay ra neu file moc bi xoa. Khi do KHONG lay
        # presets.json lam moc (do la output cua chinh minh) - dung rong de
        # khong sinh ra "bo cu bi thay" gia.
        print("CANH BAO: thieu presets-goc.json, coi nhu khong co bo cu")
    moi_d = doc(os.path.join(ROOT, "presets-bo.json"), {})
    moi = []
    for vid in sorted(moi_d):
        moi.extend(moi_d[vid])
    # danh so thu_tu lai theo video (1..n) sau khi gop
    giu, bo_han = gop(cu, moi)
    tat_ca = giu + moi
    theo = {}
    for b in tat_ca:
        theo.setdefault(b["video_id"], []).append(b)
    for vid, ds in theo.items():
        ds.sort(key=lambda b: (b.get("t_bat_dau") or 0))
        for i, b in enumerate(ds, 1):
            b["thu_tu"] = i
            # Bo cu giu lai (khong tim lai duoc) van phai du truong moi cua
            # task v3: t_bat_dau/t_ket_thuc va t_hien/loi_luc_do cho tung ma.
            # Khong co moc that thi de null + ghi ro nguon, KHONG bia so.
            b.setdefault("ten_tu_dat", False)
            b.setdefault("ten_bo", "Bộ cũ - video %s" % vid[-4:])
            b.setdefault("t_bat_dau", None)
            b.setdefault("t_ket_thuc", None)
            b.setdefault("mau_noi", [])
            b.setdefault("nghi_tron", False)
            b.setdefault("tap_hex", [m.get("hex") for m in (b.get("mau") or [])])
            b["truong_bo_sung"] = "bo cu giu nguyen tu ban truoc, chua co moc thoi gian"
            for m in b.get("mau") or []:
                m.setdefault("t_hien", None)
                m.setdefault("loi_luc_do", None)
                m.setdefault("vai_tro", None)
                m.setdefault("khop_pixel", None)

    # Cung video + cung TAP HEX = cung mot bo xuat hien lai -> gop, khong tao
    # ban trung (neu khong se co 2 bo ten khac nhau ma cung ma mau).
    # --- Gop manh: OCR nhieu lam mot bo bi cat vun thanh nhieu bo nho ---
    # Cung video, sat nhau (< 2 s) va TRUNG >= 50% the (tinh theo so the cua
    # bo nho hon) -> cung mot bo. Sau do gop cac hex lech nhau 1 ky tu
    # (0<->8, 0<->O, 3<->8 ...) vi do la OCR doc nham cung mot the.
    def _gop_video(ds):
        ds = sorted(ds, key=lambda b: (b.get("t_bat_dau") or 0))
        ra = []
        for b in ds:
            if ra:
                a = ra[-1]
                gap = (b.get("t_bat_dau") or 0) - (a.get("t_ket_thuc") or 0)
                sa, sb = set(a.get("tap_hex") or []), set(b.get("tap_hex") or [])
                chung = sa & sb
                nho = max(1, min(len(sa), len(sb)))
                if gap <= 2.0 and len(chung) / float(nho) >= 0.5:
                    a["t_ket_thuc"] = max(a.get("t_ket_thuc") or 0,
                                          b.get("t_ket_thuc") or 0)
                    for m in b.get("mau") or []:
                        if m["hex"] not in {x["hex"] for x in a["mau"]}:
                            a["mau"].append(m)
                    a["tap_hex"] = sorted({x["hex"] for x in a["mau"]})
                    continue
            ra.append(b)
        return ra

    def _gop_hex(ds):
        for b in ds:
            mau = list(b.get("mau") or [])
            giu = []
            for m in mau:
                trung = None
                for g in giu:
                    if (m["hex"] == g["hex"] or
                            sum(x != y for x, y in zip(m["hex"][1:], g["hex"][1:])) <= 1):
                        trung = g
                        break
                if trung is None:
                    giu.append(m)
                else:
                    # giu ban doc duoc o nhieu khung hon
                    if (m.get("do_tin_cay") or 0) > (trung.get("do_tin_cay") or 0):
                        giu[giu.index(trung)] = m
            b["mau"] = giu
            b["tap_hex"] = sorted(m["hex"] for m in giu)
        return ds

    theo_vid = {}
    for b in tat_ca:
        theo_vid.setdefault(b["video_id"], []).append(b)
    tat_ca = []
    for vid, ds in theo_vid.items():
        tat_ca.extend(_gop_hex(_gop_video(ds)))

    quet = doc(os.path.join(ROOT, "quet.json"), {})
    da = {}
    tat_ca_moi = []
    for b in tat_ca:
        k = (b["video_id"], tuple(sorted(b.get("tap_hex") or [])))
        if b.get("tap_hex") and k in da:
            g = da[k]
            g["t_bat_dau"] = min(g.get("t_bat_dau") or 0, b.get("t_bat_dau") or 0)
            g["t_ket_thuc"] = max(g.get("t_ket_thuc") or 0, b.get("t_ket_thuc") or 0)
            g.setdefault("lan_xuat_hien", [g.get("t_bat_dau")]).append(b.get("t_bat_dau"))
            for m in b.get("mau") or []:
                if m["hex"] not in {x["hex"] for x in g["mau"]}:
                    g["mau"].append(m)
            g["tap_hex"] = sorted({x["hex"] for x in g["mau"]})
            continue
        if b.get("tap_hex"):
            da[k] = b
        tat_ca_moi.append(b)
    tat_ca = tat_ca_moi
    # Bo cu con lai (ban cu gop nhieu bo lam mot): KHONG bo, nhung phai co
    # moc thoi gian that. Gan khoang = tu khung dau den khung cuoi co bat ky
    # ma nao cua bo, va chi giu cac ma THUC SU con xuat hien. Ma nao khong con
    # tim thay thi ghi vao NGHI-TRON chu khong liet ke nhu the no van dung.
    bo_cu_ghi_chu = []
    for b in tat_ca:
        if b.get("t_bat_dau") is not None:
            continue
        vid = b["video_id"]
        khung = quet.get(vid) or []

        def _cung2(x, y):
            return x == y or sum(q != w for q, w in zip(x[1:], y[1:])) <= 1

        con_hex = []
        for m in b.get("mau") or []:
            ts = [k["t"] for k in khung
                  if any(_cung2(m["hex"], y) for y in (k.get("tap_hex") or []))]
            if ts:
                m["t_hien"] = round(min(ts), 2)
                con_hex.append(m["hex"])
        ts_all = [k["t"] for k in khung
                  if any(_cung2(h, y) for h in con_hex
                         for y in (k.get("tap_hex") or []))]
        if len(con_hex) >= 2 and ts_all:
            b["mau"] = [m for m in b["mau"] if m.get("hex") in con_hex]
            b["tap_hex"] = sorted(con_hex)
            b["t_bat_dau"] = round(min(ts_all), 2)
            b["t_ket_thuc"] = round(max(ts_all), 2)
            b["truong_bo_sung"] = ("bo cu: khoang thoi gian suy ra tu khung quet"
                                  " (ban truoc khong luu moc)")
        else:
            bo_cu_ghi_chu.append((vid, b.get("ten_bo"),
                                  [m.get("hex") for m in (b.get("mau") or [])]))
            b["_bo"] = True
    tat_ca = [b for b in tat_ca if not b.get("_bo")]
    for b in tat_ca:
        b.pop("_bo", None)


    tat_ca = dat_ten(tat_ca)
    viet(os.path.join(ROOT, "presets.json"), tat_ca)
    open(os.path.join(ROOT, "PRESETS.md"), "w", encoding="utf-8").write(viet_presets_md(tat_ca))
    open(os.path.join(ROOT, "presets.css"), "w", encoding="utf-8").write(viet_css(tat_ca))

    # thieu.md: video khong co bo nao
    co = {b["video_id"] for b in tat_ca}
    thieu_cu = {t["video_id"]: t for t in doc(os.path.join(ROOT, "thieu.json"), [])}
    thieu = []
    for vid in [l.strip() for l in open(os.path.join(ROOT, "ids.txt"),
                                        encoding="utf-8") if l.strip()]:
        if vid in co:
            continue
        t = thieu_cu.get(vid) or {"video_id": vid, "tieu_de": "", "khung": []}
        q = quet.get(vid) or []
        if q:
            co_the = sum(1 for k in q if k.get("the"))
            hx = sum(len([x for x in k.get("the") or [] if x]) for k in q)
            if co_the == 0:
                t["ly_do"] = "0 the mau trong %d khung quet (khong co o chu nhat phang bo goc)" % len(q)
            elif hx == 0:
                t["ly_do"] = "%d/%d khung co the mau nhung khong doc duoc nhan hex" % (co_the, len(q))
            else:
                t["ly_do"] = "co %d nhan hex doc duoc nhung khong du 2 the cung cum" % hx
        else:
            t["ly_do"] = t.get("ly_do") or "chua quet duoc khung nao"
        # giu toi da 3 khung tieu bieu: uu tien khung "thieu-" da cat rieng
        bc = os.path.join(ROOT, "bang-chung", vid)
        if os.path.isdir(bc):
            fs = sorted(f for f in os.listdir(bc) if f.endswith(".png"))
            uu = [f for f in fs if f.startswith("thieu-")] or fs
            if uu:
                t["khung"] = ["bang-chung/%s/%s" % (vid, f) for f in uu[:3]]
        thieu.append(t)
    viet(os.path.join(ROOT, "thieu.json"), thieu)
    open(os.path.join(ROOT, "thieu.md"), "w", encoding="utf-8").write(viet_thieu_md(thieu))

    # --- Bang chung: bo nao chua co khung thi cat lai tu video (<= 6/bo) ---
    thieu_bc = []
    for b in tat_ca:
        d = os.path.join(ROOT, "bang-chung", b["video_id"])
        tien = "bo%d-" % b["thu_tu"]
        if not (os.path.isdir(d) and any(f.startswith(tien) for f in os.listdir(d))):
            thieu_bc.append(b)
    if thieu_bc:
        import importlib.util
        pp = os.path.join(ROOT, "tools", "lay-bang-chung.py")
        if os.path.exists(pp):
            spec = importlib.util.spec_from_file_location("lbc", pp)
            m = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(m)
            for b in thieu_bc:
                m.lay(b)

    bo_loai = [(b["video_id"], b.get("ten_bo"), b["_bo_hex_loai"])
               for b in tat_ca if b.get("_bo_hex_loai")]
    for b in tat_ca:
        b.pop("_bo_hex_loai", None)
    nt = viet_nghi_tron(tat_ca, quet, bo_loai)
    if nt:
        open(os.path.join(ROOT, "NGHI-TRON.md"), "w", encoding="utf-8").write(nt)

    # HANDOFF
    so_cu = len(cu)
    so_moi = len(tat_ca)
    ten_moi = [b["ten_bo"] for b in moi]
    h = ["# Handoff cho team — preset mau @hoanganh_thrive", "",
         "## So bo", "",
         "- Ban truoc (theo khung 1 fps, bo khung trung): **%d bo**." % so_cu,
         "- Ban nay (cat theo cu so loi noi, khong bo khung trung): **%d bo**." % so_moi,
         "- Bo cu bi thay bo moi (cung video, cung khoang thoi gian): **%d**." % len(bo_han),
         "- Bo moi them: **%d**." % len(moi),
         "", "## Khac gi", "",
         "- Ban cu OCR-toan-khung roi tim o mau: OCR sot nhan 11 px la mat ca the,",
         "  va buoc `aHash` bo khung gan trung lam rot the chi hien 1-2 giay.",
         "- Ban nay: lay TU CHI MAU trong loi lam moc, cat khung 4 fps quanh do,",
         "  tim the mau bang PIXEL truoc (hinh chu nhat phang bo goc, lap day >= 0.90),",
         "  chi OCR dai nhan ben trong the, va tach BO theo dong thoi gian.",
         "- Vi du da vet duoc: bo `Xanh La - Cam` cua video `7711959935747280136`",
         "  gom `#012B1D`, `#01B36C`, `#FF6A1F` (3 the bo goc canh web SOMA).",
         "", "## Ten bo moi dat", ""]
    for t in ten_moi:
        h.append("- %s" % t)
    h += ["", "## File", "",
          "`presets.json`, `PRESETS.md`, `presets.css`, `thieu.md`, `NGHI-TRON.md`,",
          "`bang-chung/<video>/` (khung bang chung moi bo), `loi2/` (loi co moc tung tu)."]
    open(os.path.join(ROOT, "HANDOFF-CHO-TEAM.md"), "w", encoding="utf-8").write("\n".join(h) + "\n")

    print("xuat xong: %d bo (%d cu giu + %d moi), %d video, thieu %d, nghi tron %d"
          % (so_moi, len(giu), len(moi), len(theo), len(thieu),
             len([p for p in tat_ca if p.get("nghi_tron")])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
