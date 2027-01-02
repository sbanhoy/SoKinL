# -*- coding: utf-8 -*-
"""Ca thử K7, K8, K11 (chạy: python3 checks/test_check_mth_p2.py). Anh Long duyệt sửa 02/01/2027.
Mỗi chỗ nới đều có ca PHẢI TRƯỢT, để biết bộ kiểm không bị nới quá tay."""
import json
import os
import subprocess
import sys
import tempfile

D = os.path.dirname(os.path.abspath(__file__))
KIEM = os.path.join(D, "check-mth-p2.py")
NV = "Nhân vật: Người Đồng Hồ Cát = thời gian còn lại của mình"
KHONG_TEN = "Thẻ tên: không có tên người nói (lý do: clip của người khác, không rõ tên)"
COT = "| # | t0 | t1 | Người | Lời | Mã | Chữ | Bố cục | Chuyển động | Asset | Lý do | Mẫu | Duyệt |"


def chay(lenh, so_canh=30, dau="", loi="alpha", chu="alpha", the_ten=True, nguon=""):
    """Dựng một job giả dài 60 s (so_canh cảnh, cảnh cuối là CTA 2,5 s) rồi trả dòng kết quả của mã `lenh`."""
    n = so_canh - 1
    buoc = 57.5 / n
    moc = [round(i * buoc, 2) for i in range(n)] + [57.5, 60.0]
    dong = []
    for i in range(n):
        bc = "khung 100%" + (" · thẻ tên" if the_ten and i == 1 else "")
        dong.append([i + 1, moc[i], moc[i + 1], "long", loi, "HOOK" if i == 0 else "BODY", chu, bc, "–", "–", "–", "–", "[ ]"])
    dong.append([so_canh, 57.5, 60.0, "–", "–", "TRANS", "hết", "CTA", "–", "–", "–", "–", "[ ]"])
    bang = "\n".join([COT, "|" + "---|" * 13] + ["| " + " | ".join(map(str, d)) + " |" for d in dong])
    tu = [{"w": w, "t0": int(moc[i] * 1000) + 100 + 50 * k, "t1": int(moc[i] * 1000) + 140 + 50 * k, "spk": "long"}
          for i in range(n) for k, w in enumerate(loi.split())]
    with tempfile.TemporaryDirectory() as j:
        os.makedirs(os.path.join(j, "work"))
        open(os.path.join(j, "work", "planning_document.md"), "w", encoding="utf-8").write(dau + "\n\n" + bang + "\n")
        json.dump({"duration_ms": 57500, "speakers": {"long": {}}, "words": tu},
                  open(os.path.join(j, "work", "transcript_ms.json"), "w", encoding="utf-8"))
        if nguon:
            open(os.path.join(j, "SOURCES.md"), "w", encoding="utf-8").write(nguon)
        ra = subprocess.run([sys.executable, KIEM, "--job", j], capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=60)
    for ln in ra.stdout.splitlines():
        if ln.startswith(("PASS " + lenh + " ", "FAIL " + lenh + " ")):
            return ln
    return "KHÔNG THẤY %s: %s" % (lenh, ra.stderr[-300:])


CA = [
    # (tên ca, kết quả phải ra, mã, tham số)
    ("K7 có thẻ tên", "PASS", "K7", {}),
    ("K7 thiếu thẻ tên, không khai", "FAIL", "K7", dict(the_ten=False)),
    ("K7 khai không có tên kèm lý do", "PASS", "K7", dict(the_ten=False, dau=KHONG_TEN)),
    ("K7 khai mà không có lý do", "FAIL", "K7", dict(the_ten=False, dau="Thẻ tên: không có tên người nói")),
    ("K7 khai lý do rỗng", "FAIL", "K7", dict(the_ten=False, dau="Thẻ tên: không có tên người nói (lý do: )")),
    ("K7 khai không có tên mà vẫn có thẻ", "FAIL", "K7", dict(dau=KHONG_TEN)),
    ("K8 30 cảnh/phút", "PASS", "K8", {}),
    ("K8 20 cảnh/phút, không khai nhân vật", "FAIL", "K8", dict(so_canh=20)),
    ("K8 20 cảnh/phút, có nhân vật", "PASS", "K8", dict(so_canh=20, dau=NV)),
    ("K8 17 cảnh/phút, có nhân vật", "FAIL", "K8", dict(so_canh=17, dau=NV)),
    ("K8 39 cảnh/phút, có nhân vật (trần giữ 38)", "FAIL", "K8", dict(so_canh=39, dau=NV)),
    ("K8 khai nhân vật rỗng", "FAIL", "K8", dict(so_canh=20, dau="Nhân vật: không có")),
    ("K8 khai nhân vật thiếu nghĩa", "FAIL", "K8", dict(so_canh=20, dau="Nhân vật: bông hoa = ")),
    ("K11 $50,000 đúng", "PASS", "K11", dict(loi="make $50,000 yearly", chu="$50,000")),
    ("K11 50.000 kiểu Việt", "PASS", "K11", dict(loi="make 50,000 yearly", chu="50.000")),
    ("K11 1.500.000 nhiều nhóm", "PASS", "K11", dict(loi="giá 1.500.000 đồng", chu="1.500.000")),
    ("K11 nói 50 nghìn, hình 50.000", "PASS", "K11", dict(loi="khoảng 50 nghìn đồng", chu="50.000")),
    ("K11 nói năm mươi nghìn, hình 50.000", "PASS", "K11", dict(loi="khoảng năm mươi nghìn đồng", chu="50.000")),
    ("K11 nói fifty thousand, hình 50,000", "PASS", "K11", dict(loi="about fifty thousand dollars", chu="50,000")),
    ("K11 nguồn ghi 50,000", "PASS", "K11", dict(chu="50,000", nguon="lương 50,000 đô")),
    ("K11 lời 50, hình 50,000", "FAIL", "K11", dict(loi="about 50 dollars", chu="50,000")),
    ("K11 lời 50,000, hình 50", "FAIL", "K11", dict(loi="make 50,000 yearly", chu="50 đô")),
    ("K11 lời 50,000, hình 60,000", "FAIL", "K11", dict(loi="make 50,000 yearly", chu="60,000")),
    ("K11 nguồn ghi 50,000, hình 50", "FAIL", "K11", dict(chu="50 đô", nguon="lương 50,000 đô")),
]

if __name__ == "__main__":
    loi_ = 0
    for ten, can, ma, ts in CA:
        ra = chay(ma, **ts)
        dat = ra.startswith(can)
        loi_ += not dat
        print("%s  %s (cần %s)%s" % ("ĐẠT  " if dat else "TRƯỢT", ten, can, "" if dat else " | " + ra[-220:]))
    print("TỔNG %d/%d" % (len(CA) - loi_, len(CA)))
    sys.exit(1 if loi_ else 0)
