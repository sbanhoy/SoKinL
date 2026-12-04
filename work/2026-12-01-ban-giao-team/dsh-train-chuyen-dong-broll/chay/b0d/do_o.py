#!/usr/bin/env python3
"""do_o.py: dò mặt TỪNG Ô 0,5 s của 36 lưới B0c bằng bản CŨ (frontal) và bản MỚI
(frontal + profileface hai phía bằng lật ảnh), rồi so với đáp án mắt b0c/dap-an-mat/.

Không sửa scripts/. Bản CŨ = đúng lời gọi detectMultiScale trong scripts/nhan.py::tu_mat
(scaleFactor=1.1, minNeighbors=5, minSize=12 % bề ngang). Bản MỚI = đúng co_mat() của
scripts-moi/nhan.py. Khung hình lấy MỘT lần cho mỗi ô (3 khung tại 0,25/0,5/0,75, rộng 360 px,
ảnh xám như khung_luc của nhan.py) nên hai bản chỉ khác bộ cascade.

Luật ô (giống nhan.py): có mặt rộng >= 12 % bề ngang khung ở >= 2/3 khung -> nguoi-noi, còn lại khac.
Ô đáp án mắt `mo-ho` ghi vào TSV nhưng bị loại khỏi mọi mẫu số.

Ra: b0d/o-theo-o.tsv
"""
import importlib.util
import os
import sys

D = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.abspath(os.path.join(D, "..", ".."))
B0C = os.path.join(GOC, "chay", "b0c")
BUOC = 0.5
VI_TRI = (0.25, 0.5, 0.75)
MAT_RONG = 0.12


def nap(p, ten):
    spec = importlib.util.spec_from_file_location(ten, p)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def doc_dap_an(p):
    out = {}
    for i, line in enumerate(open(p, encoding="utf-8")):
        f = line.rstrip("\n").split("\t")
        if not f or f[0].strip().lower() in ("o", ""):
            continue
        if len(f) < 2:
            raise SystemExit(f"LỖI {p} dòng {i + 1}: cần 2 cột (o, nhan)")
        nhan = f[1].strip().lower()
        if nhan not in ("nguoi-noi", "khac", "mo-ho"):
            raise SystemExit(f"LỖI {p} dòng {i + 1}: nhan='{nhan}'")
        out[round(float(f[0].strip().rstrip("s")), 1)] = nhan
    return out


def main():
    import cv2
    nhan_cu = nap(os.path.join(GOC, "scripts", "nhan.py"), "nhan_cu")
    nhan_moi = nap(os.path.join(D, "scripts-moi", "nhan.py"), "nhan_moi")
    frontal = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    casc_moi = nhan_moi.casc_mat()
    if frontal.empty() or any(c.empty() for c, _ in casc_moi):
        print("LỖI: không nạp được cascade", file=sys.stderr)
        return 2

    dong, thieu = [], []
    for line in open(os.path.join(B0C, "ke-hoach-luoi.tsv"), encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if f[0] == "ten" or len(f) < 5:
            continue
        ten, nhom, video, moc = f[0], f[1], f[2], f[4]
        p = os.path.join(B0C, "dap-an-mat", f"{ten}.tsv")
        if not os.path.exists(p):
            thieu.append(ten)
            continue
        dap = doc_dap_an(p)
        nhom_gon = "brooks" if nhom.startswith("brooks") else "v4"
        for x in moc.split(","):
            t = round(float(x), 1)
            n_cu = n_moi = 0
            for vt in VI_TRI:
                g = nhan_cu.khung_luc(video, t + vt * BUOC)
                if g is None:
                    continue
                m = int(g.shape[1] * MAT_RONG)
                fc = frontal.detectMultiScale(g, scaleFactor=1.1, minNeighbors=5, minSize=(m, m))
                n_cu += 1 if len(fc) else 0
                n_moi += 1 if nhan_moi.co_mat(g, casc_moi, MAT_RONG, 5) else 0
            dong.append((ten, nhom_gon, f"{t:.1f}s", dap.get(t, "?"),
                         "nguoi-noi" if n_cu >= 2 else "khac",
                         "nguoi-noi" if n_moi >= 2 else "khac", f"{n_cu}/3", f"{n_moi}/3"))
        print(f"xong {ten}", file=sys.stderr)

    ra = os.path.join(D, "o-theo-o.tsv")
    with open(ra, "w", encoding="utf-8") as fh:
        fh.write("luoi\tnhom\to\tdap_an_mat\tcu\tmoi\tso_khung_cu\tso_khung_moi\n")
        for r in dong:
            fh.write("\t".join(r) + "\n")
    print(f"{ra}\t{len(dong)} ô\tthieu {len(thieu)} lưới", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
