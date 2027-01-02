#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-mth-p3.py — bộ kiểm pha P3 (bản hình dựng bằng Remotion), việc minimal talking-head.

Viết 17/11/2026 (Opus 5.5) theo KHUNG-OPUS.md mục 5.0.7 + Rule Book mục 8, TRƯỚC khi làm P3.
Người dựng (kể cả Opus trong vai dựng) KHÔNG sửa ngưỡng để cho qua; thấy bộ kiểm sai thì báo điều phối.
Sửa 24/11 (agent QA, đề bài qa_brief_24-11.md; bản cũ check-mth-p3.v1.py): KH2 nhận chữ trong ngoặc kép ở Bố cục
của đúng dòng · Q08 đếm dòng theo dải Y · grab() xin ≤ 50 khung mỗi lần gọi ffmpeg (trước đây 200 → Q24 0 khung).

Cách gọi:
  python check-mth-p3.py --job <thư mục lượt> [--video <bản hình.mp4>] [--bare <bản nền không chữ.mp4>]
         [--src <remotion/src>] [--entry <file component>] [--dur-min 35 --dur-max 60] [--save-frames <thư mục>]
In: PASS|FAIL <mã> <điều kiểm> | <số đo>   (INFO chỉ để xem); dòng cuối TỔNG x/y; exit 0 chỉ khi đủ.
Chạy được trên PC (PyAV + imageio-ffmpeg, không cần ffprobe) và Mac (ffprobe + ffmpeg). Cần numpy.

Mục kiểm (33 mục MÁY, tính vào TỔNG):
  KH1 số cảnh manifest = số dòng bản kế hoạch (không thêm, không bớt), cùng mã, mốc lệch ≤ 1 khung, nối liền
  KH2 chữ trong manifest trùng TỪNG KÝ TỰ với cột Chữ (bỏ `**`, ` / `, ` // `, ngoặc kép bọc dòng)
  Q01–Q22, Q24–Q29, Q33 theo Rule Book mục 8 (cột "Máy"; Q22, Q27 là phần máy của mục "Máy + Mắt")
  Q34m phần MÁY của Q34 (thẻ CTA cuối: TRANS kind 'cta', 2,0–3,0 s, nền tối, chữ trên Y 76 %)
  Q35 thẻ trống (02/01/2027): cảnh toàn màn hình và thẻ CTA không có khung thẻ đứng trống > 0,6 s (the_trong.py, cần cv2).
      Đã soi bằng mắt và chấp nhận thì khai --q35-ok "s13:<lý do>;s17:<lý do>"; khai không lý do thì vẫn FAIL.
Phần MẮT (Q22, Q23, Q27, Q30, Q31, Q32, Q34): chỉ in INFO danh sách khung cần soi (giây + lý do), KHÔNG cho PASS.
12 khung chọn theo Rule Book mục 8 (0,2 s · 0,6 s · đổi người nói · cảnh toàn màn hình · khung chọn / chữ sau
chủ thể · 2 màn chữ dày nhất · khung cuối), thiếu thì bù khung giữa cảnh A-roll; trích theo CHỈ SỐ khung.

