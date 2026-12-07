#!/usr/bin/env python3
"""lay-ten-mau.py — Buoc 1 cua v5: lap "danh sach mau duoc noi" cho moi video
co the mau, tu `loi2/<id>.json` (moc tung tu).

Vi sao: cach anh Long day — tac gia NOI ten mau dung luc the mau do HIEN len.
Loi noi la DANH SACH DAP AN, khung hinh chi la noi lay ma hex. Ban v4b bo loi
nen sot the (vd bo `7710566099250728199` bo1 noi "than, xam, do" = 3 mau ma
chi ghi 2 the, sot the xam bac `#DFE5EB`).

Cach lam:
  1. Duyet tung tu cua loi2; tu nao la GOC mau thi mo mot cum.
  2. Gop cum toi 3 tu khi cac tu lien nhau (< 0.7 s): "den than", "xam bac",
     "cam bi ngo", "do scarlet"… Giu CA HAI: ten goc va ten gop.
  3. Bo cac tu chi thiet ke khong chi the: "mau", "tong", "sac" dung mot minh.
  4. `t_noi` = moc BAT DAU cua tu goc (thoi diem tac gia bat dau noi ten mau).
  5. Whisper nghe sai thi ghi ca `chu_goc` (nguyen van) + `ten` (sua chinh ta)
     va `sua` = true, de nguoi soi lai duoc.

Ghi `ghep/<id>.json` (muc `mau_noi`). Chay lai duoc, khong phu thuoc thu tu.

  python3 tools/lay-ten-mau.py            # moi video co the trong presets.json
  python3 tools/lay-ten-mau.py <id> ...
"""
import glob
import json
import os
import re
import sys
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOI2 = os.path.join(ROOT, "loi2")
GHEP = os.path.join(ROOT, "ghep")

# Tu goc chi mot mau (sau khi bo dau). "xanh" mot minh la mau nhung thuong
# phai gop voi tu sau ("xanh la", "xanh duong"); de nguyen va gop o buoc 2.
# Tu goc chi mot mau. TU BO NGHIA ("la", "duong", "neon", "pastel", "thanh",
# "cobalt"...) KHONG dung mot minh lam ten mau: chung chi co nghia khi gop
# voi "xanh"/"den"/"trang". Xu ly o bang CUM/BO_NGHIA.
GOC = {
    "den", "trang", "xam", "kem", "bac", "nau", "do", "cam", "vang", "hong",
    "tim", "xanh", "mint", "nau",
}

# Tu dem / tu thiet ke dung mot minh thi KHONG phai ten mau
RAC = {"mau", "tong", "sac", "toi", "sang", "dam", "nhat", "tuoi",
       "moi", "chut", "them", "bo", "cap", "phoi", "hop", "dep", "hon"}

# TU DEM: token (nguyen van, co dau) ma BO DAU trung ten mau nhung KHONG
# phai ten mau. Day la tu tieng Viet that; khong loc theo "sai chinh ta" duoc
# vi whisper nghe dung. Chi xet khi khong gop duoc cum nao co nghia.
TU_DEM = {
    "là", "lá", "lạ", "lả", "Là", "cảm", "cầm", "cám", "cảm,",
    "bỏ", "bờ", "bộ", "bơ,", "họ", "hờ", "hồ", "của họ",
    "phần", "phân", "sản", "sàn", "làm", "lại", "máy", "dạo", "đảo",
    "tuyển", "tuyến", "điện", "cực", "bị", "bì", "bí", "lần", "làn",
    "xôi", "ngã", "ngà", "kém", "kèm", "độ", "đến", "dèn", "nấu",
    "tìm", "mận", "xứ",
    "mực", "mục", "thành", "thanh", "thánh", "ben", "bên", "bền",
    "đến", "mức",
    # whisper nghe sai thanh tu dem thanh ten mau / bo nghia
    "đến", "mức", "đến mức", "tráng", "tranh", "máng", "phách",
    "xanh ra trời", "xanh đại dương",
}

