#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-mth-p4.py — bộ kiểm pha P4 (âm thanh + master), việc minimal talking-head.

Viết 17/11/2026 (Opus 5.5) theo KHUNG-OPUS.md mục 5.0.7 + 5.3 và gu/minimal/SKILL.md pha P4, TRƯỚC khi làm P4.
Người dựng (kể cả Opus trong vai dựng) KHÔNG sửa ngưỡng để cho qua; thấy bộ kiểm sai thì báo điều phối.
Bộ kiểm chỉ ĐO. Phần tiếng do anh Long nghe và duyệt (G5); xanh ở đây chưa phải "nghiệm thu phần tiếng".
Định dạng file được đọc: check-mth-p4.FORMAT.md (cùng thư mục).

Cách gọi:
  python check-mth-p4.py --job <thư mục lượt> [--master <file>] [--locked <file>] [--nhac 18] [--sfx-nghe]
In: PASS|FAIL <mã> <điều kiểm> | <số đo>   (INFO chỉ để xem); dòng cuối TỔNG x/y; exit 0 chỉ khi đạt hết.

Sửa 26/11/2026 (điều phối v5, bản cũ check-mth-p4.v1.py) theo lời anh Long nghe master v1 25/11 20:49:
"nhạc quá nhỏ, gần như không thấy gì", "hiệu ứng tiếng - anh không nghe thấy gì cả".
  --nhac D   A4 đổi luật: thay "nhạc ≤ giọng − 25 dB ở mọi cửa sổ" (luật cũ làm nhạc chênh trung vị 30 dB, tác giả
             đo được 20–21) bằng: trung vị chênh giọng − nhạc (M 400 ms) trong [D − 3, D + 3]; mọi cửa sổ có lời:
             giọng 3 s (ebur128 S) − nhạc (M) ≥ D − 6 (so với mức giọng 3 s vì giọng thật p5 thấp hơn trung vị ~8 dB
             ở cuối từ / nghỉ ngắn: so từng 400 ms thì nhạc đều nào cũng trượt, chỉ nhạc né theo từng từ mới qua);
             mức nhạc đều: p90 − p10 độ to tức thời của nhạc trong các cửa sổ có lời ≤ 6 dB (không hụt theo cửa sổ).
             Không có cờ thì giữ luật cũ 25 dB.
  --sfx-nghe A8 SFX nghe được (mỗi cue trong sfx_cues.json, cửa sổ [t, t + 0,5 s] trên stem sfx.wav):
             (cửa sổ dừng ở cue kế tiếp nếu tới sớm hơn 0,5 s) đỉnh mẫu = mức bảng SKILL P4.3 của loại sự kiện ± 3 dB (dBFS); năng lượng dải 200–4000 Hz của SFX
             (100 ms to nhất) cao hơn nhạc cùng dải cùng 100 ms đó ≥ 3 dB (loa điện thoại không phát < 200 Hz).
             Không có cue nào thì FAIL (anh không nghe thấy SFX là lỗi).
Cột '#' có nhãn như "14b": cue 'row' khớp theo NHÃN cột # (số hoặc chuỗi), không theo số thứ tự dòng.
Chạy được trên PC (imageio-ffmpeg; PyAV khi không có ffprobe) và Mac (ffmpeg/ffprobe trên PATH Homebrew).

  A1 master: hình 1080x1920; tiếng AAC 48 kHz, ≥ 300 kbps (đếm byte gói tiếng ÷ thời lượng)
  A2 có đủ 3 stem work/audio/{voice,music,sfx}.wav, đọc được, có tiếng
  A3 stem giọng −14 LUFS ± 1 (ebur128, tích phân); đỉnh thật ≤ −1 dBTP ở stem giọng VÀ ở master
  A4 mọi cửa sổ 400 ms có lời: độ to tức thời (ebur128 M, cửa sổ 400 ms, bước 100 ms) của nhạc ≤ giọng − 25 dB.
     "Có lời" = ≥ 60 % cửa sổ nằm trong các từ của work/transcript_ms.json (không có transcript: giọng ≥ I giọng − 10)
  A5 work/sfx_cues.json: mỗi cue trỏ 1 sự kiện có trong bản kế hoạch (dòng + loại sự kiện khớp nội dung dòng),
     mỗi sự kiện ≤ 1 cue, không cue gắn với từ (không có trường từ; tổng cue ≤ số dòng + 1)
  A6 hình master trùng bản đã khoá: framemd5 của 30 khung rải đều trùng nhau, cùng số khung
  A7 mọi file nhạc + SFX khai trong sfx_cues.json có dòng SOURCES.md (tên file · ≥ 3 trường · ngày)

