# -*- coding: utf-8 -*-
"""P3 luot 2 - sinh plan.json cho Remotion TU ban ke hoach da lap (work/planning_document.md), KHONG go lai chu.
Chep tu luot1/work/p3/build_plan_json.py (v5), sua toi thieu cho luot 2 (30/11/2026, Sonnet):
  - duong dan mac dinh: work/p3/plan.json; font Be Vietnam Pro (--fontdir, 2 file 400/800, nhan = 800);
  - key() giu chu cai tieng Viet (ban cu bo moi ky tu ngoai a-z => 'dung' va 'ngay' trung khoa);
  - ALIAS cho tieng Viet ("%", "28–30"); bo phan rieng luot 1 (m1 nhan chat, v5_rows.json, ALIAS tieng Anh);
  - footage tro toi luot2/.
Doc: planning_document.md (bang 13 cot, check-mth-p2.FORMAT.md), look.md (4 token + L12), transcript_ms.json.
Ghi: <out> + plan_words.txt (soat).

Quy uoc (giu nhu luot 1):
- Canh: from = round(t0*30), het = round(t1*30).
- Chu: khoi ` // `, dong ` / `, nhan `**...**`; dau cau ngay sau `**` dinh vao cum nhan.
- Moc tu (S01): khung vao = round((t0_ms - 67)/1000*30), t0_ms lay tu transcript bang do tuan tu trong [t0-0,4 s; t1+0,4 s].
  Tu khong do duoc thi lay moc cua tu noi ke tiep va ghi vao plan_words.txt de soat.
- Khoi 1 hien tu dau canh; khoi k > 1 hien tu khung vao cua tu dau khoi, thay tai cho khoi truoc.
- Be ngang w100 = px o co 100 (Be Vietnam Pro, lead net 400, nhan net 800, tracking -0,03 em) de Remotion co co cho <= 864 px.
"""
import argparse
import json
import os
import re
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import p3_font as F  # noqa: E402

FPS = 30
LEAD_MS = 67
ACCENT_WEIGHT = 800

ap = argparse.ArgumentParser()
# 30/12: mặc định theo MTH_JOB; font lấy trong skill; đầu ra vào job (trước đây ghi vào scripts/ của skill, font trỏ ổ E: của PC)
ap.add_argument("--job", default=os.environ.get("MTH_JOB"))
ap.add_argument("--fontdir", default=os.path.join(HERE, "..", "remotion", "public", "fonts"))
ap.add_argument("--out", default=None)
a = ap.parse_args()
if not a.job:
    sys.exit("LOI: thieu --job (hoac MTH_JOB)")
a.out = a.out or os.path.join(a.job, "work", "p3", "plan.json")
F.FONT_DIR = a.fontdir
WORK = os.path.join(a.job, "work")


def nfc(s):
    return unicodedata.normalize("NFC", s or "")


def split_row(line):
    s = line.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|"):
        s = s[:-1]
    return [p.replace("\\|", "|").strip() for p in re.split(r"(?<!\\)\|", s)]


def parse_plan(path):
    lines = open(path, encoding="utf-8").read().splitlines()
    hdr = None
    for i, ln in enumerate(lines):
        if ln.strip().startswith("|") and "Mã" in ln and "Duyệt" in ln:
            hdr = i
            break
    if hdr is None:
        raise SystemExit("không thấy bảng cảnh")
    cols = split_row(lines[hdr])
    rows = []
    for ln in lines[hdr + 1:]:
        st = ln.strip()
        if not st.startswith("|"):
            if rows:
                break
            continue
        cells = split_row(st)
        if all(re.fullmatch(r":?-{2,}:?", c or "---") for c in cells):
            continue
        rows.append({cols[j]: nfc(cells[j]) for j in range(len(cols))})
    return rows


def sec(s):
    return float(s.replace(",", "."))


