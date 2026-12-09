#!/usr/bin/env python3
"""Đóng gói bàn giao (Task 7): BAN-GIAO.md (<= 40 dòng) + tong-30.jpg (lưới 10 x 3).

Chỉ thư viện chuẩn + PIL. Hàm thuần: không sửa `so`/`cfg` đầu vào.

Khuôn sổ (Task 3):
  {"nhom": {"<mã>": [{"video", "canh", "bat_dau", "ket_thuc", "to_khung"}...]}}

CLI:
  python3 dong_goi.py <so-phu.json> <out_dir> [--ly-do thu-xong]
"""
import argparse
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

import so_phu

# Thư mục gốc workspace: <goc>/work/<du-an>/team/scripts/vong
S = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.dirname(os.path.dirname(os.path.dirname(S)))
CAU_HINH = os.path.join(S, "cau_hinh.json")

TOI_DA_DONG = 40
RONG_TOI_DA = 1800
SO_COT = 3

# Khổ một ô trong ảnh ghép (nhãn nằm dưới ảnh).
O_RONG, O_CAO = 540, 340
NEN = 24
KHE = 12
CAO_NHAN = 34

XAM_NEN = (44, 44, 48)
XAM_O = (74, 74, 78)
XAM_THIEU = (96, 96, 100)
MAU_CHU = (238, 238, 238)
MAU_CHU_MO = (200, 200, 200)

FONT_DUONG = (
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
    "/Library/Fonts/Arial.ttf",
    "DejaVuSans.ttf",
)


# ------------------------------------------------------------------ tiện ích

def _so_nguyen(cfg, khoa, mac_dinh):
    """Đọc ngưỡng số trong cfg; sai kiểu/âm thì dùng mặc định."""
    gia_tri = (cfg or {}).get(khoa, mac_dinh)
    if isinstance(gia_tri, bool) or not isinstance(gia_tri, (int, float)):
        return mac_dinh
    if gia_tri < 0:
        return mac_dinh
    return int(gia_tri)


def _ds_nhom(so, cfg):
    """Thứ tự nhóm: cfg["nhom"] trước, rồi mã lạ còn trong sổ (không mất tên)."""
    ra = []
    for ma in (cfg or {}).get("nhom") or ():
        ma = str(ma)
        if ma not in ra:
            ra.append(ma)
    nhom = (so or {}).get("nhom") if isinstance(so, dict) else {}
    if isinstance(nhom, dict):
        for ma in nhom:
            ma = str(ma)
            if ma not in ra:
                ra.append(ma)
    return ra


def _ds_canh(so, ma):
    """Danh sách cảnh của một nhóm; chỉ giữ dict."""
    nhom = (so or {}).get("nhom") if isinstance(so, dict) else {}
    ds = nhom.get(ma) if isinstance(nhom, dict) else None
    if not isinstance(ds, list):
        return []
    return [d for d in ds if isinstance(d, dict)]


def _dem_video(ds):
    return len({d.get("video") for d in ds if isinstance(d, dict)})


def _giay(x):
    """Mốc giờ dạng `12.3s`; sai kiểu thì `?`."""
    if isinstance(x, bool) or not isinstance(x, (int, float)):
        return "?"
    return "%.1fs" % x


def _ngan(path, goc=None):
    """Đường dẫn tờ khung gọn: tương đối `goc`/gốc workspace, không thì basename."""
    if not isinstance(path, str) or not path:
        return "(không có)"
    try:
        tuyet = os.path.abspath(path)
        for nen in (goc, GOC):
            if not nen:
                continue
            tu_nen = os.path.relpath(tuyet, nen)
            if not tu_nen.startswith(".."):
                return tu_nen
    except (OSError, ValueError):
        pass
    return os.path.basename(path)


def _tong_gio(so, cfg):
    """Tổng giờ nếu sổ/tham số có; không có thì None."""
    for nguon, khoa in ((so, "tong_gio"), (so, "gio"), (so, "so_gio"), (cfg, "tong_gio")):
        if isinstance(nguon, dict):
            x = nguon.get(khoa)
            if isinstance(x, (int, float)) and not isinstance(x, bool) and x >= 0:
                return float(x)
    return None


def _canh_nghi_ngo(so, cfg):
    """Gom cảnh `nghi-ngo`: so["nghi_ngo"] hoặc cảnh có mã trong ly_do_truot."""
    ra = []
    for nguon in (so, cfg):
        ds = (nguon or {}).get("nghi_ngo") if isinstance(nguon, dict) else None
        if isinstance(ds, list):
            for d in ds:
                if isinstance(d, dict):
                    ra.append((d.get("video"), d.get("canh")))
                elif d is not None:
                    ra.append((str(d), None))
    nhom = (so or {}).get("nhom") if isinstance(so, dict) else {}
    if isinstance(nhom, dict):
        for ds in nhom.values():
            if not isinstance(ds, list):
                continue
            for d in ds:
                if isinstance(d, dict) and "nghi-ngo" in (d.get("ly_do_truot") or ()):
                    ra.append((d.get("video"), d.get("canh")))
    # Bỏ trùng, giữ thứ tự.
    ra_sach, da_co = [], set()
    for cap in ra:
        if cap not in da_co:
            da_co.add(cap)
            ra_sach.append(cap)
    return ra_sach


