# -*- coding: utf-8 -*-
"""Vong 2 (30/11, dieu phoi): rut DUNG cac khe ma nghe-nhip moi bao N6 (> 430 ms) / N1 truot. Ghi gap_adjust.json (chi cac khoa do), p1d_auto.py doc."""
import importlib.util
import sys

import os

from common import CHECKS, TMP, WORK, jdump, jload

spec = importlib.util.spec_from_file_location("nn", str(CHECKS / "nghe-nhip.py"))
nn = importlib.util.module_from_spec(spec)
spec.loader.exec_module(nn)
# luat nhip rieng tung video: work/p1/<MTH_NHIP>, mac dinh nhip_luot2.json (mau lan 2)
luat = nn.jl(str(WORK / "p1" / os.environ.get("MTH_NHIP", "nhip_luot2.json")))
words = nn.jl(str(WORK / "transcript_ms.json"))["words"]
plan = jload(TMP / "cutplan.json")
N = nn.Nghe(nn.pcm(str(TMP / "dialogue_out.wav")))
R, giua, res = nn.cham(N, words, luat)
adj = jload(TMP / "gap_adjust.json") if (TMP / "gap_adjust.json").exists() else {}
# gap trong piece theo tu: tu i co t1 = o_e cua dao j
start, cum = 0, []
for p in plan["pieces"]:
    cum.append((start, p))
    start += len(p["tokens"])
inner = {}
for g in plan["gaps"]:
    if g["kind"] == "trong":
        inner.setdefault(g["piece"], []).append(g["len"])
for g in giua:
    if g["nghi"] <= 430:
        continue
    i = g["i"]
    st, p = [c for c in cum if c[0] <= i][-1]
    for j, (ss, se, os_, oe) in enumerate(p["speech"][:-1]):
        if abs(words[i]["t1"] / 1000.0 - oe) < 0.003:
            key = "%s:%d" % (p["id"], j)
            old = inner[p["id"]][j]
            # 30/11: san 0,25 s (Rule Book bo sung luot 2, luat 13; DSH chi ra, cu 0,10) — nhung KHONG BAO GIO noi khe da ngan hon san
            # (luot 3: khe 0,17 bi noi len 0,25 > khoang lang that cua nguon -> p1d chong doan, p1e "khung nguon khong tien dan")
            adj[key] = min(old, max(0.25, round(old - (g["nghi"] - 400) / 1000.0, 3)))
            print("N6", words[i]["w"], g["nghi"], key, old, "->", adj[key])
            break
    else:
        print("N6 khong anh xa duoc", words[i]["w"], g["nghi"])
for k, v in (("W9>C1", 0.30), ("W1>W2", 0.40), ("EX7:5", 0.15)):
    if "--manual" in sys.argv:
        adj[k] = v
jdump(adj, TMP / "gap_adjust.json")
