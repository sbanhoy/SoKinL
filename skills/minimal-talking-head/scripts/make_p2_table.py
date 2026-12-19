# -*- coding: utf-8 -*-
"""P2 luot 2 - sinh work/planning_document.md tu bang dong (ROWS) + transcript_ms.json + face_track.json.
Loi = dung tu transcript co diem giua trong [t0,t1) (cung cach check-mth-p2 K3b). Cam max = max tren khung [t0,t1) o dung co khung
(phong quanh mat: chin_z = eye + z*(chin-eye), nhu p1e). Chay: python make_p2_table.py [--dry]
"""
import json
import os
import re
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
# 1/12 (luot 3): tong quat hoa — truoc day gan cung luot 2 (file nam trong work/p2, rows_luot2.py, index.json duong dan PC).
#   MTH_JOB (bat buoc neu script nam trong goi skill) · MTH_ROWS (mac dinh work/p2/rows.py) · MTH_HEAD (work/p2/head.md)
#   MTH_IDX (mac dinh <goi skill>/skill_knowledge/Inspiration Guide/index.json) · P1E_Z_EYE (Y mat ban phong, nhu p1e)
WORK = os.path.join(os.environ["MTH_JOB"], "work") if os.environ.get("MTH_JOB") else os.path.abspath(os.path.join(HERE, ".."))
ROWS_F = os.environ.get("MTH_ROWS") or (os.path.join(HERE, "rows_luot2.py") if os.path.exists(os.path.join(HERE, "rows_luot2.py")) else os.path.join(WORK, "p2", "rows.py"))
HEAD_F = os.environ.get("MTH_HEAD") or (os.path.join(HERE, "head_luot2.md") if os.path.exists(os.path.join(HERE, "head_luot2.md")) else os.path.join(WORK, "p2", "head.md"))
_IDX = [os.environ.get("MTH_IDX") or "", os.path.join(HERE, "..", "skill_knowledge", "Inspiration Guide", "index.json"),
        r"E:\AI\Claude\gu\minimal\Inspiration Guide\index.json"]
Z_EYE = float(os.environ["P1E_Z_EYE"]) if os.environ.get("P1E_Z_EYE") else None
FPS = 30.0
TR = json.load(open(os.path.join(WORK, "transcript_ms.json"), encoding="utf-8"))["words"]
FT = json.load(open(os.path.join(WORK, "face_track.json"), encoding="utf-8"))["frames"]
IDX = json.load(open(next(p for p in _IDX if p and os.path.exists(p)), encoding="utf-8"))
CAT = {e["id"]: (e.get("cat") or "").split("-", 1)[-1].strip().upper() for e in IDX}
END_SPEECH = 100.3667
CTA_LEN = 2.5


def fr(sec):
    return int(round(sec * FPS))


def tstr(frame):
    return ("%.2f" % (frame / FPS)).replace(".", ",")


def dec(x, n=1):
    return (("%." + str(n) + "f") % x).replace(".", ",")


def words_in(f0, f1):
    a, b = f0 / FPS, f1 / FPS
    out = []
    for w in TR:
        m = (w["t0"] + w["t1"]) / 2000.0
        if a <= m < b:
            out.append(w["w"])
    return " ".join(out)


def chin_max(f0, f1, size):
    z = size / 100.0
    best = 0.0
    for k in range(f0, min(f1, len(FT))):
        e, c = FT[k]["eye_y"], FT[k]["chin_y"]
        # ban phong co P1E_Z_EYE: mat dua ve Y Z_EYE (p1e kep trong nguon nen gan dung) -> cam = Z_EYE + z*(c-e)
        best = max(best, (Z_EYE if (Z_EYE is not None and z > 1) else e) + z * (c - e))
    return best


def block_px(chu):
    """uoc luong cao khoi chu (px): dong dan 62 px, dong co nhan 106 px; lay khoi cao nhat."""
    best = 0
    for b in re.split(r"\s//\s", chu):
        h = 0
        for ln in re.split(r"\s/\s", b):
            h += 106 if "**" in ln else 62
        best = max(best, h)
    return best


# ------------------------------------------------------------------ bang dong
# (t0_giay, t1_giay, ma, co_khung, chu, ghi chu bo cuc them, chuyen dong them, asset, ly do, mau, loai)
# loai: A = A-roll, F = toan man hinh, C = the ket
ROWS = []


def A(t0, t1, ma, size, chu, extra_b, extra_m, asset, lydo, mau, **kw):
    ROWS.append(dict(t0=fr(t0), t1=fr(t1), ma=ma, size=size, chu=chu, eb=extra_b, em=extra_m, asset=asset, lydo=lydo,
                     mau=mau, kind="A", **kw))


def F(t0, t1, ma, chu, bocuc, chuyen, asset, lydo, mau, **kw):
    ROWS.append(dict(t0=fr(t0), t1=fr(t1), ma=ma, chu=chu, bocuc=bocuc, chuyen=chuyen, asset=asset, lydo=lydo, mau=mau,
                     kind="F", **kw))