def _id_chay_lai(so, cfg):
    """Id để chạy lại cửa kiểm: id duy nhất, không thì `<id>`."""
    ds = set()
    nhom = (so or {}).get("nhom") if isinstance(so, dict) else {}
    if isinstance(nhom, dict):
        for cac in nhom.values():
            if isinstance(cac, list):
                for d in cac:
                    if isinstance(d, dict) and d.get("video"):
                        ds.add(str(d.get("video")))
    if len(ds) == 1:
        return ds.pop()
    return "<id>"


# --------------------------------------------------------------- markdown

def _mot_o(canh, goc=None):
    """Một cảnh trong ô bảng: `video · giây · tờ khung`."""
    return "%s · %s · %s" % (
        canh.get("video") or "?",
        _giay(canh.get("bat_dau")),
        _ngan(canh.get("to_khung"), goc),
    )


def _bang(so, cfg, ds_nhom, can, goc=None):
    """Bảng đếm 10 nhóm: số cảnh/cần, số video, tối đa `can` cảnh mẫu."""
    dong = [
        "| Nhóm | Cảnh/cần | Video | Cảnh mẫu (video · giây · tờ khung) |",
        "|---|---|---|---|",
    ]
    for ma in ds_nhom:
        ds = _ds_canh(so, ma)
        mau = [_mot_o(c, goc) for c in ds[:can]]
        if not ds:
            o = "thiếu"
        elif not mau:
            o = "thiếu"
        else:
            o = " ; ".join(mau)
        dong.append("| %s | %d/%d | %d | %s |" % (ma, len(ds), can, _dem_video(ds), o))
    return dong


def _md(so, cfg, ly_do_dung, ds_nhom, can, goc=None):
    """Nội dung BAN-GIAO.md, tối đa 40 dòng."""
    tong_canh = sum(len(_ds_canh(so, ma)) for ma in ds_nhom)
    tong_video = len({
        d.get("video") for ma in ds_nhom for d in _ds_canh(so, ma) if d.get("video")
    })
    thieu = so_phu.nhom_thieu(so, cfg)
    trong = [ma for ma in ds_nhom if not _ds_canh(so, ma)]
    thieu_nguong = [ma for ma in thieu if ma not in trong]
    nghi_ngo = _canh_nghi_ngo(so, cfg)
    gio = _tong_gio(so, cfg)
    id_cli = _id_chay_lai(so, cfg)

    dong = [
        "# Bàn giao vòng tự học",
        "- Lý do dừng: %s" % (ly_do_dung or "(không ghi)"),
        "- Tổng: %d nhóm · %d cảnh · %d video" % (len(ds_nhom), tong_canh, tong_video),
        "",
    ]
    dong.extend(_bang(so, cfg, ds_nhom, can, goc))
    dong.append("")

    if trong:
        dong.append("- Thiếu nhóm (0 cảnh): %s" % ", ".join(trong))
    if thieu_nguong:
        dong.append("- Chưa đủ ngưỡng: %s" % ", ".join(thieu_nguong))
    if nghi_ngo:
        dong.append("- Nghi ngờ: %s" % ", ".join(
            "%s#%s" % (v, c) if c is not None else str(v) for v, c in nghi_ngo))
    if gio is not None:
        dong.append("- Tổng giờ: %.1f" % gio)
    dong.append("Chạy lại cửa kiểm: `python3 work/2026-12-01-minimal-nang-cao/team/scripts/vong/cua_kiem.py %s`"
                % id_cli)

    # Chốt cứng 40 dòng: bỏ dòng trống và các dòng phụ (từ dưới lên), không bỏ tên nhóm.
    if len(dong) > TOI_DA_DONG:
        dong = [d for d in dong if d != ""]
    while len(dong) > TOI_DA_DONG and len(dong) > 4:
        del dong[-2]
    return "\n".join(dong[:TOI_DA_DONG]) + "\n"


# ------------------------------------------------------------------- ảnh

def _font(co):
    for duong in FONT_DUONG:
        try:
            return ImageFont.truetype(duong, co)
        except OSError:
            continue
    return ImageFont.load_default()


def _cat_chu(draw, chu, font, rong):
    """Cắt chuỗi cho vừa bề rộng."""
    if draw.textlength(chu, font=font) <= rong:
        return chu
    while chu and draw.textlength(chu + "…", font=font) > rong:
        chu = chu[:-1]
    return chu + "…" if chu else ""


