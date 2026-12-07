#!/usr/bin/env python3
"""Chọn reel cho vòng DSH tự học (Task 1).

Chỉ thư viện chuẩn. Hàm thuần, không sửa đầu vào.
CLI: python3 chon_video.py  -> in mỗi id một dòng, đúng thứ tự hàng chờ.
"""
import glob
import json
import os
import sys

# Thư mục script này: <goc>/team/scripts/vong
S = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.dirname(os.path.dirname(os.path.dirname(S)))
REELS_DIR = os.path.join(GOC, "reels")
FFPROBE_TSV = os.path.join(GOC, "team", "n12-ffprobe.tsv")
TRANG_THAI = os.path.join(GOC, "vong", "trang-thai.json")


def nap_cau_hinh(path):
    """Đọc cấu hình JSON, trả dict mới."""
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def _doc_do_dai(ffprobe_tsv):
    """id -> số giây (float). Bỏ dòng tiêu đề và dòng hỏng."""
    ket_qua = {}
    with open(ffprobe_tsv, encoding="utf-8", errors="replace") as f:
        for so_dong, dong in enumerate(f):
            if so_dong == 0:
                continue
            phan = dong.rstrip("\n").split("\t")
            if len(phan) < 2:
                continue
            try:
                ket_qua[phan[0]] = float(phan[1])
            except ValueError:
                continue
    return ket_qua


def _doc_like(path):
    """like_count nếu là số hợp lệ, ngược lại None (json hỏng/thiếu khoá/null)."""
    try:
        with open(path, encoding="utf-8") as f:
            du_lieu = json.load(f)
    except (OSError, ValueError):
        return None
    if not isinstance(du_lieu, dict):
        return None
    like = du_lieu.get("like_count")
    if isinstance(like, bool) or not isinstance(like, (int, float)):
        return None
    if like < 0:
        return None
    return like


def hang_cho(reels_dir, ffprobe_tsv, da_xu_ly, video_dai_s, video_ngan_s=0):
    """Trả list id reel theo thứ tự: like giảm dần (video ngắn), video dài, thiếu dữ liệu.

    Reel ngắn hơn `video_ngan_s` giây bị bỏ (quá ít cảnh, phiếu lớp 1 hỏng oan).
    """
    do_dai = _doc_do_dai(ffprobe_tsv)

    nhom_1, nhom_2, nhom_3 = [], [], []
    for duong_dan in sorted(glob.glob(os.path.join(reels_dir, "*.info.json"))):
        ten = os.path.basename(duong_dan)
        video_id = ten[: -len(".info.json")]
        if not os.path.exists(os.path.join(reels_dir, video_id + ".mp4")):
            continue
        if video_id in da_xu_ly:
            continue

        like = _doc_like(duong_dan)
        giay = do_dai.get(video_id)
        if giay is not None and giay < video_ngan_s:
            continue
        if like is None or giay is None:
            nhom_3.append(video_id)
        elif giay > video_dai_s:
            nhom_2.append((like, video_id))
        else:
            nhom_1.append((like, video_id))

    nhom_1.sort(key=lambda cap: (-cap[0], cap[1]))
    nhom_2.sort(key=lambda cap: (-cap[0], cap[1]))
    nhom_3.sort()

    return [video_id for _, video_id in nhom_1 + nhom_2] + nhom_3



def doc_diem_loc(loc_dir):
    """id -> điểm lọc thô (loc_truoc.py). Đọc `loc-truoc.tsv` (id IG) và `bo-sung-yt.tsv`
    (chỉ dòng `vao-kho`, id thành `yt_<id>`). Thiếu file/dòng hỏng thì bỏ qua."""
    diem = {}
    for ten, yt in (("loc-truoc.tsv", False), ("bo-sung-yt.tsv", True)):
        try:
            dong = open(os.path.join(loc_dir, ten), encoding="utf-8").read().split("\n")[1:]
        except OSError:
            continue
        for d in dong:
            p = d.split("\t")
            if len(p) < 5:
                continue
            if yt and (len(p) < 6 or p[5] != "vao-kho"):
                continue
            try:
                diem[("yt_" if yt else "") + p[0]] = int(p[4])
            except ValueError:
                continue
    return diem


def uu_tien_loc(ds, diem, nguong=2):
    """List mới: id có điểm >= nguong lên đầu (điểm giảm dần), còn lại giữ thứ tự cũ."""
    dau = sorted((v for v in ds if diem.get(v, 0) >= nguong), key=lambda v: -diem[v])
    return dau + [v for v in ds if diem.get(v, 0) < nguong]

def _doc_da_xu_ly(path):
    """frozenset id đã xử lý trong trang-thai.json; thiếu/hỏng thì rỗng."""
    try:
        with open(path, encoding="utf-8") as f:
            trang_thai = json.load(f)
    except (OSError, ValueError):
        return frozenset()
    if not isinstance(trang_thai, dict):
        return frozenset()
    da_xu_ly = trang_thai.get("da_xu_ly")
    if not isinstance(da_xu_ly, list):
        return frozenset()
    return frozenset(ma for ma in da_xu_ly if isinstance(ma, str))


def main():
    cfg = nap_cau_hinh(os.path.join(S, "cau_hinh.json"))
    hang = hang_cho(
        REELS_DIR,
        FFPROBE_TSV,
        _doc_da_xu_ly(TRANG_THAI),
        float(cfg["video_dai_s"]),
    )
    if hang:
        sys.stdout.write("\n".join(hang) + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
