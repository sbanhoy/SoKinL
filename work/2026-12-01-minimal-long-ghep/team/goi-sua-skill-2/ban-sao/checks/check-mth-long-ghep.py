#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-mth-long-ghep.py: bộ kiểm nhánh `minimal-long-ghep` (file mới của skill, không thay file kiểm nào).

Nguồn: gói sửa skill luồng 3 (thư mục việc `work/2026-12-01-minimal-long-ghep/team/goi-sua-skill/`),
dựng từ bản nháp `team/do/do_long_ghep.py` (02/12/2026) + cổng LG-R0 đọc dòng `Nhánh:` (03/12/2026).
Gói 2 (`team/goi-sua-skill-2/`, 05/12/2026): LG-L6b đếm mọi cảnh không phải A-roll trong một chuỗi;
nhận FS-T bỏ câu phủ định ("không thẻ người nói"); thêm lệnh cat-thang (cổng LG-L12 đọc transitionIn).
Chỉ vào skill khi anh duyệt cả gói. Mới có 1 bài thử: mọi cổng ở mức MẶC ĐỊNH.

Chỉ đọc, không render, không ffmpeg, không mạng. In số dẫn xuất; không in chữ nguyên văn của nguồn.

Lệnh (đường dẫn có dấu cách thì quote):
  python3 -I check-mth-long-ghep.py kallaway <thư mục tham-khao-kallaway>   (chỉ để tái lập số nguồn)
  python3 -I check-mth-long-ghep.py ti-le    --plan <plan.json> --fst 8,10,... [--fs 12]
  python3 -I check-mth-long-ghep.py ti-le    --planning <work/planning_document.md>
  python3 -I check-mth-long-ghep.py cat      --plan <plan.json> --transcript <transcript.json> --fst ... [--fs ...]
  python3 -I check-mth-long-ghep.py chu-day  --manifest <scene_manifest.json>
  python3 -I check-mth-long-ghep.py cat-thang (--plan <plan.json> | --manifest <scene_manifest.json>) (--planning <md> | --fst ...)
  python3 -I check-mth-long-ghep.py chu-lien --plan <plan.json> --transcript <transcript.json> (--fst ... | --planning <md>)