Đọc (đường dẫn tính từ --job):
  work/remotion/scene_manifest.json   xuất bằng gu-kit export-manifest.mjs (--manifest để đổi)
  work/planning_document.md           bảng cảnh 13 cột, định dạng check-mth-p2.FORMAT.md
  work/transcript_ms.json             từ + mốc ms (P1): Q07, Q19, Q20, Q28, 12 khung
  work/look.md                        4 token: dòng có TÊN token + mã hex, vd "- ACCENT_BRIGHT: #E8611E".
                                      Không có thì lấy dòng "THE LOOK: ACCENT_BRIGHT #… · …" đầu bản kế hoạch.
                                      Chỉ có ACCENT_* thì tự suy WARM_* (trắng/đen pha 6 %, như tokens.ts).
                                      Màu phụ L12 (nếu dùng): một dòng có "L12" + mã hex.
  work/visual_render_1080p.vN.mp4     bản hình, lấy N lớn nhất (--video)
  <bản hình bỏ .mp4>.bare.mp4         CÙNG composition dựng với inputProps {"guBare": true} (chữ trong suốt,
                                      mọi thứ khác giữ nguyên) → Q24 lấy mẫu nền sau chữ (--bare)
  work/preprocessed_9x16.mp4          footage P1 (A-roll lấy cùng mốc: startFrom = from) → Q13 trừ màu có sẵn trong cảnh
  work/face_track.json                (tuỳ) trường "shot" từng khung → Q15 tính cắt máy trong nguồn; "chin_y" → gợi ý Q23
  SOURCES.md hoặc work/SOURCES.md     Q28 (con số), Q29 (asset)
  work/assets/**                      Q29: mọi file ảnh/clip ở đây phải có dòng SOURCES.md (tên file + ≥ 3 trường + ngày)
  work/remotion/src  (--src)          Q12 (+ Q25): liệt kê mã màu trong các file NỐI TỚI composition
                                      (Root.tsx → <Composition id=… component={X}> → import của X → các import tương đối).
                                      Bỏ qua file tên tokens.ts (nguồn token, đóng băng), chú thích, và giá trị thuộc
                                      tính mask / WebkitMaskImage (mặt nạ chỉ dùng alpha). Tên màu CSS ('white'…) không quét.
Q13 "gần màu nhấn" = cách token ≤ 48 (RGB) VÀ cùng họ (sắc độ ±20°, bão hoà ≥ ½ token); chỉ tính điểm ảnh khác
  footage cùng mốc (đồ hoạ tự vẽ), footage căn theo punch (không có punch thì thử 1 / 1,1 / 1,2, tâm 50 %/30 %).

Trường manifest dùng. Bản gu-kit 17/11 CHƯA xuất các trường đánh dấu (*) → mục đó FAIL "manifest thiếu trường …":
  scenes[]: id, code, kind, from, durationInFrames, dark, behindSubject, transitionIn, reason
            punch (*)  cỡ khung A-roll 1 / 1.1 / 1.2 (cùng số đưa vào <ARoll punch>) → Q15 BẮT BUỘC; Q13 dùng để căn footage
  text_layers[]: id "<cảnh>/<lớp>", scene, role, text, box{x,y,w,h}, fontSize, fontFamily, fontWeight, fontStyle,
            color "#RRGGBB[@độ rõ]", inFrame, inMs, words[{w,inFrame,inMs}], bleed, behindSubject, outline, missingGlyphs
            upper (tuỳ) chữ HOA bằng CSS → Q33 tính là giọng riêng; outFrame (tuỳ) lúc khối bị thay
  graphics[] (tuỳ) {scene, kind, box}: có kind chứa "bar" thì Q06 lấy mép trái thẻ tên từ đây; không thì đo vạch
            màu nhấn trên khung bản hình (vạch dọc bên trái chữ thẻ tên).
Quy ước đọc: A-roll = HOOK BODY SPK; B-roll+ảnh = BR1–BR4 IMG1 IMG2; toàn màn hình = FS1–FS4; TRANS = khác.
  transitionIn: 'cut' (T01) và 'blur' (T02: vào mềm ngay sau điểm cắt) tính là CẮT CỨNG; 'blur2' (T03), 'shape' (T05)
  là chuyển cảnh có hiệu ứng (Q17, Q18).
  Thẻ tên = lớp role "name"/"role"; một lần hiện = các cảnh LIỀN NHAU cùng tên.
  Khối chữ = các lớp cùng tiền tố id trước "-lead|-accent|-call<số>" (SpeechBlock, CtaCard); lớp khác là 1 khối riêng.
  Thứ tự lớp trong cảnh khi so chữ: inFrame, rồi y, rồi x. Lớp thẻ tên không có trong cột Chữ thì tên/chức danh
  phải có nguyên văn trong cột Chữ hoặc Bố cục của dòng đó. Lớp khác không có trong cột Chữ (nhãn đồ hoạ, chữ sau
  chủ thể) chỉ được khi chữ của nó = một chuỗi trong ngoặc kép ở Bố cục CỦA DÒNG ĐÓ (hoặc một dòng ' / ' của chuỗi).
  Số dòng của khối (Q08) = số dải Y: các lớp chồng nhau theo Y ≥ ½ chiều cao lớp thấp hơn là một dòng.
Lưu ý gu-kit: ở chế độ manifest, GuScene đóng băng ở KHUNG CUỐI cảnh, nên khối chữ bị thay giữa cảnh (` // `)
  mà bọc trong <Sequence> riêng sẽ KHÔNG được ghi vào manifest → KH2 báo thiếu chữ (lỗi thật của manifest).
"""
import argparse
import glob
import json
import math
import os
import re
import shutil
import statistics
import subprocess
import sys
import unicodedata

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ap = argparse.ArgumentParser(description="check-mth-p3: bộ kiểm pha P3 (bản hình)")
ap.add_argument("--job", required=True, help="thư mục lượt (có work/)")
ap.add_argument("--manifest", default=None, help="mặc định work/remotion/scene_manifest.json")
ap.add_argument("--video", default=None, help="bản hình; mặc định work/visual_render_1080p.vN.mp4 có N lớn nhất")
ap.add_argument("--bare", default=None, help="bản nền không chữ (guBare); mặc định <bản hình>.bare.mp4")
ap.add_argument("--footage", default=None, help="mặc định work/preprocessed_9x16.mp4")
ap.add_argument("--q35-ok", default="", help="cảnh có thẻ trống đã soi và chấp nhận: 's13:lý do;s17:lý do'")
ap.add_argument("--src", default=None, help="thư mục src của dự án Remotion; mặc định work/remotion/src")
ap.add_argument("--entry", default=None, help="file component của composition (bỏ trống: tìm qua Root.tsx)")
ap.add_argument("--dur-min", type=float, default=35.0, help="Q02 (Rule Book: 35–60 s hoặc số anh chốt)")
ap.add_argument("--dur-max", type=float, default=60.0)
# 26/11/2026: anh tra loi Q-NEN "Kem sang, nhan vang" -> Q27 doc nguoc: moi canh toan man hinh nen kem sang, do tren khung that.
ap.add_argument("--nen-sang-theo-anh", action="store_true", help="Q27: moi canh FS1-FS4 nen kem sang (loi anh 25/11)")
ap.add_argument("--save-frames", default=None, help="ghi 12 khung QA ra thư mục này (JPG) để soi")
a = ap.parse_args()

JOB = os.path.abspath(a.job)
WORK = os.path.join(JOB, "work")
MANI = os.path.abspath(a.manifest) if a.manifest else os.path.join(WORK, "remotion", "scene_manifest.json")
PLAN = os.path.join(WORK, "planning_document.md")
TRS = os.path.join(WORK, "transcript_ms.json")
LOOK = os.path.join(WORK, "look.md")
FACE = os.path.join(WORK, "face_track.json")
FOOT = os.path.abspath(a.footage) if a.footage else os.path.join(WORK, "preprocessed_9x16.mp4")
ASSETS = os.path.join(WORK, "assets")

W, H = 1080, 1920
SAFE_L, SAFE_R, SAFE_T, SAFE_B = 90, 90, 180, 240          # V01 / Q03 / Q04
SPEECH_BAND = (845, 1267)                                   # Q05: Y 44–66 % (tokens.ts POS.speechBand)
NAME_BAND = (1210, 1440)                                    # Q06: Y 63–75 % (tokens.ts POS.nameBand)
NAME_X, NAME_X_TOL = 86, 10                                 # Q06: mép trái X 86 ± 10
SPEECH_MAX_Y = 1460                                         # V02: không chữ lời nói / thẻ tên / CTA dưới Y 76 %
CODES = ["HOOK", "BODY", "BR1", "BR2", "BR3", "BR4", "IMG1", "IMG2",
         "FS1", "FS2", "FS3", "FS4", "SPK", "TRANS"]
AROLL = {"HOOK", "BODY", "SPK"}
BROLL = {"BR1", "BR2", "BR3", "BR4", "IMG1", "IMG2"}
FULLS = {"FS1", "FS2", "FS3", "FS4"}
NAME_ROLES = {"name", "role"}
SPEECH_ROLES = {"lead", "accent", "hook"}
ACCENT_ROLES = {"accent", "hook"}
BLOCK_ROLES = {"lead", "accent", "hook", "fsTitle", "cta"}
VOICE_ROLES = {"lead", "accent", "hook", "fsTitle", "cta"}
HARD_CUT = {"cut", "blur"}
FX_CUT = {"blur2", "shape"}
DASH = {"", "-", "–", "—"}
TOK_NAMES = ["ACCENT_BRIGHT", "ACCENT_DARK", "WARM_WHITE", "WARM_BLACK"]
MEDIA_EXT = {".mp4", ".mov", ".webm", ".mkv", ".m4v", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg",
             ".avif", ".heic", ".tif", ".tiff"}

RES = []


def check(code, ok, what, meas):
    RES.append(bool(ok))
    print("%s %s %s | %s" % ("PASS" if ok else "FAIL", code, what, meas), flush=True)


def info(code, msg):
    print("INFO %s %s" % (code, msg), flush=True)


def run(code, what, fn):
    try:
        ok, meas = fn()
    except Exception as ex:  # bộ kiểm không đọc được thì coi như FAIL
        ok, meas = False, "lỗi khi kiểm: %r" % (ex,)
    check(code, ok, what, meas)


def rel(p):
    try:
        return os.path.relpath(p, JOB).replace("\\", "/")
    except ValueError:
        return p


def short(rows, n=6):
    rows = list(rows)
    s = ", ".join(str(r) for r in rows[:n])
    return s + (", …" if len(rows) > n else "")


# ---------------- chữ (chép từ check-mth-p2.py) ----------------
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


def words_of(text):
    t = (text or "").replace("**", " ")
    t = re.sub(r"\s/\s", " ", t)
    return [w for w in re.split(r"\s+", t) if re.search(r"\w", w)]


def norm_ws(s):
    return re.sub(r"\s+", " ", s or "").strip()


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


def plan_text(chu):
    """cột Chữ → chuỗi so: bỏ **, ' // ', ' / ', ngoặc kép bọc từng dòng; gộp khoảng trắng"""
    t = (chu or "").strip()
    if t in DASH:
        return ""
    parts = []
    for b in re.split(r"\s//\s", t):
        for ln in re.split(r"\s/\s", b):
            ln = ln.replace("**", "").strip()
            if len(ln) >= 2 and ln[0] in "\"“" and ln[-1] in "\"”":
                ln = ln[1:-1].strip()
            if ln:
                parts.append(ln)
    return norm_ws(nfc(" ".join(parts)))


def ltext(l):
    return norm_ws(nfc(str(l.get("text") or "")).replace("\n", " "))


def join_layers(ls):
    return norm_ws(" ".join(ltext(x) for x in ls))


def first_diff(P, M):
    k = 0
    while k < min(len(P), len(M)) and P[k] == M[k]:
        k += 1
    a0 = max(0, k - 12)
    return "ký tự %d: kế hoạch '%s⟦%s⟧%s' ≠ manifest '%s⟦%s⟧%s'" % (
        k + 1, P[a0:k], P[k:k + 1], P[k + 1:k + 10], M[a0:k], M[k:k + 1], M[k + 1:k + 10])


# ---------------- màu ----------------
def hex_rgb(h):
    h = h.lstrip("#")
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def rgb_hex(c):
    return "#" + "".join("%02X" % int(max(0, min(255, math.floor(v + 0.5)))) for v in c)


def norm_hex(h):
    h = h.strip().lstrip("#")
    if len(h) in (3, 4):
        h = "".join(ch * 2 for ch in h[:3])
    return ("#" + h[:6]).upper()


def mix_hex(a_, b_, t):
    A, B = hex_rgb(a_), hex_rgb(b_)
    return rgb_hex([A[i] * (1 - t) + B[i] * t for i in range(3)])


def lin(v):
    s = v / 255.0
    return s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4


def lum(c):
    return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2])


def ratio(la, lb):
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def split_color(col):
    """'#FEF6F2@0.7' → ('#FEF6F2', 0.7); 'rgba(…)' → hex + alpha"""
    col = str(col or "").strip()
    m = re.fullmatch(r"(#[0-9A-Fa-f]{3,8})(?:@([\d.]+))?", col)
    if m:
        return norm_hex(m.group(1)), float(m.group(2)) if m.group(2) else 1.0
    m = re.fullmatch(r"rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)", col)
    if m:
        return rgb_hex([int(m.group(i)) for i in (1, 2, 3)]), float(m.group(4)) if m.group(4) else 1.0
    return col, 1.0


# ---------------- media ----------------
def ffmpeg_exe():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return shutil.which("ffmpeg") or "ffmpeg"


def media_info(path):
    """{w,h,fps,vcodec,frames,vdur,acount,asr,acodec,adur,dur} - ffprobe neu co, khong thi PyAV (chep check-mth-p1)."""
    if not path or not os.path.exists(path):
        return None
    if shutil.which("ffprobe"):
        r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-show_entries",
                            "stream=codec_type,codec_name,width,height,avg_frame_rate,sample_rate,duration,nb_read_packets"
                            ":format=duration", "-of", "json", path], capture_output=True, text=True)
        d = json.loads(r.stdout or "{}")
        inf = {"dur": float(d.get("format", {}).get("duration", 0) or 0), "acount": 0}
        for s in d.get("streams", []):
            if s.get("codec_type") == "video" and "w" not in inf:
                n, dd = (s.get("avg_frame_rate") or "0/1").split("/")
                inf.update(w=s.get("width"), h=s.get("height"), fps=float(n) / float(dd or 1),
                           vcodec=s.get("codec_name"), frames=int(s.get("nb_read_packets") or 0),
                           vdur=float(s.get("duration") or 0))
            elif s.get("codec_type") == "audio":
                inf["acount"] += 1
                inf.update(asr=int(s.get("sample_rate") or 0), acodec=s.get("codec_name"),
                           adur=float(s.get("duration") or 0))
        return inf
    import av
    inf = {"acount": 0}
    with av.open(path) as c:
        inf["dur"] = float(c.duration) / 1e6 if c.duration else 0.0
        for s in c.streams:
            if s.type == "video" and "w" not in inf:
                inf.update(w=s.codec_context.width, h=s.codec_context.height,
                           fps=float(s.average_rate) if s.average_rate else 0.0,
                           vcodec=s.codec_context.name, frames=s.frames,
                           vdur=float(s.duration * s.time_base) if s.duration else 0.0)
            elif s.type == "audio":
                inf["acount"] += 1
                inf.update(asr=s.codec_context.sample_rate, acodec=s.codec_context.name,
                           adur=float(s.duration * s.time_base) if s.duration else 0.0)
    return inf


SEL_MAX = 50  # select của ffmpeg: biểu thức > 100 vế eq(n,…) lỗi phân tích → 0 khung, không báo gì (đo 24/11, ffmpeg 9.0.2)


def grab(path, idxs, wh, fn):
    """Giải mã đúng các khung có chỉ số trong idxs (đếm từ 0), gọi fn(chỉ số, ảnh HxWx3 uint8) theo thứ tự tăng."""
    import numpy as np
    idxs = sorted({int(i) for i in idxs if i is not None and i >= 0})
    w, h = int(wh[0]), int(wh[1])
    got = 0
    for k in range(0, len(idxs), SEL_MAX):
        part = idxs[k:k + SEL_MAX]
        expr = "+".join("eq(n\\,%d)" % i for i in part)
        cmd = [ffmpeg_exe(), "-v", "error", "-nostdin", "-i", path, "-map", "0:v:0",
               "-vf", "select='%s'" % expr, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
        p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        size = w * h * 3
        for i in part:
            buf = p.stdout.read(size)
            if len(buf) < size:
                break
            fn(i, np.frombuffer(buf, dtype=np.uint8).reshape(h, w, 3))
            got += 1
        p.stdout.close()
        p.wait()
    if got < len(idxs):
        info("KHUNG", "%s: ffmpeg chỉ trả %d/%d khung xin" % (os.path.basename(path), got, len(idxs)))
    return got


def latest_render():
    best, bn = None, -1
    for p in glob.glob(os.path.join(WORK, "visual_render_1080p*.mp4")):
        b = os.path.basename(p)
        if b.endswith(".bare.mp4"):
            continue
        m = re.search(r"\.v(\d+)", b)
        n = int(m.group(1)) if m else 0
        if n > bn or (n == bn and best and os.path.getmtime(p) > os.path.getmtime(best)):
            best, bn = p, n
    return best


# ---------------- khoảng thời gian ----------------
def merge_iv(iv, gap=0.0):
    out = []
    for s, e in sorted(iv):
        if out and s <= out[-1][1] + gap:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out


def sub_iv(base, cut):
    cut = merge_iv(cut)
    out = []
    for s, e in base:
        cur = s
        for cs, ce in cut:
            if ce <= cur or cs >= e:
                continue
            if cs > cur:
                out.append((cur, cs))
            cur = max(cur, ce)
            if cur >= e:
                break
        if cur < e:
            out.append((cur, e))
    return out


# ================= tải dữ liệu =================
M, merr = {}, None
scenes, layers = [], []
if not os.path.exists(MANI):
    merr = "không có %s" % rel(MANI)
else:
    try:
        M = json.load(open(MANI, encoding="utf-8"))
        scenes = sorted([s for s in (M.get("scenes") or []) if isinstance(s, dict)], key=lambda s: s.get("from", 0))
        layers = [l for l in (M.get("text_layers") or []) if isinstance(l, dict)]
        if not scenes:
            merr = "manifest không có cảnh nào"
        else:
            bad = [k for k in ("id", "code", "from", "durationInFrames") if any(k not in s for s in scenes)]
            if bad:
                merr = "manifest thiếu trường scenes[].%s" % ", ".join(bad)
    except Exception as ex:
        merr = "manifest đọc lỗi: %r" % (ex,)
comp = (M.get("composition") or {}) if isinstance(M, dict) else {}
FPS = float(comp.get("fps") or 30)
for l in layers:
    if "scene" not in l and "/" in str(l.get("id", "")):
        l["scene"] = str(l["id"]).split("/", 1)[0]
SC = {s["id"]: s for s in scenes} if not merr else {}
LBYS = {}
for l in layers:
    LBYS.setdefault(l.get("scene"), []).append(l)


def s0(s):
    return s["from"] / FPS


def s1(s):
    return (s["from"] + s["durationInFrames"]) / FPS


def send(s):
    return s["from"] + s["durationInFrames"]


def lorder(l):
    b = l.get("box") or {}
    return (l.get("inFrame", 0), b.get("y", 0), b.get("x", 0))


def bkey(l):
    return re.sub(r"-(lead|accent|call)\d*$", "", str(l.get("id", "")))


def scene_at(f):
    for s in scenes:
        if s["from"] <= f < send(s):
            return s
    return scenes[-1] if scenes else None


def missing_field(objs, fields, label):
    miss = [f for f in fields if any(f not in o for o in objs)]
    if not miss:
        return None
    return "manifest thiếu trường %s" % ", ".join("%s[].%s" % (label, f) for f in miss)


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

ROWOF = {}
if rows and scenes and not merr:
    if len(rows) == len(scenes):
        ROWOF = {s["id"]: rows[i] for i, s in enumerate(scenes)}
    else:
        for s in scenes:
            best, bo = None, 0.0
            for r in rows:
                if r["t0f"] is None:
                    continue
                o = min(s1(s), r["t1f"]) - max(s0(s), r["t0f"])
                if o > bo:
                    best, bo = r, o
            ROWOF[s["id"]] = best

TWR, terr = [], None
if os.path.exists(TRS):
    try:
        d = json.load(open(TRS, encoding="utf-8"))
        TWR = [w for w in (d["words"] if isinstance(d, dict) else d) if isinstance(w, dict) and "t0" in w and "w" in w]
    except Exception as ex:
        terr = "transcript_ms.json lỗi: %r" % (ex,)
else:
    terr = "không có work/transcript_ms.json"
TW = [(wkey(w["w"]), int(w["t0"]), int(w.get("t1", w["t0"])), w.get("spk")) for w in TWR]
TW = [x for x in TW if x[0]]

src_paths = [p for p in [os.path.join(JOB, "SOURCES.md"), os.path.join(WORK, "SOURCES.md")] if os.path.exists(p)]
SRC_TEXT = "\n".join(open(p, encoding="utf-8").read() for p in src_paths)

# token màu
TOK, tok_from = {}, ""


def parse_tokens(text):
    out = {}
    for name in TOK_NAMES:
        m = re.search(name + r"[^#\n]{0,40}(#[0-9A-Fa-f]{6})\b", text)
        if m:
            out[name] = m.group(1).upper()
    return out


look_text = open(LOOK, encoding="utf-8").read() if os.path.exists(LOOK) else ""
plan_head = open(PLAN, encoding="utf-8").read().split("\n|", 1)[0] if os.path.exists(PLAN) else ""
for src_name, txt in (("look.md", look_text), ("đầu bản kế hoạch", plan_head)):
    t = parse_tokens(txt)
    if "ACCENT_BRIGHT" in t and "ACCENT_DARK" in t:
        TOK, tok_from = t, src_name
        break
if TOK:
    if "WARM_WHITE" not in TOK:
        TOK["WARM_WHITE"] = mix_hex("#FFFFFF", TOK["ACCENT_BRIGHT"], 0.06)
        tok_from += " (WARM_WHITE tự suy)"
    if "WARM_BLACK" not in TOK:
        TOK["WARM_BLACK"] = mix_hex("#000000", TOK["ACCENT_BRIGHT"], 0.06)
        tok_from += " (WARM_BLACK tự suy)"
AB, AD = TOK.get("ACCENT_BRIGHT"), TOK.get("ACCENT_DARK")
L12 = set()
for ln in look_text.splitlines():
    if "L12" in ln:
        L12 |= {h.upper() for h in re.findall(r"#[0-9A-Fa-f]{6}\b", ln)}
MLOOK = M.get("look") if isinstance(M, dict) and isinstance(M.get("look"), dict) else None

VIDEO = os.path.abspath(a.video) if a.video else latest_render()
BARE = os.path.abspath(a.bare) if a.bare else (VIDEO[:-4] + ".bare.mp4" if VIDEO else None)
VI = media_info(VIDEO) if VIDEO and os.path.exists(VIDEO) else None
VIDEO_OK = bool(VI and VI.get("w"))
NFR = int((VI or {}).get("frames") or 0) or int(comp.get("durationInFrames") or 0)
SRCDIR = os.path.abspath(a.src) if a.src else os.path.join(WORK, "remotion", "src")

info("VÀO", "manifest=%s · kế hoạch=%s · bản hình=%s · nền không chữ=%s · footage=%s · token=%s · src=%s" % (
    rel(MANI) if not merr else "–", "có" if not perr else "–", rel(VIDEO) if VIDEO_OK else "–",
    rel(BARE) if BARE and os.path.exists(BARE) else "–", rel(FOOT) if os.path.exists(FOOT) else "–",
    tok_from or "–", rel(SRCDIR) if os.path.isdir(SRCDIR) else "–"))

# ================= 12 khung =================


def plan_qa():
    if merr or not scenes:
        return [], []
    total = send(scenes[-1])
    near = int(round(0.25 * FPS))
    cands = []

    def add(pri, f, why):
        f = max(0, min(total - 1, int(round(f))))
        for c in cands:
            if abs(c["idx"] - f) <= near:
                c["why"].append(why)
                c["pri"] = min(c["pri"], pri)
                return
        cands.append({"idx": f, "why": [why], "pri": pri})

    add(0, 0.2 * FPS, "0,2 s mở video")
    add(0, 0.6 * FPS, "0,6 s")
    add(0, total - 1, "khung cuối")
    for s in scenes:
        if s["code"] in FULLS:
            add(1, s["from"] + 0.7 * s["durationInFrames"], "cảnh toàn màn hình %s" % s["code"])
    for s in scenes:
        if s.get("behindSubject") or s["code"] in ("BR3", "IMG2") or any(l.get("behindSubject") for l in LBYS.get(s["id"], [])):
            add(1, s["from"] + 0.5 * s["durationInFrames"], "khung chọn / chữ sau chủ thể %s" % s["code"])

    def dens(s):
        return sum(len(ltext(l)) for l in LBYS.get(s["id"], []) if l.get("role") not in NAME_ROLES)
    for s in sorted(scenes, key=lambda s: -dens(s))[:2]:
        if dens(s) > 0:
            add(2, send(s) - 2, "màn chữ dày nhất (%s)" % s["id"])
    prev = None
    for w in TWR:
        sp = w.get("spk")
        if sp and prev and sp != prev:
            add(3, (int(w["t0"]) / 1000.0 + 0.4) * FPS, "đổi người nói → %s" % sp)
        if sp:
            prev = sp
    cands.sort(key=lambda c: (c["pri"], c["idx"]))
    qa, extra = cands[:12], cands[12:]
    # thiếu 12 thì bù: giữa cảnh A-roll → giữa cảnh khác → rải đều, mỗi lần lấy chỗ xa các khung đã có nhất
    for why, pool in (("A-roll bổ sung", [s["from"] + s["durationInFrames"] // 2 for s in scenes if s["code"] in AROLL]),
                      ("bổ sung giữa cảnh", [s["from"] + s["durationInFrames"] // 2 for s in scenes]),
                      ("bổ sung rải đều", [int(total * (k + 0.5) / 24) for k in range(24)])):
        while len(qa) < 12 and pool:
            best = max(pool, key=lambda f: min([abs(f - c["idx"]) for c in qa] or [0]))
            pool.remove(best)
            if not qa or min(abs(best - c["idx"]) for c in qa) > near:
                qa.append({"idx": best, "why": [why], "pri": 4})
    qa.sort(key=lambda c: c["idx"])
    extra.sort(key=lambda c: c["idx"])
    for c in qa + extra:
        c["scene"] = scene_at(c["idx"])
    return qa, extra


QA, QA_EXTRA = plan_qa()

# khung cho Q13 (A-roll trong 12 khung, tránh 0,7 s đầu cảnh vì nhoè/thu vào)
Q13F = []
for c in QA:
    s = c["scene"]
    if s and s["code"] in AROLL:
        f = c["idx"]
        if f - s["from"] < int(0.7 * FPS):
            f = min(send(s) - 1, s["from"] + int(0.7 * FPS))
        if f not in [x[0] for x in Q13F]:
            Q13F.append((f, s))

# khung cho Q26 (mọi cảnh minh hoạ: khung cuối và khung trước đó 0,5 s)
ILL = [s for s in scenes if s["code"] in BROLL or s["code"] in FULLS
       or (s["code"] == "TRANS" and str(s.get("kind", "")) == "cta")] if not merr else []
Q26P = []
for s in ILL:
    i2 = send(s) - 1
    i1 = max(s["from"], i2 - int(round(0.5 * FPS)))
    Q26P.append((s, i1, i2))

# thẻ tên
CARDS, DISP = [], []
if not merr:
    inst = {}
    for l in layers:
        if l.get("role") in NAME_ROLES and l.get("box") and SC.get(l.get("scene")):
            inst.setdefault(re.sub(r"-(name|role)$", "", str(l.get("id", ""))), []).append(l)
    for k, ls in inst.items():
        s = SC[ls[0]["scene"]]
        nm = next((ltext(l) for l in ls if l.get("role") == "name"), ltext(ls[0]))
        bx = [l["box"] for l in ls]
        x0, y0 = min(b["x"] for b in bx), min(b["y"] for b in bx)
        x1, y1 = max(b["x"] + b["w"] for b in bx), max(b["y"] + b["h"] for b in bx)
        tin = min(int(l.get("inFrame", s["from"])) for l in ls)
        CARDS.append({"key": k, "scene": s, "name": nm, "box": (x0, y0, x1, y1), "inFrame": tin,
                      "barIdx": min(send(s) - 1, tin + int(FPS))})
    CARDS.sort(key=lambda c: c["inFrame"])
    for c in CARDS:
        if DISP and DISP[-1]["name"] == c["name"] and c["scene"]["from"] == send(DISP[-1]["scenes"][-1]):
            DISP[-1]["scenes"].append(c["scene"])
            DISP[-1]["cards"].append(c)
        else:
            DISP.append({"name": c["name"], "scenes": [c["scene"]], "cards": [c], "inFrame": c["inFrame"]})

# trích khung bản hình + footage
FR, FSM, FF = {}, {}, {}
if VIDEO_OK and not merr:
    try:
        import numpy as np

        need_full = {c["idx"] for c in QA} | {f for f, _ in Q13F} | {c["barIdx"] for c in CARDS}
        need_small = {i for _, i1, i2 in Q26P for i in (i1, i2)}

        def keep(i, img):
            if i in need_full:
                FR[i] = img.copy()
            if i in need_small:
                g = img.astype(np.float32).mean(axis=2)
                hh, ww = (g.shape[0] // 8) * 8, (g.shape[1] // 8) * 8
                FSM[i] = g[:hh, :ww].reshape(hh // 8, 8, ww // 8, 8).mean(axis=(1, 3))
        grab(VIDEO, [i for i in need_full | need_small if not NFR or i < NFR], (VI["w"], VI["h"]), keep)
        FI = media_info(FOOT) if os.path.exists(FOOT) else None
        if FI and FI.get("w") and Q13F:
            grab(FOOT, [f for f, _ in Q13F], (FI["w"], FI["h"]), lambda i, img: FF.__setitem__(i, img.copy()))
    except Exception as ex:
        info("KHUNG", "trích khung lỗi: %r" % (ex,))


# ================= các mục kiểm =================
def k_kh1():
    if merr:
        return False, merr
    if perr:
        return False, "kế hoạch: " + perr
    p = []
    if len(scenes) != len(rows):
        p.append("manifest %d cảnh ≠ kế hoạch %d dòng" % (len(scenes), len(rows)))
    tol = 1.0 / FPS + 0.006
    for i, (s, r) in enumerate(zip(scenes, rows), 1):
        if s.get("code") != r["code"]:
            p.append("cảnh %d %s mã %s ≠ dòng %d %s" % (i, s["id"], s.get("code"), r["n"], r["code"]))
        if r["t0f"] is None:
            p.append("dòng %d mốc không đọc được" % r["n"])
        elif abs(s0(s) - r["t0f"]) > tol or abs(s1(s) - r["t1f"]) > tol:
            p.append("cảnh %d %s %.2f–%.2f ≠ dòng %d %.2f–%.2f" % (i, s["id"], s0(s), s1(s), r["n"], r["t0f"], r["t1f"]))
    for s, t in zip(scenes, scenes[1:]):
        if t["from"] != send(s):
            p.append("%s→%s %s %d khung" % (s["id"], t["id"], "hở" if t["from"] > send(s) else "chồng", abs(t["from"] - send(s))))
    if scenes[0]["from"] != 0:
        p.append("cảnh đầu bắt đầu khung %d" % scenes[0]["from"])
    dif = comp.get("durationInFrames")
    if dif is not None and dif != send(scenes[-1]):
        p.append("composition %s khung ≠ hết cảnh cuối %d" % (dif, send(scenes[-1])))
    if p:
        return False, "%d lỗi: %s" % (len(p), "; ".join(p[:5]))
    return True, "%d cảnh = %d dòng; mã + mốc khớp; nối liền 0..%d khung" % (len(scenes), len(rows), send(scenes[-1]))


KH2_BAD = []


def quoted(cell):
    """chuỗi trong ngoặc kép ở ô Bố cục (quy ước bản kế hoạch: thẻ tên, nhãn đồ hoạ, chữ sau chủ thể) + từng dòng ' / ' của nó"""
    out = set()
    for m in re.finditer(r'"([^"\n]+)"|“([^”\n]+)”', cell or ""):
        q = (m.group(1) or m.group(2)).replace("**", "")
        out |= {norm_ws(nfc(x)) for x in [q] + re.split(r"\s//?\s", q)}
    return out - {""}


def fit_drop(ls, P, can):
    """ít lớp nhất phải bỏ (chỉ lớp can[i]) để các lớp còn lại ghép (cách 1 dấu cách, giữ thứ tự) đúng P; None nếu không được"""
    T, memo = [ltext(l) for l in ls], {}

    def go(i, pos):
        if i == len(T):
            return [] if pos == len(P) else None
        if (i, pos) not in memo:
            best, st = None, pos + (1 if pos else 0)
            if not T[i]:
                best = go(i + 1, pos)
            elif (not pos or P[pos:pos + 1] == " ") and P.startswith(T[i], st):
                best = go(i + 1, st + len(T[i]))
            if can[i]:
                r_ = go(i + 1, pos)
                if r_ is not None and (best is None or len(r_) + 1 < len(best)):
                    best = [i] + r_
            memo[(i, pos)] = best
        return memo[(i, pos)]
    return go(0, 0)


def cmp_scene(r, ls):
    P = plan_text(r["chu"])
    Mall = join_layers(ls)
    if Mall == P:
        return None
    nl = [l for l in ls if l.get("role") in NAME_ROLES]
    rest = [l for l in ls if l.get("role") not in NAME_ROLES]
    # được bỏ khỏi phép so cột Chữ: thẻ tên (kiểm nguyên văn bên dưới) + lớp có chữ nằm trong ngoặc kép ở Bố cục CỦA DÒNG NÀY
    Q = quoted(r["bocuc"])
    can = [l.get("role") in NAME_ROLES or ltext(l) in Q for l in ls]
    drop = fit_drop(ls, P, can)
    if drop is not None:
        where = nfc(r["chu"]) + " \n " + nfc(r["bocuc"])
        miss = [ltext(ls[i]) for i in drop if ls[i].get("role") in NAME_ROLES and ltext(ls[i]) not in where]
        if not miss:
            return None
        return "thẻ tên %s không có nguyên văn trong cột Chữ/Bố cục" % ", ".join("'%s'" % m for m in miss)
    extra = fit_drop(ls, P, [True] * len(ls))
    if extra:
        return "lớp ngoài cột Chữ, không trong ngoặc kép ở Bố cục dòng này: %s" % ", ".join(
            "%s '%s'" % (ls[i].get("id"), ltext(ls[i])) for i in extra if not can[i])
    return first_diff(P, join_layers(rest) if nl else Mall)


def k_kh2():
    if merr:
        return False, merr
    if perr:
        return False, "kế hoạch: " + perr
    miss = missing_field(layers, ["text"], "text_layers")
    if miss:
        return False, miss
    nchar = 0
    for s in scenes:
        r = ROWOF.get(s["id"])
        ls = sorted(LBYS.get(s["id"], []), key=lorder)
        if r is None:
            if ls:
                KH2_BAD.append("%s: không có dòng kế hoạch tương ứng" % s["id"])
            continue
        nchar += len(plan_text(r["chu"]))
        why = cmp_scene(r, ls)
        if why:
            KH2_BAD.append("dòng %d/%s: %s" % (r["n"], s["id"], why))
    orphan = [str(l.get("id")) for l in layers if l.get("scene") not in SC]
    if orphan:
        KH2_BAD.append("lớp chữ không thuộc cảnh nào: %s" % short(orphan))
    if len(rows) > len(scenes):
        used = {id(r) for r in ROWOF.values() if r}
        lost = [r["n"] for r in rows if id(r) not in used and plan_text(r["chu"])]
        if lost:
            KH2_BAD.append("dòng kế hoạch có chữ mà không có cảnh: %s" % short(lost))
    if KH2_BAD:
        return False, "%d chỗ lệch: %s" % (len(KH2_BAD), " · ".join(KH2_BAD[:3]))
    return True, "%d cảnh, %d ký tự khớp từng ký tự" % (len(scenes), nchar)


def k_q01():
    if not VIDEO_OK:
        return False, "không có bản hình work/visual_render_1080p.vN.mp4 (--video)"
    v = VI
    ok = v["w"] == W and v["h"] == H and abs(v["fps"] - 30) < 0.01 and v["vcodec"] == "h264"
    extra = ""
    if not merr:
        cw, ch, cf, cd = comp.get("width"), comp.get("height"), comp.get("fps"), comp.get("durationInFrames")
        if (cw, ch) != (W, H) or abs(float(cf or 0) - 30) > 0.01:
            ok = False
            extra += "; composition %sx%s %sfps" % (cw, ch, cf)
        if cd and v.get("frames") and abs(int(v["frames"]) - int(cd)) > 1:
            ok = False
        extra += "; %s khung (manifest %s)" % (v.get("frames"), cd)
    return ok, "%sx%s %.3ffps %s%s · %s" % (v["w"], v["h"], v["fps"], v["vcodec"], extra, rel(VIDEO))


def k_q02():
    if not VIDEO_OK:
        return False, "không có bản hình"
    d = VI.get("vdur") or VI.get("dur") or 0
    return a.dur_min <= d <= a.dur_max, "%.2f s (cho phép %g–%g)" % (d, a.dur_min, a.dur_max)


def k_q03():
    if merr:
        return False, merr
    miss = missing_field(layers, ["box", "bleed"], "text_layers")
    if miss:
        return False, miss
    bad, nb = [], 0
    for l in layers:
        b = l["box"]
        if l.get("bleed"):
            nb += 1
            continue
        if b["x"] < SAFE_L or b["x"] + b["w"] > W - SAFE_R:
            bad.append("%s x %d–%d" % (l.get("id"), b["x"], b["x"] + b["w"]))
    return not bad, "%d lớp, vi phạm %d%s%s" % (len(layers), len(bad), (": " + short(bad, 4)) if bad else "",
                                                 " (bỏ qua %d lớp bleed)" % nb if nb else "")


def k_q04():
    if merr:
        return False, merr
    miss = missing_field(layers, ["box"], "text_layers")
    if miss:
        return False, miss
    bad = []
    for l in layers:
        b = l["box"]
        if b["y"] < SAFE_T or b["y"] + b["h"] > H - SAFE_B:
            bad.append("%s y %d–%d" % (l.get("id"), b["y"], b["y"] + b["h"]))
    return not bad, "%d lớp, vi phạm %d%s" % (len(layers), len(bad), (": " + short(bad, 4)) if bad else "")


def k_q05():
    if merr:
        return False, merr
    miss = missing_field(layers, ["box", "role"], "text_layers")
    if miss:
        return False, miss
    groups = {}
    for l in layers:
        s = SC.get(l.get("scene"))
        if s and s["code"] in AROLL and l.get("role") in SPEECH_ROLES:
            groups.setdefault(bkey(l), []).append(l)
    if not groups:
        return False, "không có khối chữ lời nói nào trên A-roll"
    bad, cs = [], []
    for k, ls in groups.items():
        top = min(l["box"]["y"] for l in ls)
        bot = max(l["box"]["y"] + l["box"]["h"] for l in ls)
        c = (top + bot) / 2.0
        cs.append(c)
        if not (SPEECH_BAND[0] <= c <= SPEECH_BAND[1]):
            bad.append("%s tâm Y %.0f" % (k, c))
    return not bad, "%d khối, tâm Y %.0f–%.0f (dải %d–%d); ngoài dải %d%s" % (
        len(groups), min(cs), max(cs), SPEECH_BAND[0], SPEECH_BAND[1], len(bad), (": " + short(bad, 4)) if bad else "")


def card_left(c):
    for g in (M.get("graphics") or []) if isinstance(M, dict) else []:
        gb = g.get("box") or {}
        if g.get("scene") == c["scene"]["id"] and "bar" in str(g.get("kind", "")).lower() and gb:
            if gb.get("y", 0) < c["box"][3] and gb.get("y", 0) + gb.get("h", 0) > c["box"][1]:
                return min(gb["x"], c["box"][0]), "graphics"
    img = FR.get(c["barIdx"])
    if img is None:
        return None, "không có khung bản hình để đo vạch"
    if not AB:
        return None, "không có token ACCENT_BRIGHT để tìm vạch"
    import numpy as np
    xt = int(c["box"][0])
    y0, y1 = int(max(0, c["box"][1])), int(min(img.shape[0], c["box"][3]))
    xs0 = max(0, xt - 100)
    reg = img[y0:y1, xs0:xt]
    if reg.size == 0:
        return xt, "mép chữ"
    m = accent_mask(reg, [AB], 60)
    cols = np.nonzero(m.mean(axis=0) >= 0.4)[0]
    if len(cols):
        return xs0 + int(cols[0]), "vạch màu nhấn (điểm ảnh)"
    return xt, "không thấy vạch, lấy mép chữ"


def k_q06():
    if merr:
        return False, merr
    if not CARDS:
        return False, "không có lớp thẻ tên (role name/role)"
    bad, meas = [], []
    for c in CARDS:
        x0, y0, x1, y1 = c["box"]
        if not (NAME_BAND[0] <= y0 and y1 <= NAME_BAND[1]):
            bad.append("%s Y %d–%d ngoài %d–%d" % (c["key"], y0, y1, NAME_BAND[0], NAME_BAND[1]))
        xl, how = card_left(c)
        if xl is None:
            bad.append("%s: %s" % (c["key"], how))
            continue
        meas.append("%s Y %d–%d mép trái X %d (%s)" % (c["key"], y0, y1, xl, how))
        if abs(xl - NAME_X) > NAME_X_TOL:
            bad.append("%s mép trái X %d ≠ %d±%d" % (c["key"], xl, NAME_X, NAME_X_TOL))
    return not bad, ("; ".join(bad[:4]) if bad else "; ".join(meas[:4]))


def speakers():
    sp = sorted({w.get("spk") for w in TWR if w.get("spk")})
    if not sp:
        sp = sorted({r["nguoi"].strip() for r in rows if r["nguoi"].strip() not in DASH})
    return sp


def spk_at(t):
    best = None
    for w in TWR:
        if w.get("spk") and int(w["t0"]) / 1000.0 <= t + 0.5:
            best = w.get("spk")
    return best


def k_q07():
    if merr:
        return False, merr
    sp = speakers()
    if not DISP:
        return False, "không có thẻ tên nào (cần %d)" % max(1, len(sp))
    cnt, bad, meas = {}, [], []
    for d in DISP:
        s_first = d["scenes"][0]
        dur = (send(d["scenes"][-1]) - d["inFrame"]) / FPS
        who = None
        r = ROWOF.get(s_first["id"])
        if r and r["nguoi"].strip() not in DASH:
            who = r["nguoi"].strip()
        if sp and who not in sp:
            who = spk_at(d["inFrame"] / FPS) or who
        who = who or "(1 người)"
        cnt[who] = cnt.get(who, 0) + 1
        meas.append("'%s'→%s %.2f s" % (d["name"], who, dur))
        if not (2.5 - 0.5 / FPS <= dur <= 3.5 + 0.5 / FPS):
            bad.append("'%s' hiện %.2f s (cần 2,5–3,5)" % (d["name"], dur))
    want = sp or ["(1 người)"]
    for w in want:
        if cnt.get(w, 0) != 1:
            bad.append("%s có %d thẻ tên" % (w, cnt.get(w, 0)))
    extra = [k for k in cnt if k not in want]
    if extra:
        bad.append("thẻ tên của người không nói: %s" % ", ".join(extra))
    return not bad, ("; ".join(bad[:4]) + " · " if bad else "") + "người nói %s; %s" % (", ".join(want), "; ".join(meas[:4]))


BLOCKS = {}


def build_blocks():
    for l in layers:
        if l.get("role") in BLOCK_ROLES:
            BLOCKS.setdefault(bkey(l), []).append(l)


def n_lines(ls):
    """số dòng của khối = số dải Y: hai lớp chồng nhau theo trục Y ≥ ½ chiều cao lớp thấp hơn là MỘT dòng (cụm nhấn
    cỡ lớn + chữ dẫn đứng cạnh). Dòng kề nhau trong gu-kit chồng 7–19 px vì khoảng dòng hẹp → không tính là chồng.
    Lớp tự xuống dòng bằng \\n thì cộng thêm; lớp không có box tính 1 dòng riêng."""
    bands = []
    for l in sorted(ls, key=lambda x: (x.get("box") or {}).get("y", 0)):
        b, nx = l.get("box"), str(l.get("text") or "").count("\n")
        hit = None
        for g in bands if b else []:
            for o in g["box"]:
                ov = min(b["y"] + b["h"], o["y"] + o["h"]) - max(b["y"], o["y"])
                if ov > 0 and ov >= 0.5 * min(b["h"], o["h"]):
                    hit = g
                    break
            if hit:
                break
        if hit:
            hit["box"].append(b)
            hit["nx"] = max(hit["nx"], nx)
        else:
            bands.append({"box": [b] if b else [], "nx": nx})
    return sum(1 + g["nx"] for g in bands)


def k_q08():
    if merr:
        return False, merr
    miss = missing_field(layers, ["role", "text"], "text_layers")
    if miss:
        return False, miss
    build_blocks()
    if not BLOCKS:
        return False, "không có khối chữ (role lead/accent/hook/fsTitle/cta)"
    bad = []
    for k, ls in BLOCKS.items():
        txt = " ".join(ltext(l) for l in sorted(ls, key=lorder))
        vi = is_vi(txt)
        nw = len(words_of(txt))
        nl = n_lines(ls)
        if nw > (7 if vi else 6) or nl > 3:
            bad.append("%s %d %s/%d dòng" % (k, nw, "tiếng" if vi else "từ", nl))
    return not bad, "%d khối, sai %d%s" % (len(BLOCKS), len(bad), (": " + short(bad, 4)) if bad else "")


def k_q09():
    if merr:
        return False, merr
    if not BLOCKS:
        build_blocks()
    if not BLOCKS:
        return False, "không có khối chữ"
    bad, nacc = [], 0
    for k, ls in BLOCKS.items():
        acc = [l for l in ls if l.get("role") in ACCENT_ROLES]
        if not acc:
            continue
        nacc += 1
        txt = " ".join(ltext(l) for l in ls)
        vi = is_vi(txt)
        na = sum(len(words_of(ltext(l))) for l in acc)
        if na > (4 if vi else 3) or len(acc) > 2:
            bad.append("%s nhấn %d %s/%d dòng" % (k, na, "tiếng" if vi else "từ", len(acc)))
    return not bad, "%d khối có nhấn / %d khối; sai %d%s" % (nacc, len(BLOCKS), len(bad), (": " + short(bad, 4)) if bad else "")


def k_q10():
    if merr:
        return False, merr
    miss = missing_field(layers, ["fontSize"], "text_layers")
    if miss:
        return False, miss
    if not layers:
        return False, "không có lớp chữ"
    small = [("%s %s" % (l.get("id"), l["fontSize"])) for l in layers if float(l["fontSize"]) < 26]
    mn = min(layers, key=lambda l: float(l["fontSize"]))
    return not small, "nhỏ nhất %s px (%s); dưới 26: %d%s" % (mn["fontSize"], mn.get("id"), len(small),
                                                             (": " + short(small, 4)) if small else "")


def is_mono(f):
    return re.search(r"mono|code|courier|consol|menlo", str(f), re.I) is not None


def k_q11():
    if merr:
        return False, merr
    miss = missing_field(layers, ["fontFamily"], "text_layers")
    if miss:
        return False, miss
    fam = {}
    for l in layers:
        fam.setdefault(l["fontFamily"], set()).add(l.get("role"))
    main = [f for f in fam if not is_mono(f)]
    mono = [f for f in fam if is_mono(f)]
    bad = []
    if len(main) > 2:
        bad.append("%d họ font chính" % len(main))
    if len(mono) > 1:
        bad.append("%d font mono" % len(mono))
    for f in mono:
        if not fam[f] <= {"name", "role", "label"}:
            bad.append("mono %s dùng cho %s" % (f, ",".join(sorted(map(str, fam[f])))))
    return not bad, ("; ".join(bad) + " · " if bad else "") + "họ font: %s" % ", ".join(
        "%s(%s)" % (f, ",".join(sorted(map(str, fam[f])))) for f in fam)


# ---------- quét mã nguồn (Q12, Q25) ----------
EXTS = ["", ".tsx", ".ts", ".jsx", ".js", ".mjs"]
IMP = re.compile(r"""(?:from\s*|import\s*\(?\s*|require\(\s*)["'](\.{1,2}/[^"']+)["']""")
HEXRE = re.compile(r"""(?<=["'`\s(,:])#([0-9A-Fa-f]{8}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})(?![0-9A-Za-z_])""")
RGBRE = re.compile(r"rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})")
HSLRE = re.compile(r"hsla?\(\s*\d")
STROKE = re.compile(r"WebkitTextStroke|textStroke|text-stroke|paintOrder|paint-order", re.I)
SHADOW = re.compile(r"""textShadow\s*:\s*(["'`])(.*?)\1""")


def resolve(base, spec):
    p = os.path.normpath(os.path.join(base, spec))
    for e in EXTS:
        if os.path.isfile(p + e):
            return p + e
    for e in EXTS[1:]:
        q = os.path.join(p, "index" + e)
        if os.path.isfile(q):
            return q
    return None


def comp_tags(txt):
    i = 0
    while True:
        j = txt.find("<Composition", i)
        if j < 0:
            return
        k, depth = j + len("<Composition"), 0
        while k < len(txt):
            ch = txt[k]
            if ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
            elif ch == ">" and depth == 0:
                break
            k += 1
        yield txt[j:k + 1]
        i = k + 1


def find_entry():
    if a.entry:
        p = os.path.abspath(a.entry)
        return (p, "--entry") if os.path.isfile(p) else (None, "không có file --entry %s" % a.entry)
    if not os.path.isdir(SRCDIR):
        return None, "không có mã nguồn dự án %s (--src)" % rel(SRCDIR)
    rp = next((os.path.join(SRCDIR, n) for n in ("Root.tsx", "Root.jsx", "Root.ts", "Root.js")
               if os.path.isfile(os.path.join(SRCDIR, n))), None)
    if not rp:
        return None, "không có Root.tsx trong %s" % rel(SRCDIR)
    cid = comp.get("id")
    txt = open(rp, encoding="utf-8").read()
    cname = None
    for tag in comp_tags(txt):
        mi = re.search(r"""\bid\s*=\s*\{?\s*["']([^"']+)["']""", tag)
        mc = re.search(r"\bcomponent\s*=\s*\{\s*([A-Za-z_$][\w$]*)\s*\}", tag)
        if mi and mc and mi.group(1) == cid:
            cname = mc.group(1)
            break
    if not cname:
        return None, "Root.tsx không có <Composition id=\"%s\" component={…}> (--entry)" % cid
    m = (re.search(r"import\s*\{[^}]*\b%s\b[^}]*\}\s*from\s*[\"'](\.{1,2}/[^\"']+)[\"']" % re.escape(cname), txt)
         or re.search(r"import\s+%s\s+from\s*[\"'](\.{1,2}/[^\"']+)[\"']" % re.escape(cname), txt))
    if not m:
        return rp, "component %s viết trong Root.tsx" % cname
    p = resolve(os.path.dirname(rp), m.group(1))
    return (p, "Root.tsx → %s" % cname) if p else (None, "không mở được import %s" % m.group(1))


def reach(entry):
    seen, todo = [], [entry]
    while todo:
        f = todo.pop()
        if f in seen:
            continue
        seen.append(f)
        try:
            t = open(f, encoding="utf-8").read()
        except Exception:
            continue
        for spec in IMP.findall(t):
            p = resolve(os.path.dirname(f), spec)
            if p and p not in seen:
                todo.append(p)
    return seen


def strip_comments(t):
    t = re.sub(r"/\*.*?\*/", lambda m: "\n" * m.group(0).count("\n"), t, flags=re.S)
    t = re.sub(r"(^|[\s;{}(),])//[^\n]*", r"\1", t, flags=re.M)
    # mặt nạ (mask / WebkitMaskImage …) chỉ dùng kênh alpha → bỏ giá trị, không tính là màu vẽ
    return re.sub(r"(?i)\b(?:webkit)?mask(?:image)?\s*[:=]\s*([\"'`]).*?\1", " ", t)