# ---------- token mau (look.md) ----------
look_txt = open(os.path.join(WORK, "look.md"), encoding="utf-8").read()
TOK = {}
for name in ("ACCENT_BRIGHT", "ACCENT_DARK", "WARM_WHITE", "WARM_BLACK"):
    m = re.search(name + r"[^#\n]{0,40}(#[0-9A-Fa-f]{6})\b", look_txt)
    if not m:
        raise SystemExit("look.md thiếu " + name)
    TOK[name] = m.group(1).upper()
L12 = {}
for _ln in look_txt.splitlines():          # mau phu L12 (kem, vang) cho Remotion
    if "L12" in _ln:
        # 1/12 (luot 3): them NAVY_INK (chu tren kem lay tu ao nguoi noi) — tuy chon
        L12.update({k: v.upper() for k, v in re.findall(r"\b(CREAM|CREAM_SHADE|GOLD_HI|GOLD_LO|NAVY_INK)\s+(#[0-9A-Fa-f]{6})\b", _ln)})

# ---------- transcript ----------
TR = json.load(open(os.path.join(WORK, "transcript_ms.json"), encoding="utf-8"))
TW = TR["words"]


def key(w):
    """khoa so tu: thuong, bo dau cau, GIU chu cai tieng Viet (cung cach wkey cua check-mth-p2)."""
    return re.sub(r"[^\w]", "", nfc(w).lower().replace("’", "").replace("'", ""))


# tu viet khac loi noi -> khoa tu noi (chi de lay MOC, chu hien giu nguyen ban ke hoach)
ALIAS = {
    "%": ["phần"], "2830": ["28"],
}


def cands(dw):
    k = key(dw)
    out = list(ALIAS.get(dw, [])) + list(ALIAS.get(k, []))
    if k:
        out.append(k)
    return out


def word_frame(t0_ms):
    return int(round((t0_ms - LEAD_MS) / 1000.0 * FPS))


