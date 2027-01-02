#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-mth-p2.py — bộ kiểm pha P2 (bản kế hoạch cảnh), việc minimal talking-head.

Viết 17/11/2026 (Opus 5.5) theo KHUNG-OPUS.md mục 5.0.7, TRƯỚC khi làm P2.
Người dựng (kể cả Opus trong vai dựng) KHÔNG sửa ngưỡng để cho qua; thấy bộ kiểm sai thì báo.
Định dạng file được đọc: check-mth-p2.FORMAT.md (cùng thư mục).

Cách gọi:
  python check-mth-p2.py --job <thư mục lượt> [--sau-d2] [--index <index.json>]
In: PASS|FAIL <mã> <điều kiểm> <số đo>  (INFO chỉ để xem); dòng cuối TỔNG x/y; exit 0 chỉ khi đủ.
"""
import argparse
import difflib
import json
import math
import os
import re
import sys
import unicodedata

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument("--job", required=True)
ap.add_argument("--index", default=None, help="index.json của Inspiration Guide")
# 26/11/2026: anh tra loi Q-NEN 25/11 20:58 "Kem sang, nhan vang" -> canh toan man hinh nen kem SANG (nhu ban tac gia o clip nay).
# Co co nay: MOI canh toan man hinh + the ket phai nen sang (khong con tran <= 2). Khong co co: luat cu (<= 2 nen sang).
ap.add_argument("--nen-sang-theo-anh", action="store_true", help="moi canh FS + the ket nen sang (loi anh 25/11)")
ap.add_argument("--sau-d2", action="store_true", help="chạy thêm K13 (sau điểm dừng D2)")
# 16/12/2026 (anh Long chốt): công tắc kiểu video cho K4. «dien-giai» (Brooks, mặc định) A 50–62 / B 20–36 / FS 12–22;
# «giai-thich» (cần nhiều hình thật) A 35–50 / B 30–45 / FS 15–25. auto = đọc dòng «Kiểu video:» trong planning_document;
# kiểu giải thích phải khai «Câu cần hình thật: N/M» với N/M ≥ 1/3, thiếu hoặc dưới ngưỡng thì K4 trượt.
ap.add_argument("--kieu", choices=["auto", "dien-giai", "giai-thich"], default="auto", help="kiểu video cho tỉ lệ K4")
a = ap.parse_args()

JOB = os.path.abspath(a.job)
PLAN = os.path.join(JOB, "work", "planning_document.md")
LOOK = os.path.join(JOB, "work", "look.md")
TRS = os.path.join(JOB, "work", "transcript_ms.json")
FACE = os.path.join(JOB, "work", "face_track.json")

CODES = ["HOOK", "BODY", "BR1", "BR2", "BR3", "BR4", "IMG1", "IMG2",
         "FS1", "FS2", "FS3", "FS4", "SPK", "TRANS"]
AROLL = {"HOOK", "BODY", "SPK"}
BROLL = {"BR1", "BR2", "BR3", "BR4", "IMG1", "IMG2"}
FULLS = {"FS1", "FS2", "FS3", "FS4"}
DASH = {"", "-", "–", "—"}

RES = []


def check(code, ok, what, meas):
    RES.append(bool(ok))
    print("%s %s %s | %s" % ("PASS" if ok else "FAIL", code, what, meas))


def info(code, msg):
    print("INFO %s %s" % (code, msg))


def nfc(s):
    return unicodedata.normalize("NFC", s or "")


def strip_acc(s):
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.replace("đ", "d").replace("Đ", "D")


def hkey(s):
    return re.sub(r"[^a-z0-9#]", "", strip_acc(s).lower())


def wkey(s):
    """khoá so từ: thường, bỏ dấu câu, GIỮ dấu tiếng Việt"""
    return re.sub(r"[^\w]", "", nfc(s).lower())


def is_vi(s):
    t = nfc(s)
    return strip_acc(t) != t and re.search(r"[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]", t.lower()) is not None


def first_existing(paths):
    for p in paths:
        if p and os.path.exists(p):
            return p
    return None


def short(rows, n=6):
    rows = list(rows)
    s = ",".join(str(r) for r in rows[:n])
    return s + (",…" if len(rows) > n else "")


# ---------------- đọc bảng cảnh ----------------
REQ = ["#", "t0", "t1", "nguoi", "loi", "ma", "chu", "bocuc", "chuyendong", "asset", "lydo", "mau", "duyet"]


def split_row(line):
    s = line.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|"):
        s = s[:-1]
    return [p.replace("\\|", "|").strip() for p in re.split(r"(?<!\\)\|", s)]


def parse_plan(path):
    lines = open(path, encoding="utf-8").read().splitlines()
    hdr_i, cols = None, None
    for i, ln in enumerate(lines):
        if ln.strip().startswith("|"):
            keys = [hkey(c) for c in split_row(ln)]
            if "ma" in keys and "duyet" in keys:
                hdr_i, cols = i, keys
                break
    if hdr_i is None:
        raise ValueError("không thấy bảng có cột Mã + Duyệt")
    idx = {}
    for r in REQ:
        if r in cols:
            idx[r] = cols.index(r)
        else:
            cand = [j for j, c in enumerate(cols) if c.startswith(r) and c not in REQ]
            if cand:
                idx[r] = cand[0]
    miss = [r for r in REQ if r not in idx]
    if miss:
        raise ValueError("bảng thiếu cột: " + ",".join(miss))
    rows = []
    for ln in lines[hdr_i + 1:]:
        st = ln.strip()
        if not st.startswith("|"):
            if rows:
                break
            continue
        cells = split_row(st)
        if all(re.fullmatch(r":?-{2,}:?", c or "---") for c in cells):
            continue
        cells += [""] * (len(cols) - len(cells))
        r = {k: nfc(cells[j]) for k, j in idx.items()}
        try:
            r["t0f"] = float(r["t0"].replace(",", "."))
            r["t1f"] = float(r["t1"].replace(",", "."))
        except ValueError:
            r["t0f"] = r["t1f"] = None
        r["code"] = r["ma"].strip().strip("`").upper()
        r["n"] = len(rows) + 1
        rows.append(r)
    return rows


def blocks_of(chu):
    """khối chữ tách bằng ' // ', dòng tách bằng ' / ', nhấn **…**"""
    t = chu.strip()
    if t in DASH:
        return []
    out = []
    for b in re.split(r"\s//\s", t):
        b = b.strip().strip('"“”').strip()
        if b:
            out.append(b)
    return out


def words_of(text):
    t = text.replace("**", " ")
    t = re.sub(r"\s/\s", " ", t)
    return [w for w in re.split(r"\s+", t) if re.search(r"\w", w)]


# 02/01/2027 (anh Long duyệt): nhóm nghìn đọc trọn số, «50,000» / «50.000» là 50000, không phải 50.
SO_NHOM = r"\d{1,3}(?:[.,]\d{3})+(?![\d])"
SO_RE = re.compile(SO_NHOM + r"|\d+(?:[.,]\d+)?")
HANG = {"nghin": 1000, "ngan": 1000, "thousand": 1000, "trieu": 10 ** 6, "million": 10 ** 6, "billion": 10 ** 9}


def doc_so(d):
    """Chữ số trên màn hình → số nguyên; số lẻ thật (2,5) → None."""
    if re.fullmatch(SO_NHOM, d):
        return int(re.sub(r"[.,]", "", d))
    v = float(d.replace(",", "."))
    return int(v) if v.is_integer() else None


def so_truoc(seq, i, bang):
    """Các giá trị đọc được từ 1–3 từ đứng ngay trước seq[i] (chữ số hoặc số viết bằng chữ)."""
    if i < 1:
        return set()
    if seq[i - 1].isdigit():
        return {int(seq[i - 1])}
    t = [strip_acc(x) for x in seq[max(0, i - 3):i]]
    out = {bang[t[-1]]} if t[-1] in bang else set()
    if len(t) >= 2 and t[-2] in bang:
        x, y = bang[t[-2]], t[-1]
        if y in ("muoi", "tram", "hundred"):
            out = {x * (10 if y == "muoi" else 100)}
        elif y in bang and 20 <= x <= 90 and bang[y] < 10:
            out = {x + bang[y]}
        elif t[-2] == "muoi" and y in bang and bang[y] < 10:
            out = {(bang[t[0]] * 10 if len(t) == 3 and t[0] in bang else 10) + bang[y]}
    return out


def khai_dau(pat):
    """Dòng khai riêng trong bản kế hoạch (ngoài các bảng); không có thì None."""
    return re.search(pat, nfc(open(PLAN, encoding="utf-8").read()), re.I | re.M)


def has_tok(s, pat):
    return re.search(pat, strip_acc(s).lower()) is not None


# ---------------- tải dữ liệu phụ ----------------
rows, perr = [], None
if not os.path.exists(PLAN):
    perr = "không có work/planning_document.md"
else:
    try:
        rows = parse_plan(PLAN)
        if not rows:
            perr = "bảng cảnh rỗng"
    except Exception as ex:
        perr = "đọc bảng lỗi: %s" % ex

trs, twords, speech_dur, speakers = None, [], None, []
if os.path.exists(TRS):
    try:
        trs = json.load(open(TRS, encoding="utf-8"))
        ws = trs["words"] if isinstance(trs, dict) else trs
        for w in ws:
            twords.append((wkey(w["w"]), (w["t0"] + w["t1"]) / 2000.0, w.get("spk")))
        twords = [x for x in twords if x[0]]
        if isinstance(trs, dict) and trs.get("duration_ms"):
            speech_dur = trs["duration_ms"] / 1000.0
        elif ws:
            speech_dur = max(w["t1"] for w in ws) / 1000.0
        if isinstance(trs, dict) and isinstance(trs.get("speakers"), dict):
            speakers = list(trs["speakers"].keys())
        else:
            speakers = sorted({x[2] for x in twords if x[2]})
    except Exception as ex:
        trs = None
        info("TRS", "transcript_ms.json lỗi: %r" % (ex,))

index_path = first_existing([
    a.index,
    os.path.join(HERE, "..", "skill_knowledge", "Inspiration Guide", "index.json"),   # 30/11: cho moi trong goi skill (S/checks -> S/skill_knowledge); DSH chi ra K10 truot moi job
    os.path.join(HERE, "..", "..", "gu", "minimal", "Inspiration Guide", "index.json"),
    os.path.join(JOB, "..", "..", "..", "gu", "minimal", "Inspiration Guide", "index.json"),
    os.path.expanduser("~/claude-bridge/gu/minimal/Inspiration Guide/index.json"),
])
src_paths = [p for p in [os.path.join(JOB, "SOURCES.md"), os.path.join(JOB, "work", "SOURCES.md")] if os.path.exists(p)]
src_text = "\n".join(open(p, encoding="utf-8").read() for p in src_paths)


def fail_all(msg):
    for c, w in [("K1", "đủ 8 trường mỗi dòng"), ("K2", "mã thuộc 14 mã"),
                 ("K3", "phủ kín trục thời gian"), ("K3b", "lời từng dòng khớp transcript"),
                 ("K4", "tỉ lệ A-roll/B-roll+ảnh/toàn màn hình"), ("K5", "A-roll đứng yên ≤ 4,5 s; rời mặt ≤ 6 s"),
                 ("K6", "khối chữ ≤ 6 từ (7 tiếng), ≤ 3 dòng, ≤ 1 cụm nhấn ≤ 3 từ (4 tiếng)"),
                 ("K7", "HOOK/SPK/chuyển cảnh/nền sáng/sau chủ thể/CTA"), ("K8", "số cảnh 26–38 mỗi 60 s"),
                 ("K9", "lý do có trích từ câu nói"), ("K10", "mẫu có trong index.json, đúng loại"),
                 ("K11", "con số trên màn hình có nguồn"), ("K12", "mô-típ lặp + khép vòng")]:
        check(c, False, w, msg)


if perr:
    fail_all(perr)
else:
    N = len(rows)
    # ---------------- K1 ----------------
    bad, bad_chu = [], []
    for r in rows:
        f8 = [r["ma"], r["chu"], r["bocuc"], r["chuyendong"], r["asset"], r["lydo"], r["mau"], r["duyet"]]
        if any(not x.strip() for x in f8) or r["t0f"] is None or not r["nguoi"].strip() \
                or not re.fullmatch(r"\[[ xX]\]", r["duyet"].strip()):
            bad.append(r["n"])
        dur = (r["t1f"] - r["t0f"]) if r["t0f"] is not None else 0
        if r["loi"].strip() not in DASH and r["chu"].strip() in DASH and dur > 1.0:
            bad_chu.append(r["n"])
    check("K1", not bad and not bad_chu,
          "mỗi dòng đủ 8 trường (mã·chữ·bố cục·chuyển động·asset·lý do·mẫu·duyệt [ ]/[x]) + t0/t1 + người; có lời > 1 s thì phải có chữ",
          "%d dòng; thiếu trường: %d (%s); có lời mà không chữ: %d (%s)" % (N, len(bad), short(bad), len(bad_chu), short(bad_chu)))

    # ---------------- K2 ----------------
    badc = [(r["n"], r["code"]) for r in rows if r["code"] not in CODES]
    check("K2", not badc, "mã thuộc 14 mã", "sai: %d %s" % (len(badc), short("%s:%s" % x for x in badc)))

    # ---------------- K3 ----------------
    probs = []
    okt = all(r["t0f"] is not None for r in rows)
    if not okt:
        probs.append("t0/t1 không đọc được")
    else:
        if abs(rows[0]["t0f"]) > 0.05:
            probs.append("dòng 1 bắt đầu %.2f" % rows[0]["t0f"])
        for r in rows:
            if r["t1f"] <= r["t0f"]:
                probs.append("dòng %d t1<=t0" % r["n"])
        for r1, r2 in zip(rows, rows[1:]):
            g = r2["t0f"] - r1["t1f"]
            if abs(g) > 0.02:
                probs.append("%s %d→%d %.2f s" % ("hở" if g > 0 else "chồng", r1["n"], r2["n"], abs(g)))
        if speech_dur is None:
            probs.append("không có transcript để biết thời lượng lời")
        else:
            end = rows[-1]["t1f"]
            if end < speech_dur - 0.10:
                probs.append("hết bảng %.2f < hết lời %.2f" % (end, speech_dur))
            if end > speech_dur + 3.2:
                probs.append("hết bảng %.2f > hết lời + 3,2 s (thẻ CTA tối đa 3 s)" % end)
    check("K3", not probs, "các dòng phủ kín trục thời gian từ 0 tới hết lời (+ thẻ CTA), không hở, không chồng (±0,02 s)",
          "%d lỗi: %s" % (len(probs), "; ".join(probs[:6])) if probs else "0..%.2f s, %d dòng" % (rows[-1]["t1f"], N))

    # ---------------- K3b: lời khớp transcript theo mốc ----------------
    if not twords or not okt:
        check("K3b", False, "lời từng dòng = từ transcript nằm trong [t0,t1) (≥ 95% từ)", "thiếu transcript hoặc mốc")
    else:
        tot, hit, worst = 0, 0, []
        for r in rows:
            ref = [w for (w, m, s) in twords if r["t0f"] <= m < r["t1f"]]
            hyp = [wkey(x) for x in words_of(r["loi"])] if r["loi"].strip() not in DASH else []
            hyp = [x for x in hyp if x]
            if not ref and not hyp:
                continue
            sm = difflib.SequenceMatcher(None, ref, hyp, autojunk=False)
            m = sum(b.size for b in sm.get_matching_blocks())
            tot += max(len(ref), len(hyp))
            hit += m
            ratio = m / max(1, max(len(ref), len(hyp)))
            if ratio < 0.8:
                worst.append("%d(%.0f%%)" % (r["n"], 100 * ratio))
        pct = 100.0 * hit / max(1, tot)
        check("K3b", pct >= 95 and not worst, "lời từng dòng = từ transcript nằm trong [t0,t1) (≥ 95% từ, không dòng nào < 80%)",
              "khớp %.1f%% (%d/%d); dòng lệch: %s" % (pct, hit, tot, short(worst) or "0"))

    # ---------------- K4 ----------------
    if okt:
        T = rows[-1]["t1f"] - rows[0]["t0f"]
        dA = sum(r["t1f"] - r["t0f"] for r in rows if r["code"] in AROLL)
        dB = sum(r["t1f"] - r["t0f"] for r in rows if r["code"] in BROLL)
        dF = sum(r["t1f"] - r["t0f"] for r in rows if r["code"] in FULLS)
        pA, pB, pF = (100 * dA / T, 100 * dB / T, 100 * dF / T) if T > 0 else (0, 0, 0)
        kieu, ly = a.kieu, ""
        ptxt = open(PLAN, encoding="utf-8").read() if os.path.exists(PLAN) else ""
        if kieu == "auto":
            m_ = re.search(r"Kiểu video:\s*(giải thích|diễn giải)", ptxt, re.I)
            kieu = "giai-thich" if (m_ and m_.group(1).lower() == "giải thích") else "dien-giai"
        if kieu == "giai-thich":
            m_ = re.search(r"Câu cần hình thật:\s*(\d+)\s*/\s*(\d+)", ptxt)
            du = bool(m_) and int(m_.group(2)) > 0 and int(m_.group(1)) * 3 >= int(m_.group(2))
            ly = " · câu cần hình thật %s" % ("%s/%s" % m_.groups() if m_ else "KHÔNG KHAI")
            ok4 = du and 35 <= pA <= 50 and 30 <= pB <= 45 and 15 <= pF <= 25
            luat = "[giải thích] A-roll 35–50 % · B-roll+ảnh 30–45 % · toàn màn hình 15–25 %, khai «Câu cần hình thật: N/M» ≥ 1/3"
        else:
            ok4 = 50 <= pA <= 62 and 20 <= pB <= 36 and 12 <= pF <= 22 and pA >= 45
            luat = "[diễn giải] A-roll 50–62 % · B-roll+ảnh 20–36 % · toàn màn hình 12–22 % (đích 55/27/18), A-roll ≥ 45 %"
        check("K4", ok4, luat,
              "A %.1f%% (%.1f s) · B %.1f%% (%.1f s) · FS %.1f%% (%.1f s) · khác %.1f%% / tổng %.1f s%s" % (
                  pA, dA, pB, dB, pF, dF, 100 - pA - pB - pF, T, ly))
    else:
        check("K4", False, "tỉ lệ A-roll/B-roll+ảnh/toàn màn hình", "mốc không đọc được")

    # ---------------- K5 ----------------
    shot_at = None
    if os.path.exists(FACE):
        try:
            fd = json.load(open(FACE, encoding="utf-8"))
            fr = fd["frames"] if isinstance(fd, dict) else fd
            fps = float(fd.get("fps", 30)) if isinstance(fd, dict) else 30.0
            shots = [f.get("shot") for f in fr]

            def shot_at(t, shots=shots, fps=fps):
                k = min(len(shots) - 1, max(0, int(round(t * fps))))
                return shots[k]
        except Exception as ex:
            info("K5", "face_track.json lỗi, chỉ xét theo dòng: %r" % (ex,))
    if okt:
        p5, nosize = [], []
        run_len, run_size, longest = 0.0, None, 0.0
        off, off_max = 0.0, 0.0
        for r in rows:
            d = r["t1f"] - r["t0f"]
            if r["code"] in AROLL:
                off = 0.0
                m = re.search(r"khung\s*(100|110|120)\s*%", strip_acc(r["bocuc"]).lower())
                if not m:
                    nosize.append(r["n"])
                    size = None
                else:
                    size = m.group(1)
                # cắt máy trong nguồn (đổi shot) cũng phá "đứng yên"
                pieces = [(r["t0f"], r["t1f"])]
                if shot_at:
                    cuts, k = [], r["t0f"]
                    step = 1.0 / 30
                    prev = shot_at(r["t0f"] + 0.001)
                    while k < r["t1f"] - 0.001:
                        s = shot_at(k)
                        if s != prev:
                            cuts.append(k)
                            prev = s
                        k += step
                    edges = [r["t0f"]] + cuts + [r["t1f"]]
                    pieces = list(zip(edges, edges[1:]))
                for i, (x0, x1) in enumerate(pieces):
                    same = (size is not None and size == run_size and i == 0 and run_len > 0)
                    if i == 0 and same:
                        run_len += x1 - x0
                    else:
                        run_len = x1 - x0
                    run_size = size
                    if run_len > longest:
                        longest = run_len
                    if run_len > 4.5 + 1e-6:
                        p5.append("đứng yên %.1f s tới dòng %d" % (run_len, r["n"]))
            else:
                run_len, run_size = 0.0, None
                off += d
                off_max = max(off_max, off)
                if off > 6.0 + 1e-6:
                    p5.append("rời mặt %.1f s tới dòng %d" % (off, r["n"]))
        p5 = list(dict.fromkeys(p5))
        check("K5", not p5 and not nosize,
              "A-roll cùng cỡ khung liên tục ≤ 4,5 s (cắt máy nguồn tính là đổi), rời mặt ≤ 6 s, dòng A-roll ghi 'khung 100/110/120%'",
              "đứng yên dài nhất %.1f s, rời mặt dài nhất %.1f s; thiếu cỡ khung: %s; lỗi: %s" % (
                  longest, off_max, short(nosize) or "0", "; ".join(p5[:5]) or "0"))
    else:
        check("K5", False, "A-roll đứng yên ≤ 4,5 s; rời mặt ≤ 6 s", "mốc không đọc được")

    # ---------------- K6 ----------------
    b6 = []
    nblk = 0
    for r in rows:
        for b in blocks_of(r["chu"]):
            nblk += 1
            vi = is_vi(b)
            lim_w, lim_e = (7, 4) if vi else (6, 3)
            nw = len(words_of(b))
            nl = len(re.split(r"\s/\s", b))
            emph = re.findall(r"\*\*(.+?)\*\*", b)
            ne = max([len(words_of(e)) for e in emph] or [0])
            if nw > lim_w or nl > 3 or len(emph) > 1 or ne > lim_e or b.count("**") % 2:
                b6.append("%d[%dw,%dl,%de]" % (r["n"], nw, nl, len(emph)))
    check("K6", not b6 and nblk > 0, "mỗi khối chữ ≤ 6 từ EN (≤ 7 tiếng VI), ≤ 3 dòng, ≤ 1 cụm nhấn, cụm nhấn ≤ 3 từ (≤ 4 tiếng)",
          "%d khối, sai %d: %s" % (nblk, len(b6), short(b6)))

    # ---------------- K7 ----------------
    p7 = []
    hooks = [r["n"] for r in rows if r["code"] == "HOOK"]
    if hooks != [1]:
        p7.append("HOOK ở dòng %s (cần đúng 1, ở dòng 1)" % (hooks or "–"))
    spk_seen = sorted({r["nguoi"].strip() for r in rows if r["loi"].strip() not in DASH})
    sp_list = speakers or spk_seen
    # 02/01/2027 (anh Long duyệt): clip không có tên người nói thì khai kèm lý do, khi đó không được có thẻ tên nào.
    khong_ten = khai_dau(r"^[-*\s]*Thẻ tên:\s*không có tên người nói\s*\(lý do:\s*[^)\s][^)]*\)")
    if khong_ten:
        co_the = [r["n"] for r in rows if r["code"] == "SPK" or has_tok(r["bocuc"], r"the ten")]
        if co_the:
            p7.append("khai không có tên người nói mà vẫn có thẻ tên ở dòng %s" % short(co_the))
    for sp in ([] if khong_ten else sp_list):
        if sp not in spk_seen:
            continue
        n_sp = [r["n"] for r in rows if r["nguoi"].strip() == sp and
                (r["code"] == "SPK" or has_tok(r["bocuc"], r"the ten"))]
        if len(n_sp) != 1:
            p7.append("thẻ tên %s: %d lần %s" % (sp, len(n_sp), n_sp))
    fx = [r["n"] for r in rows
          if re.search(r"chuyen canh\s*:\s*(?!cat\b|cat nhay\b|cat cung\b)\S", strip_acc(r["chuyendong"]).lower())]
    if len(fx) > 2:
        p7.append("chuyển cảnh hiệu ứng %d > 2 %s" % (len(fx), fx))
    bright = [r["n"] for r in rows if has_tok(r["bocuc"], r"nen sang")]
    if a.nen_sang_theo_anh:
        dark = [r["n"] for r in rows if (r["code"] in FULLS or r["code"] == "TRANS") and not has_tok(r["bocuc"], r"nen sang")]
        if dark:
            p7.append("anh chon kem sang nhung dong %s khong ghi 'nen sang'" % short(dark))
    elif len(bright) > 2:
        p7.append("nền sáng %d > 2" % len(bright))
    nofs_bg = [r["n"] for r in rows if r["code"] in FULLS and not has_tok(r["bocuc"], r"nen (toi|sang)")]
    if nofs_bg:
        p7.append("cảnh toàn màn hình không ghi 'nền tối/sáng': %s" % short(nofs_bg))
    behind = [r["n"] for r in rows if has_tok(r["bocuc"], r"sau chu the")]
    if len(behind) > 2:
        p7.append("chữ sau chủ thể %d > 2" % len(behind))
    cta = [r for r in rows if re.search(r"\bCTA\b", r["bocuc"])]
    if len(cta) != 1:
        p7.append("thẻ CTA %d (cần đúng 1)" % len(cta))
    else:
        c = cta[0]
        dc = c["t1f"] - c["t0f"] if okt else 0
        if c["n"] != N or c["code"] != "TRANS" or not (2.0 - 1e-6 <= dc <= 3.0 + 1e-6):
            p7.append("CTA phải là dòng cuối, mã TRANS, dài 2,0–3,0 s (đang: dòng %d, %s, %.2f s)" % (c["n"], c["code"], dc))
    check("K7", not p7, "đúng 1 HOOK ở dòng 1; mỗi người nói đúng 1 thẻ tên (SPK hoặc 'thẻ tên'), hoặc khai không có tên kèm lý do; ≤ 2 chuyển cảnh hiệu ứng; ≤ 2 nền sáng; ≤ 2 chữ sau chủ thể; đúng 1 CTA ở cuối (TRANS 2–3 s)",
          "; ".join(p7) if p7 else "HOOK 1; thẻ tên %s; hiệu ứng %d; nền sáng %d; sau chủ thể %d; CTA dòng %d" % (
              "không có (đã khai lý do)" if khong_ten else ",".join(sp_list), len(fx), len(bright), len(behind), N))
    if not behind:
        info("K7", "chưa có cảnh chữ sau chủ thể (KHUNG A3 khuyên 1–2 lần)")

    # ---------------- K8 ----------------
    if okt:
        T = rows[-1]["t1f"] - rows[0]["t0f"]
        # 02/01/2027 (anh Long duyệt): khai «Nhân vật: <là gì> = <nghĩa>» (L10) thì sàn 18, vì L9 buộc gộp cảnh; trần giữ 38.
        nhan_vat = khai_dau(r"^[-*\s]*Nhân vật:[^\n=]*[^\W_][^\n=]*=[^\n]*[^\W_]")
        san = 18 if nhan_vat else 26
        lo, hi = math.floor(san * T / 60.0), math.ceil(38 * T / 60.0)
        check("K8", lo <= N <= hi, "số cảnh trong %d–38 mỗi 60 s (co theo thời lượng%s)" % (san, "; có nhân vật xuyên suốt" if nhan_vat else ""),
              "%d cảnh / %.1f s (cho phép %d–%d)" % (N, T, lo, hi))
    else:
        check("K8", False, "số cảnh 26–38 mỗi 60 s", "mốc không đọc được")

    # ---------------- K9 ----------------
    b9 = []
    for r in rows:
        if r["code"] == "BODY":
            continue
        ly = r["lydo"].strip()
        if ly in DASH:
            b9.append("%d:rỗng" % r["n"])
            continue
        if re.search(r"\bCTA\b", r["bocuc"]) and r["loi"].strip() in DASH:
            continue
        quotes = re.findall(r'["“”«»]([^"“”«»]{1,80})["“”«»]', ly)
        lw = {wkey(x) for x in words_of(r["loi"])}
        if not any(any(wkey(x) in lw for x in words_of(q) if wkey(x)) for q in quotes):
            b9.append("%d:không trích" % r["n"])
    check("K9", not b9, "cảnh không phải BODY có lý do, trích ít nhất 1 từ của câu nói trong ngoặc kép",
          "sai %d: %s" % (len(b9), short(b9)))

    # ---------------- K10 ----------------
    if not index_path:
        check("K10", False, "mẫu có trong index.json, đúng loại", "không tìm thấy index.json (--index)")
    else:
        idx = json.load(open(index_path, encoding="utf-8"))
        bycat = {}
        for e in idx:
            c = (e.get("cat") or "").split("-", 1)[-1].strip().upper()
            bycat.setdefault(c, set()).add(e["id"])
        allid = {e["id"]: (e.get("cat") or "").split("-", 1)[-1].strip().upper() for e in idx}
        b10 = []
        for r in rows:
            m = r["mau"].strip().strip("`")
            if m in DASH:
                if bycat.get(r["code"]):
                    b10.append("%d:trống (có %d mẫu %s)" % (r["n"], len(bycat[r["code"]]), r["code"]))
                continue
            ids = re.findall(r"P\d{2}-A\d{2}", m)
            if not ids:
                b10.append("%d:'%s' không phải id" % (r["n"], m[:20]))
                continue
            for i in ids:
                if i not in allid:
                    b10.append("%d:%s không có" % (r["n"], i))
                elif allid[i] != r["code"]:
                    b10.append("%d:%s là %s≠%s" % (r["n"], i, allid[i], r["code"]))
        check("K10", not b10, "mỗi id 'mẫu' có trong index.json và cùng loại (cat) với mã cảnh; '–' chỉ khi loại đó không có mẫu",
              "sai %d: %s" % (len(b10), short(b10)))

    # ---------------- K11 ----------------
    EN = {"zero": 0, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9,
          "ten": 10, "eleven": 11, "twelve": 12, "thirteen": 13, "fourteen": 14, "fifteen": 15, "sixteen": 16,
          "seventeen": 17, "eighteen": 18, "nineteen": 19, "twenty": 20, "thirty": 30, "forty": 40, "fifty": 50,
          "sixty": 60, "seventy": 70, "eighty": 80, "ninety": 90, "hundred": 100, "thousand": 1000,
          "first": 1, "second": 2, "third": 3, "once": 1, "twice": 2, "half": 50, "double": 2}
    VI = {"mot": 1, "hai": 2, "ba": 3, "bon": 4, "tu": 4, "nam": 5, "lam": 5, "sau": 6, "bay": 7, "tam": 8,
          "chin": 9, "muoi": 10, "tram": 100, "nghin": 1000, "ngan": 1000}
    nums = set()
    if twords:
        seq = [w for (w, m, s) in twords]
        for i, w in enumerate(seq):
            for d in re.findall(r"\d+", w):
                nums.add(int(d))
            base = strip_acc(w)
            if base in EN:
                v = EN[base]
                nums.add(v)
                if i + 1 < len(seq) and 20 <= v <= 90 and strip_acc(seq[i + 1]) in EN and EN[strip_acc(seq[i + 1])] < 10:
                    nums.add(v + EN[strip_acc(seq[i + 1])])
                if i + 1 < len(seq) and v < 10 and strip_acc(seq[i + 1]) == "hundred":
                    nums.add(v * 100)
            if base in VI and is_vi(" ".join(seq[max(0, i - 3):i + 3])):
                v = VI[base]
                nums.add(v)
                if i + 2 < len(seq) and strip_acc(seq[i + 1]) == "muoi":
                    nums.add(v * 10)
                    if strip_acc(seq[i + 2]) in VI:
                        nums.add(v * 10 + VI[strip_acc(seq[i + 2])])
        for i, w in enumerate(seq):
            hang = HANG.get(strip_acc(w))
            if hang:
                nums.update(v * hang for v in so_truoc(seq, i, {**EN, **VI}))
    for d in re.findall(SO_NHOM + r"|\d+", src_text):
        nums.add(int(re.sub(r"[.,]", "", d)))
    b11 = []
    for r in rows:
        for b in blocks_of(r["chu"]):
            for d in SO_RE.findall(b.replace("**", "")):
                iv = doc_so(d)
                if iv is None or iv not in nums:
                    b11.append("%d:%s" % (r["n"], d))
    check("K11", not b11, "mọi con số trong chữ trên màn hình có trong transcript (số hoặc chữ số) hoặc SOURCES.md",
          "sai %d: %s (SOURCES.md: %s)" % (len(b11), short(b11), "có" if src_paths else "không"))

    # ---------------- K12 ----------------
    motifs = {}
    for r in rows:
        for m in re.findall(r"(?:mo-tip|mo tip|motif)\s*:\s*(M\d)", strip_acc(r["bocuc"] + " " + r["chuyendong"]), re.I):
            motifs.setdefault(m.upper(), []).append(r["n"])
    p12 = []
    if not (1 <= len(motifs) <= 2):
        p12.append("số mô-típ %d (cần 1–2)" % len(motifs))
    for m, ns in motifs.items():
        if len(set(ns)) < 3:
            p12.append("%s chỉ %d lần" % (m, len(set(ns))))
    STOP = {"what", "your", "that", "this", "with", "have", "from", "they", "there", "their", "about", "into",
            "just", "like", "more", "will", "when", "then", "than", "them", "were", "been", "does", "dont"}
    hook = next((r for r in rows if r["code"] == "HOOK"), None)
    last = None
    for r in reversed(rows):
        if not re.search(r"\bCTA\b", r["bocuc"]):
            last = r
            break
    if hook and last:
        kh = {wkey(w) for w in words_of(hook["chu"]) if len(wkey(w)) >= 4 and wkey(w) not in STOP}
        kl = {wkey(w) for w in words_of(last["chu"]) if len(wkey(w)) >= 4 and wkey(w) not in STOP}
        if last["code"] != "BODY":
            p12.append("cảnh cuối trước CTA là %s (cần BODY)" % last["code"])
        # Rule Book N09: "cảnh cuối lặp lại từ khoá HOẶC bố cục của hook, cùng kiểu chữ".
        # Sửa 17/11 21:4x: bản đầu chỉ nhận từ khoá (chặt hơn N09) — lời cuối của clip lượt 1 không có
        # từ nào của câu hỏi mở đầu, nên phải cho khép vòng bằng bố cục + kiểu chữ (ghi "khép vòng").
        loop_by = "từ khoá" if (kh & kl) else ("bố cục + kiểu chữ" if has_tok(last["bocuc"], r"khep vong") else None)
        if not loop_by:
            p12.append("cảnh cuối (dòng %d) không lặp từ khoá của hook và không ghi 'khép vòng' (bố cục + kiểu chữ, N09)" % last["n"])
    else:
        p12.append("thiếu HOOK hoặc cảnh cuối")
    check("K12", not p12, "1–2 mô-típ (ghi 'mô-típ:M1'), mỗi cái ≥ 3 lần; cảnh cuối trước CTA là BODY lặp từ khoá HOẶC bố cục + kiểu chữ của hook (N09)",
          "; ".join(p12) if p12 else "mô-típ %s; khép vòng dòng %d↔%d bằng %s (%s)" % (
              ", ".join("%s×%d" % (m, len(set(n))) for m, n in motifs.items()), hook["n"], last["n"],
              loop_by, ",".join(sorted(kh & kl)) or "–"))

# ---------------- K13 (sau D2) ----------------
if a.sau_d2:
    p13 = []
    if rows:
        und = [r["n"] for r in rows if not re.fullmatch(r"\[[xX]\]", r["duyet"].strip())]
        if und:
            p13.append("chưa duyệt %d dòng: %s" % (len(und), short(und)))
    else:
        p13.append("không có bảng")
    if not os.path.exists(LOOK):
        p13.append("không có work/look.md")
    else:
        lt = open(LOOK, encoding="utf-8").read()
        hx = {h.upper() for h in re.findall(r"#[0-9A-Fa-f]{6}\b", lt)}
        fonts = [ln for ln in lt.splitlines() if re.match(r"^\s*[-*]?\s*font[^:]*:\s*\S", strip_acc(ln), re.I)]
        if len(hx) < 4:
            p13.append("look.md có %d mã hex (cần ≥ 4)" % len(hx))
        if len(fonts) < 2:
            p13.append("look.md có %d dòng font (cần ≥ 2)" % len(fonts))
    check("K13", not p13, "mọi ô có dấu duyệt [x]; look.md có ≥ 4 mã hex + 2 dòng font", "; ".join(p13) if p13 else "đủ")

print("TỔNG %d/%d" % (sum(RES), len(RES)))
sys.exit(0 if RES and all(RES) else 1)