Mặc định đường dẫn (tính từ --job):
  --master  file "final_master*.mp4" có số phiên bản .vN lớn nhất trong output/, rồi video/, rồi work/
  --locked  bản hình anh khoá ở D5: work/visual_render_1080p.vN.mp4 có N lớn nhất (bỏ *.bare.mp4).
            Anh khoá một bản cũ hơn thì PHẢI truyền --locked.
"""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ap = argparse.ArgumentParser(description="check-mth-p4: bộ kiểm pha P4 (âm thanh + master)")
ap.add_argument("--job", required=True, help="thư mục lượt (có work/)")
ap.add_argument("--master", default=None)
ap.add_argument("--locked", default=None)
ap.add_argument("--nhac", type=float, default=None,
                help="A4 theo lời anh 25/11: trung vị chênh giọng − nhạc = D ± 3 dB (vd 18); không có thì luật cũ 25 dB")
ap.add_argument("--sfx-nghe", action="store_true", help="thêm A8: SFX nghe được (đỉnh theo bảng, dải 200–4000 Hz vượt nhạc)")
a = ap.parse_args()

JOB = os.path.abspath(a.job)
WORK = os.path.join(JOB, "work")
AUD = os.path.join(WORK, "audio")
STEMS = {k: os.path.join(AUD, k + ".wav") for k in ("voice", "music", "sfx")}
CUES = os.path.join(WORK, "sfx_cues.json")
PLAN = os.path.join(WORK, "planning_document.md")
TRS = os.path.join(WORK, "transcript_ms.json")
DASH = {"", "-", "–", "—"}
BROLL = {"BR1", "BR2", "BR3", "BR4", "IMG1", "IMG2"}
FULLS = {"FS1", "FS2", "FS3", "FS4"}
# SKILL.md pha P4.3: sự kiện hình → mức SFX (dB) của bản gốc
EVENTS = {"mo-video": ("0,00 s mở video", -17), "the-ten": ("thẻ tên vào", -14),
          "tu-khoa": ("từ khoá / hộp từ khoá hiện", -12.5), "doi-nguoi": ("cắt cứng giữa 2 người nói", -19),
          "vao-broll": ("vào B-roll / chuỗi ảnh", -11), "khung-chon": ("khung chọn / ảnh bật", -9),
          "vat-bat": ("nút / vật bật trong cảnh toàn màn hình", -13), "cao-trao": ("cao trào / số cán đích", -10)}

RES = []


def check(code, ok, what, meas):
    RES.append(bool(ok))
    print("%s %s %s | %s" % ("PASS" if ok else "FAIL", code, what, meas), flush=True)


def info(code, msg):
    print("INFO %s %s" % (code, msg), flush=True)


def run(code, what, fn):
    try:
        ok, meas = fn()
    except Exception as ex:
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


def nfc(s):
    return unicodedata.normalize("NFC", s or "")


def strip_acc(s):
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.replace("đ", "d").replace("Đ", "D")


def hkey(s):
    return re.sub(r"[^a-z0-9#]", "", strip_acc(s).lower())


# ---------------- bản kế hoạch (chép từ check-mth-p2.py) ----------------
REQ = ["#", "t0", "t1", "nguoi", "loi", "ma", "chu", "bocuc", "chuyendong", "asset", "lydo", "mau", "duyet"]


def split_row(line):
    s = line.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|"):
        s = s[:-1]
    return [p.replace("\\|", "|").strip() for p in re.split(r"(?<!\\)\|", s)]


def lab_norm(x):
    """nhãn dòng: "01" = "1" = 1; "14b" = "14B" """
    s = str(x).strip().strip("`").lower()
    m = re.fullmatch(r"0*(\d+)([a-z]?)", s)
    return (str(int(m.group(1))) + m.group(2)) if m else s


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
        r["lab"] = lab_norm(r["#"])
        rows.append(r)
    return rows


# ---------------- media ----------------
def ffmpeg_exe():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return shutil.which("ffmpeg") or "ffmpeg"


FF = ffmpeg_exe()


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


def ff_err(args):
    """chạy ffmpeg, trả stderr (văn bản)"""
    r = subprocess.run([FF, "-hide_banner", "-nostdin", "-nostats"] + args, capture_output=True)
    return r.stderr.decode("utf-8", "replace")


def ebur(path, momentary=False):
    """→ {'I': LUFS, 'TP': dBTP, 'M': {bước 100 ms: LUFS}} đo bằng ebur128 của ffmpeg"""
    err = ff_err(["-i", path, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"])
    out = {"I": None, "TP": None, "M": {}, "S": {}}
    summ = err[err.rfind("Summary:"):] if "Summary:" in err else ""
    m = re.search(r"\bI:\s*(-?[\d.]+|-inf)\s*LUFS", summ)
    if m:
        out["I"] = float(m.group(1)) if m.group(1) != "-inf" else -999.0
    m = re.search(r"Peak:\s*(-?[\d.]+|-inf)\s*dBFS", summ)
    if m:
        out["TP"] = float(m.group(1)) if m.group(1) != "-inf" else -999.0
    if momentary:
        for t, mv in re.findall(r"\bt:\s*([\d.]+)\s+TARGET:\S+\s+LUFS\s+M:\s*(-?[\d.]+|-inf)", err):
            out["M"][int(round(float(t) * 10))] = float(mv) if mv != "-inf" else -999.0
        for t, sv in re.findall(r"\bt:\s*([\d.]+)\s+TARGET:\S+\s+LUFS\s+M:\s*\S+\s+S:\s*(-?[\d.]+|-inf)", err):
            out["S"][int(round(float(t) * 10))] = float(sv) if sv != "-inf" else -999.0
    return out


def latest(patterns):
    best, bn = None, -1
    for pat in patterns:
        for p in glob.glob(pat):
            b = os.path.basename(p)
            if b.endswith(".bare.mp4"):
                continue
            m = re.search(r"\.v(\d+)", b)
            n = int(m.group(1)) if m else 0
            if n > bn or (n == bn and best and os.path.getmtime(p) > os.path.getmtime(best)):
                best, bn = p, n
        if best:
            return best
    return best


MASTER = os.path.abspath(a.master) if a.master else latest(
    [os.path.join(JOB, d, "final_master*.mp4") for d in ("output", "video", "work")])
LOCKED = os.path.abspath(a.locked) if a.locked else latest([os.path.join(WORK, "visual_render_1080p*.mp4")])
MI = media_info(MASTER) if MASTER and os.path.exists(MASTER) else None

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

src_paths = [p for p in [os.path.join(JOB, "SOURCES.md"), os.path.join(WORK, "SOURCES.md")] if os.path.exists(p)]
SRC_TEXT = "\n".join(open(p, encoding="utf-8").read() for p in src_paths)
CJ, cerr = None, None
if not os.path.exists(CUES):
    cerr = "không có work/sfx_cues.json"
else:
    try:
        CJ = json.load(open(CUES, encoding="utf-8"))
        if not isinstance(CJ, dict) or not isinstance(CJ.get("cues"), list):
            cerr = "sfx_cues.json phải là object có mảng 'cues' (xem check-mth-p4.FORMAT.md)"
    except Exception as ex:
        cerr = "sfx_cues.json đọc lỗi: %r" % (ex,)

info("VÀO", "master=%s · bản khoá=%s · stem: %s · sfx_cues=%s · kế hoạch=%s · SOURCES=%s" % (
    rel(MASTER) if MI else "–", rel(LOCKED) if LOCKED and os.path.exists(LOCKED) else "–",
    " ".join(k for k, p in STEMS.items() if os.path.exists(p)) or "–", "có" if not cerr else "–",
    "có" if not perr else "–", "có" if src_paths else "–"))


# ================= các mục kiểm =================
def k_a1():
    if not MI:
        return False, "không có file master (output/final_master_1080x1920.vN.mp4; --master)"
    p = []
    if (MI.get("w"), MI.get("h")) != (1080, 1920):
        p.append("hình %sx%s" % (MI.get("w"), MI.get("h")))
    if MI.get("acount", 0) < 1:
        return False, "master không có luồng tiếng · hình %sx%s" % (MI.get("w"), MI.get("h"))
    if MI.get("acodec") != "aac":
        p.append("tiếng %s (cần aac)" % MI.get("acodec"))
    if MI.get("asr") != 48000:
        p.append("%s Hz (cần 48000)" % MI.get("asr"))
    err = ff_err(["-v", "info", "-i", MASTER, "-map", "0:a:0", "-c", "copy", "-f", "null", "-"])
    m = re.findall(r"audio:\s*([\d.]+)\s*(KiB|kB|MiB|MB|B)\b", err)
    dur = MI.get("adur") or MI.get("dur") or 0
    kbps = None
    if m and dur > 0:
        v, u = float(m[-1][0]), m[-1][1]
        byt = v * {"B": 1, "kB": 1000, "KiB": 1024, "MB": 1e6, "MiB": 1048576}[u]
        kbps = byt * 8 / dur / 1000.0
    if kbps is None:
        p.append("không đo được bitrate tiếng")
    elif kbps < 300:
        p.append("tiếng %.0f kbps (cần ≥ 300)" % kbps)
    return not p, ("; ".join(p) + " · " if p else "") + "hình %sx%s; tiếng %s %s Hz %s kbps; %.2f s · %s" % (
        MI.get("w"), MI.get("h"), MI.get("acodec"), MI.get("asr"), "%.0f" % kbps if kbps else "?", dur, rel(MASTER))


STEM_INFO = {}


def k_a2():
    p, meas = [], []
    for k, path in STEMS.items():
        if not os.path.exists(path):
            p.append("thiếu work/audio/%s.wav" % k)
            continue
        mi = media_info(path)
        if not mi or mi.get("acount", 0) < 1 or not (mi.get("adur") or mi.get("dur")):
            p.append("%s.wav không đọc được / không có tiếng" % k)
            continue
        STEM_INFO[k] = mi
        meas.append("%s %.2f s %s Hz" % (k, mi.get("adur") or mi.get("dur"), mi.get("asr")))
    if MI and STEM_INFO:
        md = MI.get("adur") or MI.get("dur") or 0
        off = ["%s %.2f s" % (k, (v.get("adur") or v.get("dur")) - md) for k, v in STEM_INFO.items()
               if abs((v.get("adur") or v.get("dur")) - md) > 0.1]
        if off:
            info("A2", "stem lệch thời lượng master > 0,1 s: %s" % ", ".join(off))
    return not p, ("; ".join(p) + " · " if p else "") + ("; ".join(meas) or "không có stem nào")


EB = {}


def k_a3():
    if not os.path.exists(STEMS["voice"]):
        return False, "thiếu work/audio/voice.wav"
    ev = EB.setdefault("voice", ebur(STEMS["voice"], momentary=True))
    p = []
    if ev["I"] is None:
        return False, "không đo được độ to stem giọng"
    if not (-15.0 <= ev["I"] <= -13.0):
        p.append("giọng %.1f LUFS (cần −14 ± 1)" % ev["I"])
    if ev["TP"] is None or ev["TP"] > -1.0:
        p.append("đỉnh giọng %s dBTP (cần ≤ −1)" % ev["TP"])
    tpm = None
    if MI:
        em = EB.setdefault("master", ebur(MASTER))
        tpm = em["TP"]
        if tpm is None or tpm > -1.0:
            p.append("đỉnh master %s dBTP (cần ≤ −1)" % tpm)
        if em["I"] is not None:
            info("A3", "master tích phân %.1f LUFS (chỉ để xem)" % em["I"])
    else:
        p.append("không có master để đo đỉnh")
    return not p, ("; ".join(p) + " · " if p else "") + "giọng %.1f LUFS, đỉnh %.1f dBTP; master đỉnh %s dBTP" % (
        ev["I"], ev["TP"] if ev["TP"] is not None else float("nan"), ("%.1f" % tpm) if tpm is not None else "?")


def k_a4():
    if not os.path.exists(STEMS["voice"]) or not os.path.exists(STEMS["music"]):
        return False, "thiếu stem %s" % ", ".join(k for k in ("voice", "music") if not os.path.exists(STEMS[k]))
    ev = EB.setdefault("voice", ebur(STEMS["voice"], momentary=True))
    em = EB.setdefault("music", ebur(STEMS["music"], momentary=True))
    if not ev["M"]:
        return False, "không đọc được độ to tức thời của giọng (ebur128)"
    words, how = [], ""
    if os.path.exists(TRS):
        try:
            d = json.load(open(TRS, encoding="utf-8"))
            words = [(int(w["t0"]) / 1000.0, int(w["t1"]) / 1000.0)
                     for w in (d["words"] if isinstance(d, dict) else d) if isinstance(w, dict) and "t0" in w]
        except Exception as ex:
            info("A4", "transcript_ms.json lỗi (%r) → dùng mức giọng để biết chỗ có lời" % (ex,))
    win = []
    if words:
        how = "có lời theo transcript (≥ 60 % cửa sổ là từ)"
        for k in sorted(ev["M"]):
            t1 = k / 10.0
            t0 = t1 - 0.4
            if t0 < 0:
                continue
            cov = sum(max(0.0, min(t1, b) - max(t0, a_)) for a_, b in words)
            if cov >= 0.6 * 0.4:
                win.append(k)
    else:
        thr = (ev["I"] if ev["I"] is not None else -14.0) - 10.0
        how = "không có transcript: có lời = giọng ≥ %.1f LUFS" % thr
        win = [k for k, v in ev["M"].items() if v >= thr]
    if not win:
        return False, "không có cửa sổ có lời nào (%s)" % how
    if a.nhac is not None:
        return a4_nhac(win, ev, em, how)
    worst, viol = None, []
    for k in win:
        v = ev["M"].get(k, -999.0)
        mu = em["M"].get(k, -999.0)
        d = v - mu
        if worst is None or d < worst[0]:
            worst = (d, k / 10.0, v, mu)
        if d < 25.0:
            viol.append("%.1f s (%.1f dB)" % (k / 10.0, d))
    return not viol, "%d cửa sổ 400 ms có lời; chênh nhỏ nhất %.1f dB ở %.1f s (giọng %.1f, nhạc %.1f LUFS); dưới 25 dB: %d%s · %s" % (
        len(win), worst[0], worst[1], worst[2], worst[3], len(viol), (" (" + short(viol, 4) + ")") if viol else "", how)


def pct(xs, q):
    xs = sorted(xs)
    if not xs:
        return float("nan")
    k = (len(xs) - 1) * q
    i = int(k)
    return xs[i] if i + 1 >= len(xs) else xs[i] + (xs[i + 1] - xs[i]) * (k - i)


def a4_nhac(win, ev, em, how):
    D = float(a.nhac)
    diffs, mus = [], []
    for k in win:
        v = ev["M"].get(k, -999.0)
        mu = em["M"].get(k, -999.0)
        diffs.append((v - mu, k / 10.0))
        mus.append(mu)
    med = pct([d for d, _ in diffs], 0.5)
    # sàn: so nhạc (M, 400 ms) với mức giọng 3 s (S): chỗ giọng nhỏ tự nhiên (cuối từ, nghỉ ngắn) không tính là nhạc lấn
    # S chỉ đủ 3 s từ t = 3,0 s; trước đó (cửa sổ đệm im lặng) lấy S tại 3,0 s
    lo = [(ev["S"].get(max(k, 30), -999.0) - em["M"].get(k, -999.0), k / 10.0) for k in win]
    lo = [(d, t) for d, t in lo if d < D - 6]
    spread = pct(mus, 0.9) - pct(mus, 0.1)
    p = []
    if not (D - 3 <= med <= D + 3):
        p.append("trung vị chênh %.1f dB ngoài [%.0f, %.0f]" % (med, D - 3, D + 3))
    if lo:
        p.append("%d cửa sổ giọng(3 s) − nhạc < %.0f dB (%s)" % (len(lo), D - 6, short(["%.1f s (%.1f dB)" % (t, d) for d, t in lo], 4)))
    if spread > 6.0:
        p.append("nhạc không đều: p90 − p10 = %.1f dB (> 6)" % spread)
    mn = min(diffs)
    return not p, ("; ".join(p) + " · " if p else "") + (
        "--nhac %.0f: %d cửa sổ 400 ms có lời; chênh trung vị %.1f dB, nhỏ nhất %.1f dB ở %.1f s; nhạc p10 %.1f / p90 %.1f LUFS"
        " (lệch %.1f dB) · %s" % (D, len(win), med, mn[0], mn[1], pct(mus, 0.1), pct(mus, 0.9), spread, how))


def event_ok(ev, r, prev):
    """sự kiện loại ev có thật ở dòng r của bản kế hoạch không → (đúng/sai, lý do)"""
    bc = strip_acc(r["bocuc"]).lower()
    cd = strip_acc(r["chuyendong"]).lower()
    if ev == "mo-video":
        return r["n"] == 1, "chỉ ở dòng 1"
    if ev == "the-ten":
        return r["code"] == "SPK" or "the ten" in bc, "dòng phải là SPK hoặc ghi 'thẻ tên'"
    if ev == "tu-khoa":
        return "**" in r["chu"], "cột Chữ phải có cụm nhấn **…**"
    if ev == "doi-nguoi":
        a_ = r["nguoi"].strip()
        b = prev["nguoi"].strip() if prev else ""
        return bool(prev) and a_ not in DASH and b not in DASH and a_ != b, "người nói phải đổi so với dòng trước"
    if ev == "vao-broll":
        return r["code"] in BROLL, "dòng phải là BR1–BR4 / IMG1–IMG2"
    if ev == "khung-chon":
        return r["code"] in ("BR3", "IMG1", "IMG2") or "khung chon" in bc, "dòng phải là BR3/IMG1/IMG2 hoặc ghi 'khung chọn'"
    if ev == "vat-bat":
        return r["code"] in FULLS, "dòng phải là FS1–FS4"
    if ev == "cao-trao":
        return r["code"] == "FS2" or "can dich" in cd or "cao trao" in cd + " " + bc, \
            "dòng phải là FS2 hoặc ghi 'cán đích' / 'cao trào'"
    return False, "loại sự kiện lạ"


def row_index(rn):
    """cue 'row' (số hoặc nhãn như "14b") → chỉ số trong rows theo NHÃN cột #; không có → None"""
    if isinstance(rn, bool) or not isinstance(rn, (int, str)):
        return None
    key = lab_norm(rn)
    for j, r in enumerate(rows):
        if r.get("lab") == key:
            return j
    return None


