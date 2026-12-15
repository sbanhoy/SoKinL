#!/usr/bin/env python3
"""Sổ phủ (Task 3): đếm cảnh đạt theo 13 nhóm, không tin lời DSH tự khai.

Chỉ thư viện chuẩn. Hàm thuần: không sửa đầu vào, luôn trả object mới.

Khuôn sổ:
  {"nhom": {<mã>: [{"video", "canh", "bat_dau", "ket_thuc", "to_khung"}...]}}

`so_rong()` / `nap()` bảo đảm mọi mã trong 13 mã mặc định đều có khoá.
"""
import copy
import json
import os
import tempfile

# 13 nhóm (06/12 thêm chu-thuan; 10/12 thêm cta-web, a-roll-nghe; anh Long duyệt), đúng mã và đúng thứ tự (xem ke-hoach-vong-tu-hoc.md, Global Constraints).
NHOM_MAC_DINH = (
    "a-roll-chu",
    "broll-chu",
    "tranh-chu",
    "duong-chu",
    "duong-minh-hoa",
    "cau-trich",
    "chu-thuan",
    "minh-hoa-giua",
    "minh-hoa-ben",
    "vat-chu",
    "bieu-do",
    "cta-web",
    "a-roll-nghe",
)

CAN_MOI_NHOM = 3
TOI_THIEU_VIDEO_MOI_NHOM = 2

# Chỉ giữ đúng các khoá này trong một dòng cảnh.
KHOA_DONG = ("video", "canh", "bat_dau", "ket_thuc", "to_khung")


def _ds_nhom(nhom=None):
    """Danh sách mã nhóm: truyền vào (list) hoặc 13 mã mặc định."""
    if not nhom:
        return list(NHOM_MAC_DINH)
    return [str(ma) for ma in nhom]


def so_rong(nhom=None):
    """Sổ rỗng: mỗi mã nhóm một list trống."""
    return {"nhom": {ma: [] for ma in _ds_nhom(nhom)}}


def _so_nguyen(cfg, khoa, mac_dinh):
    """Đọc ngưỡng số trong cfg; sai kiểu/âm thì dùng mặc định."""
    gia_tri = (cfg or {}).get(khoa, mac_dinh)
    if isinstance(gia_tri, bool) or not isinstance(gia_tri, (int, float)):
        return mac_dinh
    if gia_tri < 0:
        return mac_dinh
    return gia_tri


def _dong(video_id, c):
    """Một dòng cảnh mới, chỉ giữ đúng khuôn."""
    return {
        "video": video_id,
        "canh": c.get("canh"),
        "bat_dau": c.get("bat_dau"),
        "ket_thuc": c.get("ket_thuc"),
        "to_khung": c.get("to_khung") or "",
    }


def _chuan_hoa(so):
    """Bản sao sâu của sổ, đủ khoá cho 13 mã mặc định (giữ mã lạ đã có)."""
    goc = so if isinstance(so, dict) else {}
    ra = dict(goc)
    nhom_cu = goc.get("nhom") if isinstance(goc.get("nhom"), dict) else {}
    nhom = {}
    for ma in _ds_nhom(NHOM_MAC_DINH):
        nhom[ma] = copy.deepcopy(nhom_cu.get(ma) or [])
    for ma, ds in nhom_cu.items():
        if ma not in nhom:
            nhom[ma] = copy.deepcopy(ds) if isinstance(ds, list) else []
    ra["nhom"] = nhom
    return ra


def cong(so, video_id, canh_dat):
    """Cộng cảnh đạt của một video vào sổ. Trả sổ mới, không sửa đầu vào.

    Chỉ nhận cảnh `dat is True` và `loai` thuộc 13 mã; bỏ trùng `(video_id, canh)`.
    """
    ra = _chuan_hoa(so)
    hop_le = set(NHOM_MAC_DINH) | set(ra["nhom"])

    da_co = set()
    for ds in ra["nhom"].values():
        for d in ds:
            if isinstance(d, dict):
                da_co.add((d.get("video"), d.get("canh")))

    for c in canh_dat or ():
        if not isinstance(c, dict):
            continue
        loai = c.get("loai")
        if c.get("dat") is not True or loai not in hop_le:
            continue
        if "canh" not in c:
            continue
        khoa = (video_id, c.get("canh"))
        if khoa in da_co:
            continue
        da_co.add(khoa)
        ra["nhom"].setdefault(loai, []).append(_dong(video_id, c))
    return ra


def _dem(ds):
    """(số cảnh, số video khác nhau) của một nhóm."""
    ds = ds if isinstance(ds, list) else []
    video = {d.get("video") for d in ds if isinstance(d, dict)}
    return len(ds), len(video)


def nhom_thieu(so, cfg):
    """Các nhóm còn thiếu, theo đúng thứ tự `cfg["nhom"]`.

    Thiếu khi < `can_moi_nhom` cảnh, hoặc < `toi_thieu_video_moi_nhom` video khác nhau.
    """
    cfg = cfg or {}
    can = _so_nguyen(cfg, "can_moi_nhom", CAN_MOI_NHOM)
    can_video = _so_nguyen(cfg, "toi_thieu_video_moi_nhom", TOI_THIEU_VIDEO_MOI_NHOM)
    nhom = (so or {}).get("nhom") if isinstance(so, dict) else {}
    nhom = nhom if isinstance(nhom, dict) else {}

    thieu = []
    for ma in _ds_nhom(cfg.get("nhom")):
        so_canh, so_video = _dem(nhom.get(ma))
        if so_canh < can or so_video < can_video:
            thieu.append(ma)
    return thieu


def du_dich(so, cfg):
    """Đủ 13 nhóm theo ngưỡng của cfg hay chưa."""
    return not nhom_thieu(so, cfg)


def ghi(so, path):
    """Ghi sổ kiểu atomic: file tạm cùng thư mục rồi `os.replace`."""
    path = os.path.abspath(path)
    thu_muc = os.path.dirname(path)
    os.makedirs(thu_muc, exist_ok=True)

    fd, tam = tempfile.mkstemp(prefix=".so-phu-", suffix=".tmp", dir=thu_muc)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(so, f, ensure_ascii=False, indent=1)
            f.write("\n")
            f.flush()
            os.fsync(f.fileno())
        os.chmod(tam, 0o644)
        os.replace(tam, path)
    except BaseException:
        try:
            os.unlink(tam)
        except OSError:
            pass
        raise


def nap(path):
    """Đọc sổ; file không tồn tại thì trả `so_rong()`. Trả dict mới, luôn đủ khoá."""
    if not os.path.exists(path):
        return so_rong()
    try:
        with open(path, encoding="utf-8") as f:
            du_lieu = json.load(f)
    except ValueError as e:
        raise ValueError("sổ phủ hỏng (%s): %s" % (path, e))
    if not isinstance(du_lieu, dict) or not isinstance(du_lieu.get("nhom"), dict):
        raise ValueError("sổ phủ sai khuôn (%s): cần dict có khoá 'nhom'" % path)
    return _chuan_hoa(du_lieu)
