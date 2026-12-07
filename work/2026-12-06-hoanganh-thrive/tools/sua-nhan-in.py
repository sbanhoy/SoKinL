#!/usr/bin/env python3
"""sua-nhan-in.py — 07/12 (chat linh, nghiem thu): sua ma theo NHAN TAC GIA IN TREN THE.

Luat anh Long: ma phai la ma tac gia cong bo tren hinh, khong phai mau do pixel.
Nhan doc bang mat tren anh trung vi nhieu khung, phong 5-10 lan (qc-mat/nhan-doc-mat.json).
Ghi vao ghep/<id>.json; sau do chay tools/xuat5.py de xuat lai.
"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda *p: os.path.join(ROOT, *p)
NHAM = ("tac gia in nham nhan (chep tu the khac); anh Long chot 07/12: dung MAU THAT "
        "cua the (do tren hinh), nhan in giu o truong nhan_in")
# (video_id, thu_tu, ma_cu) -> (ma_in, ghi_chu)
SUA = {
 ("7704171721271594248",1,"#030307"):("#030407",None),
 ("7704544618507160840",1,"#DB3995"):("#D83995",None),
 ("7705022058945662226",1,"#A31018"):("#A31C1B",None),
 ("7705022058945662226",2,"#FFF214"):("#FFF21A",None),
 ("7705022058945662226",2,"#A668FF"):("#A66BFF",None),
 ("7705022058945662226",3,"#584632"):("#5B4632",None),
 ("7705022058945662226",3,"#CB7920"):("#C8792C",None),
 ("7705299793668574472",1,"#FD5504"):("#FD550A",None),
 ("7705299793668574472",1,"#015047"):("#015D47",None),
 ("7705299793668574472",2,"#000002"):("#01010D",None),
 ("7705299793668574472",3,"#072059"):("#072D59",None),
 ("7708746119819398418",3,"#B5DEF5"):("#B6DFF6",None),
 ("7708998828560534802",1,"#5CACD5"):("#329DD2","video chinh mau toan cuc: the xanh nhat, nhan in #329DD2"),
 ("7708998828560534802",1,"#FBFAFC"):("#F8FAFC",None),
 ("7708998828560534802",2,"#5CACD5"):("#329DD2","video chinh mau toan cuc: the xanh nhat, nhan in #329DD2"),
 ("7708998828560534802",3,"#DFF351"):("#E0F354",None),
 ("7710224812471258375",3,"#1A2B41"):("#1A2841",None),
 ("7714212812125523218",1,"#0571E1"):("#0672E1",None),
 ("7714212812125523218",2,"#99C8CF"):("#9AC9CF",None),
}
TEN = {  # (video_id, thu_tu) -> (ten_bo moi, ten_mau[0] tac gia noi, ghi chu)
 ("7708746119819398418",2):("Kem nhạt - Đỏ burgundy - Vàng bơ","xanh nhạt",
   "tac gia noi va ghi phu de 'xanh nhat' nhung the #FDEFD6 la mau kem; ten bo dat theo mau the"),
 ("7710566099250728199",2):("Xanh than đậm - Tím điện - Xanh neon","xanh than đậm",
   "phu de tac gia ghi 'xanh than dam' (the gan den #18181C); ban v5 cat con 'xanh'"),
}
# Nhan in nham (anh Long chot dung mau that): (video, bo, mau_that) -> nhan in tren the
NHAN_NHAM = {("7705679543725608199", 2, "#F02B0B"): "#E0F354",
             ("7705679543725608199", 2, "#C6FF01"): "#83FD80"}
# the lay tu pixel nhung doc mat thay nhan in TRUNG ma da luu -> chi doi nguon
XAC_NHAN = {("7703814924346068231", 1, "#0A0A0A")}


def main():
    con = dict(SUA); bang = []
    for f in sorted(os.listdir(J("ghep"))):
        if not f.endswith(".json") or f == "tong-hop.json": continue
        p = J("ghep", f); g = json.load(open(p, encoding="utf-8"))
        for b in g.get("bo") or []:
            for m in b["mau"]:
                for (v_, t_, that), nhan in NHAN_NHAM.items():
                    if (g["video_id"], b["thu_tu"]) == (v_, t_) and that in (m["hex"], m.get("sua_tu")):
                        m["hex"] = that; m["sua_tu"] = None; m["nhan_in"] = nhan
                        m["nguon"] = "mau_that"; m["ghi_chu"] = NHAM
                k = (g["video_id"], b["thu_tu"], m["hex"])
                if k in XAC_NHAN:
                    m["nguon"] = "nhan_in"; m["do_tin_cay"] = 1.0
                ko = (g["video_id"], b["thu_tu"], m.get("sua_tu"))
                if ko in con and con[ko][0] == m["hex"]:   # da sua o lan chay truoc
                    con.pop(ko)
                elif k in con:
                    moi, gc = con.pop(k)
                    m["sua_tu"] = m["hex"]; m["hex"] = moi; m["nguon"] = "nhan_in"
                    m["do_tin_cay"] = 1.0
                    if gc: m["ghi_chu"] = gc
            b["tap_hex"] = sorted({m["hex"] for m in b["mau"]})
            t = TEN.get((g["video_id"], b["thu_tu"]))
            if t:
                b["ten_bo_cu"] = b["ten_bo"]; b["ten_bo"] = t[0]; b["ghi_chu_ten"] = t[2]
                tm = list(b.get("ten_mau") or []); tm[0] = t[1]; b["ten_mau"] = tm
                first = sorted(b["mau"], key=lambda z: (z["t_hien"], z["hang"], z["cot"]))[0]
                first["ten_noi"] = t[1]
                if t[0].startswith("Kem"): b["ten_tu_dat"] = True
            for m in sorted(b["mau"], key=lambda z: (z["t_hien"], z["hang"], z["cot"])):
                bang.append({"video_id": g["video_id"], "thu_tu": b["thu_tu"],
                             "nhan_in": m.get("nhan_in") or m["hex"],
                             "dung_ma": m["hex"] if m.get("nhan_in") else None,
                             "sua_tu": m.get("sua_tu"), "ghi_chu": m.get("ghi_chu")})
        for x in g.get("lech_hue") or []:
            if g["video_id"] == "7710566099250728199" and x.get("bo") == 2 and x["hex"] == "#18181C":
                x["ten"] = x["ten_hien_thi"] = "xanh than đậm"
                x["lech_hue"] = ("noi 'xanh than dam' (phu de tac gia), the #18181C gan den: "
                                 "xanh than = den anh xanh, da soi mat, hop the")
        with open(p, "w", encoding="utf-8") as fo:
            json.dump(g, fo, ensure_ascii=False, indent=1); fo.write("\n")
    if con:
        print("LOI: khong tim thay the de sua:", con); return 1
    os.makedirs(J("qc-mat"), exist_ok=True)
    json.dump({"cach_doc": "mat nguoi, anh trung vi nhieu khung trong cua so bo, phong 5-10 lan; "
                           "07/12/2026 chat linh nghiem thu", "the": bang},
              open(J("qc-mat", "nhan-doc-mat.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("sua %d ma, %d the nhan nham -> mau that, %d ten; bang nhan %d the" % (len(SUA), len(NHAN_NHAM), len(TEN), len(bang)))
    return 0
sys.exit(main())
