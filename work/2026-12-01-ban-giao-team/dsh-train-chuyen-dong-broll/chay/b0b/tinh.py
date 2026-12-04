#!/usr/bin/env python3
"""tinh.py: tính tỉ lệ đúng / bịa của M3 trên các lưới B0b. Chạy lại được, không gọi mạng.

Đầu vào (chỉ đọc):
  b0b/dap-an/<tên>.tsv   nhãn THẬT từ bộ kiểm (do chon_luoi.py sinh từ do-duoc/*_nhan_hinh.tsv)
  b0b/goi/<tên>-<lần>.json  kết quả thô của tu_duyet_m3.mjs
  b0b/ke-hoach-luoi.tsv  để biết lưới nào thuộc nhóm brooks / v4

Định nghĩa:
  o_dung        = số ô M3 phân loại đúng (nguoi-noi vs khac) / 12 ô của lưới
  precision_khac= trong các ô M3 KHAI là "khac", bao nhiêu % thật là khac
  recall_khac   = trong các ô THẬT là "khac", M3 bắt được bao nhiêu %
  bia           = lần gọi có >= 1 nhãn M3 nêu mà lưới không có (hoặc exit 2 vì nhãn lạ)
  nhat_quan     = hai lần gọi trên cùng lưới có cùng tập ô "khac" không (khop), và Jaccard
  loai_khac     = M3 khai "khác" nhưng nhãn thật là nguoi-noi (báo động giả)
Ra: b0b/hieu-chuan.json + in bảng ngắn.
"""
import glob
import json
import os
import re
import sys

D = os.path.dirname(os.path.abspath(__file__))
NHAN_RE = re.compile(r"\d+(?:\.\d)?s")


