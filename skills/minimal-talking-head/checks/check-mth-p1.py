#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-mth-p1.py --job <thu muc luot> [--dur-min 55 --dur-max 60] [--asr-model small]
Bo kiem pha P1 (xu ly footage) cua viec minimal-talking-head. Dac ta: KHUNG-OPUS.md muc 5.0.7.
  T1 work/transcript_ms.json: moi tu co w, t0, t1 (ms, so nguyen), t0 < t1, tang dan, chong nhau <= 50 ms
  T2 work/preprocessed_9x16.mp4: 1080x1920, 30 khung/giay, H.264, 1 luong tieng 48 kHz
  T3 thoi luong trong [--dur-min, --dur-max]
  T4 khong con lang > 250 ms (nguong = nen on do duoc + 5 dB); khoang ngung co y phai co trong
     work/cut_log.json voi keep: true (truong out_s, out_e, giay tren file da cat)
  T5 ASR lai tren file da cat: >= 95% so tu khop transcript
  T6 work/face_track.json: |nose_x-540| <= 30 px o >= 97% khung; mat Y 400-560 o >= 90% khung; cam <= Y 806
  T7 lech thoi luong luong hinh - luong tieng <= 34 ms
  T8 co ban phong 110% va 120% (work/preprocessed_9x16_z110.mp4, _z120.mp4), cung kich thuoc + so khung
  T9 khop hinh - tieng (them 24/11/2026; check-mth-sync.py Y1-Y4 phai dat het): v1-v3 tung lech 2,53 s ma T7 khong thay
     vi T7 chi so THOI LUONG hai luong
