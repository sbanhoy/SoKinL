#!/usr/bin/env python3
"""tinh.py: tính điểm M3 trên các lưới B0c so với ĐÁP ÁN DO NGƯỜI SOI BẰNG MẮT. Chạy lại được, không gọi mạng.

Đầu vào (chỉ đọc):
  b0c/m3-theo-o.tsv        kết quả M3 theo ô (do xuat_theo_o.py sinh từ goi/*.json)
  b0c/dap-an-mat/<luoi>.tsv đáp án NGƯỜI SOI: cột "o" và "nhan" ∈ nguoi-noi|khac|mo-ho
  b0c/ke-hoach-luoi.tsv    để biết lưới thuộc nhóm brooks / v4

Thiếu đáp án thì KHÔNG bịa, KHÔNG kết luận: in THIEU <lưới> và bỏ lưới đó khỏi mẫu số.

Định nghĩa:
  o_dung_da_so  = ô M3 đúng theo ĐA SỐ các lần gọi hợp lệ (>= 2 lần hợp lệ mới tính)
  dung_tung_lan = tổng (ô đúng ở từng lần gọi) / tổng (ô có đáp án ở lần đó)
  precision_khac= trong các ô M3 nói "khac", bao nhiêu % đáp án thật cũng là "khac"
  recall_khac   = trong các ô đáp án thật là "khac", M3 bắt được bao nhiêu %
  nhat_quan     = % ô mà mọi lần gọi hợp lệ nói GIỐNG NHAU; kèm Jaccard tập ô "khac" giữa 3 lần
  ty_le_bia     = lần gọi bị loại vì bịa nhãn / tổng lần gọi
  Ô "mo-ho" bị LOẠI khỏi mọi mẫu số (không tính là đúng cũng không là sai) và đếm riêng.

Ra: b0c/hieu-chuan.json + in bảng ngắn.
Dùng thử script trên đáp án bộ dò mặt cũ:  --dap-an-dir dap-an-thu --ra-json hieu-chuan-thu.json --nhan "THỬ SCRIPT"
"""
import argparse
import glob
import json
import os
import sys

D = os.path.dirname(os.path.abspath(__file__))
SO_LAN = 3
NHAN_HOP_LE = ("nguoi-noi", "khac", "mo-ho")