exec(open(ROWS_F, encoding="utf-8").read())
# 16/12: rows.py dat A_STYLE cho look khac (vd toi Brooks); mac dinh = look kem/vang luot 2-3
A_STYLE = globals().get("A_STYLE", "chữ dẫn WARM_WHITE 400, cụm nhấn vàng chuyển sắc GOLD_HI → GOLD_LO nét 800 · chuyển sắc WARM_BLACK đáy khung từ Y 45%")

# ------------------------------------------------------------------ kiem tinh nhat quan
ROWS[0]["t0"] = 0
for r0, r1 in zip(ROWS, ROWS[1:]):
    assert r0["t1"] == r1["t0"], (r0["t1"], r1["t0"])
assert ROWS[-1]["kind"] == "C"
prev = None
issues = []
for r in ROWS:
    if r["kind"] == "A":
        if prev and prev["kind"] == "A" and prev["size"] == r["size"]:
            issues.append("hang xom cung co khung: %s-%s" % (tstr(prev["t0"]), tstr(r["t1"])))
    prev = r
    if r["kind"] == "F":
        pass
for i in issues:
    print("CANH BAO", i)

PRINT = "--dry" in sys.argv
out_rows = []
for n, r in enumerate(ROWS, 1):
    f0, f1 = r["t0"], r["t1"]
    r["n"] = n
    r["loi"] = words_in(f0, f1) if r["kind"] != "C" else "–"
    if r["kind"] == "A":
        c = chin_max(f0, f1, r["size"])
        h = block_px(r["chu"])
        top = c + 40
        r["chin"] = c
        if top + h <= 1680:
            zone = "khối chữ căn giữa dưới cằm + 40 px, dải Y %s–%s%% (ngực đã tối, không đè mặt)" % (
                dec(top / 19.2), dec((top + h) / 19.2))
            r["flag"] = ""
        else:
            top2 = 1680 - h
            ov = top + 0 - top2
            zone = ("khối chữ căn giữa, đáy ≤ Y 87,5%%: dải Y %s–87,5%% (cằm max + 40 px = Y %s%% không đủ chỗ cho khối %d px; "
                    "chồng cằm tối đa %d px chỉ lúc cằm cao nhất, cằm là chỉ báo số vì nguồn quay thấp)" % (
                        dec(top2 / 19.2), dec(top / 19.2), h, max(0, round(ov - 40))))
            r["flag"] = "chồng cằm"
        r["zone"] = zone
        mo = []
        bocuc = ("khung %d%% · cằm max Y %s%% (face_track, đo trong [t0, t1) ở đúng cỡ khung) · %s · " % (r["size"], dec(c / 19.2), zone)) + A_STYLE
        if r["eb"]:
            bocuc += " · " + r["eb"]
        # chuyen dong
        parts = []
        pr = ROWS[n - 2] if n > 1 else None
        if r.get("entry"):
            parts.append(r["entry"])
        elif pr is not None and pr["kind"] == "A":
            parts.append("vào: cắt nhảy đổi cỡ khung %d → %d%% (0 ms, Rule Book 4.1)" % (pr["size"], r["size"]))
        elif pr is not None:
            parts.append("vào: cắt từ cảnh toàn màn hình về A-roll khung %d%% (0 ms)" % r["size"])
        else:
            parts.append("vào: cắt")
        parts.append("từng từ: nhoè 8 → 0 px + mờ 0 → 1 trong 150 ms, sớm 67 ms")
        if r["em"]:
            parts.append(r["em"])
        if r.get("freeze"):
            parts.append(r["freeze"])
        parts.append("ra: thay tại chỗ / cắt ở điểm đổi cỡ khung (M02)")
        chuyen = "; ".join(parts)
    elif r["kind"] == "F":
        bocuc, chuyen = r["bocuc"], r["chuyen"]
        r["chin"] = None
    else:
        bocuc, chuyen = r["bocuc"], r["chuyen"]
    r["bocuc_full"], r["chuyen_full"] = bocuc, chuyen


def esc(s):
    return s.replace("|", "\\|")


# ------------------------------------------------------------------ thong ke
T = ROWS[-1]["t1"] / FPS
AROLL = {"HOOK", "BODY", "SPK"}
dA = sum((r["t1"] - r["t0"]) / FPS for r in ROWS if r["ma"] in AROLL)
dF = sum((r["t1"] - r["t0"]) / FPS for r in ROWS if r["ma"].startswith("FS"))
dC = sum((r["t1"] - r["t0"]) / FPS for r in ROWS if r["ma"] == "TRANS")
cnt = {}
for r in ROWS:
    cnt[r["ma"]] = cnt.get(r["ma"], 0) + 1
STAT = dict(T=T, N=len(ROWS), dA=dA, dF=dF, dC=dC, cnt=cnt)