SRC_FILES, SRC_WHY = None, ""


def src_files():
    global SRC_FILES, SRC_WHY
    if SRC_FILES is None:
        e, why = find_entry()
        SRC_FILES, SRC_WHY = (reach(e), why) if e else ([], why)
    return SRC_FILES


def k_q12():
    if merr:
        return False, merr
    if not TOK:
        return False, "không đọc được 4 token (look.md / dòng THE LOOK của bản kế hoạch)"
    allowed = set(TOK.values()) | L12
    bad = []
    if MLOOK:
        diff = [n for n in TOK_NAMES if MLOOK.get(n) and norm_hex(MLOOK[n]) != TOK.get(n)]
        if diff:
            bad.append("manifest.look khác look.md ở %s" % ",".join(diff))
    miss = missing_field(layers, ["color"], "text_layers")
    if miss:
        return False, miss
    for l in layers:
        hx, _al = split_color(l.get("color"))
        if hx not in allowed:
            bad.append("chữ %s màu %s" % (l.get("id"), l.get("color")))
    files = src_files()
    if not files:
        bad.append(SRC_WHY)
        return False, "; ".join(bad[:5])
    nlit = 0
    for f in files:
        if os.path.basename(f) == "tokens.ts":
            continue
        try:
            t = strip_comments(open(f, encoding="utf-8").read())
        except Exception:
            continue
        for n, line in enumerate(t.splitlines(), 1):
            found = [norm_hex("#" + m.group(1)) for m in HEXRE.finditer(line)]
            found += [rgb_hex([int(m.group(i)) for i in (1, 2, 3)]) for m in RGBRE.finditer(line)]
            found += ["hsl(…)" for _ in HSLRE.finditer(line)]
            for c in found:
                nlit += 1
                if c not in allowed:
                    bad.append("%s:%d %s" % (os.path.basename(f), n, c))
    return not bad, ("%d chỗ lạ: %s · " % (len(bad), short(bad, 5)) if bad else "") + \
        "token %s%s; %d lớp chữ; %d mã màu trong %d file (%s)" % (
            " ".join(TOK[n] for n in TOK_NAMES), (" + L12 " + " ".join(sorted(L12))) if L12 else "",
            len(layers), nlit, len(files), SRC_WHY)