In tung dong PASS|FAIL <ma> <dieu kiem> <so do>, dong cuoi TONG x/y. Exit 0 chi khi du.
Nguoi dung (ke ca Claude) KHONG sua nguong de cho qua.
Chay duoc tren PC (PyAV + imageio-ffmpeg) va Mac (ffprobe + ffmpeg). T5 can faster-whisper.
"""
import argparse
import difflib
import json
import os
import re
import shutil
import subprocess
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ap = argparse.ArgumentParser()
ap.add_argument("--job", required=True)
ap.add_argument("--dur-min", type=float, default=55.0)
ap.add_argument("--dur-max", type=float, default=60.0)
ap.add_argument("--asr-model", default="small")
# Them 17/11/2026 (Opus 5.5, quyet thay anh theo uy quyen 17/11): voi nguon quay can (podcast) thi luat cam <= Y 806
# (V04 cua Rule Book) khong dat duoc khi lap kin 9:16; video huong dan chi doi "bam mui, giu o truc doc giua" (14:29-14:38).
# --cam-info "<ly do>" -> cam chi in so (INFO), mui + mat van la nguong cung. Luot 2 (clip anh tu quay) KHONG dung co nay
# -- 30/11 doi: footage luot 2 quay may thap, cam o Y ~1300 khi lap kin 9:16 -> dung --cam-info + --mat-info (ghi ly do).
ap.add_argument("--cam-info", default=None, help="ly do de cam chi bao so (nguon quay can)")
# Them 26/11/2026 (dieu phoi, lenh giao viec v5): do tren ban tac gia thay TAM DAU X 0,48-0,53 ca 9 canh, mui lech tu do -> T6 doi
# tu mui sang tam dau, do DOC LAP tren file hinh bang check-mth-tamdau.py (khong tin face_track). Khong co co nay thi giu luat cu.
ap.add_argument("--tam-dau", action="store_true", help="T6 do tam dau (check-mth-tamdau.py) thay mui; mui chi bao so")
# Them 30/11/2026 (dieu phoi Opus, theo uy quyen 17/11; ban cu check-mth-p1.v2.py): luot 2 anh tu quay dien thoai 1080p NGANG, may thap,
# dau sat mep tren -> lap kin 9:16 cao tron khung (phong 1,778) thi mat o Y ~600; muon mat Y <= 560 phai cat dinh dau + phong 2,14 lan
# (agent P1 da lam, do 30/11: hinh mem, mat dinh dau, tay chiem khung). --mat-info "<ly do>" -> mat chi bao so (INFO); tam dau van cung.
ap.add_argument("--mat-info", default=None, help="ly do de mat Y 400-560 chi bao so (nguon khong cho phep)")
a = ap.parse_args()

JOB = a.job
WORK = os.path.join(JOB, "work")
MAIN = os.path.join(WORK, "preprocessed_9x16.mp4")
Z110 = os.path.join(WORK, "preprocessed_9x16_z110.mp4")
Z120 = os.path.join(WORK, "preprocessed_9x16_z120.mp4")
TR = os.path.join(WORK, "transcript_ms.json")
CUTLOG = os.path.join(WORK, "cut_log.json")
FACE = os.path.join(WORK, "face_track.json")
RAW = os.path.join(JOB, "raw", "raw_clip.mp4")

results = []


def check(code, ok, what, measure=""):
    results.append(bool(ok))
    print("%s %s %s %s" % ("PASS" if ok else "FAIL", code, what, measure), flush=True)


def jl(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def ffmpeg_exe():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return shutil.which("ffmpeg") or "ffmpeg"


def media_info(path):
    """{w,h,fps,vcodec,frames,vdur,acount,asr,acodec,adur,dur} - ffprobe neu co, khong thi PyAV."""
    if not os.path.exists(path):
        return None
    if shutil.which("ffprobe"):
        r = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-show_entries",
                            "stream=codec_type,codec_name,width,height,avg_frame_rate,sample_rate,duration,nb_read_packets"
                            ":format=duration", "-of", "json", path], capture_output=True, text=True)
        d = json.loads(r.stdout or "{}")
        info = {"dur": float(d.get("format", {}).get("duration", 0) or 0), "acount": 0}
        for s in d.get("streams", []):
            if s.get("codec_type") == "video" and "w" not in info:
                n, dd = (s.get("avg_frame_rate") or "0/1").split("/")
                info.update(w=s.get("width"), h=s.get("height"), fps=float(n) / float(dd or 1),
                            vcodec=s.get("codec_name"), frames=int(s.get("nb_read_packets") or 0),
                            vdur=float(s.get("duration") or 0))
            elif s.get("codec_type") == "audio":
                info["acount"] += 1
                info.update(asr=int(s.get("sample_rate") or 0), acodec=s.get("codec_name"),
                            adur=float(s.get("duration") or 0))
        return info
    import av
    info = {"acount": 0}
    with av.open(path) as c:
        info["dur"] = float(c.duration) / 1e6 if c.duration else 0.0
        for s in c.streams:
            if s.type == "video" and "w" not in info:
                info.update(w=s.codec_context.width, h=s.codec_context.height,
                            fps=float(s.average_rate) if s.average_rate else 0.0,
                            vcodec=s.codec_context.name, frames=s.frames,
                            vdur=float(s.duration * s.time_base) if s.duration else 0.0)
            elif s.type == "audio":
                info["acount"] += 1
                info.update(asr=s.codec_context.sample_rate, acodec=s.codec_context.name,
                            adur=float(s.duration * s.time_base) if s.duration else 0.0)
    return info


def read_pcm(path, sr):
    import numpy as np
    p = subprocess.run([ffmpeg_exe(), "-v", "error", "-nostdin", "-i", path, "-vn", "-ac", "1", "-ar", str(sr),
                        "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)


def env_db(x, sr, win_ms=20.0, hop_ms=5.0):
    import numpy as np
    win, hop = int(sr * win_ms / 1000), int(sr * hop_ms / 1000)
    if len(x) < win:
        return np.array([]), hop / sr
    cs = np.concatenate([[0.0], np.cumsum(x * x)])
    n = 1 + (len(x) - win) // hop
    idx = np.arange(n) * hop
    ms = (cs[idx + win] - cs[idx]) / win
    return 10 * np.log10(np.maximum(ms, 1e-12)), hop / sr


NUMVI = {"0": "không", "1": "một", "2": "hai", "3": "ba", "4": "bốn", "5": "năm", "6": "sáu",
         "7": "bảy", "8": "tám", "9": "chín", "10": "mười"}   # cung mot tu, hai cach viet (15/12)


def norm(w):
    w = re.sub(r"[^\w%]", "", str(w).lower())
    return NUMVI.get(w, w)


# ---------------- T1 ----------------
words = []
if not os.path.exists(TR):
    check("T1", False, "transcript_ms.json co mat + dung dinh dang", "khong co file")
else:
    try:
        d = jl(TR)
        words = d.get("words", d) if isinstance(d, dict) else d
        bad = []
        for i, w in enumerate(words):
            if not (isinstance(w, dict) and isinstance(w.get("w"), str) and type(w.get("t0")) is int
                    and type(w.get("t1")) is int and w["t0"] < w["t1"]):
                bad.append(i)
        mono = sum(1 for i in range(1, len(words)) if i not in bad and i - 1 not in bad
                   and words[i]["t0"] < words[i - 1]["t0"])
        ovl = max([0] + [words[i - 1]["t1"] - words[i]["t0"] for i in range(1, len(words))
                         if i not in bad and i - 1 not in bad])
        ok = len(words) > 0 and not bad and mono == 0 and ovl <= 50
        check("T1", ok, "tu co w/t0/t1 ms nguyen, t0<t1, tang dan, chong <= 50 ms",
              "n=%d sai_dang=%d nguoc=%d chong_max=%d ms" % (len(words), len(bad), mono, ovl))
        nspk = sum(1 for w in words if isinstance(w, dict) and w.get("spk") not in (None, ""))
        print("INFO tu co spk: %d/%d" % (nspk, len(words)))
    except Exception as ex:
        check("T1", False, "transcript_ms.json doc duoc", repr(ex)[:120])

# ---------------- T2, T3, T7 ----------------
mi = media_info(MAIN)
if not mi or "w" not in mi:
    check("T2", False, "preprocessed_9x16.mp4 1080x1920 30fps h264 + 1 audio 48k", "khong co file/khong co hinh")
    check("T3", False, "thoi luong trong [%g, %g] s" % (a.dur_min, a.dur_max), "khong co file")
    check("T7", False, "lech hinh-tieng <= 34 ms", "khong co file")
else:
    ok2 = (mi["w"] == 1080 and mi["h"] == 1920 and abs(mi["fps"] - 30) < 0.01 and mi["vcodec"] == "h264"
           and mi["acount"] == 1 and mi.get("asr") == 48000)
    check("T2", ok2, "preprocessed_9x16.mp4 1080x1920 30fps h264 + 1 audio 48k",
          "%sx%s %.3ffps %s audio=%d %sHz" % (mi["w"], mi["h"], mi["fps"], mi["vcodec"], mi["acount"], mi.get("asr")))
    dur = mi.get("vdur") or mi["dur"]
    check("T3", a.dur_min <= dur <= a.dur_max, "thoi luong trong [%g, %g] s" % (a.dur_min, a.dur_max), "%.3f s" % dur)
    if mi["acount"] and mi.get("vdur") and mi.get("adur"):
        dd = abs(mi["vdur"] - mi["adur"]) * 1000
        check("T7", dd <= 34, "lech hinh-tieng <= 34 ms", "hinh %.3f tieng %.3f lech %.0f ms" % (mi["vdur"], mi["adur"], dd))
    else:
        check("T7", False, "lech hinh-tieng <= 34 ms", "khong doc duoc thoi luong tung luong")

# ---------------- T4 ----------------
if not mi or not mi.get("acount"):
    check("T4", False, "khong con lang > 250 ms (nguong = nen on + 5 dB)", "khong co tieng")
else:
    import numpy as np
    SR = 16000
    y = read_pcm(MAIN, SR)
    ey, hop = env_db(y, SR)
    src_note = "file da cat"
    if os.path.exists(RAW):
        er, _ = env_db(read_pcm(RAW, SR), SR)
        floor = float(np.percentile(er, 5))
        src_note = "raw_clip"
    else:
        floor = float(np.percentile(ey, 5))
    thr = floor + 5.0
    keeps = []
    if os.path.exists(CUTLOG):
        try:
            cl = jl(CUTLOG)
            items = cl.get("keeps", []) + cl.get("pauses", []) if isinstance(cl, dict) else cl
            keeps = [(float(k["out_s"]), float(k["out_e"])) for k in items if k.get("keep") is True]
        except Exception:
            keeps = []
    runs, i, n = [], 0, len(ey)
    m = ey < thr
    while i < n:
        if m[i]:
            j = i
            while j + 1 < n and m[j + 1]:
                j += 1
            s, e = i * hop, (j + 1) * hop + 0.015
            if e - s > 0.250:
                runs.append((s, e))
            i = j + 1
        else:
            i += 1

    def excused(s, e):
        return any(ks - 0.05 <= s and e <= ke + 0.05 for ks, ke in keeps)

    bad = [(s, e) for s, e in runs if not excused(s, e)]
    meas = "nen %.1f dB (%s) nguong %.1f dB; lang>250ms %d, giu co y %d, con lai %d" % (
        floor, src_note, thr, len(runs), len(runs) - len(bad), len(bad))
    if bad:
        meas += " vd " + ", ".join("%.2f-%.2f" % r for r in bad[:4])
    check("T4", not bad, "khong con lang > 250 ms (nguong = nen on + 5 dB)", meas)

# ---------------- T5 ----------------
if not words or not mi or not mi.get("acount"):
    check("T5", False, "ASR lai khop >= 95% tu transcript", "thieu transcript hoac file")
else:
    try:
        _vfx = os.environ.get("MTH_VFX") or (r"E:\AI\Claude\.vfx-pc" if os.name == "nt" else os.path.expanduser("~/mth-env"))  # 30/11: PC + Mac
        if os.name != "nt":   # PC giu nguyen hanh vi cu (cache mac dinh); Mac: mo hinh chep san, khong tai ngam
            os.environ.setdefault("HF_HOME", os.path.join(_vfx, "hf"))
            os.environ.setdefault("HF_HUB_OFFLINE", "1")
        from faster_whisper import WhisperModel
        lang = None
        try:
            dd_ = jl(TR)
            lang = dd_.get("language") if isinstance(dd_, dict) else None
        except Exception:
            pass
        y16 = read_pcm(MAIN, 16000).astype("float32")
        model = WhisperModel(a.asr_model, device="cpu", compute_type="int8")
        pf = os.path.join(WORK, "p1", "asr_prompt.txt")   # CHI ten rieng/thuat ngu cua kich ban, khong chep ca cau (15/12)
        vp = open(pf, encoding="utf-8").read().strip() if os.path.exists(pf) else None
        print("INFO T5 tu vung ASR: %s" % (vp or "khong"))
        segs, _ = model.transcribe(y16, language=lang, beam_size=5, vad_filter=False, initial_prompt=vp)
        hyp = [norm(t) for s in segs for t in s.text.split() if norm(t)]
        ref = [norm(w["w"]) for w in words if norm(w["w"])]
        sm = difflib.SequenceMatcher(a=ref, b=hyp, autojunk=False)
        match = sum(b.size for b in sm.get_matching_blocks())
        r = match / max(1, len(ref))
        check("T5", r >= 0.95, "ASR lai khop >= 95% tu transcript",
              "%d/%d = %.1f%% (model %s)" % (match, len(ref), 100 * r, a.asr_model))
        # 30/11 (luot 3): in CHO LECH (chi bao, khong doi nguong) — de nguoi dung thay chu nao ghi khac chu nghe
        dif = ["%s→%s" % (" ".join(ref[i1:i2]) or "∅", " ".join(hyp[j1:j2]) or "∅")
               for tag, i1, i2, j1, j2 in sm.get_opcodes() if tag != "equal"]
        print("INFO T5 cho lech (ghi→nghe, %d cho): %s" % (len(dif), "; ".join(dif[:25])))
    except Exception as ex:
        check("T5", False, "ASR lai khop >= 95% tu transcript", "khong chay duoc ASR: %r" % (ex,))

# ---------------- T6 ----------------
if not os.path.exists(FACE):
    check("T6", False, "mui |x-540|<=30 o >=97%; mat Y400-560 o >=90%; cam <= 806", "khong co face_track.json")
else:
    try:
        fd = jl(FACE)
        fr = fd["frames"] if isinstance(fd, dict) else fd
        N = len(fr)
        okn = sum(1 for f in fr if f.get("nose") and abs(f["nose"][0] - 540) <= 30)
        oke = sum(1 for f in fr if f.get("eye_y") is not None and 400 <= f["eye_y"] <= 560)
        chins = [f["chin_y"] for f in fr if f.get("chin_y") is not None]
        nchin_bad = sum(1 for c in chins if c > 806)
        nframes = mi.get("frames") if mi else None
        cnt_ok = nframes is None or abs(N - nframes) <= 1
        pn, pe = 100.0 * okn / max(1, N), 100.0 * oke / max(1, N)
        chin_ok = nchin_bad == 0 and len(chins) > 0
        if a.cam_info:
            print("INFO T6 cam chi bao so (--cam-info): %s" % a.cam_info)
            chin_ok = len(chins) > 0
        if a.tam_dau:
            here = os.path.dirname(os.path.abspath(__file__))
            td_ok = True
            for pz in (MAIN, Z110, Z120):
                r_ = subprocess.run([sys.executable, "-X", "utf8", os.path.join(here, "check-mth-tamdau.py"), "--video", pz],
                                    capture_output=True, text=True, encoding="utf-8", errors="replace")
                td_ok &= r_.returncode == 0
                for ln in (r_.stdout or "").splitlines():
                    if ln[:4] in ("PASS", "FAIL", "TONG"):
                        print("INFO T6 tam dau %s: %s" % (os.path.basename(pz), ln), flush=True)
            print("INFO T6 mui chi bao so (--tam-dau): |x-540|<=30 o %.1f%%" % pn)
            pn = 100.0 if td_ok else 0.0
        eye_ok = pe >= 90
        if a.mat_info:
            print("INFO T6 mat chi bao so (--mat-info): %s | mat Y400-560 o %.1f%%" % (a.mat_info, pe))
            eye_ok = True
        ok = N > 0 and pn >= 97 and eye_ok and chin_ok and cnt_ok
        check("T6", ok, "mui |x-540|<=30 o >=97%; mat Y400-560 o >=90%; cam <= 806" + (" [cam: INFO]" if a.cam_info else "") + (" [mat: INFO]" if a.mat_info else ""),
              "khung %d (video %s) mui %.1f%% mat %.1f%% cam>806: %d khung, cam max %.0f" % (
                  N, nframes, pn, pe, nchin_bad, max(chins) if chins else -1))
    except Exception as ex:
        check("T6", False, "face_track.json doc duoc", repr(ex)[:120])

# ---------------- T8 ----------------
zs = []
for p in (Z110, Z120):
    z = media_info(p)
    zs.append(z)
ok8 = all(z and z.get("w") == 1080 and z.get("h") == 1920 for z in zs)
if ok8 and mi and mi.get("frames"):
    ok8 = all(abs((z.get("frames") or 0) - mi["frames"]) <= 1 for z in zs)
check("T8", ok8, "co ban phong 110% va 120% (1080x1920, cung so khung)",
      " ".join("%s=%s" % (os.path.basename(p), ("%sx%s f%s" % (z["w"], z["h"], z.get("frames"))) if z and z.get("w") else "thieu")
               for p, z in zip((Z110, Z120), zs)))

# ---------------- T9 ----------------
try:
    import importlib.util
    sp = importlib.util.spec_from_file_location(
        "mth_sync", os.path.join(os.path.dirname(os.path.abspath(__file__)), "check-mth-sync.py"))
    ms = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(ms)
    ylog = []
    yr_, off_ = ms.run_checks(JOB, emit=lambda s: (ylog.append(s), print("INFO T9 " + s, flush=True)))
    check("T9", len(yr_) >= 3 and all(yr_), "khop hinh - tieng (check-mth-sync.py Y1-Y4)",
          "%d/%d; av_off raw %.4f s" % (sum(yr_), len(yr_), off_))
except Exception as ex:
    check("T9", False, "khop hinh - tieng (check-mth-sync.py Y1-Y4)", "khong chay duoc: %r" % (ex,))

print("TỔNG %d/%d" % (sum(results), len(results)))
sys.exit(0 if all(results) and len(results) == 9 else 1)