# rời mặt dài nhất, A-roll cùng cỡ dài nhất
off = offmax = 0.0
for r in ROWS:
    d = (r["t1"] - r["t0"]) / FPS
    if r["ma"] in AROLL:
        off = 0
    else:
        off += d
        offmax = max(offmax, off)
STAT["offmax"] = offmax
longest = max((r["t1"] - r["t0"]) / FPS for r in ROWS if r["ma"] in AROLL)
STAT["longest_a"] = longest

for r in ROWS:
    r.setdefault("chin", None)
# ---- dung hinh: doc tu cutplan, ghep cap A+B lien nhau, gan vao dong chua no
CP = json.load(open(os.path.join(WORK, ".tmp", "cutplan.json"), encoding="utf-8"))
fz = []
for s in CP["segments"]:
    if s.get("freeze"):
        a, n = s["out_f"], s["n"]
        if fz and fz[-1][1] == a:
            fz[-1][1] = a + n
        else:
            fz.append([a, a + n])
FZL = []
for i, (a, b) in enumerate(fz, 1):
    row = next(r for r in ROWS if r["t0"] <= a < r["t1"])
    if row["kind"] == "F":
        where = "nằm dưới cảnh toàn màn hình dòng %d (%s)" % (row["n"], row["ma"])
    else:
        nxt = ROWS[row["n"]]   # dong ke tiep (ROWS 0-based, n 1-based)
        if b >= row["t1"] - 1:
            if nxt["kind"] == "F":
                where = "cuối dòng %d (A-roll %d%%), ngay ranh giới vào cảnh toàn màn hình dòng %d" % (row["n"], row["size"], nxt["n"])
            else:
                where = "cuối dòng %d (A-roll %d%%), ngay điểm đổi cỡ khung %d → %d%% sang dòng %d" % (row["n"], row["size"], row["size"], nxt["size"], nxt["n"])
        else:
            where = "GIỮA dòng %d (CẦN SỬA)" % row["n"]
    FZL.append("(%d) %s–%s s (%d ms): %s" % (i, dec(a / FPS, 2), dec(b / FPS, 2), round((b - a) / FPS * 1000), where))
    row.setdefault("fzn", []).append(i)
STAT["freezes"] = FZL
FLAGS = ", ".join(str(r["n"]) for r in ROWS if r.get("flag"))
SHORT = ", ".join("%d (%s s)" % (r["n"], dec((r["t1"] - r["t0"]) / FPS, 2)) for r in ROWS
                  if r["ma"] in AROLL and (r["t1"] - r["t0"]) / FPS < 1.2)
STAT["flags"], STAT["short"] = FLAGS, SHORT
head = open(HEAD_F, encoding="utf-8").read()
for k, v in [("{FLAGS}", FLAGS), ("{SHORT}", SHORT), ("{FREEZES}", "; ".join(FZL)),("{T}", dec(T, 2)), ("{N}", str(STAT["N"])), ("{PA}", dec(100 * dA / T)), ("{DA}", dec(dA, 2)),
             ("{PF}", dec(100 * dF / T)), ("{DF}", dec(dF, 2)), ("{PC}", dec(100 * dC / T)), ("{DC}", dec(dC, 2)),
             ("{OFFMAX}", dec(offmax, 2)), ("{LONGA}", dec(longest, 2)),
             ("{CNT}", " · ".join("%s %d" % (k, cnt[k]) for k in sorted(cnt)))]:
    head = head.replace(k, v)

lines = [head.rstrip("\n"), "", "## Bảng cảnh", "",
         "| # | t0 | t1 | Người | Lời | Mã | Chữ | Bố cục | Chuyển động | Asset | Lý do | Mẫu | Duyệt |",
         "|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
for r in ROWS:
    mau = r["mau"]
    for m in re.findall(r"P\d{2}-A\d{2}", mau):
        assert CAT.get(m) == r["ma"], (r["n"], m, CAT.get(m), r["ma"])
    lines.append("| %02d | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | [ ] |" % (
        r["n"], tstr(r["t0"]), tstr(r["t1"]), "long" if r["kind"] != "C" else "–", esc(r["loi"]), r["ma"], esc(r["chu"]),
        esc(r["bocuc_full"]), esc(r["chuyen_full"]), esc(r["asset"]), esc(r["lydo"]), mau))
txt = "\n".join(lines) + "\n"
if PRINT:
    for r in ROWS:
        print(r["n"], tstr(r["t0"]), tstr(r["t1"]), r["ma"], r.get("size", ""), "chin=%s" % (dec(r["chin"] / 19.2) if r["chin"] else "-"),
              r.get("flag", ""), "|", r["loi"])
    print(STAT)
else:
    out = os.path.join(WORK, "planning_document.md")
    with open(out, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(txt)
    print("ghi", out, len(txt), "byte;", STAT)