rows = parse_plan(os.path.join(WORK, "planning_document.md"))
report = []
scenes = []
for idx, r in enumerate(rows):
    lb = r["#"].strip()
    n = idx + 1
    t0, t1 = sec(r["t0"]), sec(r["t1"])
    f0, f1 = int(round(t0 * FPS)), int(round(t1 * FPS))
    code = r["Mã"].strip().strip("`").upper()
    bocuc, chuyen = r["Bố cục"], r["Chuyển động"]
    m = re.search(r"khung\s*(1[012]0)\s*%", bocuc, re.I)
    punch = int(m.group(1)) / 100.0 if m else None
    # transitionIn: T03 (nhoe hai dau) = 'blur2'; T02 (nhoe -> net ca khung) = 'blur'; con lai = cat
    if re.search(r"chuyển cảnh:\s*nhoè hai đầu|\(T03", chuyen):
        trans = "blur2"
    elif re.search(r"\(T02\)|T02,|nhoè → nét cả khung|khung 0 của hook", chuyen) and n > 1:
        trans = "blur"
    else:
        trans = "cut"
    soft_zoom = bool(re.search(r"thu (cả khung )?108 → 100%", chuyen))
    # cua so tu cua canh
    win = [w for w in TW if t0 - 0.4 <= w["t0"] / 1000.0 < t1 + 0.4]
    ptr = 0
    chu = r["Chữ"].strip()
    blocks = []
    if chu not in ("", "–", "-"):
        for bi, btxt in enumerate(re.split(r"\s//\s", chu)):
            lines = []
            for ltxt in re.split(r"\s/\s", btxt):
                # tach cum nhan; dau cau ngay sau ** dinh vao cum truoc
                parts = re.split(r"(\*\*.+?\*\*)", ltxt)
                segs = []
                for p in parts:
                    if not p:
                        continue
                    if p.startswith("**"):
                        segs.append({"role": "accent", "text": p[2:-2].strip()})
                    else:
                        t = p
                        lead_p = re.match(r"^([^\w\s]+)", t)
                        if lead_p and segs:
                            segs[-1]["text"] += lead_p.group(1)
                            t = t[len(lead_p.group(1)):]
                        t = t.strip()
                        if t:
                            segs.append({"role": "lead", "text": t})
                for s in segs:
                    words = []
                    for dw in s["text"].split():
                        cs = cands(dw)
                        hit = None
                        for j in range(ptr, min(len(win), ptr + 8)):
                            wk = key(win[j]["w"])
                            if wk in cs or (len(wk) >= 4 and any(c.startswith(wk) or wk.startswith(c) for c in cs if len(c) >= 4)):
                                hit = j
                                break
                        if hit is None:
                            j = min(ptr, len(win) - 1)
                            tms = win[j]["t0"] if win else int(t0 * 1000)
                            report.append("dòng %s: '%s' không dò được → mốc '%s' %d ms" % (lb, dw, win[j]["w"] if win else "-", tms))
                        else:
                            tms = win[hit]["t0"]
                            ptr = hit + 1
                        f = min(max(word_frame(tms), f0), f1 - 1)
                        words.append({"t": dw, "f": f, "ms": tms})
                    s["words"] = words
                    wt = ACCENT_WEIGHT if s["role"] == "accent" else 400
                    s["w100"] = round(F.width_px(s["text"], wt, 100.0), 1)
                    del s["text"]
                lines.append({"segs": segs})
            first = lines[0]["segs"][0]["words"][0]["f"] if lines and lines[0]["segs"] else f0
            blocks.append({"from": f0 if bi == 0 else first, "lines": lines})
        if r["Người"].strip() in ("–", "-", ""):
            # canh khong co loi (the ket): khong co moc tu -> khoi k vao sau k*600 ms (18 khung), tu cach nhau 3 khung
            report.append("dòng %s: cảnh không có lời → khối vào sau 600 ms mỗi khối, từ cách nhau 3 khung (theo cột Chuyển động)" % lb)
            for bi, b in enumerate(blocks):
                k = 0
                for ln in b["lines"]:
                    for sg in ln["segs"]:
                        for w in sg["words"]:
                            w["f"] = min(f0 + bi * 18 + k * 3, f1 - 1)
                            w["ms"] = None
                            k += 1
                b["from"] = f0 + bi * 18
        for i, b in enumerate(blocks):
            b["to"] = blocks[i + 1]["from"] if i + 1 < len(blocks) else f1
        if blocks and "GIỮ nguyên tới hết cảnh" in bocuc:
            blocks[0]["to"] = f1
    # the ten: the ten "Ten / chuc danh"
    card = None
    m = re.search(r"thẻ tên\s*\"([^\"/]+?)\s*/\s*([^\"]+?)\"", bocuc)
    if m:
        card = {"name": m.group(1).strip(), "title": m.group(2).strip()}
    # chu sau chu the: chu "x" ... sau chu the (luot 2 khong dung)
    ghost = None
    if "sau chủ thể" in bocuc:
        m = re.search(r"chữ\s*\"([^\"]+)\"", bocuc)
        if m:
            g = m.group(1)
            hit = next((w for w in win if key(w["w"]) == key(g)), None)
            ghost = {"t": g, "f": word_frame(hit["t0"]) if hit else f0, "ms": hit["t0"] if hit else None}
    assets = []
    for m in re.finditer(r"\b(A\d{2})\s*·\s*([^·|]+?)(?:\s*·|$)", r["Asset"]):
        assets.append({"id": m.group(1), "desc": m.group(2).strip()})
    labels = re.findall(r"\"([^\"]+)\"\s*·\s*\"([^\"]+)\"\s*·\s*\"([^\"]+)\"", bocuc)
    # dung hinh nam trong canh nay (de P3 biet): "dừng hình a–b s"
    freezes = re.findall(r"dừng hình\s*([\d,]+)–([\d,]+)\s*s", chuyen)
    scenes.append({
        "n": n, "row": lb, "id": "s" + lb, "code": code, "t0": t0, "t1": t1, "from": f0, "dur": f1 - f0,
        "speaker": r["Người"].strip() if r["Người"].strip() not in ("–", "-", "") else None,
        "punch": punch, "dark": (code.startswith("FS") or code == "TRANS") and "nền sáng" not in bocuc,
        "behind": "sau chủ thể" in bocuc, "transitionIn": trans, "softZoom": soft_zoom,
        "kind": "cta" if (code == "TRANS" and re.search(r"\bCTA\b", bocuc)) else None,
        "card": card, "ghost": ghost, "assets": assets, "labels": list(labels[0]) if labels else None,
        "motif": sorted(set(re.findall(r"mô-típ:(M\d)", bocuc + " " + chuyen))),
        "freezes": [[float(x.replace(",", ".")), float(y.replace(",", "."))] for x, y in freezes],
        "reason": r["Lý do"], "mau": r["Mẫu"], "blocks": blocks,
        # loi noi trong canh (ke ca tu khong len chu) -> moc cho dong tac do hoa ("28", "900", "hoac"...)
        "spoken": [{"w": key(w["w"]), "f": word_frame(w["t0"])} for w in TW if t0 - 0.05 <= w["t0"] / 1000.0 < t1],
    })

