#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-mth-p5.py — bộ kiểm pha P5 (RESULT.md: so và học lại), việc minimal talking-head.

Viết 17/11/2026 (Opus 5.5) theo KHUNG-OPUS.md mục 5.0.7 (+ mục 6: dòng kết luận) và gu/minimal/SKILL.md pha P5.
Người viết RESULT.md KHÔNG sửa bộ kiểm để cho qua. Bộ kiểm chỉ xem ĐỦ MỤC và đúng dạng, không chấm nội dung.

Cách gọi:
  python check-mth-p5.py --job <thư mục lượt> [--result <file>]      (mặc định <thư mục lượt>/RESULT.md)
In: PASS|FAIL <mã> <điều kiểm> | <số đo>; dòng cuối TỔNG x/y; exit 0 chỉ khi đủ 8/8.

Mục kiểm (đề mục tìm theo từ khoá, không phân biệt hoa/thường, có dấu hay không dấu):
  R1 dòng có "bản giao" + tên file .mp4; file đó có thật (đường dẫn như ghi, tính từ thư mục lượt, hoặc cùng tên ở
     bất kỳ đâu trong thư mục lượt)
  R2 đề mục chứa "19 bước" + bảng markdown có đủ dòng số 1 … 19 ở cột đầu, mỗi dòng ≥ 3 ô có chữ
  R3 dòng chứa "bám sát" có "x/34" và "y %", x ≤ 34, y lệch 100·x/34 không quá 1 điểm
  R4 đề mục chứa "lệch" + bảng có cột "lệch" và cột "lý do", ≥ 1 dòng dữ liệu
  R5 đề mục chứa "lời anh": đủ D1 … D6, mỗi dòng D có lời trong ngoặc kép ("…" hoặc “…”) hoặc ghi rõ "không có lời"
  R6 đề mục chứa "đề xuất sửa luật": ≥ 1 đề xuất dạng `luật · sửa thành · bằng chứng` (hoặc dòng bảng ≥ 3 ô),
     hoặc ghi rõ "không có đề xuất"
  R7 đề mục chứa "giờ" / "thời gian" + "pha": đủ P1 … P5, mỗi pha có giờ (HH:MM) hoặc thời lượng (phút / giờ / h)
  R8 có dòng kết luận theo mục 6: "Kết luận: ĐẠT" / "CHƯA ĐẠT ở tầng N: …" / "CHƯA NGHIỆM THU: …"
     (dòng bắt đầu "Kết luận", hoặc dòng đầu tiên có chữ dưới đề mục "Kết luận")

Khung RESULT.md mong đợi (thứ tự tuỳ, đề mục cấp nào cũng được):
  # RESULT — <lượt>
  ## Bản giao
  - Bản giao: `output/final_master_1080x1920.v2.mp4`
  ## Bảng 19 bước
  | # | Bước | Cách làm | Giữ nguyên / đổi | Bằng chứng |
  |---|---|---|---|---|
  | 1 | … | … | giữ | … |            (đủ 1 … 19)
  ## % bám sát
  % bám sát: 31/34 mục Q đạt = 91 %
  ## Bảng lệch
  | Thông số | Rule Book chốt | Bản mình đo | Lệch | Lý do |
  ## Lời anh nguyên văn theo điểm dừng
  - D1: "…"        - D2: (không có lời — anh giao toàn quyền 17/11)   … đủ D1–D6
  ## Đề xuất sửa luật
  - L04 · sửa thành … · bằng chứng: …
  ## Giờ từng pha
  | Pha | Bắt đầu | Xong | Thời gian |      (đủ P1–P5)
  ## Kết luận
  CHƯA NGHIỆM THU: tầng 4 (anh chưa nghe master)
