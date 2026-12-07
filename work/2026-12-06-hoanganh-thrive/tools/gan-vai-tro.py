#!/usr/bin/env python3
"""gan-vai-tro.py — 07/12 (anh Long chot): tac gia luon noi theo thu tu
A = mau NEN, B = mau CHU, C = mau NHAN ("A ket hop voi B ... them chut C").
Bo 2 mau: A = nen, B = chu (soi mau web trong video 7715329314958445842).
Thu tu = thu tu tac gia noi = thu tu the hien (t_hien), KHONG theo vi tri the.
Ghi vai_tro vao ghep/<id>.json; sau do chay tools/xuat5.py.
"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VAI = ["nen", "chu", "nhan"]
# whisper chep "tim man" -> tac gia noi "tim man" (12,1 s); the #301638 hien 13,0 s
TEN = {("7714212812125523218", 3): ("Xanh cobalt - Tím mận - Hồng neon",
        {"#301638": "tím mận"}, "whisper chep 'tim man'; tac gia noi 'tim man' (12,1 s), the #301638")}

def main():
    n = 0
    for f in sorted(os.listdir(os.path.join(ROOT, "ghep"))):
        if not f.endswith(".json") or f == "tong-hop.json":
            continue
        p = os.path.join(ROOT, "ghep", f); g = json.load(open(p, encoding="utf-8"))
        for b in g["bo"]:
            the = sorted(b["mau"], key=lambda z: (z["t_hien"], z["hang"], z["cot"]))
            t = TEN.get((g["video_id"], b["thu_tu"]))
            if t:
                if b["ten_bo"] != t[0]:
                    b["ten_bo_cu"] = b["ten_bo"]; b["ten_bo"] = t[0]; b["ghi_chu_ten"] = t[2]
                for m in the:
                    if m["hex"] in t[1]:
                        m["ten_noi"] = t[1][m["hex"]]
                b["ten_mau"] = [m.get("ten_noi") for m in the]
            if len(the) > 3:
                print("LOI: bo > 3 the", g["video_id"], b["thu_tu"]); return 1
            for m, v in zip(the, VAI):
                m["vai_tro"] = v
            n += 1
        with open(p, "w", encoding="utf-8") as fo:
            json.dump(g, fo, ensure_ascii=False, indent=1); fo.write("\n")
    print("gan vai tro %d bo" % n); return 0
sys.exit(main())
