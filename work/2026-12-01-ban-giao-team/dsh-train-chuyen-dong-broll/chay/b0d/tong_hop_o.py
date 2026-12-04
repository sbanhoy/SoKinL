#!/usr/bin/env python3
"""tong_hop_o.py: gộp o-theo-o.tsv thành b0d/so-sanh.json (bản CŨ vs bản MỚI so với đáp án mắt).

Định nghĩa (ghi trước khi tính):
  ty_le_khop_mat = % ô mà nhãn máy TRÙNG đáp án mắt (nguoi-noi/khac), ô `mo-ho` loại khỏi mẫu số
  fp = máy nói nguoi-noi nhưng mắt nói khac (nhãn aroll/broll sai theo hướng thừa A-roll)
  fn = máy nói khac nhưng mắt nói nguoi-noi (hướng bỏ sót người nói, đúng lỗi Haar frontal)
Tách riêng brooks / v4 và tổng.
"""
import json
import os
import sys

D = os.path.dirname(os.path.abspath(__file__))


def dem(rows):
    n = len(rows)
    dung = sum(1 for r in rows if r["cu"] == r["dap"])
    tp = sum(1 for r in rows if r["may"] == "nguoi-noi" and r["dap"] == "nguoi-noi")
    fp = sum(1 for r in rows if r["may"] == "nguoi-noi" and r["dap"] == "khac")
    fn = sum(1 for r in rows if r["may"] == "khac" and r["dap"] == "nguoi-noi")
    tn = sum(1 for r in rows if r["may"] == "khac" and r["dap"] == "khac")
    return {"n_o": n, "khop": dung, "ty_le_khop_mat": round(dung / n, 4) if n else None,
            "tp": tp, "fp": fp, "fn": fn, "tn": tn,
            "precision_nguoi_noi": round(tp / (tp + fp), 4) if tp + fp else None,
            "recall_nguoi_noi": round(tp / (tp + fn), 4) if tp + fn else None}


def main():
    src = os.path.join(D, "o-theo-o.tsv")
    rows, mo_ho, thieu = [], 0, 0
    for i, line in enumerate(open(src, encoding="utf-8")):
        f = line.rstrip("\n").split("\t")
        if i == 0:
            continue
        if len(f) < 8:
            thieu += 1
            continue
        if f[3] == "mo-ho":
            mo_ho += 1
            continue
        if f[3] not in ("nguoi-noi", "khac"):
            thieu += 1
            continue
        rows.append({"luoi": f[0], "nhom": f[1], "o": f[2], "dap": f[3],
                     "cu": f[4], "moi": f[5], "khung_cu": f[6], "khung_moi": f[7]})

    def theo(khoa):
        return dem([{**r, "may": r[khoa], "cu": r[khoa]} for r in rows])

    def theo_nhom(khoa, nhom):
        return dem([{**r, "may": r[khoa], "cu": r[khoa]} for r in rows if r["nhom"] == nhom])

    # ô đổi nhãn: đếm cả hai chiều để KET-LUAN nêu được "ô mới bắt đúng / ô mới sai thêm"
    sua_dung = [r for r in rows if r["cu"] != r["dap"] and r["moi"] == r["dap"]]
    sua_sai = [r for r in rows if r["cu"] == r["dap"] and r["moi"] != r["dap"]]
    def tach(khoa):
        def mot(nhom):
            return dem([{**r, "may": r[khoa], "cu": r[khoa]} for r in rows if nhom is None or r["nhom"] == nhom])
        return {"brooks": mot("brooks"), "v4": mot("v4"), "tong": mot(None)}

    out = {
        "nguon_dap_an": "chay/b0c/dap-an-mat (người soi mắt, 36 lưới) — chỉ ô nguoi-noi|khac",
        "nguon_do": "chay/b0d/o-theo-o.tsv (cùng khung, khác bộ cascade)",
        "n_o_so_sanh": len(rows),
        "n_o_mo_ho_loai": mo_ho,
        "n_o_khong_doc_duoc": thieu,
        "cu": theo("cu"), "moi": theo("moi"),
        "brooks": {"cu": theo_nhom("cu", "brooks"), "moi": theo_nhom("moi", "brooks")},
        "v4": {"cu": theo_nhom("cu", "v4"), "moi": theo_nhom("moi", "v4")},
        "tach_brooks_v4": {"cu": tach("cu"), "moi": tach("moi")},
        "so_o_moi_bat_dung": len(sua_dung),
        "so_o_moi_sai_them": len(sua_sai),
        "o_moi_bat_dung": [{"luoi": r["luoi"], "o": r["o"], "dap": r["dap"],
                            "cu": r["cu"], "moi": r["moi"]} for r in sua_dung],
        "o_moi_sai_them": [{"luoi": r["luoi"], "o": r["o"], "dap": r["dap"],
                            "cu": r["cu"], "moi": r["moi"]} for r in sua_sai],
    }
    p = os.path.join(D, "so-sanh.json")
    json.dump(out, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(p)
    for k in ("cu", "moi"):
        g = out[k]
        print(f"{k}\tkhop={g['khop']}/{g['n_o']}\tty_le={g['ty_le_khop_mat']}\tfp={g['fp']}\tfn={g['fn']}")
    for nhom in ("brooks", "v4"):
        for k in ("cu", "moi"):
            g = out[nhom][k]
            print(f"{nhom}.{k}\tkhop={g['khop']}/{g['n_o']}\tty_le={g['ty_le_khop_mat']}\tfp={g['fp']}\tfn={g['fn']}")
    print(f"mới bắt đúng {out['so_o_moi_bat_dung']} ô · mới sai thêm {out['so_o_moi_sai_them']} ô")
    return 0 if len(rows) >= 300 else 1


if __name__ == "__main__":
    sys.exit(main())
