#!/usr/bin/env python3
"""xuat_theo_o.py: đọc kết quả thô M3 trong b0c/goi/ -> b0c/m3-theo-o.tsv.

Một dòng = một ô của một lưới. Cột (đúng thứ tự yêu cầu của task):
  luoi          tên lưới
  o             nhãn thời gian in dưới ô, vd "7.5s"
  so_lan_khac   trong 3 lần gọi, mấy lần M3 nói ô này KHÔNG phải mặt người nói
  so_lan_bia    trong 3 lần gọi, mấy lần lần gọi đó bị loại vì BỊA (nêu nhãn không có trong lưới).
                Đo ở mức LẦN GỌI: khi một lần gọi bịa, cả lần đó không dùng được nên số này
                lặp lại trên mọi ô của lưới; cột bia_lan1..3 nói rõ lần nào.
  lan1/lan2/lan3  1 = lần đó M3 nói "khac", 0 = không nói, - = chưa có/không dùng được

KHÔNG chứa nhãn của bộ dò mặt (đáp án thật nằm ở dap-an-mat/<lưới>.tsv, do người soi ghi).
Ra thêm: b0c/bia-theo-luoi.tsv (lưới, số lần bịa, nhãn lạ) để soát riêng.
"""
import json
import os
import re
import sys

D = os.path.dirname(os.path.abspath(__file__))
SO_LAN = 3
NHAN_RE = re.compile(r"\d+(?:\.\d)?s")


def doc_ke_hoach():
    """ten -> danh sách nhãn giây in trong lưới (cột moc_giay)."""
    out = {}
    for line in open(os.path.join(D, "ke-hoach-luoi.tsv"), encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if f[0] == "ten" or len(f) < 5:
            continue
        out[f[0]] = [f"{float(x):.1f}s" for x in f[4].split(",") if x.strip()]
    return out


def doc_lan(ten, lan, hop_le):
    """-> (khai: set nhãn M3 nói 'khac', bia: bool)"""
    p = os.path.join(D, "goi", f"{ten}-{lan}.json")
    if not os.path.exists(p):
        return None, False
    try:
        j = json.load(open(p, encoding="utf-8"))
    except Exception:
        return None, False
    v = j.get("verdict") or {}
    khai = []
    for x in v.get("luat") or []:
        if str(x.get("id", "")).lower() not in ("khac", "khong-nguoi-noi", "b-roll"):
            continue
        if str(x.get("ket_qua", "")).lower() in ("dat", "khong_ro"):
            continue
        khai += NHAN_RE.findall(str(x.get("o", "")))
    khai = {k for k in khai if k in hop_le}
    # bịa = file bị tu_duyet_m3.mjs đánh ok=false vì nhãn lạ, hoặc có nhãn ngoài lưới đọc được
    ngoai = [k for k in set(NHAN_RE.findall(json.dumps(v, ensure_ascii=False))) if k not in hop_le]
    bia = bool(ngoai) or (not j.get("ok") and "nhãn không có trong lưới" in str(j.get("error") or ""))
    return khai, bia


def main():
    kh = doc_ke_hoach()
    if not kh:
        print("THIEU ke-hoach-luoi.tsv", file=sys.stderr)
        return 2
    dong, bia_luoi = [], []
    for ten in sorted(kh):
        hop_le = set(kh[ten])
        lan = {}
        for n in range(1, SO_LAN + 1):
            lan[n] = doc_lan(ten, n, hop_le)
        so_bia = sum(1 for n in range(1, SO_LAN + 1) if lan[n][1])
        ngoai = []
        for n in range(1, SO_LAN + 1):
            p = os.path.join(D, "goi", f"{ten}-{n}.json")
            if os.path.exists(p):
                j = json.load(open(p, encoding="utf-8"))
                ngoai += [k for k in set(NHAN_RE.findall(json.dumps(j.get("verdict") or {}, ensure_ascii=False)))
                          if k not in hop_le]
        bia_luoi.append((ten, so_bia, ",".join(sorted(set(ngoai))) or "-"))
        for o in kh[ten]:
            cells = []
            for n in range(1, SO_LAN + 1):
                k, b = lan[n]
                if k is None or b:
                    cells.append("-")
                else:
                    cells.append("1" if o in k else "0")
            dong.append((ten, o, str(sum(1 for c in cells if c == "1")), str(so_bia), *cells))

    p = os.path.join(D, "m3-theo-o.tsv")
    with open(p, "w", encoding="utf-8") as fh:
        fh.write("luoi\to\tso_lan_khac\tso_lan_bia\tlan1\tlan2\tlan3\n")
        for d in dong:
            fh.write("\t".join(d) + "\n")
    p2 = os.path.join(D, "bia-theo-luoi.tsv")
    with open(p2, "w", encoding="utf-8") as fh:
        fh.write("luoi\tso_lan_bia\tnhan_la\n")
        for d in bia_luoi:
            fh.write("\t".join(str(x) for x in d) + "\n")
    n_goi = sum(1 for ten in kh for n in range(1, SO_LAN + 1)
                if os.path.exists(os.path.join(D, "goi", f"{ten}-{n}.json")))
    print(f"{p}\t{len(dong)} ô / {len(kh)} lưới\t{n_goi} lần gọi có file")
    print(f"{p2}\ttổng lần bịa = {sum(b[1] for b in bia_luoi)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