def hue_sat(rgb):
    """rgb: mảng ...x3 (0–255) → (sắc độ 0–360°, độ bão hoà HSV 0–1)"""
    import numpy as np
    f = np.asarray(rgb, dtype=np.float32) / 255.0
    mx, mn = f.max(axis=-1), f.min(axis=-1)
    d = mx - mn
    s = np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0.0)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    dd = np.maximum(d, 1e-6)
    h = np.where(mx == r, ((g - b) / dd) % 6.0, np.where(mx == g, (b - r) / dd + 2.0, (r - g) / dd + 4.0)) * 60.0
    return np.where(d > 1e-6, h, 0.0), s


def accent_mask(img, hexes, thr):
    """điểm ảnh gần một trong các màu: cách ≤ thr (RGB) VÀ cùng họ (sắc độ ±20°, L01; bão hoà ≥ ½ của token)
    — để xám / da tối không bị tính là ACCENT_DARK"""
    import numpy as np
    h, s = hue_sat(img)
    out = np.zeros(img.shape[:2], dtype=bool)
    for hx in hexes:
        c = hex_rgb(hx)
        d = img.astype(np.int32) - np.array(c, dtype=np.int32)
        th, ts = hue_sat(np.array(c, dtype=np.float32))
        dh = np.abs(h - float(th))
        dh = np.minimum(dh, 360.0 - dh)
        out |= ((d * d).sum(axis=2) <= thr * thr) & (dh <= 20.0) & (s >= 0.5 * float(ts))
    return out


