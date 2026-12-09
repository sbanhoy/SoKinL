#!/usr/bin/env python3
"""Cửa kiểm máy (Task 2): máy quyết cảnh nào được đếm, không tin lời DSH tự khai.

Chỉ thư viện chuẩn + ffmpeg. Hàm thuần, không sửa đầu vào.

CLI:
  python3 cua_kiem.py <id>                 -> vong/<id>/{l1,l2}, reels/<id>.mp4, ghi vong/<id>/cua_kiem.json
  python3 cua_kiem.py <id> --l1 DIR --l2 DIR --video FILE --out DIR
In đúng một dòng `DAT n/m` ra stdout.
"""
import argparse
import glob
import json
import os
import re
import subprocess
import sys

# Thư mục script này: <goc>/team/scripts/vong
S = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.dirname(os.path.dirname(os.path.dirname(S)))
V = os.path.join(GOC, "vong")
REELS_DIR = os.path.join(GOC, "reels")
CAU_HINH = os.path.join(S, "cau_hinh.json")

# Thứ tự mã trượt trong đầu ra (cố định để test/so sánh ổn định).
MA_TRUOT = ("khuon", "khong-to-khung", "cat-gia", "mat-chu", "nghi-ngo",
            "loai-chua-ro", "thieu-l2")

# Dấu câu cắt ở hai đầu từ; giữ nguyên dấu bên trong (didn't, 8,45-10,45).
DAU_CAU = ".,;:!?()[]{}\"'“”‘’…«»–—"


def nap_cau_hinh(path):
    """Đọc cấu hình JSON, trả dict mới."""
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def _la_so(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool)


def _ds_dong(gia_tri):
    """chu_tren_man -> list dòng. Chuỗi thì tách theo dòng; None/kiểu lạ -> []."""
    if isinstance(gia_tri, str):
        return gia_tri.splitlines()
    if isinstance(gia_tri, list):
        return [str(x) for x in gia_tri if x is not None]
    return []


def _tach_tu(dong):
    """Tách một dòng thành từ: bỏ dấu câu hai đầu, bỏ dấu `?` của ô không chắc."""
    ra = []
    for t in str(dong).split():
        t = t.strip(DAU_CAU).lstrip("?").strip(DAU_CAU)
        if t:
            ra.append(t)
    return ra


def mat_chu_tham(chu_l1, chu_l2, ly_do):
    """Trả các từ có ở lớp 1 mà mất ở lớp 2 và không được nhắc trong `ly_do`.

    So theo từ (không theo chuỗi con), bỏ dấu câu, không phân biệt hoa thường.
    `?PhD` -> `PhD` nên không bị coi là mất. Giữ thứ tự xuất hiện ở lớp 1.
    """
    tu_l1 = []
    for dong in _ds_dong(chu_l1):
        tu_l1.extend(_tach_tu(dong))
    tu_l2 = {t.casefold() for dong in _ds_dong(chu_l2) for t in _tach_tu(dong)}
    duoc_nhac = {t.casefold() for t in _tach_tu(ly_do if isinstance(ly_do, str) else "")}

    mat, da_xet = [], set()
    for t in tu_l1:
        k = t.casefold()
        if k in tu_l2 or k in duoc_nhac or k in da_xet:
            continue
        da_xet.add(k)
        mat.append(t)
    return mat


def diem_cat_that(bat_dau, diem_do, sai_so):
    """Có điểm cắt thật (đo bằng ffmpeg) trong sai số quanh mốc bắt đầu cảnh.

    Cảnh 1 (bắt đầu 0) luôn đúng: không có khung trước để so.
    """
    if not _la_so(bat_dau):
        return False
    if bat_dau <= 0:
        return True
    return any(_la_so(t) and abs(bat_dau - t) <= sai_so for t in diem_do)


def do_diem_cat(video, nguong):
    """Đo điểm cắt cảnh bằng ffmpeg `select='gt(scene,NGUONG)',showinfo`.

    Trả list giây (pts_time). Người gọi phải đang giữ khoá render.
    """
    lenh = [
        "ffmpeg", "-hide_banner", "-nostdin", "-loglevel", "info",
        "-i", video,
        "-vf", "select='gt(scene,%s)',showinfo" % nguong,
        "-an", "-f", "null", "-",
    ]
    kq = subprocess.run(lenh, capture_output=True, text=True)
    if kq.returncode != 0:
        loi = (kq.stderr or "").strip().splitlines()[-3:]
        raise RuntimeError("ffmpeg đo điểm cắt hỏng (rc=%s): %s" % (kq.returncode, " | ".join(loi)))
    return [float(m) for m in re.findall(r"pts_time:([0-9.]+)", kq.stdout + kq.stderr)]


def _nap_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def _theo_canh(ds):
    if not isinstance(ds, list):
        raise ValueError("bảng lớp 2 phải là list JSON")
    return {x.get("canh"): x for x in ds if isinstance(x, dict)}


def _tim_to_khung(l1_dir, canh):
    """Tờ khung của cảnh trong <l1_dir>/to-khung/; tên thật là canh_NN.jpg."""
    thu_muc = os.path.join(l1_dir, "to-khung")
    ung_vien = ["canh_%02d.jpg" % canh, "canh_%d.jpg" % canh]
    ung_vien += sorted(glob.glob(os.path.join(thu_muc, "canh_%02d.*" % canh)))
    for p in ung_vien:
        if os.path.isfile(p):
            return p
    return ""


def _chu_gon(chu):
    """Chữ trên màn gọn để so: nối dòng, chữ thường, gộp khoảng trắng."""
    if isinstance(chu, list):
        chu = " ".join(str(x) for x in chu)
    return " ".join(str(chu or "").lower().split())