# Ngu canh: mot ten mau chi duoc tinh khi dung trong CAU MAU that. Day la
# cach loc chinh: "cảm giác" khong phai ten mau, "thêm chút cam" thi phai.
TRUOC_MAU = {"them", "chut", "mau", "sac", "va", "voi", "phoi", "hop",
             "ket", "cua", "la", "nhung", "hay", "chi", "can", "mot", "boi",
             "tren", "nen", "trong", "sang", "dam", "nhat", "tuoi", "nhu",
             "thi", "se", "da", "dang", "rat", "kha", "hoi", "qua"}
SAU_MAU = {"ket", "hop", "voi", "va", "phoi", "tren", "nen", "nhu", "thi",
           "dep", "hon", "nhat", "dam", "tuoi", "sang", "trong", "cua"}

# Whisper hay nghe sai ten mau -> (chu goc, ten dung). Chi nhan khi chu goc
# xuat hien nhu mot TU rieng trong loi (khong sua giua tu khac).
SUA = {
    "trang": "trang", "tran": "trang", "trang,": "trang", "trang.": "trang",
    "xam": "xam", "xanh": "xanh",
    "cobalt": "xanh cobalt", "navy": "xanh navy", "azure": "xanh azure",
    "royal": "xanh royal", "acid": "xanh acid", "neon": "xanh neon",
    "pastel": "xanh pastel", "mint": "xanh mint", "bac": "xam bac",
    "burgundy": "do burgundy", "scarlet": "do scarlet", "vintage": "do vintage",
    "tennis": "vang tennis", "bo": "vang bo", "chanh": "vang chanh",
    "cuc": "vang cuc", "kim": "vang kim", "nga": "trang nga",
    "suong": "trang suong", "tuyet": "trang tuyet", "may": "trang may",
    "xoi": "hong xoi", "phan": "hong phan", "lan": "hong lan",
    "sakura": "hong sakura", "san": "hong san ho", "ho": "hong san ho",
    "dao": "cam dao", "quyt": "cam quyt", "bi": "cam bi ngo",
    "ngo": "cam bi ngo", "do.": "do",
}

# cum 2-3 tu co nghia -> ten chuan
# Whisper nghe sai ten mau (da doi chieu khung hinh): chuoi goc -> ten dung
NGHE_SAI = {
    "tìm mận": "tim than", "tìm mận,": "tim than",
    "có ban": "xanh cobalt", "xanh có ban": "xanh cobalt",
    "xanh ra trời": "xanh da troi",
    "tràn sáng": "trang sang", "tràn sáng,": "trang sang",
    "bê phổ": "kem", "xám pha xanh": "xam",
    # tac gia noi "mot chut mau neon" (khong noi ten ho) -> giu dung chu "neon"
    "màu neon": "neon", "màu neon,": "neon",
}

# Ten gop "GOC + neon/pastel" (vang neon, xanh neon, hong neon): hai tu nay
# chi co nghia khi di kem mot goc mau, nhung phai gop CA CAP.
CAP_NEON = {("vang", "neon"): "vang neon", ("xanh", "neon"): "xanh neon",
            ("hong", "neon"): "hong neon", ("do", "neon"): "do neon",
            ("tim", "neon"): "tim neon", ("cam", "neon"): "cam neon",
            ("trang", "neon"): "trang neon",
            ("xanh", "pastel"): "xanh pastel", ("tim", "pastel"): "tim pastel",
            ("hong", "pastel"): "hong pastel", ("vang", "pastel"): "vang pastel"}