def zoom(img, s, ox=0.5, oy=0.3):
    import numpy as np
    if abs(s - 1.0) < 1e-3:
        return img
    h, w = img.shape[:2]
    xs = np.clip(np.round((np.arange(w) + 0.5 - ox * w) / s + ox * w - 0.5).astype(int), 0, w - 1)
    ys = np.clip(np.round((np.arange(h) + 0.5 - oy * h) / s + oy * h - 0.5).astype(int), 0, h - 1)
    return img[ys][:, xs]


def k_q13():
    import numpy as np
    if merr:
        return False, merr
    if not (AB and AD):
        return False, "thiếu token ACCENT_BRIGHT/ACCENT_DARK"
    if not VIDEO_OK:
        return False, "không có bản hình"
    if not os.path.exists(FOOT):
        return False, "không có %s (cần để trừ màu sẵn có trong cảnh)" % rel(FOOT)
    if not Q13F:
        return False, "12 khung không có khung A-roll nào"
    vals, notes = [], []
    for f, s in Q13F:
        R, F0 = FR.get(f), FF.get(f)
        if R is None or F0 is None or R.shape != F0.shape:
            return False, "không trích được khung %d ở bản hình/footage" % f
        if isinstance(s.get("punch"), (int, float)):
            cands = [float(s["punch"])]
        else:
            cands = [1.0, 1.1, 1.2]
        top = slice(0, int(R.shape[0] * 0.4))
        best, bs = None, 1e9
        for z in cands:
            Fz = zoom(F0, z)
            sc = float(np.abs(R[top][::4, ::4].astype(np.int16) - Fz[top][::4, ::4].astype(np.int16)).mean())
            if sc < bs:
                best, bs = (z, Fz), sc
        z, Fz = best
        acc_r = accent_mask(R, [AB, AD], 48)
        acc_f = accent_mask(Fz, [AB, AD], 48)
        chg = np.abs(R.astype(np.int16) - Fz.astype(np.int16)).sum(axis=2) > 45
        pct = 100.0 * float((acc_r & ~acc_f & chg).mean())
        vals.append((pct, f, s["id"]))
        if bs > 30:
            notes.append("khung %d căn footage kém (lệch TB %.0f)" % (f, bs))
    mx = max(vals)
    avg = sum(v[0] for v in vals) / len(vals)
    ok = mx[0] <= 5.0 and avg <= 8.0
    if notes:
        info("Q13", "; ".join(notes))
    return ok, "%d khung A-roll; lớn nhất %.2f%% (khung %d %s), trung bình %.2f%% (≤ 5 / ≤ 8)" % (
        len(vals), mx[0], mx[1], mx[2], avg)


