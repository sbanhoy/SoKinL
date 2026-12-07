#!/usr/bin/env python3
"""mau4.py — dat TEN MAU tieng Viet cho tung the, va ten BO tu tat ca mau.

Khong dung model, khong goi mang: chi doi hex -> HSV + do sang, roi tra bang
ten. Dung HSV (khong phai do bao hoa HLS) vi HLS S no ra gan 1.0 voi mau gan
trang (vd #FDFAFF co HLS S=1.0 nhung chi la trang), neu dung HLS se dat ten
sai thanh "tim".

Ten bo = ten TAT CA mau chu dao theo thu tu the trai->phai, tren->duoi.
Uu tien ten tac gia noi trong loi CUA BO DO neu hop hue (vd "hong san ho").
"""
import colorsys
import unicodedata

# ten tac gia hay noi -> (ten chuan, khoang hue chap nhan)
TU_TAC_GIA = {
    "hong san ho": ("hồng san hô", (2, 24)),
    "san ho": ("hồng san hô", (2, 24)),
    "cam bi ngo": ("cam bí ngô", (14, 40)),
    "bi ngo": ("cam bí ngô", (14, 40)),
    "do scarlet": ("đỏ scarlet", (348, 14)),
    "scarlet": ("đỏ scarlet", (348, 14)),
    "vang chanh": ("vàng chanh", (46, 72)),
    "vang neon": ("vàng neon", (52, 78)),
    "xanh ngoc": ("xanh ngọc", (150, 190)),
    "xanh la": ("xanh lá", (72, 180)),
    "xanh mint": ("xanh mint", (130, 180)),
    "xanh lo": ("xanh lơ", (178, 208)),
    "xanh duong": ("xanh dương", (200, 252)),
    "xanh navy": ("xanh navy", (200, 252)),
    "tim than": ("tím than", (248, 320)),
    "trang kem": ("trắng kem", (20, 72)),
    "den than": ("đen than", (0, 360)),
}


def bo_dau(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.replace("đ", "d").replace("Đ", "D").lower()


def hsv(hex_):
    r, g, b = (int(hex_[i:i + 2], 16) / 255.0 for i in (1, 3, 5))
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    # do sang cam nhan (HLS L) de phan biet dam/nhat
    l = colorsys.rgb_to_hls(r, g, b)[1]
    return h * 360.0, s, v, l


def _trong(h, vung):
    a, b = vung
    return a <= h <= b if a <= b else (h >= a or h <= b)


def _hue(hex_, goi_y):
    """Tra ve ten theo HUE khi mau du bao hoa (khong xu ly den/trang/xam)."""
    h, s, v, l = hsv(hex_)
    # 1. ten tac gia hop hue
    for tu in goi_y or []:
        t = bo_dau(tu).strip()
        if t in TU_TAC_GIA:
            ten, vung = TU_TAC_GIA[t]
            if _trong(h, vung) and s >= 0.15:
                return ten
    # 2. do -> scarlet / burgundy / hong san ho
    if _trong(h, (345, 14)):
        if l >= 0.62 and s < 0.80:
            return "hồng san hô"
        if l >= 0.72:
            return "hồng"
        return "đỏ burgundy" if l < 0.34 else "đỏ scarlet"
    if 14 <= h < 26:
        if l >= 0.62:
            return "hồng san hô"
        return "cam bí ngô" if s >= 0.70 else "cam"
    if 26 <= h < 42:
        if l < 0.32:
            return "nâu"
        return "cam bí ngô" if s >= 0.75 and l < 0.56 else "cam"
    if 42 <= h < 64:
        if v >= 0.92 and l >= 0.68:
            return "vàng chanh"
        return "vàng"
    if 64 <= h < 78:
        return "vàng chanh"
    if 78 <= h < 100:
        return "xanh lá"
    if h >= 100 and h < 140:
        return "xanh lá"
    if 140 <= h < 152:
        return "xanh mint" if l >= 0.50 else "xanh lá"
    if 152 <= h < 178:
        if l >= 0.62:
            return "xanh mint"
        if l < 0.30:
            return "xanh lá"
        return "xanh ngọc"
    if 178 <= h < 205:
        return "xanh lơ"
    if 205 <= h <= 252:
        if l < 0.30:
            return "xanh navy"
        return "xanh dương"
    if 252 <= h < 300:
        return "tím than" if l < 0.16 else "tím"
    if 300 <= h < 345:
        if l < 0.16:
            return "tím than"
        return "hồng phấn" if l >= 0.82 and s < 0.55 else "hồng"
    return "xám"


def ten_mau(hex_, goi_y=None):
    """Ten tieng Viet cho MOT mau."""
    h, s, v, l = hsv(hex_)
    if v <= 0.12:
        return "đen than"
    if v <= 0.20 and s <= 0.25:
        return "đen"
    if s <= 0.10 and 0.20 <= l <= 0.86:
        return "xám"
    if v >= 0.94 and s <= 0.10:
        return "trắng"
    if v >= 0.86 and s <= 0.26 and _trong(h, (18, 75)):
        return "kem" if v <= 0.94 else "trắng kem"
    return _hue(hex_, goi_y)


def sap_xep_the(the):
    """Sap the theo thu tu doc: hang tren->duoi, trong hang trai->phai."""
    if not the:
        return []
    the = sorted(the, key=lambda t: t["y"] + t["h"] / 2.0)
    hang, hien = [], [the[0]]
    for t in the[1:]:
        if abs((t["y"] + t["h"] / 2.0) - (hien[0]["y"] + hien[0]["h"] / 2.0)) \
                <= 0.45 * max(t["h"], hien[0]["h"]):
            hien.append(t)
        else:
            hang.append(hien)
            hien = [t]
    hang.append(hien)
    ra = []
    for h_ in hang:
        ra.extend(sorted(h_, key=lambda t: t["x"]))
    return ra


def dat_ten(the, goi_y):
    """Tra ve (ten_bo, ten_mau[]) cho mot bo co list the DA sap xep."""
    ten = [ten_mau(t["hex"], goi_y) for t in the]
    dem = {}
    for t in ten:
        dem[t] = dem.get(t, 0) + 1
    for i, t in enumerate(ten):
        if dem[t] > 1:
            l = hsv(the[i]["hex"])[3]
            ten[i] = "%s (%s)" % (t, "đậm" if l < 0.35 else "nhạt")
    dem2 = {}
    for t in ten:
        dem2[t] = dem2.get(t, 0) + 1
    cuoi = []
    for t in ten:
        if dem2[t] > 1:
            dem2[t] -= 1
            cuoi.append("%s %d" % (t, dem2[t] + 1))
        else:
            cuoi.append(t)
    cuoi = [c[0].upper() + c[1:] for c in cuoi]
    return " - ".join(cuoi), cuoi