def k_a5():
    if cerr:
        return False, cerr
    if perr:
        return False, "kế hoạch: " + perr
    cues = CJ["cues"]
    bad, seen, lv = [], {}, []
    for i, c in enumerate(cues, 1):
        if not isinstance(c, dict):
            bad.append("cue %d không phải object" % i)
            continue
        if any(k in c for k in ("word", "w", "word_index", "words")):
            bad.append("cue %d gắn với từ (%s)" % (i, ",".join(k for k in ("word", "w", "word_index", "words") if k in c)))
        miss = [k for k in ("t_ms", "row", "event", "file") if k not in c]
        if miss:
            bad.append("cue %d thiếu %s" % (i, ",".join(miss)))
            continue
        ev, rn = str(c["event"]), c["row"]
        if ev not in EVENTS:
            bad.append("cue %d loại '%s' không có trong bảng SKILL.md P4.3" % (i, ev))
            continue
        ri = row_index(rn)
        if ri is None:
            bad.append("cue %d dòng %s không có (khớp theo nhãn cột #)" % (i, rn))
            continue
        r = rows[ri]
        rn = r["#"].strip()
        ok, why = event_ok(ev, r, rows[ri - 1] if ri >= 1 else None)
        if not ok:
            bad.append("cue %d %s@dòng %s: %s" % (i, ev, rn, why))
        t = float(c["t_ms"]) / 1000.0
        if r["t0f"] is None or not (r["t0f"] - 0.3 <= t <= r["t1f"] + 0.3):
            bad.append("cue %d lúc %.2f s ngoài dòng %s (%s–%s)" % (i, t, rn, r["t0"], r["t1"]))
        if ev == "mo-video" and t > 0.3:
            bad.append("cue %d mở video lúc %.2f s (cần ≤ 0,3)" % (i, t))
        key = (rn, ev)
        if key in seen:
            bad.append("dòng %s sự kiện %s có %d cue" % (rn, ev, seen[key] + 1))
        seen[key] = seen.get(key, 0) + 1
        if isinstance(c.get("db"), (int, float)) and abs(float(c["db"]) - EVENTS[ev][1]) > 3:
            lv.append("cue %d %s %+.0f dB (bảng %+.1f)" % (i, ev, float(c["db"]), EVENTS[ev][1]))
    if len(cues) > len(rows) + 1:
        bad.append("%d cue > số dòng + 1 (%d): nghi đặt theo từng từ" % (len(cues), len(rows) + 1))
    if lv:
        info("A5", "mức lệch bảng SKILL.md P4.3 > 3 dB (chỉ để xem, anh nghe quyết): %s" % short(lv, 5))
    return not bad, "%d cue / %d dòng kế hoạch; sai %d%s" % (len(cues), len(rows), len(bad),
                                                              (": " + short(bad, 4)) if bad else "")