def dur_of(codes):
    return sum(s["durationInFrames"] for s in scenes if s["code"] in codes) / FPS


def k_q14():
    if merr:
        return False, merr
    T = (send(scenes[-1]) - scenes[0]["from"]) / FPS
    dA, dB, dF = dur_of(AROLL), dur_of(BROLL), dur_of(FULLS)
    pA, pB, pF = (100 * dA / T, 100 * dB / T, 100 * dF / T) if T > 0 else (0, 0, 0)
    ok = 50 <= pA <= 62 and 20 <= pB <= 36 and 12 <= pF <= 22 and pA >= 45
    return ok, "A %.1f%% (%.1f s) · B %.1f%% (%.1f s) · FS %.1f%% (%.1f s) · khác %.1f%% / %.1f s" % (
        pA, dA, pB, dB, pF, dF, 100 - pA - pB - pF, T)


def k_q15():
    if merr:
        return False, merr
    ar = [s for s in scenes if s["code"] in AROLL]
    nop = [s["id"] for s in ar if not isinstance(s.get("punch"), (int, float))]
    if nop:
        return False, "manifest thiếu trường scenes[].punch (cỡ khung A-roll 1/1.1/1.2) ở %d/%d cảnh A-roll: %s" % (
            len(nop), len(ar), short(nop, 4))
    shots = None
    if os.path.exists(FACE):
        try:
            fd = json.load(open(FACE, encoding="utf-8"))
            fr = fd["frames"] if isinstance(fd, dict) else fd
            if fr and "shot" in fr[0]:
                shots = [f.get("shot") for f in fr]
        except Exception:
            shots = None
    longest, run_len, run_size, viol = 0.0, 0.0, None, []
    for s in scenes:
        if s["code"] not in AROLL:
            run_len, run_size = 0.0, None
            continue
        size = round(float(s["punch"]), 2)
        edges = [s["from"]]
        if shots:
            for f in range(s["from"] + 1, send(s)):
                if f < len(shots) and shots[f] != shots[f - 1]:
                    edges.append(f)
        edges.append(send(s))
        for i, (x0, x1) in enumerate(zip(edges, edges[1:])):
            # 25/11: điểm cắt máy nguồn rơi ĐÚNG ranh giới hai cảnh cũng là đổi khung (trước chỉ dò từ from+1)
            f0 = s["from"]
            cut_at_edge = bool(shots) and 0 < f0 < len(shots) and shots[f0] != shots[f0 - 1]
            if i == 0 and size == run_size and run_len > 0 and not cut_at_edge:
                run_len += (x1 - x0) / FPS
            else:
                run_len = (x1 - x0) / FPS
            run_size = size
            longest = max(longest, run_len)
            if run_len > 4.5 + 1e-6:
                viol.append("%s %.1f s" % (s["id"], run_len))
    viol = list(dict.fromkeys(viol))
    return not viol, "đoạn A-roll cùng cỡ dài nhất %.2f s (≤ 4,5)%s%s" % (
        longest, "; cắt máy nguồn: face_track shot" if shots else "", ("; lỗi: " + short(viol, 4)) if viol else "")


def k_q16():
    if merr:
        return False, merr
    off, mx, where, viol = 0.0, 0.0, "", []
    for s in scenes:
        if s["code"] in AROLL:
            off = 0.0
            continue
        off += s["durationInFrames"] / FPS
        if off > mx:
            mx, where = off, s["id"]
        if off > 6.0 + 1e-6:
            viol.append("%s %.1f s" % (s["id"], off))
    return not viol, "rời mặt dài nhất %.2f s tới %s (≤ 6)%s" % (mx, where or "–", ("; lỗi: " + short(viol, 4)) if viol else "")


def k_q17():
    if merr:
        return False, merr
    if len(scenes) < 2:
        return False, "chỉ có %d cảnh" % len(scenes)
    miss = missing_field(scenes, ["transitionIn"], "scenes")
    if miss:
        return False, miss
    b = scenes[1:]
    hard = sum(1 for s in b if s["transitionIn"] in HARD_CUT)
    soft = sum(1 for s in b if s["transitionIn"] == "blur")
    r = 100.0 * hard / len(b)
    return r >= 85.0, "%d/%d điểm cắt = %.1f%% (≥ 85); trong đó vào mềm T02 'blur' %d" % (hard, len(b), r, soft)


def k_q18():
    if merr:
        return False, merr
    miss = missing_field(scenes, ["transitionIn"], "scenes")
    if miss:
        return False, miss
    fx = [s["id"] + ":" + s["transitionIn"] for s in scenes if s["transitionIn"] in FX_CUT]
    unk = [s["id"] + ":" + str(s["transitionIn"]) for s in scenes if s["transitionIn"] not in HARD_CUT | FX_CUT]
    ok = len(fx) + len(unk) <= 2 and not unk
    return ok, "chuyển cảnh hiệu ứng %d (≤ 2)%s%s" % (len(fx), (": " + short(fx)) if fx else "",
                                                      ("; kiểu lạ: " + short(unk)) if unk else "")


def k_q19():
    if merr:
        return False, merr
    if terr:
        return False, terr
    offs, total, unm = [], 0, 0
    for l in layers:
        for wd in (l.get("words") or []):
            k = wkey(wd.get("w", ""))
            if not k:
                continue
            total += 1
            ims = wd.get("inMs")
            if ims is None:
                ims = round(int(wd.get("inFrame", 0)) * 1000.0 / FPS)
            cands = [t0 for (kk, t0, t1, sp) in TW if kk == k and abs(t0 - ims) <= 600]
            if not cands:
                unm += 1
                continue
            t0 = min(cands, key=lambda t: abs(t - ims))
            offs.append((ims - t0, "%s '%s'" % (l.get("id"), wd.get("w"))))
    if total == 0:
        return False, "manifest không có text_layers[].words (mốc vào từng từ)"
    if not offs:
        return False, "không khớp được từ nào với transcript (%d từ)" % total
    o = [x[0] for x in offs]
    med = statistics.median(o)
    out = [x for x in offs if not (-100 <= x[0] <= 100)]
    mr = len(offs) / float(total)
    ok = not out and med <= 0 and mr >= 0.7
    return ok, "%d/%d từ khớp transcript (%.0f%%, cần ≥ 70); lệch %d…%d ms, trung vị %.0f ms (−100…+100, trung vị ≤ 0)%s" % (
        len(offs), total, 100 * mr, min(o), max(o), med,
        ("; ngoài ngưỡng %d: %s" % (len(out), short(["%s %+d" % (x[1], x[0]) for x in out], 3))) if out else "")


def k_q20():
    if merr:
        return False, merr
    if terr:
        return False, terr
    if not TWR:
        return False, "transcript không có từ"
    speech = merge_iv([(int(w["t0"]) / 1000.0, int(w.get("t1", w["t0"])) / 1000.0) for w in TWR], gap=0.25)
    txt = []
    for l in layers:
        if l.get("role") in NAME_ROLES or l.get("role") == "note":
            continue
        s = SC.get(l.get("scene"))
        if not s:
            continue
        t_in = float(l.get("inMs", int(l.get("inFrame", s["from"])) * 1000.0 / FPS)) / 1000.0
        t_out = (float(l["outFrame"]) / FPS) if isinstance(l.get("outFrame"), (int, float)) else s1(s)
        txt.append((t_in, t_out))
    fs = [(s0(s), s1(s)) for s in scenes if s["code"] in FULLS]
    gaps = sub_iv(speech, txt + fs)
    longest = max([e - s for s, e in gaps] or [0.0])
    worst = max(gaps, key=lambda g: g[1] - g[0]) if gaps else None
    tot = sum(e - s for s, e in gaps)
    return longest <= 1.5 + 1e-6, "khoảng có lời không chữ dài nhất %.2f s%s (≤ 1,5; trừ cảnh toàn màn hình); tổng %.2f s" % (
        longest, (" ở %.2f–%.2f" % worst) if worst else "", tot)


def k_q21():
    if merr:
        return False, merr
    if perr:
        return False, "kế hoạch: " + perr
    bad, n = [], 0
    for s in scenes:
        if s["code"] == "BODY":
            continue
        n += 1
        r = ROWOF.get(s["id"])
        if r is None or r["lydo"].strip() in DASH:
            bad.append("%s %s" % (s["id"], s["code"]))
    nm = sum(1 for s in scenes if s["code"] != "BODY" and str(s.get("reason") or "").strip())
    return not bad, "%d cảnh không phải BODY, thiếu lý do %d%s; manifest có reason %d/%d" % (
        n, len(bad), (": " + short(bad)) if bad else "", nm, n)


def k_q22():
    if merr:
        return False, merr
    miss = missing_field(layers, ["missingGlyphs"], "text_layers")
    if miss:
        return False, miss
    gl = ["%s:%s" % (l.get("id"), "".join(l["missingGlyphs"])) for l in layers if l.get("missingGlyphs")]
    nf = [str(l.get("id")) for l in layers if nfc(str(l.get("text") or "")) != str(l.get("text") or "")]
    bad_ch = [str(l.get("id")) for l in layers
              if re.search(r"[�\u0000-\u0009\u000B-\u001F\u007F□]", str(l.get("text") or ""))]
    ok = not KH2_BAD and not gl and not nf and not bad_ch and not perr
    return ok, "lệch kế hoạch %d (xem KH2); font thiếu ký tự %d%s; chưa NFC %d; ký tự lỗi/ô vuông %d" % (
        len(KH2_BAD), len(gl), (": " + short(gl, 3)) if gl else "", len(nf), len(bad_ch))


def box_stats(img, box, g=24):
    import numpy as np
    hh, ww = img.shape[:2]
    x0 = int(max(0, min(ww - 2, round(box["x"]))))
    y0 = int(max(0, min(hh - 2, round(box["y"]))))
    x1 = int(max(x0 + 2, min(ww, round(box["x"] + box["w"]))))
    y1 = int(max(y0 + 2, min(hh, round(box["y"] + box["h"]))))
    sub = img[y0:y1, x0:x1].astype(np.float64)
    ys = np.linspace(0, sub.shape[0], min(g, sub.shape[0]) + 1).astype(int)
    xs = np.linspace(0, sub.shape[1], min(g, sub.shape[1]) + 1).astype(int)
    cells = []
    for i in range(len(ys) - 1):
        for j in range(len(xs) - 1):
            c = sub[ys[i]:ys[i + 1], xs[j]:xs[j + 1]].reshape(-1, 3)
            if len(c):
                cells.append(c.mean(axis=0))
    cells = np.array(cells)
    lums = [lum(c) for c in cells]
    return sum(lums) / len(lums), cells.mean(axis=0)


def k_q24():
    if merr:
        return False, merr
    if not BARE or not os.path.exists(BARE):
        return False, "không có bản nền không chữ %s (dựng lại composition với inputProps {guBare:true}; --bare)" % (
            rel(BARE) if BARE else "<bản hình>.bare.mp4")
    bi = media_info(BARE)
    if not bi or (bi.get("w"), bi.get("h")) != (W, H):
        return False, "bản nền không chữ không đọc được hoặc khác 1080x1920"
    miss = missing_field(layers, ["box", "color", "inFrame"], "text_layers")
    if miss:
        return False, miss
    tg = [l for l in layers if l.get("role") != "note" and SC.get(l.get("scene"))]
    by = {}
    for l in tg:
        s = SC[l["scene"]]
        e = send(s) - 1
        if isinstance(l.get("outFrame"), (int, float)):
            e = min(e, int(l["outFrame"]) - 1)
        m = (max(int(l["inFrame"]), s["from"]) + e) // 2
        for i in {e, m}:
            by.setdefault(i, []).append(l)
    res = {}

    def on(i, img):
        for l in by.get(i, []):
            res.setdefault(l["id"], []).append(box_stats(img, l["box"]))
    grab(BARE, list(by.keys()), (W, H), on)
    fails, infos, n = [], [], 0
    worst = None
    per = {}
    for l in tg:
        st = res.get(l["id"])
        if not st:
            fails.append("%s: không lấy được mẫu nền" % l["id"])
            continue
        hx, al = split_color(l.get("color"))
        if not re.fullmatch(r"#[0-9A-F]{6}", hx):
            fails.append("%s: màu không đọc được %s" % (l["id"], l.get("color")))
            continue
        cs = []
        for lm, mean in st:
            fg = [hex_rgb(hx)[k] * al + mean[k] * (1 - al) for k in range(3)]
            cs.append(ratio(lum(fg), lm))
        c = min(cs)
        need = None if (al < 0.999 or l.get("role") == "ghost") else (4.5 if hx in (AB, AD) else 7.0)
        per.setdefault(l["scene"], []).append("%s %.1f%s" % (str(l["id"]).split("/", 1)[-1], c, " (không ngưỡng)"
                                              if need is None else (" < %g ✗" % need if c < need else "")))
        if need is None:
            infos.append("%s %.1f:1" % (l["id"], c))
            continue
        n += 1
        if worst is None or c / need < worst[0] / worst[1]:
            worst = (c, need, l["id"])
        if c < need:
            fails.append("%s %.1f:1 < %.1f" % (l["id"], c, need))
    if infos:
        info("Q24", "chữ mờ / chữ 'ma' chỉ báo số (Rule Book chưa có ngưỡng): %s" % short(infos, 6))
    for sid in sorted(per, key=lambda x: SC[x]["from"]):  # số đo từng lớp (x:1, số thấp hơn của khung giữa / khung cuối)
        info("Q24", "số đo %s %s: %s" % (sid, SC[sid]["code"], " · ".join(per[sid])))
    return not fails and n > 0, "%d lớp có ngưỡng; thấp nhất %s%s" % (
        n, ("%s %.1f:1 (cần %.1f)" % (worst[2], worst[0], worst[1])) if worst else "–",
        ("; chưa đạt %d: %s" % (len(fails), short(fails, 4))) if fails else "")