CUM = {
    "den than": "den than", "den tuyen": "den than",
    "xam bac": "xam bac", "xam than": "xam than", "xam băng": "xam bac",
    "trang kem": "trang kem", "trang nga": "trang nga",
    "trang suong": "trang suong", "trang tuyet": "trang tuyet",
    "trang may": "trang may", "trang xa": "trang xa",
    "xanh la": "xanh la", "xanh la rung": "xanh la", "xanh la dam": "xanh la",
    "xanh la nhat": "xanh la", "xanh duong": "xanh duong",
    "xanh duong nhat": "xanh duong", "xanh navy": "xanh navy",
    "xanh cobalt": "xanh cobalt", "xanh azure": "xanh azure",
    "xanh royal": "xanh royal", "xanh acid": "xanh acid",
    "xanh neon": "xanh neon", "xanh mint": "xanh mint",
    "xanh bac ha": "xanh mint", "xanh bang ha": "xanh bang ha",
    "xanh thep": "xanh thep", "xanh dai duong": "xanh dai duong",
    "xanh nuoc bien": "xanh nuoc bien", "xanh ai cap": "xanh ai cap",
    "xanh da troi": "xanh da troi", "xanh ra troi": "xanh da troi",
    "xanh xa phia": "xanh xa phia", "xanh pastel": "xanh pastel",
    "xanh tim": "xanh tim",
    "do scarlet": "do scarlet", "do burgundy": "do burgundy",
    "do vintage": "do vintage", "do hoa anh tuc": "do anh tuc",
    "do dua xe": "do dua xe", "do ho phach": "do ho phach",
    "cam bi ngo": "cam bi ngo", "cam san ho": "cam san ho",
    "cam dao": "cam dao", "cam quyt": "cam quyt", "cam do": "cam do",
    "vang chanh": "vang chanh", "vang bo": "vang bo", "vang cuc": "vang cuc",
    "vang kim": "vang kim", "vang tennis": "vang tennis",
    "vang tuoi": "vang tuoi", "vang tranh": "vang chanh",
    "hong xoi": "hong xoi", "hong phan": "hong phan", "hong lan": "hong lan",
    "hong sakura": "hong sakura", "hong san ho": "hong san ho",
    "hong do": "hong do", "hong neon": "hong neon",
    "tim dien": "tim dien", "tim than": "tim than",
    "nau": "nau", "kem": "kem",
}

# Tu bo nghia di kem GOC mau -> ten gop. KHOA la (goc, tu sau) nen "đỏ neon"
# ra "do neon", khong bi bien thanh "xanh neon" (loi tung co o ban nhap).
BO_NGHIA = {
    ("den", "than"): "den than", ("den", "tuyen"): "den than",
    ("xam", "bac"): "xam bac",
    ("trang", "kem"): "trang kem", ("trang", "nga"): "trang nga",
    ("trang", "suong"): "trang suong", ("trang", "tuyet"): "trang tuyet",
    ("trang", "may"): "trang may", ("trang", "xa"): "trang xa",
    ("xanh", "la"): "xanh la", ("xanh", "duong"): "xanh duong",
    ("xanh", "navy"): "xanh navy", ("xanh", "cobalt"): "xanh cobalt",
    ("xanh", "azure"): "xanh azure", ("xanh", "royal"): "xanh royal",
    ("xanh", "acid"): "xanh acid", ("xanh", "neon"): "xanh neon",
    ("xanh", "mint"): "xanh mint", ("xanh", "pastel"): "xanh pastel",
    ("xanh", "thep"): "xanh thep", ("xanh", "tim"): "xanh tim",
    ("do", "scarlet"): "do scarlet", ("do", "burgundy"): "do burgundy",
    ("do", "vintage"): "do vintage", ("do", "neon"): "do neon",
    ("do", "tuoi"): "do tuoi",
    ("cam", "san"): "cam san ho", ("cam", "ho"): "cam san ho",
    ("cam", "dao"): "cam dao", ("cam", "quyt"): "cam quyt",
    ("cam", "do"): "cam do", ("cam", "bi"): "cam bi ngo",
    ("vang", "bo"): "vang bo", ("vang", "chanh"): "vang chanh",
    ("vang", "cuc"): "vang cuc", ("vang", "kim"): "vang kim",
    ("vang", "tennis"): "vang tennis", ("vang", "tuoi"): "vang tuoi",
    ("hong", "xoi"): "hong xoi", ("hong", "phan"): "hong phan",
    ("hong", "lan"): "hong lan", ("hong", "sakura"): "hong sakura",
    ("hong", "san"): "hong san ho", ("hong", "ho"): "hong san ho",
    ("hong", "neon"): "hong neon", ("hong", "do"): "hong do",
    ("tim", "dien"): "tim dien", ("tim", "than"): "tim than",
}