total = scenes[-1]["from"] + scenes[-1]["dur"]
plan = {
    "generated_from": "work/planning_document.md (P2 lượt 2, 30/11/2026) qua work/p3/build_plan_json.py",
    "fps": FPS, "width": 1080, "height": 1920, "total": total,
    "look": {"ACCENT_BRIGHT": TOK["ACCENT_BRIGHT"], "ACCENT_DARK": TOK["ACCENT_DARK"], "l12": L12},
    "font": {"body": "Be Vietnam Pro 400", "accent": "Be Vietnam Pro 800", "files": ["be-vietnam-pro-400.ttf", "be-vietnam-pro-800.ttf"]},
    # 1/12 (luot 3): thu muc footage trong remotion/public = MTH_LUOT (mac dinh luot2) — truoc day gan cung luot2/
    "footage": {k: "%s/%s" % (os.environ.get("MTH_LUOT", "luot2"), v) for k, v in
                (("1", "preprocessed_9x16.mp4"), ("1.1", "preprocessed_9x16_z110.mp4"), ("1.2", "preprocessed_9x16_z120.mp4"))},
    "scenes": scenes,
}
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
with open(a.out, "w", encoding="utf-8") as fh:
    json.dump(plan, fh, ensure_ascii=False, indent=1)
# bang soat: tung dong chu + khung vao
with open(os.path.join(os.path.dirname(os.path.abspath(a.out)), "plan_words.txt"), "w", encoding="utf-8") as fh:
    for s in scenes:
        fh.write("%s %s %d–%d (%d khung) punch=%s trans=%s%s\n" % (
            s["id"], s["code"], s["from"], s["from"] + s["dur"], s["dur"], s["punch"], s["transitionIn"],
            " CARD " + s["card"]["name"] if s["card"] else ""))
        for bi, b in enumerate(s["blocks"]):
            fh.write("  khối %d [%d–%d]\n" % (bi + 1, b["from"], b["to"]))
            for ln in b["lines"]:
                fh.write("    " + " | ".join("%s:%s" % (sg["role"][0], " ".join("%s@%d" % (w["t"], w["f"]) for w in sg["words"])) for sg in ln["segs"]) + "\n")
        if s["ghost"]:
            fh.write("  ghost %s@%d\n" % (s["ghost"]["t"], s["ghost"]["f"]))
    fh.write("\n".join(report) + "\n")
print("plan.json: %d cảnh, %d khung (%.2f s) → %s" % (len(scenes), total, total / FPS, a.out))
print("từ không dò được: %d" % len(report))
for x in report:
    print("  " + x)