def framemd5(path, idxs):
    expr = "+".join("eq(n\\,%d)" % i for i in idxs)
    r = subprocess.run([FF, "-v", "error", "-nostdin", "-i", path, "-map", "0:v:0", "-vf", "select='%s'" % expr,
                        "-fps_mode", "passthrough", "-f", "framemd5", "-"], capture_output=True)
    out = []
    for ln in r.stdout.decode("utf-8", "replace").splitlines():
        if ln.startswith("#"):
            continue
        parts = [x.strip() for x in ln.split(",")]
        if len(parts) >= 6:
            out.append(parts[5])
    return out


def k_a6():
    if not MI:
        return False, "không có file master"
    if not LOCKED or not os.path.exists(LOCKED):
        return False, "không có bản hình đã khoá (work/visual_render_1080p.vN.mp4; --locked)"
    li = media_info(LOCKED)
    nm, nl = int(MI.get("frames") or 0), int((li or {}).get("frames") or 0)
    if not nm or not nl:
        return False, "không đếm được số khung (master %s, bản khoá %s)" % (nm, nl)
    n = min(nm, nl)
    idxs = sorted({int(round(k * (n - 1) / 29.0)) for k in range(30)})
    hm, hl = framemd5(MASTER, idxs), framemd5(LOCKED, idxs)
    if len(hm) != len(idxs) or len(hl) != len(idxs):
        return False, "framemd5 thiếu khung (master %d, bản khoá %d / %d)" % (len(hm), len(hl), len(idxs))
    diff = [idxs[i] for i in range(len(idxs)) if hm[i] != hl[i]]
    ok = not diff and nm == nl
    return ok, "%d/%d khung trùng framemd5; số khung master %d, bản khoá %d%s · khoá = %s" % (
        len(idxs) - len(diff), len(idxs), nm, nl, ("; khác ở khung " + short(diff, 5)) if diff else "", rel(LOCKED))


