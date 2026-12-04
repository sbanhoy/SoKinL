#!/usr/bin/env python3
"""chon_luoi.py: chọn 36 lưới cho bài B0c và ghi kế hoạch.

12 lưới CŨ = đúng đoạn B0b (L01..L12), chép ảnh lưới sang b0c/luoi/.
24 lưới MỚI = 12 Brooks (12 ref KHÁC nhau, khác cả 6 ref của B0b) + 12 bản lượt 3 (v1..v4, 3 cửa sổ mỗi bản).

Chỉ dùng nhãn bộ dò mặt (do_broll.py) để CHỌN ĐOẠN có cả hai loại ô, KHÔNG phải đáp án:
đáp án của B0c là người soi bằng mắt, ghi ở dap-an-mat/<lưới>.tsv (chưa có -> tinh.py báo THIEU).

Quy ước tên: cột 1 = "<nhom>-L<nn>" để cổng qc= đọc được nhóm bằng tiền tố; cột 2 giữ đúng
định dạng B0b ("brooks:<tag>" / "v4:<...>") và là nguồn phân nhóm của tinh.py.
Ra: b0c/ke-hoach-luoi.tsv (7 cột như B0b) + b0c/luoi/<tên>.jpg (12 lưới cũ chép sang).
"""
import os
import shutil
import sys

D = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.abspath(os.path.join(D, "..", ".."))
B0B = os.path.join(GOC, "chay", "b0b")
N_O, BUOC = 12, 0.5
WS = os.path.abspath(os.path.join(GOC, "..", "..", ".."))         # .../Content Creater
REF_DIR = os.path.join(WS, "skills", "minimal-talking-head", "Reference folder")
LUOT3 = os.path.join(WS, "work", "2026-11-30-mth-luot3-kin", "output")

# 12 ref mới, không trùng 6 ref B0b (11,12,14,30,39,57) và không trùng nhau.
MOI_REF = ["03", "08", "13", "18", "22", "27", "33", "37", "44", "49", "55", "63"]
BAN_LUOT3 = ["v1", "v2", "v3", "v4"]
SO_CUA_SO_MOI_BAN = 3


