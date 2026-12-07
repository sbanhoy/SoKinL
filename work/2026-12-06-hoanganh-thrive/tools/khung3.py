#!/usr/bin/env python3
"""Trich khung theo CUA SO LOI NOI, khong quet ca video.

Y tuong cua task: tac gia noi ten mau dung luc ma hex hien len man hinh, nen
chi can cat khung quanh cac tu chi mau.

  python3 tools/khung3.py <id>          # mot video
  python3 tools/khung3.py --tat-ca      # moi id trong ids.txt

Voi moi tu chi mau (khop mo, chuan hoa bo dau) trong loi2/<id>.json:
  cua so [t - 1.5, t + 4.0], gop cac cua so chong nhau, roi cat 4 khung/giay
  vao khung2/<id>/ voi ten mang thoi diem: t012.50.png

Video khong co tu chi mau nao -> du phong: cat 2 khung/giay toan video
(khong bo khung trung, vi the mau chi hien 1-2 giay).

Chay lai duoc: khung2/<id>/ da co du khung thi bo qua.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VID = os.path.join(ROOT, "video")
LOI2 = os.path.join(ROOT, "loi2")
KHUNG2 = os.path.join(ROOT, "khung2")
FPS_CUA_SO = 4
FPS_DU_PHONG = 2
TRUOC = 1.5
SAU = 4.0

# tu chi mau (chuan hoa bo dau, chu thuong). Khop theo ranh gioi tu.
MAU_CU_THE = [
    "den", "than", "xanh", "la", "duong", "lam", "do", "cam", "vang",
    "trang", "kem", "tim", "hong", "nau", "xam", "bac", "mint", "neon",
    "pastel", "scarlet", "bi ngo", "reu", "ngoc", "san ho", "ho phach",
    "tuoi", "dam", "nhat",
]
# tu dan huong (khong phai ten mau nhung hay dung ngay luc hien bang mau)
MAU_CHUNG = ["mau", "nhan", "tong", "bo mau", "bang mau", "phoi", "hex", "ma mau"]

# whisper hay nghe sai -> mo rong bang bien the khong dau
BIEN_THE = {
    "cam": ["cam", "căm", "càm", "com", "cơm"],
    "den": ["den", "đen", "đèn", "dèn"],
    "do": ["do", "đỏ", "đô", "đó"],
    "tim": ["tim", "tím", "tiêm"],
    "hong": ["hong", "hồng", "hòng"],
    "kem": ["kem", "kèm", "kém"],
    "xam": ["xam", "xám", "sám"],
    "vang": ["vang", "vàng", "dàng"],
    "trang": ["trang", "trắng", "chắng"],
    "nau": ["nau", "nâu", "nấu"],
    "bac": ["bac", "bạc", "bạch"],
    "xanh": ["xanh", "sanh", "xanh"],
    "lam": ["lam", "làm", "lăm"],
    "la": ["la", "lá", "lạ"],
}


def bo_dau(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = s.replace("đ", "d").replace("Đ", "D")
    return s.lower()


def chuan_tu(t):
    return re.sub(r"[^\w\s]", "", bo_dau(t)).strip()


def doc_loi(vid):
    p = os.path.join(LOI2, vid + ".json")
    if not os.path.exists(p):
        return []
    d = json.load(open(p, encoding="utf-8"))
    tu = []
    for s in d.get("segments") or []:
        for w in s.get("tu") or []:
            tu.append({"t": w["t"], "s": w["s"], "e": w["e"],
                       "cau": s.get("cau", "")})
    return tu


def la_tu_mau(chuan):
    if not chuan:
        return None
    for c in MAU_CU_THE:
        if " " in c:
            continue
        if chuan == c:
            # "la"/"do"/"cam"/"than" mot minh de bi nham voi tu thuong
            if c in ("la", "do", "than", "dam", "nhat", "tuoi", "bac"):
                return "yeu"
            return "manh"
    return None


def la_tu_chung(chuan):
    for c in MAU_CHUNG:
        if chuan == c or (len(c) > 3 and chuan.startswith(c)):
            return True
    return False


def moc_mau(tu):
    """Tra ve list (giay, tu, loai) cua cac moc noi mau."""
    moc = []
    n = len(tu)
    for i, w in enumerate(tu):
        c = chuan_tu(w["t"])
        loai = la_tu_mau(c)
        if loai:
            moc.append((w["s"], w["t"].strip(), loai, w.get("cau", "")))
            continue
        if la_tu_chung(c):
            moc.append((w["s"], w["t"].strip(), "chung", w.get("cau", "")))
            continue
        # cum 2 tu: "xanh la", "den than", "bi ngo", "san ho"
        if i + 1 < n:
            c2 = c + " " + chuan_tu(tu[i + 1]["t"])
            for cc in MAU_CU_THE:
                if " " in cc and c2 == cc:
                    moc.append((w["s"], w["t"].strip() + " " + tu[i + 1]["t"].strip(),
                                "manh", w.get("cau", "")))
                    break
            c3 = c + " " + chuan_tu(tu[i + 1]["t"])
            for cc in MAU_CHUNG:
                if " " in cc and c3 == cc:
                    moc.append((w["s"], w["t"].strip() + " " + tu[i + 1]["t"].strip(),
                                "chung", w.get("cau", "")))
                    break
    return moc


def gop_cua_so(moc):
    if not moc:
        return []
    kh = sorted((max(0.0, t - TRUOC), t + SAU) for t, _, _, _ in moc)
    ra = [list(kh[0])]
    for a, b in kh[1:]:
        if a <= ra[-1][1] + 0.6:      # cua so sat nhau thi gop
            ra[-1][1] = max(ra[-1][1], b)
        else:
            ra.append([a, b])
    return [(round(a, 2), round(b, 2)) for a, b in ra]


def cat_khung(vid, cua_so, fps):
    out = os.path.join(KHUNG2, vid)
    os.makedirs(out, exist_ok=True)
    mp4 = os.path.join(VID, vid + ".mp4")
    tmp = tempfile.mkdtemp(prefix="k3-", dir="/tmp/hathanh")
    try:
        so = 0
        for i, (a, b) in enumerate(cua_so):
            dai = max(0.25, b - a)
            r = subprocess.run(
                ["ffmpeg", "-v", "error", "-nostdin", "-y", "-ss", "%.3f" % a,
                 "-t", "%.3f" % dai, "-i", mp4,
                 "-vf", "fps=%d" % fps, os.path.join(tmp, "f%05d.png")],
                capture_output=True, text=True)
            fs = sorted(f for f in os.listdir(tmp) if f.endswith(".png"))
            for j, f in enumerate(fs):
                giay = a + j / float(fps)
                ten = "t%07.2f.png" % giay
                os.replace(os.path.join(tmp, f), os.path.join(out, ten))
                so += 1
            if r.returncode != 0 and not fs:
                sys.stderr.write("ffmpeg hong cua so %s: %s\n"
                                 % (vid, (r.stderr or "")[-120:]))
        return so
    finally:
        for f in os.listdir(tmp):
            os.unlink(os.path.join(tmp, f))
        os.rmdir(tmp)


def xu_ly(vid):
    out = os.path.join(KHUNG2, vid)
    if os.path.isdir(out):
        da = len([f for f in os.listdir(out) if f.endswith(".png")])
        if da > 0:
            return "co roi (%d khung)" % da, None
    tu = doc_loi(vid)
    moc = moc_mau(tu) if tu else []
    cua_so = gop_cua_so(moc)
    if cua_so:
        n = cat_khung(vid, cua_so, FPS_CUA_SO)
        return "theo cua so: %d cua so / %d khung" % (len(cua_so), n), moc
    # du phong: toan video 2 fps
    dai = 0.0
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", os.path.join(VID, vid + ".mp4")],
                       capture_output=True, text=True)
    try:
        dai = float(r.stdout.strip())
    except ValueError:
        pass
    if dai <= 0:
        return "khong doc duoc thoi luong", None
    n = cat_khung(vid, [(0.0, dai)], FPS_DU_PHONG)
    return "du phong 2fps toan video: %d khung" % n, moc


def main():
    os.makedirs("/tmp/hathanh", exist_ok=True)
    os.makedirs(KHUNG2, exist_ok=True)
    args = sys.argv[1:]
    if args and args[0] == "--tat-ca":
        ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt"),
                                       encoding="utf-8") if l.strip()]
    else:
        ids = args
    moc_all = {}
    for i, vid in enumerate(ids, 1):
        msg, moc = xu_ly(vid)
        if moc is not None:
            moc_all[vid] = [{"t": t, "tu": w, "loai": loai, "cau": cau}
                            for t, w, loai, cau in moc]
        print("[%d/%d] %s: %s" % (i, len(ids), vid, msg), flush=True)
    if moc_all:
        p = os.path.join(ROOT, "moc-mau.json")
        cu = {}
        if os.path.exists(p):
            try:
                cu = json.load(open(p, encoding="utf-8"))
            except json.JSONDecodeError:
                cu = {}
        cu.update(moc_all)
        json.dump(cu, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("xong khung3", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