DATE = re.compile(r"\b20\d\d-\d{1,2}-\d{1,2}\b|\b\d{1,2}/\d{1,2}(?:/\d{2,4})?\b")


def src_line_ok(name):
    for ln in SRC_TEXT.splitlines():
        if name.lower() in ln.lower() and DATE.search(ln):
            fields = [f for f in re.split(r"\s*[·|]\s*", ln.strip().strip("|")) if f.strip()]
            if len(fields) >= 3:
                return True
    return False


def k_a7():
    if cerr:
        return False, cerr
    mus = CJ.get("music")
    mus = [m.get("file") if isinstance(m, dict) else m for m in (mus if isinstance(mus, list) else [])]
    mus = [m for m in mus if isinstance(m, str) and m.strip()]
    sfx = sorted({str(c.get("file")) for c in CJ["cues"] if isinstance(c, dict) and c.get("file")})
    p = []
    if not mus:
        p.append("sfx_cues.json không khai file nhạc ('music')")
    if not src_paths:
        p.append("không có SOURCES.md")
    names = sorted({os.path.basename(x.replace("\\", "/")) for x in mus + sfx})
    miss = [nm for nm in names if not src_line_ok(nm)]
    if miss:
        p.append("thiếu dòng SOURCES (tên · ≥ 3 trường · ngày): %s" % short(miss, 5))
    gone = [x for x in mus + sfx if not os.path.exists(os.path.join(WORK, x)) and not os.path.exists(os.path.join(JOB, x))]
    if gone:
        info("A7", "file khai trong sfx_cues.json không thấy trong work/ hoặc thư mục lượt: %s" % short(gone, 5))
    return not p, ("; ".join(p) + " · " if p else "") + "%d file nhạc + %d file SFX; có dòng SOURCES %d/%d" % (
        len(mus), len(sfx), len(names) - len(miss), len(names))