def _o_anh(path, nhan, font):
    """Một ô: ảnh tờ khung thu nhỏ + nhãn. Ảnh hỏng/thiếu -> nền xám + `thiếu`."""
    o = Image.new("RGB", (O_RONG, O_CAO), XAM_O)
    draw = ImageDraw.Draw(o)
    vung_cao = O_CAO - CAO_NHAN
    anh, mo_duoc = None, False
    if isinstance(path, str) and path:
        try:
            with Image.open(path) as im:
                anh = im.convert("RGB")
            mo_duoc = True
        except Exception:  # noqa: BLE001 - tờ khung hỏng không được làm sập
            mo_duoc = False

    if mo_duoc and anh is not None:
        b = min((O_RONG - 16) / anh.width, (vung_cao - 12) / anh.height)
        rong, cao = max(1, int(anh.width * b)), max(1, int(anh.height * b))
        o.paste(anh.resize((rong, cao), Image.LANCZOS),
                ((O_RONG - rong) // 2, (vung_cao - cao) // 2))
    else:
        draw.rectangle([8, 8, O_RONG - 8, vung_cao - 8], fill=XAM_THIEU)
        chu = "thiếu"
        f = _font(28)
        w = draw.textlength(chu, font=f)
        draw.text(((O_RONG - w) / 2, (vung_cao - 30) / 2), chu, font=f, fill=MAU_CHU)

    draw.rectangle([0, vung_cao, O_RONG, O_CAO], fill=XAM_NEN)
    draw.text((10, vung_cao + 7), _cat_chu(draw, nhan, font, O_RONG - 20),
              font=font, fill=MAU_CHU_MO)
    return o


def _anh_ghep(so, cfg, ds_nhom, can, out_dir):
    """Lưới len(ds_nhom) x 3, mỗi ô một tờ khung; thiếu thì ô xám `thiếu`."""
    font = _font(17)
    so_hang = max(1, len(ds_nhom))
    rong = NEN * 2 + SO_COT * O_RONG + (SO_COT - 1) * KHE
    cao = NEN * 2 + so_hang * O_CAO + (so_hang - 1) * KHE
    assert rong <= RONG_TOI_DA, "lưới %d px vượt trần %d px" % (rong, RONG_TOI_DA)
    anh = Image.new("RGB", (rong, cao), XAM_NEN)

    for hang, ma in enumerate(ds_nhom):
        ds = _ds_canh(so, ma)
        for cot in range(SO_COT):
            x = NEN + cot * (O_RONG + KHE)
            y = NEN + hang * (O_CAO + KHE)
            if cot < len(ds) and cot < can:
                c = ds[cot]
                nhan = "%s · %s · %s" % (ma, c.get("video") or "?", _giay(c.get("bat_dau")))
                o = _o_anh(c.get("to_khung"), nhan, font)
            else:
                o = _o_anh(None, "%s · thiếu" % ma, font)
            anh.paste(o, (x, y))

    path = os.path.join(out_dir, "tong-30.jpg")
    anh.save(path, "JPEG", quality=86, optimize=True)
    return path


# --------------------------------------------------------------- giao diện

def dong_goi(so, cfg, ly_do_dung, out_dir):
    """Ghi `BAN-GIAO.md` + `tong-30.jpg` vào `out_dir`. Trả `(md_path, jpg_path)`."""
    os.makedirs(out_dir, exist_ok=True)
    ds_nhom = _ds_nhom(so, cfg)
    can = _so_nguyen(cfg, "can_moi_nhom", so_phu.CAN_MOI_NHOM)

    goc = os.path.dirname(os.path.abspath(out_dir))
    md_path = os.path.join(out_dir, "BAN-GIAO.md")
    with open(md_path, "w", encoding="utf-8") as f:
        f.write(_md(so, cfg, ly_do_dung, ds_nhom, can, goc))

    jpg_path = _anh_ghep(so, cfg, ds_nhom, can, out_dir)
    return md_path, jpg_path


def main(argv=None):
    p = argparse.ArgumentParser(description="Đóng gói bàn giao của một vòng.")
    p.add_argument("so", help="đường dẫn so-phu.json")
    p.add_argument("out_dir", nargs="?", default=None, help="thư mục ghi (mặc định vong/ban-giao)")
    p.add_argument("--ly-do", default="thu-xong", help="lý do dừng ghi vào MD")
    a = p.parse_args(argv)

    so = so_phu.nap(a.so)
    with open(CAU_HINH, encoding="utf-8") as f:
        cfg = json.load(f)
    out = a.out_dir or os.path.join(GOC, "vong", "ban-giao")
    md, jpg = dong_goi(so, cfg, a.ly_do, out)
    sys.stdout.write("%s\n%s\n" % (md, jpg))
    return 0


if __name__ == "__main__":
    sys.exit(main())