def doc_nhan(p):
    rows = []
    for line in open(p, encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if len(f) >= 3 and f[0] != "t0":
            rows.append((float(f[0]), float(f[1]), f[2]))
    return rows


def nhan_luc(rows, t):
    for a, b, lab in rows:
        if a <= t < b:
            return lab
    return "?"


def cua_so(dai):
    span = (N_O - 1) * BUOC
    out, s = [], 0.0
    while s + span <= dai + 1e-6:
        out.append([round(s + i * BUOC, 2) for i in range(N_O)])
        s = round(s + BUOC, 2)
    return out


def cham(rows, moc):
    n = sum(1 for t in moc if nhan_luc(rows, t) == "aroll")
    return n, len(moc) - n


def tot_nhat(rows, dai, nguong=3):
    best = None
    for moc in cua_so(dai):
        a, k = cham(rows, moc)
        if a < nguong or k < nguong:
            continue
        diem = min(a, k)
        if best is None or diem > best[0]:
            best = (diem, moc, a, k)
    return best


def cua_so_xa_nhau(rows, dai, can, bo_qua=(), nguong=3):
    """Chọn `can` cửa sổ CÁCH XA NHAU NHẤT (farthest-point): bắt đầu từ cửa sổ điểm cao nhất,
    mỗi vòng thêm cửa sổ có khoảng cách tới tập đã chọn lớn nhất. Bỏ mốc bắt đầu đã dùng ở B0b.
    Nhờ vậy các lưới trải khắp các cụm có cả hai loại ô thay vì dồn một chỗ."""
    ung = []
    for moc in cua_so(dai):
        s = round(moc[0], 1)
        if s in bo_qua:
            continue
        a, k = cham(rows, moc)
        if a < nguong or k < nguong:
            continue
        ung.append((moc, a, k))
    if not ung:
        return []
    ung.sort(key=lambda x: (-min(x[1], x[2]), x[0][0]))
    chon = [ung[0]]
    con = ung[1:]
    while len(chon) < can and con:
        def xa(x):
            return min(abs(x[0][0] - c[0][0]) for c in chon)
        con.sort(key=lambda x: (-xa(x), -min(x[1], x[2]), x[0][0]))
        chon.append(con.pop(0))
    chon.sort(key=lambda x: x[0][0])
    return chon


def main():
    os.makedirs(os.path.join(D, "luoi"), exist_ok=True)
    dong, ghi_chu = [], []

    # 1) 12 lưới cũ của B0b: giữ nguyên đoạn, đặt lại tên có tiền tố nhóm.
    for line in open(os.path.join(B0B, "ke-hoach-luoi.tsv"), encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if f[0] == "ten" or len(f) < 7:
            continue
        cu, nhom = f[0], f[1]
        tien = "brooks" if nhom.startswith("brooks") else "v4"
        ten = f"{tien}-{cu}"
        src = os.path.join(B0B, "luoi", f"{cu}.jpg")
        dst = os.path.join(D, "luoi", f"{ten}.jpg")
        shutil.copyfile(src, dst)
        dong.append((ten, nhom, f[2], f[3], f[4], f[5], f[6]))

    # 2) 12 lưới Brooks mới: mỗi ref một lưới, cửa sổ có cả hai loại ô nhiều nhất.
    for ref in MOI_REF:
        tag = f"ref_{ref}"
        rows = doc_nhan(os.path.join(D, "nhan-do", "raw", f"{tag}_nhan.tsv"))
        dai = rows[-1][1]
        best = tot_nhat(rows, dai, 3) or tot_nhat(rows, dai, 2)
        if best is None:
            ghi_chu.append(f"{tag}: KHÔNG có cửa sổ 12 ô nào có cả nguoi-noi lẫn khac -> bỏ")
            continue
        diem, moc, a, k = best
        if diem < 3:
            ghi_chu.append(f"{tag}: cửa sổ tốt nhất chỉ {a} nguoi-noi / {k} khac (<3/3)")
        ten = f"brooks-L{len(dong) + 1:02d}"
        dong.append((ten, f"brooks:{tag}", os.path.join(REF_DIR, f"{tag}.mp4"),
                     f"nhan-do/raw/{tag}_nhan.tsv",
                     ",".join(f"{t:.1f}" for t in moc), str(N_O), f"{a}/{k}"))

    # 3) 12 lưới MỚI lấy từ các bản lượt 3 (v1..v4): 12 cửa sổ KHÁC nhau (không trùng mốc bắt đầu
    #    của B0b: 10.0/16.0/30.0/43.5/49.5/70.0), chia đều cho 4 bản.
    #    Giả định: 4 bản là 4 lần render của cùng một dòng thời gian nên nhãn hình giống nhau
    #    (đã đo: cả 4 đều 59,3 s nguoi-noi / 16,3 s khac); nhãn dùng để CHỌN đoạn lấy từ bản v4.
    rows = doc_nhan(os.path.join(D, "nhan-do", "raw", "v4_nhan.tsv"))
    dai = rows[-1][1]
    bo_qua = set()
    for line in open(os.path.join(B0B, "ke-hoach-luoi.tsv"), encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if len(f) >= 5 and f[1].startswith("v4"):
            bo_qua.add(round(float(f[4].split(",")[0]), 1))
    chon = cua_so_xa_nhau(rows, dai, 12, bo_qua, 3)
    if len(chon) < 12:
        ghi_chu.append(f"lượt 3: chỉ chọn được {len(chon)}/12 cửa sổ mới")
    for i, (moc, a, k) in enumerate(chon):
        ban = BAN_LUOT3[i % len(BAN_LUOT3)]
        if min(a, k) < 3:
            ghi_chu.append(f"{ban} cửa sổ {i + 1}: chỉ {a} nguoi-noi / {k} khac (<3/3)")
        ten = f"v4-L{len(dong) + 1:02d}"
        dong.append((ten, f"v4:{ban}-{moc[0]:.1f}",
                     os.path.join(LUOT3, f"final_master_1080x1920.{ban}.mp4"),
                     "nhan-do/raw/v4_nhan.tsv",
                     ",".join(f"{t:.1f}" for t in moc), str(N_O), f"{a}/{k}"))

    p = os.path.join(D, "ke-hoach-luoi.tsv")
    with open(p, "w", encoding="utf-8") as fh:
        fh.write("ten\tnhom\tvideo\tnhan_goc\tmoc_giay\tso_o\tnguoi-noi/khac\n")
        for d in dong:
            fh.write("\t".join(d) + "\n")
    print(f"{p}\t{len(dong)} lưới")
    for d in dong:
        print(f"  {d[0]}\t{d[1]}\t{d[4][:50]}\t{d[6]}")
    for x in ghi_chu:
        print("GHI-CHU " + x)
    return 0 if len(dong) == 36 else 1


if __name__ == "__main__":
    sys.exit(main())