"""
import argparse
import os
import re
import sys
import unicodedata

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ap = argparse.ArgumentParser(description="check-mth-p5: bộ kiểm RESULT.md")
ap.add_argument("--job", required=True)
ap.add_argument("--result", default=None)
a = ap.parse_args()
JOB = os.path.abspath(a.job)
RF = os.path.abspath(a.result) if a.result else os.path.join(JOB, "RESULT.md")

RES = []


def check(code, ok, what, meas):
    RES.append(bool(ok))
    print("%s %s %s | %s" % ("PASS" if ok else "FAIL", code, what, meas), flush=True)


def strip_acc(s):
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.replace("đ", "d").replace("Đ", "D")


def key(s):
    return re.sub(r"[^a-z0-9]", "", strip_acc(s).lower())


def low(s):
    return strip_acc(s).lower()


def cells(line):
    s = line.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|"):
        s = s[:-1]
    return [c.strip() for c in re.split(r"(?<!\\)\|", s)]


def is_sep(line):
    return all(re.fullmatch(r":?-{2,}:?", c) for c in cells(line) if c) and "-" in line


TEXT, err = "", None
if not os.path.exists(RF):
    err = "không có %s" % os.path.basename(RF)
else:
    TEXT = unicodedata.normalize("NFC", open(RF, encoding="utf-8-sig").read())
LINES = TEXT.splitlines()

# chia đoạn theo đề mục markdown
SECS = []  # (khoá đề mục, đề mục, [dòng])
cur = ("", "", [])
for ln in LINES:
    m = re.match(r"^\s{0,3}#{1,6}\s+(.*)$", ln)
    if m:
        SECS.append(cur)
        cur = (key(m.group(1)), m.group(1).strip(), [])
    else:
        cur[2].append(ln)
SECS.append(cur)


def sec(pred):
    return [s for s in SECS if s[0] and pred(s[0])]


def tables(lines):
    """các bảng markdown trong đoạn → [[ô của từng dòng]] (dòng đầu là tiêu đề)"""
    out, t = [], []
    for ln in lines + [""]:
        if ln.strip().startswith("|"):
            if not is_sep(ln):
                t.append(cells(ln))
        else:
            if t:
                out.append(t)
            t = []
    return out


def r1():
    if err:
        return False, err
    hits = [ln for ln in LINES if "ban giao" in low(ln)]
    files = []
    for ln in hits:
        files += re.findall(r"[^\s`'\"“”()<>|*]+\.mp4", ln, flags=re.I)
    if not hits:
        return False, "không có dòng nào ghi 'bản giao'"
    if not files:
        return False, "dòng 'bản giao' không có tên file .mp4"
    for f in files:
        f2 = f.replace("\\", "/")
        for p in (f2, os.path.join(JOB, f2)):
            if os.path.isfile(p):
                return True, "bản giao %s (có file)" % f
        bn = os.path.basename(f2)
        for dp, dn, fn in os.walk(JOB):
            if bn in fn:
                return True, "bản giao %s (thấy ở %s)" % (f, os.path.relpath(os.path.join(dp, bn), JOB).replace("\\", "/"))
    return False, "ghi bản giao %s nhưng không thấy file trong thư mục lượt" % ", ".join(files[:3])


def r2():
    if err:
        return False, err
    ss = sec(lambda k: "19buoc" in k)
    if not ss:
        return False, "không có đề mục '19 bước'"
    nums, thin = set(), []
    for _, _, ls in ss:
        for t in tables(ls):
            for row in t[1:]:
                m = re.fullmatch(r"(\d{1,2})\.?", row[0].strip()) if row else None
                if m:
                    n = int(m.group(1))
                    nums.add(n)
                    if sum(1 for c in row if c.strip() and c.strip() not in ("-", "–")) < 3:
                        thin.append(n)
    miss = [n for n in range(1, 20) if n not in nums]
    ok = not miss and not thin
    return ok, "có %d/19 bước%s%s" % (19 - len(miss), ("; thiếu bước " + ", ".join(map(str, miss[:10]))) if miss else "",
                                      ("; dòng thiếu ô: " + ", ".join(map(str, thin[:6]))) if thin else "")


def r3():
    if err:
        return False, err
    cand = [ln for ln in LINES if "bam sat" in low(ln)]
    for ln in cand:
        m = re.search(r"(\d{1,2})\s*(?:/|÷)\s*34\b", ln)
        p = re.search(r"(\d{1,3}(?:[.,]\d+)?)\s*%", ln)
        if m and p:
            x, pct = int(m.group(1)), float(p.group(1).replace(",", "."))
            want = 100.0 * x / 34
            ok = x <= 34 and abs(pct - want) <= 1.0
            return ok, "%d/34 = %.1f %%, ghi %.1f %%%s" % (x, want, pct, "" if ok else " (lệch quá 1 điểm hoặc x > 34)")
    if not cand:
        return False, "không có dòng nào ghi 'bám sát'"
    return False, "dòng 'bám sát' thiếu 'x/34' hoặc '%': " + cand[0].strip()[:80]


def r4():
    if err:
        return False, err
    ss = sec(lambda k: "lech" in k)
    if not ss:
        return False, "không có đề mục chứa 'lệch'"
    for _, h, ls in ss:
        for t in tables(ls):
            hd = [key(c) for c in t[0]]
            if any("lech" in c for c in hd) and any("lydo" in c for c in hd):
                n = sum(1 for r in t[1:] if any(c.strip() for c in r))
                return n >= 1, "bảng '%s': %d dòng, cột %s" % (h, n, " | ".join(t[0]))
    return False, "đề mục %s không có bảng có cột 'lệch' + 'lý do'" % ", ".join("'%s'" % s[1] for s in ss)


def r5():
    if err:
        return False, err
    ss = sec(lambda k: "loianh" in k)
    if not ss:
        return False, "không có đề mục 'lời anh'"
    ls = [ln for s in ss for ln in s[2]]
    miss, bare = [], []
    for d in range(1, 7):
        rows = [ln for ln in ls if re.search(r"\bD%d\b" % d, ln)]
        if not rows:
            miss.append("D%d" % d)
            continue
        if not any(re.search(r"[\"“][^\"“”]{2,}[\"”]", ln) or "khong co loi" in low(ln) for ln in rows):
            bare.append("D%d" % d)
    ok = not miss and not bare
    return ok, "D1–D6: thiếu %s; không có lời trích / ghi 'không có lời': %s" % (", ".join(miss) or "0", ", ".join(bare) or "0")


def r6():
    if err:
        return False, err
    ss = sec(lambda k: "dexuatsualuat" in k or ("dexuat" in k and "luat" in k))
    if not ss:
        return False, "không có đề mục 'đề xuất sửa luật'"
    ls = [ln for s in ss for ln in s[2] if ln.strip()]
    props = [ln for ln in ls if ln.count("·") >= 2 and not ln.strip().startswith("|")]
    for t in tables(ls):
        props += [" | ".join(r) for r in t[1:] if sum(1 for c in r if c.strip()) >= 3]
    none = any("khong co de xuat" in low(ln) for ln in ls)
    return bool(props) or none, "%d đề xuất%s" % (len(props), "; ghi 'không có đề xuất'" if none else "")


def r7():
    if err:
        return False, err
    ss = sec(lambda k: "pha" in k and ("gio" in k or "thoigian" in k))
    if not ss:
        return False, "không có đề mục 'giờ / thời gian từng pha'"
    ls = [ln for s in ss for ln in s[2]]
    miss = []
    for p in range(1, 6):
        rows = [ln for ln in ls if re.search(r"\bP%d\b" % p, ln)]
        if not any(re.search(r"\b\d{1,2}:\d{2}\b|\d+(?:[.,]\d+)?\s*(?:phút|phut|giờ|gio|h)\b", ln, re.I) for ln in rows):
            miss.append("P%d" % p)
    return not miss, "P1–P5 có giờ: thiếu %s" % (", ".join(miss) or "0")


def r8():
    if err:
        return False, err
    cand = [ln for ln in LINES if re.match(r"^\s*[-*]?\s*\**\s*K[ếe]t lu[ậa]n\b", ln, re.I)]
    for s in sec(lambda k: k.startswith("ketluan")):
        first = next((ln for ln in s[2] if ln.strip()), "")
        cand.append(first)
    pat = re.compile(r"(?<![\wÀ-ỹ])(CHƯA ĐẠT ở tầng [1-4]\s*:|CHƯA NGHIỆM THU\s*:|ĐẠT\b)")
    for ln in cand:
        m = pat.search(ln)
        if m and not ("ĐẠT" == m.group(1).strip() and "CHƯA" in ln[:m.start()]):
            return True, ln.strip()[:100]
    return False, ("dòng kết luận không theo mẫu mục 6: " + cand[0].strip()[:80]) if cand else \
        "không có dòng 'Kết luận: ĐẠT / CHƯA ĐẠT ở tầng N: … / CHƯA NGHIỆM THU: …'"


for code, what, fn in [
        ("R1", "ghi rõ bản giao là file nào (.mp4, file có thật)", r1),
        ("R2", "bảng 19 bước quy trình (đủ dòng 1–19)", r2),
        ("R3", "% bám sát = số mục Q đạt ÷ 34", r3),
        ("R4", "bảng lệch (cột lệch + lý do)", r4),
        ("R5", "lời anh nguyên văn theo điểm dừng D1–D6", r5),
        ("R6", "đề xuất sửa luật (luật · sửa thành · bằng chứng)", r6),
        ("R7", "giờ từng pha P1–P5", r7),
        ("R8", "kết luận theo mục 6 (ĐẠT / CHƯA ĐẠT ở tầng N / CHƯA NGHIỆM THU)", r8)]:
    try:
        ok, meas = fn()
    except Exception as ex:
        ok, meas = False, "lỗi khi kiểm: %r" % (ex,)
    check(code, ok, what, meas)

print("TỔNG %d/%d" % (sum(RES), len(RES)))
sys.exit(0 if RES and all(RES) else 1)