def k_q25():
    if merr:
        return False, merr
    miss = missing_field(layers, ["outline"], "text_layers")
    if miss:
        return False, miss
    bad = [str(l.get("id")) for l in layers if l.get("outline") is not False]
    note = "không quét mã nguồn (%s)" % SRC_WHY if not src_files() else ""
    for f in src_files():
        try:
            t = strip_comments(open(f, encoding="utf-8").read())
        except Exception:
            continue
        for n, line in enumerate(t.splitlines(), 1):
            if STROKE.search(line):
                bad.append("%s:%d viền chữ" % (os.path.basename(f), n))
            for m in SHADOW.finditer(line):
                for part in re.split(r",(?![^(]*\))", m.group(2)):
                    if "none" in part:
                        continue
                    p2 = re.sub(r"(rgba?|hsla?)\([^)]*\)|#[0-9A-Fa-f]{3,8}|\$\{[^}]*\}", " ", part)
                    nums = re.findall(r"-?\d+(?:\.\d+)?(?:px|em|rem)?", p2)
                    blur = float(re.sub(r"[a-z]+", "", nums[2])) if len(nums) >= 3 else 0.0
                    if blur < 12:
                        bad.append("%s:%d bóng cứng (nhoè %g px)" % (os.path.basename(f), n, blur))
    return not bad, "%d lớp outline=false%s%s" % (len(layers) - len([b for b in bad if ":" not in b]),
                                                  ("; lỗi: " + short(bad, 4)) if bad else "",
                                                  ("; " + note) if note else "; đã quét %d file nguồn" % len(src_files()))


def k_q26():
    import numpy as np
    if merr:
        return False, merr
    if not ILL:
        return True, "không có cảnh minh hoạ"
    if not VIDEO_OK:
        return False, "không có bản hình"
    bad, meas = [], []
    for s, i1, i2 in Q26P:
        A_, B_ = FSM.get(i1), FSM.get(i2)
        if A_ is None or B_ is None:
            bad.append("%s: không trích được khung %d/%d" % (s["id"], i1, i2))
            continue
        frac = 100.0 * float((np.abs(A_ - B_) > 4).mean())
        meas.append(frac)
        if frac <= 0.5:
            bad.append("%s %s %.2f%%" % (s["id"], s["code"], frac))
    return not bad, "%d cảnh minh hoạ, khác nhau ít nhất %.2f%% điểm ảnh (> 0,5)%s" % (
        len(ILL), min(meas) if meas else 0.0, ("; đứng im: " + short(bad, 4)) if bad else "")


def k_q27():
    if merr:
        return False, merr
    miss = missing_field(scenes, ["dark"], "scenes")
    if miss:
        return False, miss
    fs = [s for s in scenes if s["code"] in FULLS]
    light = [s for s in fs if not s.get("dark")]
    bad = []
    for s in light:
        r = ROWOF.get(s["id"])
        if not r or "nen sang" not in strip_acc(r["bocuc"]).lower() or r["lydo"].strip() in DASH:
            bad.append("%s nền sáng không ghi 'nền sáng' + lý do" % s["id"])
    if not a.nen_sang_theo_anh and len(light) > 2:
        bad.append("%d cảnh nền sáng > 2" % len(light))
    if a.nen_sang_theo_anh:
        import numpy as np
        for s in fs:
            if s.get("dark"):
                bad.append("%s khai nền tối (anh chọn kem sáng)" % s["id"])
        mid = {int(s["from"] + s["durationInFrames"] * 0.6): s for s in fs}
        got = {}
        if VIDEO_OK and mid:
            grab(VIDEO, sorted(mid), (VI["w"], VI["h"]), lambda i, img: got.__setitem__(i, img.copy()))
        for i, s in sorted(mid.items()):
            im = got.get(i)
            if im is None:
                bad.append("%s không trích được khung %d" % (s["id"], i))
                continue
            c = im.reshape(-1, 3).astype(np.float32)
            lum = float((c @ np.array([0.2126, 0.7152, 0.0722], np.float32)).mean())
            edge = np.concatenate([im[:60].reshape(-1, 3), im[-60:].reshape(-1, 3)]).astype(np.float32).mean(axis=0)
            warm = edge[0] >= edge[1] >= edge[2]
            info("Q27", "%s khung %d: độ sáng TB %.0f (bản tác giả 213–222), mép trên/dưới RGB %.0f %.0f %.0f" % (s["id"], i, lum, *edge))
            if not (195 <= lum <= 235):
                bad.append("%s độ sáng TB %.0f ngoài 195–235" % (s["id"], lum))
            if not warm:
                bad.append("%s nền không ấm (R≥G≥B)" % s["id"])
    return not bad, "%d cảnh toàn màn hình, nền tối %d, nền sáng %d%s (phần mắt: xem INFO MẮT Q27)" % (
        len(fs), len(fs) - len(light), len(light), ("; " + "; ".join(bad[:3])) if bad else "")


EN = {"zero": 0, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9,
      "ten": 10, "eleven": 11, "twelve": 12, "thirteen": 13, "fourteen": 14, "fifteen": 15, "sixteen": 16,
      "seventeen": 17, "eighteen": 18, "nineteen": 19, "twenty": 20, "thirty": 30, "forty": 40, "fifty": 50,
      "sixty": 60, "seventy": 70, "eighty": 80, "ninety": 90, "hundred": 100, "thousand": 1000,
      "first": 1, "second": 2, "third": 3, "once": 1, "twice": 2, "half": 50, "double": 2}
VIN = {"mot": 1, "hai": 2, "ba": 3, "bon": 4, "tu": 4, "nam": 5, "lam": 5, "sau": 6, "bay": 7, "tam": 8,
       "chin": 9, "muoi": 10, "tram": 100, "nghin": 1000, "ngan": 1000}
NUMTOK = re.compile(r"\d[\d.,]*\d|\d")


def k_q28():
    if merr:
        return False, merr
    if terr and not SRC_TEXT:
        return False, terr + "; không có SOURCES.md"
    nums = set()
    seq = [k for (k, t0, t1, sp) in TW]
    for i, w in enumerate(seq):
        for d_ in re.findall(r"\d+", w):
            nums.add(int(d_))
        base = strip_acc(w)
        if base in EN:
            v = EN[base]
            nums.add(v)
            if i + 1 < len(seq) and 20 <= v <= 90 and strip_acc(seq[i + 1]) in EN and EN[strip_acc(seq[i + 1])] < 10:
                nums.add(v + EN[strip_acc(seq[i + 1])])
            if i + 1 < len(seq) and v < 10 and strip_acc(seq[i + 1]) in ("hundred", "thousand"):
                nums.add(v * EN[strip_acc(seq[i + 1])])
        if base in VIN and is_vi(" ".join(seq[max(0, i - 3):i + 3])):
            v = VIN[base]
            nums.add(v)
            if i + 2 < len(seq) and strip_acc(seq[i + 1]) == "muoi":
                nums.add(v * 10)
                if strip_acc(seq[i + 2]) in VIN:
                    nums.add(v * 10 + VIN[strip_acc(seq[i + 2])])
    digit_ok = set()
    for w in TWR:
        digit_ok |= {re.sub(r"\D", "", t) for t in NUMTOK.findall(str(w.get("w", "")))}
    for t in NUMTOK.findall(SRC_TEXT):
        digit_ok.add(re.sub(r"\D", "", t))
        if re.fullmatch(r"\d+", t):
            nums.add(int(t))
    bad, n = [], 0
    for l in layers:
        if l.get("role") == "note":
            continue
        for tok in NUMTOK.findall(ltext(l)):
            n += 1
            dg = re.sub(r"\D", "", tok)
            if dg in digit_ok:
                continue
            v = None
            if re.fullmatch(r"\d{1,3}([.,]\d{3})+", tok):
                v = int(dg)
            elif re.fullmatch(r"\d+([.,]\d+)?", tok):
                f = float(tok.replace(",", "."))
                v = int(f) if f.is_integer() else None
            if v is None or v not in nums:
                bad.append("%s:%s" % (l.get("id"), tok))
    return not bad, "%d con số trên màn hình, không nguồn %d%s (SOURCES.md: %s)" % (
        n, len(bad), (": " + short(bad, 4)) if bad else "", "có" if src_paths else "không")


DATE = re.compile(r"\b20\d\d-\d{1,2}-\d{1,2}\b|\b\d{1,2}/\d{1,2}(?:/\d{2,4})?\b")


def src_line_ok(name):
    for ln in SRC_TEXT.splitlines():
        if name.lower() in ln.lower() and DATE.search(ln):
            fields = [f for f in re.split(r"\s*[·|]\s*", ln.strip().strip("|")) if f.strip()]
            if len(fields) >= 3:
                return True
    return False


def k_q29():
    if perr:
        return False, "kế hoạch: %s (cột Asset là danh sách asset)" % perr
    files = []
    if os.path.isdir(ASSETS):
        for dp, dn, fn in os.walk(ASSETS):
            for f in fn:
                if os.path.splitext(f)[1].lower() in MEDIA_EXT:
                    files.append(f)
    ids = []
    for r in rows:
        ids += re.findall(r"\bA\d{2}\b", r.get("asset", ""))
    ids = sorted(set(ids))
    if not files and not ids:
        return True, "không có asset ngoài (work/assets trống, cột Asset không có mã Axx)"
    if not src_paths:
        return False, "không có SOURCES.md mà có %d file asset, %d mã asset" % (len(files), len(ids))
    bad = [f for f in files if not src_line_ok(f)] + [i for i in ids if not src_line_ok(i)]
    return not bad, "%d file trong work/assets + %d mã asset; thiếu dòng SOURCES (tên · ≥ 3 trường · ngày) %d%s" % (
        len(files), len(ids), len(bad), (": " + short(bad, 5)) if bad else "")


def k_q33():
    if merr:
        return False, merr
    miss = missing_field([l for l in layers if l.get("role") in VOICE_ROLES], ["fontFamily", "fontWeight"], "text_layers")
    if miss:
        return False, miss

    def voice(l):
        st = str(l.get("fontStyle") or "normal")
        wt = "đậm" if float(l.get("fontWeight") or 400) >= 500 else "thường"
        return (str(l["fontFamily"]), st, wt, "HOA" if l.get("upper") else "")
    vs = [l for l in layers if l.get("role") in VOICE_ROLES]
    allv = sorted({voice(l) for l in vs})
    per = {}
    for l in vs:
        per.setdefault(l.get("scene"), set()).add(voice(l))
    over = ["%s:%d" % (k, len(v)) for k, v in per.items() if len(v) > 2]
    ok = len(allv) <= 4 and not over
    return ok, "%d giọng cả video (≤ 4): %s; cảnh > 2 giọng: %s%s" % (
        len(allv), "; ".join(" ".join(x for x in v if x) for v in allv), short(over) or "0",
        "" if any("upper" in l for l in layers) else " (manifest chưa có 'upper': chữ HOA chưa tính là giọng riêng)")