Quy ước nhóm cảnh:
  A    = HOOK, BODY, SPK (người nói đầy khung)
  FS-T = cảnh FS1-FS4 có thẻ người nói. Với plan.json: danh sách --fst; với planning_document.md:
         ô Bố cục có từ khoá "thẻ người nói" không bị phủ định ("không thẻ người nói", "không có thẻ
         người nói" KHÔNG tính). Cảnh CTA cuối có thẻ cũng tính FS-T nếu nằm trong --fst.
  FS   = FS1-FS4 không thẻ; B = BR1-BR4, IMG1, IMG2; khác = TRANS không thẻ.

LG-R0 với --planning: phần trước bảng cảnh phải có dòng `Nhánh: minimal-long-ghep` VÀ có ≥ 1 cảnh FS-T.
Với --plan (plan.json không mang dòng khai nhánh) chỉ kiểm vế FS-T.
LG-L6b: mỗi chuỗi cảnh không phải A-roll (FS-T, FS, B-roll, TRANS) có tối đa 2 cảnh rồi về A-roll.
cat-thang (LG-L12): mọi nhát A-roll ↔ FS-T (cả hai chiều) phải có cảnh sau mang transitionIn "cut".
  transitionIn là số KHAI trong plan/manifest, không phải số đo trên khung; soi khung vẫn theo luật 20.
chu-lien KHÔNG đo cảnh FS-T (bỏ qua mọi khung của cảnh FS-T); chữ theo lời trên FS-T phải soi bằng mắt.
"""
import argparse
import json
import os
import re
import statistics as st
import sys
import unicodedata

AROLL = {"HOOK", "BODY", "SPK"}
BROLL = {"BR1", "BR2", "BR3", "BR4", "IMG1", "IMG2"}
FULLS = {"FS1", "FS2", "FS3", "FS4"}
TOKEN_FST = "the nguoi noi"
# từ khoá FS-T bị phủ định: "không thẻ người nói", "không có thẻ người nói", "không dùng/mang thẻ người nói" (trên chuỗi đã bỏ dấu)
PHU_DINH_FST = re.compile(r"\bkhong\s+(?:(?:co|dung|can|kem|gan|mang)\s+)?$")
DONG_NHANH = re.compile(r"^\s*nhanh:\s*minimal-long-ghep\s*$")  # so trên chuỗi đã bỏ dấu (bo_dau)


def q(v):
    v = sorted(v)
    if not v:
        return "n=0"
    qs = st.quantiles(v, n=4) if len(v) > 1 else [v[0]] * 3
    return "n=%d trung vị %.2f IQR %.2f-%.2f" % (len(v), st.median(v), qs[0], qs[2])


def bo_dau(s):
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.replace("đ", "d").replace("Đ", "D").lower()


def la_fst(bo_cuc):
    """True nếu ô Bố cục (đã bỏ dấu) có cụm "the nguoi noi" mà ít nhất một lần KHÔNG bị "khong ..." đứng ngay trước."""
    for m in re.finditer(re.escape(TOKEN_FST), bo_cuc):
        if not PHU_DINH_FST.search(bo_cuc[max(0, m.start() - 16):m.start()]):
            return True
    return False


def ids(s):
    return {int(x) for x in s.split(",") if x.strip()} if s else set()


# ---------------- đọc cảnh: trả về [(n, nhóm, t0 giây, t1 giây)] ----------------
def tu_plan(path, fst, fs_ep):
    p = json.load(open(path, encoding="utf-8"))
    fps = float(p.get("fps", 30))
    out = []
    for s in p["scenes"]:
        c = s["code"].upper()
        if s["n"] in fst:
            g = "FST"
        elif s["n"] in fs_ep or c in FULLS:
            g = "FS"
        elif c in AROLL:
            g = "A"
        elif c in BROLL:
            g = "B"
        else:
            g = "KHAC"
        out.append((s["n"], g, s["from"] / fps, (s["from"] + s["dur"]) / fps))
    return out, fps


def tu_planning(path):
    rows, cols = [], None
    for ln in open(path, encoding="utf-8").read().splitlines():
        if not ln.strip().startswith("|"):
            if rows:
                break
            continue
        cells = [c.strip() for c in ln.strip().strip("|").split("|")]
        keys = [re.sub(r"[^a-z0-9#]", "", bo_dau(c)) for c in cells]
        if cols is None:
            if "ma" in keys and "duyet" in keys:
                cols = keys
            continue
        if all(re.fullmatch(r":?-{2,}:?", c or "---") for c in cells):
            continue
        r = dict(zip(cols, cells))
        c = r.get("ma", "").strip("` ").upper()
        bc = bo_dau(r.get("bocuc", ""))
        if c in FULLS or c == "TRANS":
            g = "FST" if la_fst(bc) else ("FS" if c in FULLS else "KHAC")
        else:
            g = "A" if c in AROLL else ("B" if c in BROLL else "KHAC")
        t0 = float(r["t0"].replace(",", "."))
        t1 = float(r["t1"].replace(",", "."))
        rows.append((len(rows) + 1, g, t0, t1))
    return rows, 30.0


def co_dong_nhanh(path):
    """True nếu phần trước dòng tiêu đề bảng cảnh (dòng có cột Mã và Duyệt) có đúng dòng `Nhánh: minimal-long-ghep`."""
    for ln in open(path, encoding="utf-8").read().splitlines():
        if ln.strip().startswith("|"):
            keys = [re.sub(r"[^a-z0-9#]", "", bo_dau(c)) for c in ln.strip().strip("|").split("|")]
            if "ma" in keys and "duyet" in keys:
                return False
            continue
        if DONG_NHANH.match(bo_dau(ln)):
            return True
    return False


def tu_ms(path):
    """transcript theo trục sau cắt, mốc ms: list [{w,t0,t1}] hoặc {"words": [...]} (work/transcript_ms.json của skill)."""
    d = json.load(open(path, encoding="utf-8"))
    return d["words"] if isinstance(d, dict) else d


def doc(a):
    if a.planning:
        return tu_planning(a.planning)
    return tu_plan(a.plan, ids(a.fst), ids(a.fs))


# ---------------- ti-le: tỉ lệ + nhịp ----------------
def ti_le(a):
    rows, _ = doc(a)
    T = rows[-1][3] - rows[0][2]
    tong = {g: sum(t1 - t0 for _, gg, t0, t1 in rows if gg == g) for g in ("A", "FST", "FS", "B", "KHAC")}
    for g, v in tong.items():
        print("TI_LE %-4s %6.1f %% (%.2f s)" % (g, 100 * v / T, v))
    co_mat = 100 * (tong["A"] + tong["FST"]) / T
    print("CO_MAT người nói có mặt (A + FS-T) %.1f %%" % co_mat)
    print("FS_KHONG_THE (FS + B + khác) %.1f %%" % (100 * (tong["FS"] + tong["B"] + tong["KHAC"]) / T))
    fst = [t1 - t0 for _, g, t0, t1 in rows if g == "FST"]
    print("FST_DAI từng cảnh:", " / ".join("%.2f" % x for x in fst), "|", q(fst))
    # chuỗi liền: A liền, đồ hoạ liền (FST/FS/B/khác), số FS-T liền, số cảnh không phải A liền, rời mặt
    runA, runD, maxfst, k, off, offmax = [], [], 0, 0, 0.0, 0.0
    maxdh, kd = 0, 0
    cur, t = None, 0.0
    for _, g, t0, t1 in rows + [(0, None, 0, 0)]:
        loai = None if g is None else ("A" if g == "A" else "D")
        if loai != cur and cur is not None:
            (runA if cur == "A" else runD).append(t)
            t = 0.0
        cur = loai
        t += t1 - t0
        k = k + 1 if g == "FST" else 0
        maxfst = max(maxfst, k)
        kd = kd + 1 if g not in ("A", None) else 0  # gói 2: đếm MỌI cảnh không phải A-roll (FS-T, FS, B, khác)
        maxdh = max(maxdh, kd)
        off = 0.0 if g in ("A", None) else off + (t1 - t0)
        offmax = max(offmax, off)
    print("CHUOI_A A-roll liền:", " / ".join("%.2f" % x for x in runA), "|", q(runA))
    print("CHUOI_DH đồ hoạ liền:", " / ".join("%.2f" % x for x in runD), "|", q(runD))
    print("FST_LIEN số FS-T liền nhiều nhất: %d" % maxfst)
    print("DH_LIEN số cảnh không phải A-roll liền nhiều nhất (LG-L6b): %d" % maxdh)
    print("ROI_A không phải A-roll liền dài nhất (cách K5/Q16 đếm): %.2f s" % offmax)
    if not a.cong:
        return 0
    fs = [t1 - t0 for _, g, t0, t1 in rows if g == "FS"]
    if a.planning:
        nhanh = co_dong_nhanh(a.planning)
        r0 = nhanh and len(fst) >= 1
        r0s = "dòng `Nhánh: minimal-long-ghep` trước bảng cảnh: %s; cảnh FS-T: %d" % ("có" if nhanh else "KHÔNG", len(fst))
    else:
        r0 = len(fst) >= 1
        r0s = "cảnh FS-T: %d (dòng Nhánh: không kiểm với --plan)" % len(fst)
    cong = [
        ("LG-R0", r0, "job khai nhánh lồng ghép và có ≥ 1 cảnh FS-T (thiếu một vế thì K4 không được miễn): " + r0s),
        ("LG-R1", co_mat >= 90, "người nói có mặt (A-roll + FS-T) ≥ 90 %%: %.1f" % co_mat),
        ("LG-R2", 100 * tong["A"] / T >= 45, "A-roll đầy khung ≥ 45 %% (N02 gốc): %.1f" % (100 * tong["A"] / T)),
        ("LG-L1", all(x <= 3.0 + 1e-6 for x in fs), "mỗi FS không thẻ ≤ 3,0 s: dài nhất %.2f" % max(fs or [0])),
        ("LG-L6a", all(x <= 6.0 + 1e-6 for x in fst), "mỗi FS-T ≤ 6,0 s: dài nhất %.2f" % max(fst or [0])),
        ("LG-L6b", maxdh <= 2, "mỗi chuỗi không phải A-roll ≤ 2 cảnh (FS-T, FS, B, khác): %d" % maxdh),
        ("LG-K5", offmax <= 6.0 + 1e-6, "không phải A-roll liền ≤ 6,0 s (soi trước K5/Q16): %.2f" % offmax),
    ]
    for ma, ok, s in cong:
        print("%s %s %s" % ("PASS" if ok else "FAIL", ma, s))
    n_ok = sum(1 for _, ok, _ in cong if ok)
    print("TONG ti-le %d/%d" % (n_ok, len(cong)))
    return 0 if n_ok == len(cong) else 1


# ---------------- cat: nhát cắt đổi loại cảnh so với ranh giới từ ----------------
def cat(a):
    rows, fps = doc(a)
    W = tu_ms(a.transcript)
    bien = []  # ranh giới từ: (t giây, khe giây) = cuối từ i, đầu từ i+1
    for i in range(len(W) - 1):
        bien.append((W[i]["t1"] / 1000.0, (W[i + 1]["t0"] - W[i]["t1"]) / 1000.0, W[i + 1]["t0"] / 1000.0))
    bien.append((W[-1]["t1"] / 1000.0, 9.99, 1e9))  # sau từ cuối (thẻ CTA): tính là khe lặng
    # KHE_THAT 120 ms = định nghĩa "khe thật" của SKILL.md P1 bước 2 (luật nhịp); 300 ms = khoảng nghỉ phẩy (Bảng tra).
    KHE_THAT, KHE_PHAY, mot_khung = 0.12, 0.30, 1.0 / fps

    def gan_nhat(t, nguong):
        dmin, gap = 1e9, 0.0
        for e, g, s in bien:
            if g < nguong:
                continue
            d = 0.0 if e - 1e-9 <= t <= s + 1e-9 else min(abs(t - e), abs(t - s))
            if d < dmin:
                dmin, gap = d, g
        return dmin, gap

    n = sat = that = phay = 0
    for (n0, g0, _, _), (n1, g1, t, _) in zip(rows, rows[1:]):
        if g0 == g1:
            continue
        n += 1
        d0, g_any = gan_nhat(t, -1.0)        # ranh giới từ bất kỳ (kể cả khe 0 ms)
        d1, g_that = gan_nhat(t, KHE_THAT)  # chỉ khe thật ≥ 120 ms
        sat += d0 <= mot_khung + 1e-6
        ok = d1 <= mot_khung + 1e-6
        that += ok
        phay += ok and g_that >= KHE_PHAY
        print("CAT %2d→%-2d %-4s→%-4s t=%.3f | ranh giới từ gần nhất %.0f ms (khe %.0f ms) | khe thật gần nhất %.0f ms (khe %.0f ms)%s" % (
            n0, n1, g0, g1, t, d0 * 1000, g_any * 1000, d1 * 1000, min(g_that, 9.99) * 1000, "" if ok else "  <- giữa cụm từ"))
    print("CAT_TONG %d nhát đổi loại; ±1 khung quanh ranh giới từ: %d; trong khe thật ≥ 120 ms: %d; trong khe ≥ 300 ms: %d" % (n, sat, that, phay))
    if a.cong:
        print("%s LG-L3 mọi nhát cắt đổi loại cảnh nằm trong khe thật ≥ 120 ms (±1 khung) hoặc sau từ cuối: %d/%d" % (
            "PASS" if that == n else "FAIL", that, n))
        print("INFO LG-L3b nhát cắt trong khe ≥ 300 ms: %d/%d (TUỲ CHỌN, không làm cổng)" % (phay, n))
        return 0 if that == n else 1
    return 0


# ---------------- chu-lien: khung có tiếng mà không có chữ (xấp xỉ từ plan, chưa đo trên khung render) ----------------
def chu_lien(a):
    p = json.load(open(a.plan, encoding="utf-8"))
    W = tu_ms(a.transcript)
    fps = float(p.get("fps", 30))
    fst = ids(a.fst)
    if a.planning:  # lấy số dòng FS-T từ từ khoá "thẻ người nói" (cột # của bản kế hoạch = n của plan.json)
        fst |= {n for n, g, _, _ in tu_planning(a.planning)[0] if g == "FST"}
    sc = {}
    for s in p["scenes"]:
        for f in range(s["from"], s["from"] + s["dur"]):
            sc[f] = s
    noi = set()
    for w in W:
        noi.update(range(int(w["t0"] * fps / 1000), int(w["t1"] * fps / 1000)))

    def tu_dau(b):
        fs = [wd["f"] for ln in b["lines"] for sg in ln["segs"] for wd in sg["words"]]
        return min(fs) if fs else b["from"]

    thieu = {}
    for f in sorted(noi):
        s = sc.get(f)
        if s is None or s["n"] in fst:  # FS-T: chữ 1 từ theo transcript, hiện suốt lúc nói (FsT.tsx wordAt)
            continue
        if any(b["from"] <= f < b["to"] and tu_dau(b) <= f for b in s["blocks"]):
            continue
        thieu.setdefault(s["n"], []).append(f)
    tong = sum(len(v) for v in thieu.values())
    print("CHU_LIEN %d/%d khung có tiếng mà chưa có chữ (%.1f %%)" % (tong, len(noi), 100 * tong / max(1, len(noi))))
    print("INFO CHU_LIEN không đo %d cảnh FS-T (%s): chữ theo lời trên FS-T soi bằng mắt" % (
        len(fst), ",".join(str(n) for n in sorted(fst)) or "-"))
    for n, v in sorted(thieu.items()):
        dau = v[0] - next(s["from"] for s in p["scenes"] if s["n"] == n)
        print("  cảnh %d: %d khung, khung đầu thiếu cách đầu cảnh %d khung%s" % (
            n, len(v), dau, " (ngay sau nhát cắt từ FS-T)" if (n - 1) in fst and dau == 0 else ""))


# ---------------- cat-thang: luật 12, nhát A-roll ↔ FS-T khai cắt thẳng ----------------
def cat_thang(a):
    """Đọc JSON (plan.json: scenes[].n/code/transitionIn; manifest: scenes[].code/transitionIn, n = thứ tự từ 1).
    FS-T lấy từ --planning (từ khoá ở ô Bố cục) hoặc --fst. Mỗi nhát A ↔ FS-T: cảnh SAU nhát phải có transitionIn == "cut"."""
    src = a.plan or a.manifest
    d = json.load(open(src, encoding="utf-8"))
    sc = d["scenes"]
    fst = ids(a.fst)
    if a.planning:
        fst |= {n for n, g, _, _ in tu_planning(a.planning)[0] if g == "FST"}
    if not fst:
        print("FAIL LG-L12 không có cảnh FS-T nào (thiếu --planning/--fst hoặc bản kế hoạch không khai FS-T)")
        return 1

    def nhom(i, s):
        n = s.get("n", i + 1)
        if n in fst:
            return n, "FST"
        return n, ("A" if str(s.get("code", "")).upper() in AROLL else "KHAC")

    n_nhat, sai = 0, []
    for i in range(len(sc) - 1):
        (n0, g0), (n1, g1) = nhom(i, sc[i]), nhom(i + 1, sc[i + 1])
        if {g0, g1} != {"A", "FST"}:
            continue
        n_nhat += 1
        tr = sc[i + 1].get("transitionIn")
        if tr != "cut":
            sai.append("%d→%d %s→%s transitionIn=%s" % (n0, n1, g0, g1, tr))
    for x in sai:
        print("  nhát không khai cắt thẳng: " + x)
    ok = n_nhat > 0 and not sai
    print("%s LG-L12 nhát A-roll ↔ FS-T (hai chiều) khai transitionIn \"cut\": %d/%d (số khai, không phải số đo; soi khung theo luật 20)" % (
        "PASS" if ok else "FAIL", n_nhat - len(sai), n_nhat))
    return 0 if ok else 1


# ---------------- chu-day: chữ trong 240 px đáy ----------------
def chu_day(a):
    m = json.load(open(a.manifest, encoding="utf-8"))
    L = m.get("text_layers", [])
    bad = [l["id"] for l in L if l["box"]["y"] + l["box"]["h"] > 1920 - 240]
    mx = max((l["box"]["y"] + l["box"]["h"] for l in L), default=0)
    print("%s LG-N1 %d lớp chữ, đáy hộp lớn nhất %d px (giới hạn 1680), vượt: %d %s" % (
        "PASS" if not bad else "FAIL", len(L), mx, len(bad), bad[:6]))
    return 0 if not bad else 1


# ---------------- kallaway: số dẫn xuất 20 reel ----------------
def kallaway(a):
    K = a.thu_muc
    L = [json.loads(x) for x in open(os.path.join(K, "nhan/nhan.jsonl"), encoding="utf-8")]
    sua = json.load(open(os.path.join(K, "nhan/sua.json"), encoding="utf-8"))
    for x in L:
        k = "%s/%d" % (x["reel"], x["seg"])
        if k in sua:
            x["loai"] = sua[k] if isinstance(sua[k], str) else sua[k].get("loai", x["loai"])
    lop = lambda x: "A" if x["loai"] == "A0" else ("GT" if x["nguoi_duoi"] else "G")
    d = lambda x: x["end"] - x["start"]
    T = sum(d(x) for x in L)
    for c, ten in (("A", "A-roll đầy khung"), ("GT", "đồ hoạ có người nói ở đáy"), ("G", "đồ hoạ không người")):
        seg = [d(x) for x in L if lop(x) == c]
        print("K_DOAN %-28s %s | %.1f %% thời lượng" % (ten, q(seg), 100 * sum(seg) / T))
    G = [d(x) for x in L if lop(x) == "G"]
    print("K_G_NGAN đồ hoạ không người ≤ 1,5 s: %d/%d" % (sum(1 for v in G if v <= 1.5), len(G)))
    reels = sorted({x["reel"] for x in L})
    pa, pgt, co = [], [], 0
    runA, runD, chain = [], [], {}
    for r in reels:
        R = sorted([x for x in L if x["reel"] == r], key=lambda x: x["start"])
        t = sum(d(x) for x in R)
        A = sum(d(x) for x in R if lop(x) == "A")
        GT = sum(d(x) for x in R if lop(x) == "GT")
        pa.append(100 * A / t)
        pgt.append(100 * GT / t)
        co += 100 * (A + GT) / t >= 90
        cur, tt, n = None, 0.0, 0
        for x in R + [None]:
            k = None if x is None else ("A" if lop(x) == "A" else "D")
            if k != cur and cur is not None:
                (runA if cur == "A" else runD).append(tt)
                if cur == "D":
                    chain[min(n, 3)] = chain.get(min(n, 3), 0) + 1
                tt, n = 0.0, 0
            if x is None:
                break
            cur = k
            tt += d(x)
            n += 1
    print("K_REEL_A  tỉ lệ A-roll mỗi reel %%: %s" % q(pa))
    print("K_REEL_GT tỉ lệ đồ hoạ có người mỗi reel %%: %s" % q(pgt))
    print("K_CO_MAT người nói có mặt %.1f %% tổng; reel ≥ 90 %%: %d/%d" % (
        100 * sum(d(x) for x in L if lop(x) != "G") / T, co, len(reels)))
    print("K_CHUOI_A  A-roll liền (s): %s" % q(runA))
    print("K_CHUOI_DH đồ hoạ liền (s): %s" % q(runD))
    print("K_DH_LIEN số đoạn mỗi chuỗi đồ hoạ {1, 2, 3 = từ 3 trở lên}: %s" % dict(sorted(chain.items())))
    print("K_TONG %d đoạn, %.1f s, %d reel" % (len(L), T, len(reels)))


ap = argparse.ArgumentParser()
sub = ap.add_subparsers(dest="lenh", required=True)
k = sub.add_parser("kallaway")
k.add_argument("thu_muc")
for ten in ("ti-le", "cat"):
    x = sub.add_parser(ten)
    x.add_argument("--plan")
    x.add_argument("--planning")
    x.add_argument("--fst", default="")
    x.add_argument("--fs", default="")
    x.add_argument("--cong", action="store_true", help="in PASS/FAIL theo ngưỡng nhánh, exit 1 nếu trượt")
    if ten == "cat":
        x.add_argument("--transcript", required=True)
t = sub.add_parser("cat-thang")
t.add_argument("--plan")
t.add_argument("--manifest")
t.add_argument("--planning")
t.add_argument("--fst", default="")
c = sub.add_parser("chu-day")
c.add_argument("--manifest", required=True)
x = sub.add_parser("chu-lien")
x.add_argument("--plan", required=True)
x.add_argument("--transcript", required=True)
x.add_argument("--fst", default="")
x.add_argument("--planning")
a = ap.parse_args()
if a.lenh in ("ti-le", "cat") and not (a.plan or a.planning):
    sys.exit("cần --plan hoặc --planning")
if a.lenh == "cat-thang" and bool(a.plan) == bool(a.manifest):
    sys.exit("cat-thang cần đúng một trong --plan, --manifest")
sys.exit({"kallaway": kallaway, "ti-le": ti_le, "cat": cat, "chu-day": chu_day, "chu-lien": chu_lien, "cat-thang": cat_thang}[a.lenh](a) or 0)