def doc_dap_an(ten):
    p = os.path.join(D, "dap-an", f"{ten}.tsv")
    o = []
    for line in open(p, encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if f[0] == "t0":
            continue
        t = float(f[0])
        o.append({"nhan": f"{t:.1f}s", "that": f[2]})
    return o


def doc_ke_hoach():
    nhom = {}
    for line in open(os.path.join(D, "ke-hoach-luoi.tsv"), encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if f[0] == "ten":
            continue
        nhom[f[0]] = "brooks" if f[1].startswith("brooks") else "v4"
    return nhom


def doc_lan(ten, lan):
    p = os.path.join(D, "goi", f"{ten}-{lan}.json")
    if not os.path.exists(p):
        return None
    j = json.load(open(p, encoding="utf-8"))
    v = j.get("verdict") or {}
    khai = []
    for x in v.get("luat") or []:
        if str(x.get("id", "")).lower() not in ("khac", "khong-nguoi-noi", "b-roll"):
            continue
        if str(x.get("ket_qua", "")).lower() == "dat":
            continue
        khai += NHAN_RE.findall(str(x.get("o", "")))
    return {"ok": bool(j.get("ok")), "exit2": not j.get("ok"), "error": j.get("error"),
            "tong": v.get("tong"), "khai": sorted(set(khai)), "ms": j.get("ms")}


def cham(o, khai, hop_le):
    khai = [k for k in set(khai) if k in hop_le]        # nhãn lạ đã tính riêng ở bia
    dung = tp = fp = fn = 0
    for x in o:
        m3_khac = x["nhan"] in khai
        that_khac = x["that"] == "khac"
        dung += int(m3_khac == that_khac)
        tp += int(m3_khac and that_khac)
        fp += int(m3_khac and not that_khac)
        fn += int((not m3_khac) and that_khac)
    return {"o_dung": dung, "ty_le_dung": dung / len(o),
            "precision_khac": tp / (tp + fp) if tp + fp else None,
            "recall_khac": tp / (tp + fn) if tp + fn else None,
            "bao_dong_gia_khac": fp}


def doc_nghi_key():
    p = os.path.join(D, "nghi-key-sai.tsv")
    out = set()
    if not os.path.exists(p):
        return out
    for line in open(p, encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if f[0] == "ten" or len(f) < 2:
            continue
        out.add((f[0], f[1] if f[1].endswith("s") else f[1] + "s"))
    return out


def main():
    nhom = doc_ke_hoach()
    tat_ca, tong_hop = [], {"brooks": {"n_luoi": 0, "so_goi": 0, "so_o": 0, "o_dung": 0, "bia": 0, "tp": 0, "fp": 0, "fn": 0},
                            "v4": {"n_luoi": 0, "so_goi": 0, "so_o": 0, "o_dung": 0, "bia": 0, "tp": 0, "fp": 0, "fn": 0}}
    for ten in sorted(nhom):
        o = doc_dap_an(ten)
        hop_le = {x["nhan"] for x in o}
        lan = {n: doc_lan(ten, n) for n in (1, 2)}
        co = [v for v in lan.values() if v]
        if not co:
            continue
        rec = {"ten": ten, "nhom": nhom[ten], "n_o": len(o),
               "so_o_khac_dap_an": sum(1 for x in o if x["that"] == "khac"), "lan": []}
        jac = []
        for n in (1, 2):
            v = lan[n]
            if not v:
                rec["lan"].append({"goi": n, "co_ket_qua": False})
                continue
            c = cham(o, v["khai"], hop_le)
            bia = [k for k in v["khai"] if k not in hop_le]
            # exit 2 vì nhãn lạ = một lần bịa, kể cả khi verdict không còn nhãn lạ nào đọc được
            bia_lan = bool(bia) or (v["exit2"] and "nhãn không có trong lưới" in str(v["error"] or ""))
            r = {"goi": n, "co_ket_qua": True, "ok": v["ok"], "tong": v["tong"], "ms": v["ms"],
                 "so_o_m3_khai_khac": len([k for k in v["khai"] if k in hop_le]),
                 "bia": bia_lan, "nhan_bia": bia, "error": v["error"], **c}
            rec["lan"].append(r)
            g = tong_hop[nhom[ten]]
            g["so_goi"] += 1
            g["so_o"] += len(o)
            g["o_dung"] += c["o_dung"]
            g["bia"] += int(bia_lan)
        # thống kê micro tp/fp/fn cho nhóm
        for n in (1, 2):
            v = lan[n]
            if not v:
                continue
            khai = {k for k in v["khai"] if k in hop_le}
            for x in o:
                mk, tk = x["nhan"] in khai, x["that"] == "khac"
                g = tong_hop[nhom[ten]]
                g["tp"] += int(mk and tk)
                g["fp"] += int(mk and not tk)
                g["fn"] += int((not mk) and tk)
        if len(co) == 2:
            a, b = {k for k in co[0]["khai"] if k in hop_le}, {k for k in co[1]["khai"] if k in hop_le}
            j = len(a & b) / len(a | b) if (a | b) else 1.0
            rec["nhat_quan"] = {"khop_tap": a == b, "jaccard": round(j, 3)}
            jac.append(j)
        tat_ca.append(rec)

    for k, g in tong_hop.items():
        g["n_luoi"] = sum(1 for r in tat_ca if r["nhom"] == k)
        g["ty_le_dung"] = round(g["o_dung"] / g["so_o"], 4) if g["so_o"] else None
        g["ty_le_bia"] = round(g["bia"] / g["so_goi"], 4) if g["so_goi"] else None
        g["precision_khac"] = round(g["tp"] / (g["tp"] + g["fp"]), 4) if g["tp"] + g["fp"] else None
        g["recall_khac"] = round(g["tp"] / (g["tp"] + g["fn"]), 4) if g["tp"] + g["fn"] else None
        for x in ("tp", "fp", "fn"):
            g.pop(x)
        g["nhat_quan_jaccard_tb"] = round(
            sum(r["nhat_quan"]["jaccard"] for r in tat_ca if r["nhom"] == k and "nhat_quan" in r)
            / max(1, sum(1 for r in tat_ca if r["nhom"] == k and "nhat_quan" in r)), 3)
    tong = {"n_luoi": len(tat_ca),
            "so_goi": tong_hop["brooks"]["so_goi"] + tong_hop["v4"]["so_goi"],
            "so_o": tong_hop["brooks"]["so_o"] + tong_hop["v4"]["so_o"],
            "o_dung": tong_hop["brooks"]["o_dung"] + tong_hop["v4"]["o_dung"],
            "so_lan_bia": tong_hop["brooks"]["bia"] + tong_hop["v4"]["bia"]}
    tong["ty_le_dung"] = round(tong["o_dung"] / tong["so_o"], 4) if tong["so_o"] else None
    tong["ty_le_bia"] = round(tong["so_lan_bia"] / tong["so_goi"], 4) if tong["so_goi"] else None

    # Độ nhạy: bỏ các ô em nghi key của bộ kiểm sai (Haar bỏ sót mặt / nhầm collage).
    # Chỉ là NGHI, không thay key; báo cáo kèm để người đọc thấy mức phụ thuộc vào key.
    nghi = doc_nghi_key()
    nhay = {"so_o_bo": len(nghi), "brooks": {"n_luoi": 6, "so_o": 0, "o_dung": 0},
            "v4": {"n_luoi": 6, "so_o": 0, "o_dung": 0}}
    for ten in sorted(nhom):
        o = doc_dap_an(ten)
        giu = [x for x in o if (ten, x["nhan"]) not in nghi]
        hop_le = {x["nhan"] for x in o}
        for n in (1, 2):
            v = doc_lan(ten, n)
            if not v:
                continue
            khai = {k for k in v["khai"] if k in hop_le}
            g = nhay[nhom[ten]]
            g["so_o"] += len(giu)
            g["o_dung"] += sum(1 for x in giu if (x["nhan"] in khai) == (x["that"] == "khac"))
    for k in ("brooks", "v4"):
        g = nhay[k]
        g["ty_le_dung"] = round(g["o_dung"] / g["so_o"], 4) if g["so_o"] else None
    nhay["tong"] = {"n_luoi": 12,
                    "so_o": nhay["brooks"]["so_o"] + nhay["v4"]["so_o"],
                    "o_dung": nhay["brooks"]["o_dung"] + nhay["v4"]["o_dung"]}
    nhay["tong"]["ty_le_dung"] = round(nhay["tong"]["o_dung"] / nhay["tong"]["so_o"], 4) if nhay["tong"]["so_o"] else None

    ra = {"luat": "ô nào KHÔNG phải mặt người nói (B-roll, thẻ đồ hoạ, màn hình)",
          "nguon_dap_an": "do-duoc/<tag>_nhan_hinh.tsv (bộ kiểm do_broll.py, KHÔNG phải M3)",
          "dinh_nghia": {"o_dung": "ô M3 phân loại đúng nguoi-noi/khac trên tổng số ô",
                         "ty_le_bia": "tỉ lệ lần gọi có >=1 nhãn không có trong lưới (hoặc exit 2 vì nhãn lạ)",
                         "nhat_quan": "hai lần gọi cùng lưới có cùng tập ô khac không"},
          "brooks": tong_hop["brooks"], "v4": tong_hop["v4"], "tong": tong,
          "do_nhay_bo_o_nghi_key_sai": nhay,
          "luoi": tat_ca}
    p = os.path.join(D, "hieu-chuan.json")
    json.dump(ra, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{p}")
    print(f"độ nhạy (bỏ {nhay['so_o_bo']} ô nghi key sai): "
          + " ".join(f"{k}={nhay[k]['ty_le_dung']}" for k in ("brooks", "v4", "tong")))
    for k in ("brooks", "v4", "tong"):
        g = ra[k]
        print(f"{k}\tn_luoi={g['n_luoi']}\tso_goi={g['so_goi']}\tđúng={g['ty_le_dung']}\t"
              f"bia={g['ty_le_bia']}\tP_khac={g.get('precision_khac')}\tR_khac={g.get('recall_khac')}")
    for r in tat_ca:
        ls = " | ".join(f"l{x['goi']}:{x.get('o_dung', '-')}/12" + (" BIA" if x.get("bia") else "")
                        for x in r["lan"])
        print(f"  {r['ten']}\t{r['nhom']}\tđáp-án khac={r['so_o_khac_dap_an']}\t{ls}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