def k_q34m():
    if merr:
        return False, merr
    s = scenes[-1]
    d = s["durationInFrames"] / FPS
    p = []
    if s["code"] != "TRANS" or str(s.get("kind", "")) != "cta":
        p.append("cảnh cuối %s kind=%s (cần TRANS kind 'cta')" % (s["code"], s.get("kind")))
    if not (2.0 - 0.5 / FPS <= d <= 3.0 + 0.5 / FPS):
        p.append("dài %.2f s (cần 2,0–3,0)" % d)
    if a.nen_sang_theo_anh:   # 26/11: anh chọn "Kem sáng, nhấn vàng" (25/11) → thẻ kết nền kem như cảnh toàn màn hình
        if s.get("dark"):
            p.append("thẻ kết khai nền tối (anh chọn kem sáng)")
    elif not s.get("dark"):
        p.append("không phải nền tối")
    ls = LBYS.get(s["id"], [])
    if not ls:
        p.append("không có chữ")
    low = [str(l.get("id")) for l in ls if l.get("box") and l["box"]["y"] + l["box"]["h"] > SPEECH_MAX_Y]
    if low:
        p.append("chữ dưới Y 76 %%: %s" % short(low))
    r = ROWOF.get(s["id"])
    if not r or not re.search(r"\bCTA\b", r.get("bocuc", "")):
        p.append("dòng kế hoạch tương ứng không ghi CTA")
    return not p, ("; ".join(p) if p else "cảnh %s %.2f s, nền tối, %d lớp chữ: %s" % (
        s["id"], d, len(ls), " / ".join(ltext(l) for l in sorted(ls, key=lorder))))


# ================= chạy =================
def k_q35():
    if merr:
        return False, merr
    if not VIDEO_OK:
        return False, "không có bản hình"
    import the_trong
    canh = [(s["id"], s["from"], send(s)) for s in scenes
            if s["code"] in FULLS or (s["code"] == "TRANS" and str(s.get("kind", "")) == "cta")]
    thay, so_khung = the_trong.quet(VIDEO, canh, FPS)
    thieu = [ma for ma, _, _ in canh if not so_khung.get(ma)]
    if thieu:
        return False, "không đọc được khung của cảnh " + short(thieu)
    nhan = {k.strip(): v.strip() for k, _, v in (x.partition(":") for x in a.q35_ok.split(";")) if v.strip()}
    loi, tha = [], []
    for ma, dau, _ in canh:
        for d in thay[ma]:
            dong = "%s thẻ %dx%d trống %.1f s từ +%.1f s" % (ma, d["hop"][2], d["hop"][3], d["giay"], (d["tu"] - dau) / FPS)
            (tha if ma in nhan else loi).append(dong + (" (chấp nhận: %s)" % nhan[ma] if ma in nhan else ""))
    return not loi, "%d cảnh đã soi, thẻ trống %d%s%s" % (
        len(canh), len(loi), (": " + short(loi)) if loi else "", ("; " + "; ".join(tha)) if tha else "")


run("KH1", "số cảnh manifest = số dòng kế hoạch (không thêm, không bớt), cùng mã, mốc ±1 khung, nối liền", k_kh1)
run("KH2", "chữ manifest trùng từng ký tự cột Chữ (bỏ **, ' / ', ' // ')", k_kh2)
run("Q01", "bản hình 1080x1920, 30 khung/giây, H.264, khớp manifest", k_q01)
run("Q02", "thời lượng trong khoảng", k_q02)
run("Q03", "không chữ trong 90 px mép trái/phải (trừ bleed)", k_q03)
run("Q04", "không chữ trong 180 px trên, 240 px dưới", k_q04)
run("Q05", "chữ lời nói A-roll: tâm khối trong Y 44–66 % (845–1267 px)", k_q05)
run("Q06", "thẻ tên trong Y 63–75 %, mép trái X 86 ± 10 px", k_q06)
run("Q07", "mỗi người nói đúng 1 thẻ tên, hiện 2,5–3,5 s", k_q07)
run("Q08", "mỗi khối ≤ 6 từ (≤ 7 tiếng Việt), ≤ 3 dòng", k_q08)
run("Q09", "mỗi khối ≤ 1 cụm nhấn (≤ 2 dòng), cụm nhấn ≤ 3 từ (≤ 4 tiếng)", k_q09)
run("Q10", "font-size nhỏ nhất ≥ 26 px", k_q10)
run("Q11", "≤ 2 họ font (+1 mono chỉ cho thẻ tên/nhãn)", k_q11)
run("Q12", "màu chữ + mã màu trong nguồn chỉ gồm 4 token (± độ trong suốt, + màu phụ L12 đã khai)", k_q12)
run("Q13", "màu nhấn tự vẽ trên khung A-roll ≤ 5 % mỗi khung, ≤ 8 % trung bình", k_q13)
run("Q14", "tỉ lệ A-roll 50–62 / B-roll+ảnh 20–36 / toàn màn hình 12–22 %, A-roll ≥ 45 %", k_q14)
run("Q15", "A-roll cùng cỡ khung liên tục ≤ 4,5 s", k_q15)
run("Q16", "khoảng không có mặt người nói ≤ 6 s", k_q16)
run("Q17", "tỉ lệ cắt cứng ≥ 85 % điểm cắt", k_q17)
run("Q18", "chuyển cảnh có hiệu ứng (nhoè hai đầu, hình khối) ≤ 2", k_q18)
run("Q19", "chữ – tiếng: mốc vào từng từ lệch −100…+100 ms, trung vị ≤ 0", k_q19)
run("Q20", "khoảng có lời mà không có chữ ≤ 1,5 s (trừ N04: cảnh toàn màn hình)", k_q20)
run("Q21", "mọi cảnh không phải BODY có lý do trong bản kế hoạch", k_q21)
run("Q22", "chính tả = bản kế hoạch; font đủ ký tự; NFC; không ô vuông (phần máy)", k_q22)
run("Q24", "tương phản chữ/nền: chữ ≥ 7:1, chữ màu nhấn ≥ 4,5:1 (nền lấy từ bản không chữ)", k_q24)
run("Q25", "không viền chữ, không bóng cứng (thuộc tính lớp chữ + mã nguồn)", k_q25)
run("Q26", "mọi cảnh minh hoạ còn chuyển động ở 0,5 s cuối (> 0,5 % điểm ảnh khác)", k_q26)
run("Q27", "cảnh toàn màn hình " + ("nền kem sáng, đo trên khung (lời anh 25/11)" if a.nen_sang_theo_anh else "nền tối; nền sáng ≤ 2 có ghi lý do") + " (phần máy)", k_q27)
run("Q28", "mọi số trên màn hình có trong lời nói hoặc SOURCES.md", k_q28)
run("Q29", "mọi clip/ảnh/logo có dòng SOURCES.md (nguồn, license, ngày)", k_q29)
run("Q33", "giọng chữ ≤ 4 cả video, ≤ 2 mỗi cảnh", k_q33)
run("Q34m", "thẻ CTA cuối: TRANS kind 'cta', 2,0–3,0 s, nền tối, chữ trên Y 76 %, đúng dòng CTA (phần máy)", k_q34m)
run("Q35", "không có thẻ trống đứng chờ > 0,6 s (cảnh toàn màn hình, thẻ CTA)", k_q35)

# ================= phần MẮT: chỉ in danh sách khung =================
EYE = [("Q22", "dấu tiếng Việt không lệch, không ô vuông, không hai font trong một từ"),
       ("Q23", "chữ không che mặt: mép trên khối chữ thấp hơn cằm ≥ 40 px"),
       ("Q27", "nền tối WARM_BLACK + quầng ACCENT_DARK + 1 lớp chiều sâu"),
       ("Q30", "không nhận diện kênh nguồn (tên kênh, 'Comment …', thẻ kết của họ)"),
       ("Q31", "chữ sau chủ thể bị che ≤ 30 %, viền tách nền sạch"),
       ("Q32", "da không cháy sáng, không mịn giả, mặt là vùng sáng nhất (1 khung cận)"),
       ("Q34", "thẻ CTA dùng đúng token + font + nền của video, không thẻ kết kênh khác")]
if not QA:
    info("MẮT", "không lập được 12 khung (%s) — phần Mắt (Q22, Q23, Q27, Q30–Q32, Q34) CHƯA soi" % (merr or "thiếu dữ liệu"))
else:
    chin = None
    if os.path.exists(FACE):
        try:
            fd = json.load(open(FACE, encoding="utf-8"))
            chin = [f.get("chin_y") for f in (fd["frames"] if isinstance(fd, dict) else fd)]
        except Exception:
            chin = None
    g = {q: [] for q, _ in EYE}
    for n, c in enumerate(QA, 1):
        s = c["scene"]
        ls = LBYS.get(s["id"], []) if s else []
        hint = ""
        if s and s["code"] in AROLL and any(l.get("role") in SPEECH_ROLES for l in ls):
            g["Q23"].append(n)
            tops = [l["box"]["y"] for l in ls if l.get("role") in SPEECH_ROLES and l.get("box")]
            if chin and c["idx"] < len(chin) and chin[c["idx"]] is not None and tops:
                pz = float(s.get("punch") or 1.0)
                cy = 0.3 * H + (float(chin[c["idx"]]) - 0.3 * H) * pz
                hint = " · gợi ý Q23: mép trên chữ Y %d, cằm ~Y %.0f (face_track × punch %.2f)" % (min(tops), cy, pz)
        if s and s["code"] in FULLS:
            g["Q27"].append(n)
        g["Q30"].append(n)
        if s and (s.get("behindSubject") or any(l.get("behindSubject") for l in ls)):
            g["Q31"].append(n)
        if any("màn chữ dày" in w for w in c["why"]) or any(is_vi(ltext(l)) for l in ls):
            g["Q22"].append(n)
        info("KHUNG", "%02d %.2f s (khung %d) %s %s — %s%s" % (
            n, c["idx"] / FPS, c["idx"], s["id"] if s else "?", s["code"] if s else "?", "; ".join(c["why"]), hint))
    ar = [(n, c) for n, c in enumerate(QA, 1) if c["scene"] and c["scene"]["code"] in AROLL]
    if ar:
        n32, _ = max(ar, key=lambda nc: (float(nc[1]["scene"].get("punch") or 1.0), -abs(nc[1]["idx"] - 0.6 * FPS)))
        g["Q32"].append(n32)
    if QA[-1]["scene"] and str(QA[-1]["scene"].get("kind", "")) == "cta":
        g["Q34"].append(len(QA))
    for c in QA_EXTRA:
        info("KHUNG-PHỤ", "%.2f s (khung %d) %s — %s" % (c["idx"] / FPS, c["idx"], c["scene"]["id"] if c["scene"] else "?",
                                                       "; ".join(c["why"])))
    for q, what in EYE:
        lst = g[q]
        if lst:
            info("MẮT", "%s %s: soi khung %s — KHÔNG tự cho PASS" % (q, what, ", ".join("%02d" % k for k in lst)))
        else:
            info("MẮT", "%s %s: không có khung thuộc loại này (%s)" % (
                q, what, "không có cảnh chữ sau chủ thể" if q == "Q31" else
                "cảnh cuối không phải thẻ CTA" if q == "Q34" else "kiểm lại danh sách cảnh"))
    if a.save_frames and VIDEO_OK:
        os.makedirs(a.save_frames, exist_ok=True)
        expr = "+".join("eq(n\\,%d)" % c["idx"] for c in QA)
        subprocess.run([ffmpeg_exe(), "-v", "error", "-nostdin", "-y", "-i", VIDEO, "-map", "0:v:0",
                        "-vf", "select='%s'" % expr, "-fps_mode", "passthrough", "-q:v", "3",
                        os.path.join(a.save_frames, "khung_%02d.jpg")])
        info("KHUNG", "đã ghi %d khung vào %s" % (len(QA), a.save_frames))

need = []
if scenes and not merr and any(s["code"] in AROLL and not isinstance(s.get("punch"), (int, float)) for s in scenes):
    need.append("scenes[].punch (Q15)")
if layers and not any("upper" in l for l in layers):
    need.append("text_layers[].upper (Q33, tuỳ)")
if layers and not any("outFrame" in l for l in layers):
    need.append("text_layers[].outFrame (Q20/Q24 chính xác hơn khi khối bị thay giữa cảnh, tuỳ)")
if need:
    info("MANIFEST", "trường nên bổ sung ở gu-kit export-manifest: %s" % "; ".join(need))

print("TỔNG %d/%d" % (sum(RES), len(RES)))
sys.exit(0 if RES and all(RES) else 1)
