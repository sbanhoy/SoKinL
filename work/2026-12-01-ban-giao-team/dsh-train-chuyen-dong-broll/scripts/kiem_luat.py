#!/usr/bin/env python3
"""kiem_luat.py: chấm LUẬT chuyển động + B-roll (bản nháp 02-luat-cho-dsh.md) trên số đo có sẵn. Không đo lại.

Đọc <thu-muc>/<tag>_cat.tsv, <tag>_broll.tsv, <tag>_cd.tsv (do do_cat.py / do_broll.py / do_chuyen_dong.py ghi,
với nhãn theo hình thật <tag>_nhan_hinh.tsv). In PASS/FAIL từng luật kèm số đo; exit 1 nếu có luật FAIL.
Ngưỡng nằm trong bảng LUAT dưới đây (lấy từ đo bộ A = P06..P11 và Bs = S1 S2 S3 B3, xem 01-khoang-cach.md).
Người dựng (DSH) không được sửa file này; phiếu khoá bằng scripts/SHA256SUMS.
Ví dụ:
  "$MTH_PY" -I kiem_luat.py --thu-muc ../do-duoc --tag v4            # mọi luật
  "$MTH_PY" -I kiem_luat.py --thu-muc out/do --tag bai2 --luat CD1,CD4,BR1
"""
import argparse
import json
import os
import sys


def tom(path):
    out = {}
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            p = line.rstrip("\n").split("\t")
            if p[0] == "tom" and len(p) >= 3:
                try:
                    out[p[1]] = float(p[2])
                except ValueError:
                    pass
    return out


def cd(path):
    nhan, doan = {}, []
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            p = line.rstrip("\n").split("\t")
            if p[0] == "nhan":
                nhan[p[1]] = json.loads(p[2])
            elif p[0] == "doan" and p[5] != "0":
                doan.append({"t0": float(p[1]), "t1": float(p[2]), "nhan": p[3], "so_cs": int(p[5]),
                             "zoom_tv": float(p[6]), "co": float(p[11])})
    return nhan, doan


def luat(c, b, n, d):
    ar = n.get("aroll", {})
    qt = n.get("quay-that", {})
    ti = b.get("khai_broll_ma_la_aroll", 0) / b["khai_broll_tong"] if b.get("khai_broll_tong") else None
    clip_tinh = [x for x in d if x["nhan"] == "quay-that" and x["so_cs"] >= 2 and x["co"] < 50 and abs(x["zoom_tv"]) < 2.0]
    return [
        ("CD1", "điểm cắt/phút ≥ 28", c.get("cat_moi_phut"), lambda v: v >= 28),
        ("CD2", "khối người nói dài nhất ≤ 6,0 s (luật 4,5 s, dung sai máy)", c.get("aroll_khoi_dai_nhat"), lambda v: v <= 6.0),
        ("CD3", "khối thẻ đồ hoạ: trung vị ≤ 3,4 s", c.get("do-hoa_khoi_trung_vi", 0.0), lambda v: v <= 3.4),
        ("CD4", "% điểm cắt là cắt cứng ≥ 60", c.get("ti_le_cat_cung"), lambda v: v >= 60),
        ("CD5", "nhoè tại chỗ (hình không đổi) ≤ 3 lần", c.get("so_nhoe_tai_cho"), lambda v: v <= 3),
        ("CD6", "tâm đầu X 42-55 % (khi người nói ≥ 10 s)",
         ar.get("dau_x_tv") if ar.get("thoi_luong_s", 0) >= 10 else "bỏ qua", lambda v: v == "bỏ qua" or 42 <= v <= 55),
        ("CD7", "B-roll: % cửa sổ có chuyển động ≥ 40", qt.get("ti_le_co_chuyen_dong"), lambda v: v >= 40),
        ("CD8", "[THAM KHẢO, không chấm] số clip B-roll đứng im (<50 % cửa sổ động, zoom < 2 %/s)", len(clip_tinh), lambda v: v == 0),
        ("BR1", "% thời lượng hình quay thật ≥ 14", b.get("ti_le_quay-that"), lambda v: v >= 14),
        ("BR2", "cảnh khai B-roll mà hình là người nói ≤ 60 % (bỏ qua nếu không có nhãn khai)",
         "bỏ qua" if ti is None else ti, lambda v: v == "bỏ qua" or v <= 0.6),
        ("BR3", "clip B-roll/phút ≥ 6", b.get("clip_moi_phut"), lambda v: v >= 6),
        ("BR4", "clip B-roll trung vị 0,4-2,0 s", b.get("clip_trung_vi"), lambda v: 0.4 <= v <= 2.0),
        ("BR5", "cụm B-roll liền dài nhất ≤ 9 s", b.get("cum_dai_nhat", 0.0), lambda v: v <= 9.0),
        ("BR6", "người nói liền không chèn hình ≤ 14,5 s", b.get("aroll_lien_dai_nhat"), lambda v: v <= 14.5),
        ("BR8", "[CHỜ ANH] độ sáng B-roll trung vị 45-120", b.get("broll_sang_tv"), lambda v: 45 <= v <= 120),
    ]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--thu-muc", required=True)
    ap.add_argument("--tag", required=True)
    ap.add_argument("--luat", default="CD1,CD2,CD3,CD4,CD5,CD6,CD7,BR1,BR2,BR3,BR4,BR5,BR6",
                    help="danh sách mã luật; CD8 chỉ để tham khảo; BR8 chỉ chấm khi anh đã chốt")
    a = ap.parse_args()
    j = lambda s: os.path.join(a.thu_muc, f"{a.tag}_{s}")
    n, d = cd(j("cd.tsv"))
    ds = luat(tom(j("cat.tsv")), tom(j("broll.tsv")), n, d)
    chon = set(a.luat.split(","))
    hong = 0
    for ma, mo_ta, v, ok in ds:
        if ma not in chon:
            continue
        try:
            dat = v is not None and ok(v)
        except TypeError:
            dat = False
        hong += 0 if dat else 1
        vv = f"{v:.2f}" if isinstance(v, float) else str(v)
        print(f"{'PASS' if dat else 'FAIL'}\t{ma}\t{vv}\t{mo_ta}")
    print(f"TONG\t{a.tag}\t{len(chon) - hong}/{len(chon)} luật đạt")
    sys.exit(1 if hong else 0)


if __name__ == "__main__":
    main()