# "ngo" chi co nghia khi dung sau "bi" ("cam bi ngo"); "bi" mot minh la tu dem.
HAI_TU = {("bi", "ngo"): "cam bi ngo", ("san", "ho"): "cam san ho",
          ("ho", "phach"): "do ho phach",
          # whisper nghe sai ten mau (da kiem bang tay tren khung hinh)
          ("có", "ban"): "xanh cobalt", ("tìm", "mận"): "tim than",
          ("xanh", "có"): "xanh cobalt", ("tìm", "mận,"): "tim than"}


# Ten HIEN THI (tieng Viet co dau) cho tung ten chuan bo dau. Task yeu cau
# `ten_mau[]` la DUNG ten tac gia noi, da sua chinh ta -> phai co dau.
HIEN_THI = {
    "den": "đen", "den than": "đen than", "trang": "trắng",
    "trang kem": "trắng kem", "trang nga": "trắng ngà",
    "trang suong": "trắng sương", "trang tuyet": "trắng tuyết",
    "trang may": "trắng mây", "trang sang": "trắng sáng",
    "xam": "xám", "xam bac": "xám bạc", "xam than": "xám than",
    "kem": "kem", "bac": "bạc", "nau": "nâu",
    "do": "đỏ", "do neon": "đỏ neon", "do scarlet": "đỏ scarlet",
    "do burgundy": "đỏ burgundy", "do vintage": "đỏ vintage",
    "do dua xe": "đỏ đua xe", "do ho phach": "đỏ hổ phách",
    "do anh tuc": "đỏ anh túc", "do tuoi": "đỏ tươi",
    "cam": "cam", "cam bi ngo": "cam bí ngô", "cam san ho": "cam san hô",
    "cam dao": "cam đào", "cam quyt": "cam quýt", "cam do": "cam đỏ",
    "vang": "vàng", "vang cuc": "vàng cúc", "vang bo": "vàng bơ",
    "vang chanh": "vàng chanh", "vang kim": "vàng kim",
    "vang tennis": "vàng tennis", "vang tuoi": "vàng tươi",
    "vang neon": "vàng neon",
    "hong": "hồng", "hong xoi": "hồng xôi", "hong phan": "hồng phấn",
    "hong lan": "hồng lan", "hong sakura": "hồng sakura",
    "hong san ho": "hồng san hô", "hong neon": "hồng neon",
    "hong do": "hồng đỏ",
    "tim": "tím", "tim dien": "tím điện", "tim than": "tím than",
    "xanh": "xanh", "xanh la": "xanh lá", "xanh duong": "xanh dương",
    "xanh navy": "xanh navy", "xanh cobalt": "xanh cobalt",
    "xanh azure": "xanh azure", "xanh royal": "xanh royal",
    "xanh acid": "xanh acid", "xanh neon": "xanh neon",
    "xanh mint": "xanh mint", "xanh pastel": "xanh pastel",
    "xanh thep": "xanh thép", "xanh bang ha": "xanh băng hà",
    "xanh ai cap": "xanh ai cập", "xanh da troi": "xanh da trời",
    "xanh xa phia": "xanh xà phía", "xanh dai duong": "xanh đại dương",
    "xanh nuoc bien": "xanh nước biển", "xanh nhat": "xanh nhạt",
    "neon": "neon",
}


def hien_thi(ten):
    """Ten chuan (bo dau) -> ten hien thi tieng Viet co dau."""
    return HIEN_THI.get(ten, ten)


