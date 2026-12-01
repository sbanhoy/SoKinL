# -*- coding: utf-8 -*-
"""Sinh dữ liệu P3 cho Remotion lượt 3 từ kết quả P1/P2 (thay cho bảng gõ tay CHIN/INNER_CUTS của lượt 2):
  chin.json  {n: cằm max (tỉ lệ H)} — đọc "cằm max Y x,x%" ở cột Bố cục của planning_document.md
  cuts.json  {n: [khung cắt nhảy nằm GIỮA dòng A-roll]} — từ cutplan.json (đoạn nguồn không liền nhau, bỏ đoạn đứng hình)
Dùng: python l3_p3_data.py <J> <thư mục src/luot3>"""
import json, re, sys
J, OUT = sys.argv[1], sys.argv[2]
FPS = 30.0
plan = json.load(open(J + "/work/p3/plan.json", encoding="utf-8"))
doc = open(J + "/work/planning_document.md", encoding="utf-8").read()
chin = {}
for ln in doc.splitlines():
    m = re.match(r"\|\s*(\d+)\s*\|", ln)
    if m:
        c = re.search(r"cằm max Y ([\d,]+)%", ln)
        if c:
            chin[int(m.group(1))] = round(float(c.group(1).replace(",", ".")) / 100, 3)
cp = json.load(open(J + "/work/.tmp/cutplan.json", encoding="utf-8"))
jumps, prev = [], None
for s in cp["segments"]:
    if s.get("freeze"):
        prev = None
        continue
    if prev is not None and abs(s["src_s"] - (prev["src_s"] + prev["n"] / FPS)) > 1.5 / FPS:
        jumps.append(s["out_f"])
    prev = s
AR = {"HOOK", "BODY", "SPK"}
cuts = {}
for sc in plan["scenes"]:
    if sc["code"] in AR:
        inside = [f for f in jumps if sc["from"] + 3 <= f <= sc["from"] + sc["dur"] - 3]
        if inside:
            cuts[sc["n"]] = inside
json.dump(chin, open(OUT + "/chin.json", "w"), indent=0)
json.dump(cuts, open(OUT + "/cuts.json", "w"), indent=0)
print("chin %d dong (min %.3f max %.3f) · cat nhay giua dong: %s" % (len(chin), min(chin.values()), max(chin.values()), cuts))