def doc_ke_hoach():
    nhom = {}
    for line in open(os.path.join(D, "ke-hoach-luoi.tsv"), encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if f[0] == "ten" or len(f) < 2:
            continue
        # cột 2 giữ đúng định dạng B0b: "brooks:..." / "v4:..."
        nhom[f[0]] = "brooks" if f[1].startswith("brooks") else "v4"
    return nhom


def doc_m3():
    """-> {luoi: {o: {lan: 0|1|-}}}  và  {luoi: so_lan_bia}"""
    p = os.path.join(D, "m3-theo-o.tsv")
    if not os.path.exists(p):
        return {}, {}
    o, bia = {}, {}
    for line in open(p, encoding="utf-8"):
        f = line.rstrip("\n").split("\t")
        if f[0] == "luoi" or len(f) < 7:
            continue
        ten = f[0]
        o.setdefault(ten, {})[f[1]] = {"1": f[4], "2": f[5], "3": f[6]}
        bia[ten] = int(f[3])
    return o, bia


def doc_dap_an(d, ten):
    """-> {o: nhan} hoặc None nếu thiếu. Sai định dạng -> lỗi rõ ràng (không đoán)."""
    p = os.path.join(d, f"{ten}.tsv")
    if not os.path.exists(p):
        return None
    out = {}
    for i, line in enumerate(open(p, encoding="utf-8")):
        f = line.rstrip("\n").split("\t")
        if not f or not f[0] or f[0].lower() in ("o", "o\t", "cell"):
            continue
        if len(f) < 2:
            raise SystemExit(f"LỖI {p} dòng {i + 1}: cần 2 cột (o, nhan), thấy {len(f)}")
        nhan = f[1].strip().lower()
        if nhan not in NHAN_HOP_LE:
            raise SystemExit(f"LỖI {p} dòng {i + 1}: nhan='{nhan}' không thuộc {'|'.join(NHAN_HOP_LE)}")
        o = f[0].strip()
        if not o.endswith("s"):
            o += "s"
        out[o] = nhan
    return out


def mot_luoi(m3, dap):
    """Trả về dict thống kê của MỘT lưới (chỉ ô đáp án nguoi-noi/khac)."""
    o_hop_le = [o for o, n in dap.items() if n in ("nguoi-noi", "khac")]
    mo_ho = [o for o, n in dap.items() if n == "mo-ho"]
    thieu_o = [o for o in o_hop_le if o not in m3]           # M3 không trả lời ô này
    tp = fp = fn = 0
    dung_tung_lan = 0
    so_o_tung_lan = 0
    da_so_dung = 0
    n_da_so = 0
    n_du_lan = 0
    n_khop = 0
    jac = []
    for o in o_hop_le:
        if o not in m3:
            continue
        lan = m3[o]
        hops = [(n, lan[str(n)]) for n in range(1, SO_LAN + 1) if lan[str(n)] in ("0", "1")]
        if not hops:
            continue
        for n, v in hops:
            mk = v == "1"
            tk = dap[o] == "khac"
            tp += int(mk and tk)
            fp += int(mk and not tk)
            fn += int((not mk) and tk)
            dung_tung_lan += int(mk == tk)
            so_o_tung_lan += 1
        if len(hops) >= 2:
            n_du_lan += 1
            so_khac = sum(1 for _, v in hops if v == "1")
            mk = so_khac * 2 > len(hops)                       # đa số tuyệt đối
            n_da_so += 1
            da_so_dung += int(mk == (dap[o] == "khac"))
        if len(hops) >= 2 and len({v for _, v in hops}) == 1:
            n_khop += 1
        if len(hops) == SO_LAN:
            a = {o2 for o2 in o_hop_le if o2 in m3 and m3[o2]["1"] == "1"}
            b = {o2 for o2 in o_hop_le if o2 in m3 and m3[o2]["2"] == "1"}
            c = {o2 for o2 in o_hop_le if o2 in m3 and m3[o2]["3"] == "1"}
            if a | b | c:
                jac.append((len(a & b) + len(a & c) + len(b & c)) / max(1, 3 * len(a | b | c)))
    return {
        "n_o_co_dap_an": len(o_hop_le), "n_o_mo_ho": len(mo_ho), "n_o_M3_khong_tra_loi": len(thieu_o),
        "n_o_du_lan": n_du_lan, "n_o_khop_ca_3": n_khop,
        "o_dung_da_so": da_so_dung, "n_o_tinh_da_so": n_da_so,
        "ty_le_dung_da_so": round(da_so_dung / n_da_so, 4) if n_da_so else None,
        "dung_tung_lan": dung_tung_lan, "so_o_tung_lan": so_o_tung_lan,
        "ty_le_dung_tung_lan": round(dung_tung_lan / so_o_tung_lan, 4) if so_o_tung_lan else None,
        "tp": tp, "fp": fp, "fn": fn,
        "precision_khac": round(tp / (tp + fp), 4) if tp + fp else None,
        "recall_khac": round(tp / (tp + fn), 4) if tp + fn else None,
        "ty_le_khop_ca_3": round(n_khop / n_du_lan, 4) if n_du_lan else None,
    }


def gop(mots):
    g = {"n_luoi": len(mots), "so_o": 0, "n_o_mo_ho": 0, "o_dung_da_so": 0, "n_o_tinh_da_so": 0,
         "dung_tung_lan": 0, "so_o_tung_lan": 0, "tp": 0, "fp": 0, "fn": 0,
         "n_o_du_lan": 0, "n_o_khop_ca_3": 0}
    for m in mots:
        for k in ("n_o_mo_ho", "o_dung_da_so", "n_o_tinh_da_so", "dung_tung_lan", "so_o_tung_lan",
                  "tp", "fp", "fn", "n_o_du_lan", "n_o_khop_ca_3"):
            g[k] += m[k]
    g["n_o_co_dap_an"] = sum(m["n_o_co_dap_an"] for m in mots)
    g["ty_le_dung_da_so"] = round(g["o_dung_da_so"] / g["n_o_tinh_da_so"], 4) if g["n_o_tinh_da_so"] else None
    g["ty_le_dung_tung_lan"] = round(g["dung_tung_lan"] / g["so_o_tung_lan"], 4) if g["so_o_tung_lan"] else None
    g["precision_khac"] = round(g["tp"] / (g["tp"] + g["fp"]), 4) if g["tp"] + g["fp"] else None
    g["recall_khac"] = round(g["tp"] / (g["tp"] + g["fn"]), 4) if g["tp"] + g["fn"] else None
    g["ty_le_khop_ca_3"] = round(g["n_o_khop_ca_3"] / g["n_o_du_lan"], 4) if g["n_o_du_lan"] else None
    for k in ("tp", "fp", "fn", "dung_tung_lan", "so_o_tung_lan", "o_dung_da_so", "n_o_tinh_da_so",
              "n_o_du_lan", "n_o_khop_ca_3"):
        g.pop(k)
    return g


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dap-an-dir", default=None, help="mặc định b0c/dap-an-mat")
    ap.add_argument("--ra-json", default=None, help="mặc định b0c/hieu-chuan.json")
    ap.add_argument("--nhan", default="", help='nhãn cảnh báo, vd "THỬ SCRIPT"')
    a = ap.parse_args()
    dd = a.dap_an_dir if os.path.isabs(a.dap_an_dir or "") else os.path.join(D, a.dap_an_dir or "dap-an-mat")
    ra = a.ra_json if os.path.isabs(a.ra_json or "") else os.path.join(D, a.ra_json or "hieu-chuan.json")

    nhom = doc_ke_hoach()
    m3, bia = doc_m3()
    if not m3:
        print("THIEU m3-theo-o.tsv (chưa gọi M3 xong)", file=sys.stderr)
        return 2
    chi_tiet, thieu, six = [], [], {"brooks": [], "v4": []}
    # Tỉ lệ bịa đo trên MỌI lần gọi đã thực hiện (không phụ thuộc đã có đáp án hay chưa),
    # vì đây là số liệu tự thân của M3 mà người soi cần thấy ngay.
    tong_lan_goi = SO_LAN * sum(1 for t in nhom if t in bia)
    tong_lan_bia = sum(bia.get(t, 0) for t in nhom)
    for ten in sorted(nhom):
        dap = doc_dap_an(dd, ten)
        if dap is None:
            thieu.append(ten)
            continue
        m = mot_luoi(m3.get(ten, {}), dap)
        m.update({"ten": ten, "nhom": nhom[ten],
                  "so_lan_bia": bia.get(ten, 0)})
        chi_tiet.append(m)
        six[nhom[ten]].append(m)

    out = {"nhan": a.nhan, "luat": "ô nào KHÔNG phải mặt người nói (B-roll, thẻ đồ hoạ, màn hình)",
           "nguon_dap_an": os.path.relpath(dd, D),
           "so_luoi_co_dap_an": len(chi_tiet), "so_luoi_thieu_dap_an": len(thieu),
           "luoi_thieu_dap_an": thieu,
           "so_lan_goi": tong_lan_goi, "so_lan_bia": tong_lan_bia,
           "ty_le_bia": round(tong_lan_bia / tong_lan_goi, 4) if tong_lan_goi else None}
    for k in ("brooks", "v4"):
        out[k] = gop(six[k]) if six[k] else {"n_luoi": 0}
    co = [m for m in chi_tiet]
    out["tong"] = gop(co) if co else {"n_luoi": 0}
    out["tong"]["ty_le_bia"] = out["ty_le_bia"]
    out["luoi"] = chi_tiet
    json.dump(out, open(ra, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    if a.nhan:
        print(f"=== {a.nhan} ===")
    print(f"đáp án: {os.path.relpath(dd, D)} — {len(chi_tiet)} lưới có, {len(thieu)} lưới THIEU")
    for t in thieu:
        print(f"  THIEU {t}")
    print(f"{ra}")
    for k in ("brooks", "v4", "tong"):
        g = out[k]
        if not g.get("n_luoi"):
            print(f"{k}\tCHƯA CÓ LƯỚI NÀO")
            continue
        print(f"{k}\tn_luoi={g['n_luoi']}\tô={g.get('n_o_co_dap_an')}\tmo-ho={g.get('n_o_mo_ho')}\t"
              f"đúng(đa số)={g.get('ty_le_dung_da_so')}\tđúng(từng lần)={g.get('ty_le_dung_tung_lan')}\t"
              f"P_khac={g.get('precision_khac')}\tR_khac={g.get('recall_khac')}\t"
              f"khớp_cả_3={g.get('ty_le_khop_ca_3')}")
    print(f"bịa: {out['so_lan_bia']}/{out['so_lan_goi']} = {out['ty_le_bia']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