def bo_dau(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.replace("đ", "d").replace("Đ", "D").lower()


def sach(s):
    return re.sub(r"^[^\w]+|[^\w]+$", "", s, flags=re.UNICODE)


def doc_tu(vid):
    p = os.path.join(LOI2, vid + ".json")
    if not os.path.exists(p):
        return []
    d = json.load(open(p, encoding="utf-8"))
    ra = []
    for i, s in enumerate(d.get("segments") or []):
        for w in s.get("tu") or []:
            ra.append({"t": w["t"], "s": float(w["s"]), "e": float(w["e"]),
                       "cau": s.get("cau", ""), "seg": i})
    return ra


def cum_tu(tu, i, toi_da=3):
    """Cac tu lien nhau bat dau tu i (khoang lang < 0.7 s), toi da `toi_da` tu."""
    ra = [tu[i]]
    j = i + 1
    while j < len(tu) and len(ra) < toi_da and tu[j]["s"] - tu[j - 1]["e"] < 0.7:
        ra.append(tu[j])
        j += 1
    return ra


# Tap chuan hoa cua TU_DEM de so ca chu co dau: "tìm" -> "tim" nam trong day
_TU_DEM_CHUAN = sorted({bo_dau(x) for x in TU_DEM})


def _co_dau(s):
    """Chu co DAU thuc su (khong chi chu D hoa): "đến", "cảm", "mực".

    Ten mau tieng Viet cung co dau ("đỏ", "Hồng"), nen khong the dung "co dau"
    lam dieu kien loai. Ham nay chi de nhan dien TU DEM da liet ke.
    """
    return s in TU_DEM or s.lower() in TU_DEM or any(s == d for d in TU_DEM)


def co_ngu_canh(tu, i):
    """Tu thu i co nam trong CAU MAU that khong?

    Cach anh Long day: tac gia noi ten mau khi the mau hien. Cau mau that
    luon co tu danh dau: "them", "chut", "ket hop", "voi", "mau", "sac",
    "phoi", "nen", "trong khi"... Tu chi mau dung mot minh trong cau khac
    ("cảm giác", "là một", "bỏ lỡ") thi loai.
    """
    a = max(0, i - 4)
    b = min(len(tu), i + 5)
    for j in range(a, b):
        c = bo_dau(sach(tu[j]["t"]))
        if c in ("them", "chut", "ket", "hop", "voi", "mau", "sac", "phoi",
                 "nen", "sac", "toi", "sang", "dam", "nhat", "tuoi", "nhu",
                 "sang", "trong"):
            return True
        # "va" giua hai ten mau ("Den va xanh", "Hong va tim")
        if c in ("va", "voi") and (j == i - 1 or j == i + 1):
            return True
    return False


def tim_mau(vid):
    tu = doc_tu(vid)
    ra = []
    i = 0
    while i < len(tu):
        goc = sach(tu[i]["t"])
        chuan = bo_dau(goc)
        # chuoi nghe sai co the bat dau bang tu dem ("tìm mận") -> thu NGHE_SAI
        # TRUOC khi loai theo GOC/TU_DEM
        _cum = cum_tu(tu, i, 3)
        _sai = None
        for _n in (3, 2):
            if len(_cum) >= _n:
                _k = " ".join(sach(w["t"]).lower() for w in _cum[:_n])
                if _k in NGHE_SAI:
                    _sai = (_n, NGHE_SAI[_k])
                    break
        if _sai and not (sach(tu[i]["t"]) in TU_DEM):
            _n, _ten = _sai
            ra.append({
                "ten": _ten,
                "ten_hien_thi": hien_thi(_ten),
                "ten_noi": " ".join(sach(w["t"]) for w in _cum[:_n]),
                "chu_goc": sach(tu[i]["t"]),
                "t_noi": round(float(tu[i]["s"]), 2),
                "t_ket": round(float(tu[i]["e"]), 2),
                "cau": tu[i]["cau"], "cach": "nghe-sai",
                "sua_chinh_ta": True,
            })
            i += _n
            continue
        if chuan not in GOC or chuan in RAC:
            i += 1
            continue
        # chu goc la mot tu tieng Viet that (dem) -> khong phai ten mau,
        # TRU KHI nam trong cum 2-3 tu co nghia ("cảm" khong, "cam bi ngo" khong)
        cum = cum_tu(tu, i, 3)
        ten = None
        cach = "goc"
        for n in (3, 2):
            if len(cum) < n or goc in TU_DEM:
                continue
            k = " ".join(bo_dau(sach(w["t"])) for w in cum[:n])
            if k in CUM:
                ten = CUM[k]
                cach = "cum%d" % n
                break
        if ten is None and len(cum) >= 2:
            sau = bo_dau(sach(cum[1]["t"]))
            # tu goc phai la mau that su, khong phai tu dem tieng Viet co dau
            if goc in TU_DEM or _co_dau(goc):
                ten = None
            else:
                ten = BO_NGHIA.get((chuan, sau))
            if ten:
                cach = "bo-nghia"
            if ten:
                cach = "bo-nghia"
        if ten is None and len(cum) >= 2:
            # "vang neon", "xanh pastel"...
            ten = CAP_NEON.get((chuan, bo_dau(sach(cum[1]["t"]))))
            if ten:
                cach = "cap-neon"
        if ten is None and len(cum) >= 3:
            hai = " ".join(bo_dau(sach(w["t"])) for w in cum[1:3])
            ten = HAI_TU.get((chuan, hai)) or HAI_TU.get(
                (bo_dau(sach(cum[1]["t"])), bo_dau(sach(cum[2]["t"]))))
            if ten and "," in "":        # giu nhanh, khong dung
                pass
            if ten:
                cach = "cum3"
        if ten is None:
            # token la tu dem tieng Viet (khong phai ten mau) -> bo
            # tu dem: so nguyen van (co dau) hoac bo dau
            if (goc in TU_DEM or goc.lower() in TU_DEM or chuan in TU_DEM
                    or (goc != goc.lower() and chuan in GOC
                        and goc.lower() != chuan and goc in _TU_DEM_CHUAN)):
                i += 1
                continue
            # tu chi mau phai nam trong CAU MAU that (loc "cảm giác", "là một")
            if not co_ngu_canh(tu, i):
                i += 1
                continue
            ten = chuan
        so_tu_cum = (int(cach[-1]) if cach.startswith("cum") else
                     (2 if cach == "cap-neon" else 1))
        ra.append({
            "ten": ten,
            "ten_hien_thi": hien_thi(ten),
            "ten_noi": " ".join(sach(w["t"]) for w in cum[:so_tu_cum]),
            "chu_goc": goc,
            "t_noi": round(float(tu[i]["s"]), 2),
            "t_ket": round(float(tu[i]["e"]), 2),
            "cau": tu[i]["cau"],
            "cach": cach,
            "sua_chinh_ta": ten != chuan,
        })
        # nhay qua cac tu da gop (tranh doc lai "la", "duong", "pastel")
        i += so_tu_cum if so_tu_cum > 1 else 1
    # bo trung lien tiep cung ten trong 0.4 s (whisper lap tu). Khong de cua
    # so rong: "xanh la dam ... xanh la nhat" la HAI mau duoc noi, khong phai
    # mot tu lap.
    gon = []
    for x in ra:
        if (gon and gon[-1]["ten"] == x["ten"]
                and x["t_noi"] - gon[-1]["t_ket"] < 0.4):
            continue
        gon.append(x)
    return gon


def main():
    chi = [a for a in sys.argv[1:] if not a.startswith("-")]
    p = os.path.join(ROOT, "presets.json")
    presets = json.load(open(p, encoding="utf-8"))
    vids = sorted({b["video_id"] for b in presets})
    if chi:
        vids = [v for v in vids if v in set(chi)]
    os.makedirs(GHEP, exist_ok=True)
    for i, vid in enumerate(vids, 1):
        ds = tim_mau(vid)
        p_out = os.path.join(GHEP, vid + ".json")
        cu = {}
        if os.path.exists(p_out):
            cu = json.load(open(p_out, encoding="utf-8"))
        cu.update({"video_id": vid, "mau_noi": ds})
        json.dump(cu, open(p_out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("[%d/%d] %s: %d mau duoc noi: %s"
              % (i, len(vids), vid, len(ds), ", ".join(x["ten"] for x in ds)),
              flush=True)
    print("xong: ghep/*.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
