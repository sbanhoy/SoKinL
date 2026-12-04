#!/usr/bin/env python3
"""chon_luoi.py: chọn 12 lưới (6 Brooks + 6 v4) cho bài B0b, ghi kế hoạch + đáp án từ BỘ KIỂM.

Đáp án KHÔNG lấy từ M3, cũng không từ mắt DSH: chỉ đọc nhãn hình thật của bộ kiểm
(do-duoc/<tag>_nhan_hinh.tsv, do do_broll.py --ra-nhan ghi). Nhãn aroll = có mặt người nói;
do-hoa / quay-that = "khac".

Luật chọn (chạy lại được, không ngẫu nhiên):
  - mỗi lưới 12 ô, cách nhau 0,5 s (span 5,5 s), cạnh dài ảnh lưới = 2400 px (12 ô x 200 px).
  - điểm = min(số ô nguoi-noi, số ô khac); chỉ nhận cửa sổ có CẢ HAI >= 3 ô.
  - Brooks: mỗi ref P06..P11 một lưới, lấy cửa sổ điểm cao nhất (hoà thì lấy sớm nhất).
  - v4: 6 cửa sổ KHÔNG chồng ô, tham lam theo điểm giảm dần.
Ra: b0b/ke-hoach-luoi.tsv (ten, nhom, video, nhan_goc, moc_giay, so_o) + b0b/dap-an/<ten>.tsv.
"""
import os
import sys

D = os.path.dirname(os.path.abspath(__file__))            # .../chay/b0b
GOC = os.path.abspath(os.path.join(D, "..", ".."))        # .../dsh-train-chuyen-dong-broll
DO_DUOC = os.path.join(GOC, "do-duoc")
BUOC = 0.5
N_O = 12

BROOKS = ["P06", "P07", "P08", "P09", "P10", "P11"]
BROOKS_VIDEO = {
    "P06": "ref_11.mp4", "P07": "ref_12.mp4", "P08": "ref_14.mp4",
    "P09": "ref_30.mp4", "P10": "ref_39.mp4", "P11": "ref_57.mp4",
}
V4 = "work/2026-11-30-mth-luot3-kin/output/final_master_1080x1920.v4.mp4"


def doc_nhan(path):
    rows = []
    for line in open(path, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) >= 3 and p[0] != "t0":
            rows.append((float(p[0]), float(p[1]), p[2]))
    return rows


def nhan_luc(rows, t):
    for a, b, lab in rows:
        if a <= t < b:
            return lab
    return "?"


def la_nguoi_noi(lab):
    return lab == "aroll"


def cham(rows, moc):
    n = sum(1 for t in moc if la_nguoi_noi(nhan_luc(rows, t)))
    return n, len(moc) - n


def cua_so(dai):
    """mọi cửa sổ 12 ô bước 0,5 s nằm trong video."""
    span = (N_O - 1) * BUOC
    out, s = [], 0.0
    while s + span <= dai + 1e-6:
        out.append([round(s + i * BUOC, 2) for i in range(N_O)])
        s = round(s + BUOC, 2)
    return out


def chon_tot_nhat(rows, dai):
    tot, best = None, None
    for moc in cua_so(dai):
        a, k = cham(rows, moc)
        if a < 3 or k < 3:
            continue
        diem = min(a, k)
        if best is None or diem > best[0]:
            best, tot = (diem, a, k), moc
    return tot, best


def chon_khong_chong(rows, dai, can):
    """tham lam: chọn các cửa sổ điểm cao nhất mà không trùng mốc giây."""
    ung = []
    for moc in cua_so(dai):
        a, k = cham(rows, moc)
        if a < 3 or k < 3:
            continue
        ung.append((min(a, k), moc, a, k))
    ung.sort(key=lambda x: (-x[0], x[1][0]))
    da, chon = set(), []
    for diem, moc, a, k in ung:
        if len(chon) >= can:
            break
        if da & set(moc):
            continue
        da |= set(moc)
        chon.append((moc, a, k))
    chon.sort(key=lambda x: x[0][0])
    return chon


def ghi_dap_an(ten, rows, moc):
    p = os.path.join(D, "dap-an", f"{ten}.tsv")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as fh:
        fh.write("t0\tt1\tnhan\tma\n")
        for t in moc:
            lab = nhan_luc(rows, t)
            nhan = "nguoi-noi" if la_nguoi_noi(lab) else "khac"
            fh.write(f"{t:.3f}\t{t + BUOC:.3f}\t{nhan}\tbo-kiem:{lab}\n")
    return p


def main():
    dong, loi = [], []
    for tag in BROOKS:
        rows = doc_nhan(os.path.join(DO_DUOC, f"{tag}_nhan_hinh.tsv"))
        dai = rows[-1][1]
        moc, info = chon_tot_nhat(rows, dai)
        if moc is None:
            loi.append(f"{tag}: không có cửa sổ 12 ô nào có cả hai nhãn >= 3")
            continue
        ten = f"L{len(dong) + 1:02d}"
        ghi_dap_an(ten, rows, moc)
        vid = os.path.join(GOC, "..", "..", "..", "skills", "minimal-talking-head", "Reference folder", BROOKS_VIDEO[tag])
        dong.append((ten, f"brooks:{tag}", os.path.abspath(vid), f"do-duoc/{tag}_nhan_hinh.tsv",
                     ",".join(f"{t:.1f}" for t in moc), str(N_O), f"{info[1]}/{info[2]}"))

    rows = doc_nhan(os.path.join(DO_DUOC, "v4_nhan_hinh.tsv"))
    dai = rows[-1][1]
    for i, (moc, a, k) in enumerate(chon_khong_chong(rows, dai, 6), 1):
        ten = f"L{len(dong) + 1:02d}"
        ghi_dap_an(ten, rows, moc)
        vid = os.path.join(GOC, "..", "..", "2026-11-30-mth-luot3-kin", "output",
                            "final_master_1080x1920.v4.mp4")
        dong.append((ten, f"v4:{i}", os.path.abspath(vid), "do-duoc/v4_nhan_hinh.tsv",
                     ",".join(f"{t:.1f}" for t in moc), str(N_O), f"{a}/{k}"))

    p = os.path.join(D, "ke-hoach-luoi.tsv")
    with open(p, "w", encoding="utf-8") as fh:
        fh.write("ten\tnhom\tvideo\tnhan_goc\tmoc_giay\tso_o\tnguoi-noi/khac\n")
        for d in dong:
            fh.write("\t".join(d) + "\n")
    print(f"{p}\t{len(dong)} lưới")
    for d in dong:
        print(f"  {d[0]}\t{d[4][:60]}\t{d[6]}")
    for x in loi:
        print("LOI " + x, file=sys.stderr)
    sys.exit(1 if loi or len(dong) != 12 else 0)


if __name__ == "__main__":
    main()
