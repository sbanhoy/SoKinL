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
# 16/12 (v11 C11 «là... | Tụi»: 1,19 s -> 860 ms, 0,85 s -> 135 ms, dao dong 3 vong): nho [khe dat, nghi do] moi vong.
# Chua co gap_adjust (vong dau sau prep) = lich su moi.
HIST_P = TMP / "gap_hist.json"
hist = jload(HIST_P) if (HIST_P.exists() and (TMP / "gap_adjust.json").exists()) else {}
# gap trong piece theo tu: tu i co t1 = o_e cua dao j
start, cum = 0, []
for p in plan["pieces"]:
    cum.append((start, p))
    start += len(p["tokens"])
inner = {}
for g in plan["gaps"]:
    if g["kind"] == "trong":
        inner.setdefault(g["piece"], []).append(g["len"])
def tim_khe(i):
    """Khe ngay sau tu i: (key, old, ranh_manh). Khop t1 cua tu voi o_e gan nhat cua dao (p1f bam khung 10 ms -> dung sai 15 ms)."""
    st, p = [c for c in cum if c[0] <= i][-1]
    sp_ = p["speech"]
    t1 = words[i]["t1"] / 1000.0
    t0n = words[i + 1]["t0"] / 1000.0 if i + 1 < len(words) else 1e9
    # dao chua duoi tu i (p1f bam duoi tu vao khung co tieng cuoi -> t1 co the som hon o_e toi vai tram ms);
    # tu i phai la tu CUOI cua dao: tu sau bat dau tu o_e tro di
    c_ = [q for q in range(len(sp_)) if sp_[q][2] - 0.02 <= t1 <= sp_[q][3] + 0.015 and t0n >= sp_[q][3] - 0.015]
    if not c_:
        return None
    j = c_[-1]
    if j == len(sp_) - 1:                      # tu cuoi manh: khe ranh manh "A>B"
        ip = plan["pieces"].index(p)
        if ip + 1 >= len(plan["pieces"]):
            return None
        key = "%s>%s" % (p["id"], plan["pieces"][ip + 1]["id"])
        return key, [g["len"] for g in plan["gaps"] if g["piece"] == key][0], True
    return "%s:%d" % (p["id"], j), inner[p["id"]][j], False


# N6: ngap ngung giua ve > 430 ms -> rut (khong bao gio noi)
for g in giua:
    if g["nghi"] <= 430:
        continue
    i = g["i"]
    k_ = tim_khe(i)
    if not k_:
        print("N6 khong anh xa duoc", words[i]["w"], g["nghi"])
        continue
    key, old, _ = k_
    # 30/11: san 0,25 s; KHONG BAO GIO noi khe da ngan hon san (luot 3: noi khe trong manh -> p1e "khung nguon khong tien dan")
    adj[key] = min(old, max(0.25, round(old - (g["nghi"] - 400) / 1000.0, 3)))
    print("N6", words[i]["w"], g["nghi"], key, old, "->", adj[key])
# N1/N2: cho khai trong luat nhip (ranh manh) truot dai -> dua ve giua dai. Chi khe RANH MANH duoc noi (p1d dung khe tu duoi/dau tieng + lang co san);
# khe trong manh chi duoc rut.
for r in R:
    # 16/12 (v13 C08): p1i do tren dialogue_out.wav 450 ms = dat nho dung sai 25 ms, bo kiem do tren mp4 (nen AAC) 445 ms = truot.
    # p1i nham dai CHAT [ms0, ms1] (khong dung sai) de con le cho sai khac giua hai lan do.
    if r.get("ok", True) and r["ms"][0] <= r["nghi"] <= r["ms"][1]:
        continue
    i = r["i"]
    k_ = tim_khe(i)
    if not k_:
        print("N1/N2 khong anh xa duoc", r.get("id"), words[i]["w"], r["nghi"])
        continue
    key, old, ranh = k_
    mid = (r["ms"][0] + r["ms"][1]) / 2.0
    h = hist.setdefault(key, [])
    h.append([old, r["nghi"]])
    new = round(max(0.05, old + (mid - r["nghi"]) / 1000.0), 3)
    duoi = [q for q in h if q[1] < mid]
    tren = [q for q in h if q[1] > mid]
    if ranh and duoi and tren:
        # da co 1 lan ngan + 1 lan dai: noi suy giua hai diem gan dich nhat (do phi tuyen, buoc cong dao dong)
        a = max(duoi, key=lambda q: q[1])
        b = min(tren, key=lambda q: q[1])
        if b[1] != a[1]:
            new = round(a[0] + (mid - a[1]) * (b[0] - a[0]) / (b[1] - a[1]), 3)
            new = min(max(new, min(a[0], b[0])), max(a[0], b[0]))
    if not ranh:
        new = min(old, new)
    adj[key] = new
    print("N1/N2", r.get("id"), words[i]["w"], round(r["nghi"]), key, old, "->", new)
for k, v in (("W9>C1", 0.30), ("W1>W2", 0.40), ("EX7:5", 0.15)):
    if "--manual" in sys.argv:
        adj[k] = v
jdump(adj, TMP / "gap_adjust.json")
jdump(hist, HIST_P)