def pcm(path, sr=48000):
    """→ mảng float32 [mẫu, 2] (ffmpeg giải mã, giữ 2 kênh)"""
    import numpy as np
    r = subprocess.run([FF, "-v", "error", "-nostdin", "-i", path, "-map", "0:a:0", "-ac", "2", "-ar", str(sr),
                        "-f", "f32le", "-"], capture_output=True)
    x = np.frombuffer(r.stdout, dtype=np.float32)
    return x[: len(x) // 2 * 2].reshape(-1, 2)


def band_db(seg, sr, f0=200.0, f1=4000.0):
    """độ to (dBFS RMS) của đoạn trong dải f0–f1 Hz (lọc bằng FFT, trung bình 2 kênh)"""
    import numpy as np
    if len(seg) < 16:
        return -999.0
    m = seg.mean(axis=1).astype(np.float64)
    F = np.fft.rfft(m)
    fr = np.fft.rfftfreq(len(m), 1.0 / sr)
    F[(fr < f0) | (fr > f1)] = 0
    y = np.fft.irfft(F, n=len(m))
    rms = float(np.sqrt(np.mean(y * y)))
    return 20 * np.log10(rms) if rms > 1e-9 else -999.0


def k_a8():
    import numpy as np
    if cerr:
        return False, cerr
    for k in ("sfx", "music"):
        if not os.path.exists(STEMS[k]):
            return False, "thiếu stem %s.wav" % k
    cues = [c for c in CJ["cues"] if isinstance(c, dict) and "t_ms" in c and str(c.get("event")) in EVENTS]
    if not cues:
        return False, "không có cue SFX nào (anh 25/11: 'hiệu ứng tiếng - anh không nghe thấy gì cả')"
    sr = 48000
    X, M = pcm(STEMS["sfx"], sr), pcm(STEMS["music"], sr)
    bad, ok_ = [], 0
    for i, c in enumerate(cues, 1):
        ev = str(c["event"])
        want = EVENTS[ev][1]
        t = float(c["t_ms"]) / 1000.0
        nxt = min([float(d["t_ms"]) / 1000.0 for d in cues if float(d["t_ms"]) / 1000.0 > t] + [t + 0.5])
        a0, a1 = int(t * sr), int(min(t + 0.5, nxt) * sr)
        seg = X[a0:a1]
        if len(seg) < sr // 20:
            bad.append("cue %d %s @%.2f s: ngoài stem" % (i, ev, t))
            continue
        pk = float(np.max(np.abs(seg)))
        pk_db = 20 * np.log10(pk) if pk > 1e-9 else -999.0
        # 100 ms to nhất của SFX trong dải 200–4000 Hz, so với nhạc cùng 100 ms
        best = (-999.0, a0)
        step = sr // 50
        for b in range(a0, max(a0 + 1, a1 - sr // 10), step):
            v = band_db(X[b:b + sr // 10], sr)
            if v > best[0]:
                best = (v, b)
        mu = band_db(M[best[1]:best[1] + sr // 10], sr)
        why = []
        if abs(pk_db - want) > 3.0:
            why.append("đỉnh %.1f dBFS (bảng %.1f ± 3)" % (pk_db, want))
        if best[0] - mu < 3.0:
            why.append("dải 200–4000 Hz SFX %.1f vs nhạc %.1f dB (cần vượt ≥ 3)" % (best[0], mu))
        if why:
            bad.append("cue %d %s @%.2f s: %s" % (i, ev, t, ", ".join(why)))
        else:
            ok_ += 1
    return not bad, "%d/%d cue nghe được (đỉnh theo bảng ± 3 dB, dải 200–4000 Hz vượt nhạc ≥ 3 dB)%s" % (
        ok_, len(cues), ("; sai: " + short(bad, 4)) if bad else "")


run("A1", "master 1080x1920, tiếng AAC 48 kHz ≥ 300 kbps", k_a1)
run("A2", "có 3 stem work/audio/{voice,music,sfx}.wav", k_a2)
run("A3", "giọng −14 LUFS ± 1 (stem giọng); đỉnh ≤ −1 dBTP (giọng + master)", k_a3)
if a.nhac is None:
    run("A4", "mọi cửa sổ 400 ms có lời: nhạc ≤ giọng − 25 dB", k_a4)
else:
    run("A4", "nhạc theo lời anh 25/11: trung vị chênh %.0f ± 3 dB, giọng 3 s − nhạc ≥ %.0f dB mọi cửa sổ, nhạc đều (p90 − p10 ≤ 6 dB)" % (
        a.nhac, a.nhac - 6), k_a4)
run("A5", "mỗi cue SFX trỏ 1 sự kiện của bản kế hoạch, ≤ 1 cue/sự kiện, không cue theo từ", k_a5)
run("A6", "hình master trùng bản đã khoá (framemd5 30 khung rải đều)", k_a6)
run("A7", "mọi nhạc + SFX có dòng SOURCES.md", k_a7)
if a.sfx_nghe:
    run("A8", "SFX nghe được: đỉnh theo bảng SKILL P4.3 ± 3 dB, dải 200–4000 Hz vượt nhạc ≥ 3 dB", k_a8)
info("TIẾNG", "bộ kiểm chỉ đo; phần tiếng chỉ nghiệm thu khi anh Long nghe master và nói ổn (G5)")
print("TỔNG %d/%d" % (sum(RES), len(RES)))
sys.exit(0 if RES and all(RES) else 1)
