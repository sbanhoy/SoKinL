#!/usr/bin/env python3
"""dap_an_thu.py: sinh đáp án THỬ SCRIPT từ nhãn BỘ DÒ MẶT vào b0c/dap-an-thu/.

CẢNH BÁO: đây KHÔNG phải đáp án của bài B0c. Bài B0c chờ người soi bằng mắt ghi vào
b0c/dap-an-mat/. File này chỉ để chạy thử tinh.py (kiểm script đọc/ghép/chia nhóm đúng),
đúng như task yêu cầu ở mục 5 "Chạy thử trên đáp án bộ dò mặt cũ chỉ để kiểm script".

Nguồn nhãn: nhan-do/raw/<tag>_nhan.tsv (do_broll.py ghi). Ô lấy nhãn chiếm nhiều thời gian nhất
trong 0,5 s của ô, y như chon_luoi.py đã dùng để chọn đoạn.
Ra: b0c/dap-an-thu/<luoi>.tsv  (cột o, nhan) — CHỈ nguoi-noi / khac, không có mo-ho.
"""
import os
import sys

D = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.abspath(os.path.join(D, "..", ".."))
BUOC = 0.5


def tim_nhan(nhan_goc):
    """12 lưới cũ mang đường dẫn tương đối của B0b (do-duoc/...), lưới mới mang của B0c."""
    for goc in (D, GOC, os.path.join(GOC, "chay", "b0b")):
        p = os.path.join(goc, nhan_goc)
        if os.path.exists(p):
            return p
    raise SystemExit(f"KHÔNG tìm thấy file nhãn: {nhan_goc}")


def doc_nhan(p):
    rows = []
    for line in open(p, encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if len(f) >= 3 and f[0] != "t0":
            rows.append((float(f[0]), float(f[1]), f[2]))
    return rows


def nhan_cua_o(rows, t):
    """nhãn chiếm nhiều thời gian nhất trong [t, t+BUOC)."""
    acc = {}
    for a, b, lab in rows:
        ov = min(t + BUOC, b) - max(t, a)
        if ov > 0:
            acc[lab] = acc.get(lab, 0.0) + ov
    if not acc:
        return "?"
    return max(acc.items(), key=lambda kv: kv[1])[0]


def main():
    os.makedirs(os.path.join(D, "dap-an-thu"), exist_ok=True)
    n = 0
    for line in open(os.path.join(D, "ke-hoach-luoi.tsv"), encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if f[0] == "ten" or len(f) < 5:
            continue
        ten, nhan_goc, moc = f[0], f[3], f[4]
        rows = doc_nhan(tim_nhan(nhan_goc))
        p = os.path.join(D, "dap-an-thu", f"{ten}.tsv")
        with open(p, "w", encoding="utf-8") as fh:
            fh.write("o\tnhan\n")
            for x in moc.split(","):
                t = float(x)
                lab = nhan_cua_o(rows, t)
                fh.write(f"{t:.1f}s\t{'nguoi-noi' if lab == 'aroll' else 'khac'}\n")
        n += 1
    print(f"dap-an-thu: {n} lưới (THỬ SCRIPT, KHÔNG phải đáp án B0c)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