def ranh_doi_chu(chu_truoc, chu_nay):
    """Ranh cảnh mềm: chữ trên màn của cảnh này có và khác cảnh trước."""
    nay = _chu_gon(chu_nay)
    return bool(nay) and nay != _chu_gon(chu_truoc)


def kiem_video(l1_dir, l2_dir, video, cfg, diem_do):
    """Chấm từng cảnh lớp 1. Trả list {canh, loai, dat, ly_do_truot, bat_dau, ket_thuc, to_khung}."""
    nhom = [str(x) for x in (cfg.get("nhom") or [])]
    sai_so = float(cfg.get("sai_so_cat_s", 0.25))
    # Nhóm đồ hoạ động: ranh cảnh có thể là đổi thẻ chữ (mờ dần), không có cú cắt cứng.
    nhom_ranh_chu = set(str(x) for x in (cfg.get("nhom_ranh_chu") or []))
    chu_truoc = None

    canh_l1 = _nap_json(os.path.join(l1_dir, "canh.json"))
    if not isinstance(canh_l1, list):
        raise ValueError("canh.json phải là list JSON")
    kiem = _theo_canh(_nap_json(os.path.join(l2_dir, "kiem.json")))
    sua = _theo_canh(_nap_json(os.path.join(l2_dir, "bang_da_sua.json")))

    ket_qua = []
    for c in canh_l1:
        if not isinstance(c, dict):
            continue
        canh = c.get("canh")
        bat_dau, ket_thuc = c.get("bat_dau"), c.get("ket_thuc")

        hop_le = (
            isinstance(canh, int) and not isinstance(canh, bool)
            and _la_so(bat_dau) and _la_so(ket_thuc)
            and bat_dau >= 0 and ket_thuc > bat_dau
            and isinstance(c.get("chu_tren_man"), (list, str))
        )
        if not hop_le:
            ket_qua.append({
                "canh": canh, "loai": None, "dat": False, "ly_do_truot": ["khuon"],
                "bat_dau": bat_dau, "ket_thuc": ket_thuc, "to_khung": "",
            })
            continue

        truot = []
        to_khung = _tim_to_khung(l1_dir, canh)
        if not to_khung:
            truot.append("khong-to-khung")
        cat_that = diem_cat_that(bat_dau, diem_do, sai_so)
        doi_chu = ranh_doi_chu(chu_truoc, c["chu_tren_man"])
        chu_truoc = c["chu_tren_man"]

        dong_kiem, dong_sua = kiem.get(canh), sua.get(canh)
        loai = None
        if dong_kiem is None or dong_sua is None:
            truot.append("thieu-l2")
        else:
            loai = dong_sua.get("loai")
            khuon_l2 = (
                isinstance(loai, str)
                and isinstance(dong_sua.get("chu_tren_man"), (list, str))
                and isinstance(dong_kiem.get("ly_do"), str)
                and isinstance(dong_kiem.get("muc_do"), str)
            )
            if not khuon_l2:
                truot.append("khuon")
            else:
                if loai not in nhom:
                    truot.append("loai-chua-ro")
                if mat_chu_tham(c["chu_tren_man"], dong_sua["chu_tren_man"], dong_kiem["ly_do"]):
                    truot.append("mat-chu")
                # Điều kiện 5 của spec §5: muc_do = nghi-ngo, hoặc loai_kiem = ? / khac.
                # Cả hai là "không chắc" nên dùng chung mã nghi-ngo (bộ mã của task không có mã riêng).
                if dong_kiem["muc_do"] == "nghi-ngo" or dong_kiem.get("loai_kiem") in ("?", "khac"):
                    truot.append("nghi-ngo")

        if not cat_that and not (doi_chu and loai in nhom_ranh_chu):
            truot.append("cat-gia")
        truot = [ma for ma in MA_TRUOT if ma in truot]
        ket_qua.append({
            "canh": canh, "loai": loai, "dat": not truot, "ly_do_truot": truot,
            "bat_dau": bat_dau, "ket_thuc": ket_thuc, "to_khung": to_khung,
        })
    return ket_qua


def main(argv=None):
    p = argparse.ArgumentParser(description="Cửa kiểm máy cho vòng DSH tự học.")
    p.add_argument("id", help="id video, vd _mau-0112")
    p.add_argument("--l1", default=None, help="thư mục lớp 1 (canh.json, to-khung/); mặc định vong/<id>/l1")
    p.add_argument("--l2", default=None, help="thư mục lớp 2 (kiem.json, bang_da_sua.json); mặc định vong/<id>/l2")
    p.add_argument("--video", default=None, help="video để đo điểm cắt; mặc định reels/<id>.mp4")
    p.add_argument("--out", default=None, help="thư mục ghi cua_kiem.json; mặc định vong/<id>")
    a = p.parse_args(argv)

    l1 = a.l1 or os.path.join(V, a.id, "l1")
    l2 = a.l2 or os.path.join(V, a.id, "l2")
    video = a.video or os.path.join(REELS_DIR, a.id + ".mp4")
    out = a.out or os.path.join(V, a.id)

    cfg = nap_cau_hinh(CAU_HINH)
    diem_do = do_diem_cat(video, float(cfg["nguong_cat"]))
    ket_qua = kiem_video(l1, l2, video, cfg, diem_do)

    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "cua_kiem.json"), "w", encoding="utf-8") as f:
        json.dump(ket_qua, f, ensure_ascii=False, indent=1)
        f.write("\n")

    dat = sum(1 for c in ket_qua if c["dat"])
    sys.stdout.write("DAT %d/%d\n" % (dat, len(ket_qua)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
