#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-mth-sync.py --job <thu muc luot> [--main <file hinh+tieng da cat>] [--face <face_track.json>] [--no-mouth] [--manifest <scene_manifest.json>]
26/11: ban dung / master dung --main <master> --manifest <scene_manifest.json> (Y2 can tieng day du -> dung MASTER, khong dung
ban hinh Remotion vi tieng cua no tat o canh B-roll/nen kem; Y3 chi lay mau o canh A-roll). Ban cu: check-mth-sync.v1.py
Kiem KHOP HINH - TIENG (viet 24/11/2026 sau khi phat hien v1-v3 lech 2,53 s: raw_clip.mp4 co luong tieng bat dau
o 2,5317 s, pipeline coi mau tieng dau la giay 0). Doc lap voi moc ma pipeline tu khai cho TIENG:
  Y1 av_off = start_time(tieng) - start_time(hinh) cua raw_clip.mp4 (PyAV); cut_log.json + face_track.json khai dung "av_off" (+-1 ms)
  Y2 moi doan hinh lien (tu face_track.frames[].src) >= 0,8 s: do lai tieng cua doan do nam o dau trong tieng goc
     (tuong quan cheo chuan hoa), roi so |gio hinh container - gio tieng container| <= 0,05 s; doan khop duoc (NCC >= 0,5) >= 80 % thoi luong
  Y3 face_track khai src that: lay mau 6 khung, so voi khung goc src-12..src+12 (cung o cat); khung giong nhat lech <= 1 khung o >= 75 % mau
  Y4 do mo mieng (MediaPipe) - nang luong tieng tren file da cat: tuong quan dat dinh o |tre| <= 0,20 s, r >= 0,15
     (khong co mediapipe -> INFO, khong tinh)
In PASS|FAIL tung dong + TONG. Exit 0 khi du. Dung duoc trong check-mth-p1 (T9) va cho master P4 (--main ban master, face_track cu).
"""
import argparse
import glob
import importlib.util
import json
import os
import subprocess
import sys

import numpy as np

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def _ff():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        import shutil
        return shutil.which("ffmpeg") or "ffmpeg"


def jl(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def pcm(path, sr):
    """Tieng mono tu MAU DAU TIEN cua luong tieng (khong chen im lang dau) - giong cach pipeline tach wav."""
    p = subprocess.run([_ff(), "-v", "error", "-nostdin", "-i", path, "-vn", "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                       capture_output=True)
    return np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)


def starts(path):
    import av
    with av.open(path) as c:
        v, a = c.streams.video[0], c.streams.audio[0]
        sv = float(v.start_time * v.time_base) if v.start_time is not None else 0.0
        sa = float(a.start_time * a.time_base) if a.start_time is not None else 0.0
        return sv, sa, float(v.average_rate)


def runs_of(frames, min_len=24, sfps=30.0):
    """Cac doan hinh lien: src tang 0..mx moi khung ra (mx = round(sfps/30): 1 cho 23,976/30 fps, 2 cho 60 fps), tach o cho nhay va o khung dung (>= 4 khung dung yen)."""
    mx = max(1, int(round(sfps / 30.0)))
    src = [int(f["src"]) for f in frames]
    n = len(src)
    out, s = [], 0
    for k in range(1, n + 1):
        brk = k == n or not (0 <= src[k] - src[k - 1] <= mx)
        if brk:
            out.append((s, k))
            s = k
    fin = []
    for s, e in out:
        k = s
        cur = s
        while k < e:
            j = k
            while j + 1 < e and src[j + 1] == src[j]:
                j += 1
            if j - k + 1 >= 4:          # khung dung
                if k - cur >= min_len:
                    fin.append((cur, k))
                cur = j + 1
            k = j + 1
        if e - cur >= min_len:
            fin.append((cur, e))
    return fin, src


def ncc_find(seg, ref, Fref, cs2, nfft):
    """Vi tri tot nhat cua seg trong ref (tuong quan cheo chuan hoa). Tra (idx, ncc)."""
    m = len(seg)
    s = seg - seg.mean()
    es = np.sqrt(np.sum(s * s)) + 1e-12
    c = np.fft.irfft(Fref * np.conj(np.fft.rfft(s, nfft)), nfft)[: len(ref) - m + 1]
    er = np.sqrt(np.maximum(cs2[m:] - cs2[:-m], 1e-12))[: len(c)]
    r = c / (es * er)
    i = int(np.argmax(r))
    return i, float(r[i])


def aroll_runs(fin, manifest, job=None):
    """cat cac doan hinh lien theo khoang cac canh A-roll trong scene_manifest (bo BR*/IMG*/FS*/TRANS), giu doan >= 24 khung.
    Co job: bo them canh khung 110/120 % (cot Bo cuc ban ke hoach), canh "sau chu the" va phong cham (plan.json behind/softZoom)."""
    import re
    m = jl(manifest)
    skip = set()
    if job:
        try:
            pj = jl(os.path.join(job, "work", "p3", "plan.json"))
            skip |= {x["id"] for x in pj.get("scenes", []) if x.get("behind") or x.get("softZoom")}
        except Exception:
            pass
        try:
            for ln in open(os.path.join(job, "work", "planning_document.md"), encoding="utf-8"):
                mm = re.match(r"\|\s*0*(\d+[a-z]?)\s*\|", ln)
                z = re.search(r"khung\s*(\d{3})\s*%", ln)
                if mm and z and z.group(1) != "100":
                    skip.add("s" + mm.group(1).zfill(2))
        except Exception:
            pass
    iv = [(int(sc["from"]), int(sc["from"]) + int(sc["durationInFrames"])) for sc in m["scenes"]
          if not str(sc.get("code", "")).upper().startswith(("BR", "IMG", "FS", "TRANS")) and sc.get("id") not in skip]
    out = []
    for s, e in fin:
        for a, b in iv:
            x, y = max(s, a), min(e, b)
            if y - x >= 24:
                out.append((x, y))
    return out


def run_checks(job, main=None, face=None, cutlog=None, raw=None, mouth=True, emit=print, manifest=None, thu_lech=0):
    res = []

    def check(code, ok, what, meas=""):
        res.append(bool(ok))
        emit("%s %s %s | %s" % ("PASS" if ok else "FAIL", code, what, meas))

    main = main or os.path.join(job, "work", "preprocessed_9x16.mp4")
    face = face or os.path.join(job, "work", "face_track.json")
    cutlog = cutlog or os.path.join(job, "work", "cut_log.json")
    raw = raw or os.path.join(job, "raw", "raw_clip.mp4")
    sv, sa, rfps = starts(raw)
    off = sa - sv
    fd = jl(face)
    frames = fd["frames"]
    sfps = float(fd.get("src_fps") or rfps)
    # ---- Y1
    decl = {}
    for nm, p in (("face_track", face), ("cut_log", cutlog)):
        try:
            d = jl(p)
            decl[nm] = d.get("av_off") if isinstance(d, dict) else None
        except Exception:
            decl[nm] = None
    ok1 = all(isinstance(v, (int, float)) and abs(v - off) <= 0.001 for v in decl.values())
    if abs(off) < 0.001:
        ok1 = all(v is None or abs(v - off) <= 0.001 for v in decl.values())
    check("Y1", ok1, "av_off cua raw duoc khai dung trong cut_log + face_track (+-1 ms)",
          "raw: hinh bat dau %.4f s, tieng bat dau %.4f s, av_off %.4f s; khai: %s" % (sv, sa, off, decl))
    # ---- Y2
    SR = 8000
    ym, yr = pcm(main, SR), pcm(raw, SR)
    msv, msa, mfps = starts(main)
    fin, src = runs_of(frames, sfps=sfps)
    nfft = 1
    while nfft < len(yr) + SR * 8:
        nfft *= 2
    yr0 = yr - yr.mean()
    Fref = np.fft.rfft(yr0, nfft)
    cs2 = np.concatenate([[0.0], np.cumsum(yr0 * yr0)])
    rows, tot, matched = [], 0.0, 0.0
    for s, e in fin:
        # tieng cua doan: gio hinh ra s/30 -> mau tieng (tru lech start cua chinh file da cat)
        t0, t1 = s / 30.0 - (msa - msv), e / 30.0 - (msa - msv)
        seg = ym[max(0, int(t0 * SR)): int(t1 * SR)]
        if len(seg) < int(0.6 * SR):
            continue
        tot += (e - s) / 30.0
        if np.sqrt(np.mean(seg * seg)) < 1e-4:
            continue
        i, r = ncc_find(seg, yr0, Fref, cs2, nfft)
        if r < 0.5:
            rows.append((s, e, None, r))
            continue
        matched += (e - s) / 30.0
        aud0 = i / SR + sa                      # gio container cua tieng o dau doan
        d = float(np.median([src[k] / sfps + sv - (aud0 + (k - s) / 30.0) for k in range(s, e)]))
        rows.append((s, e, d, r))
    ds = [x[2] for x in rows if x[2] is not None]
    bad = [x for x in rows if x[2] is not None and abs(x[2]) > 0.05]
    ok2 = bool(ds) and not bad and matched >= 0.8 * tot
    check("Y2", ok2, "hinh va tieng cung moc goc: |gio hinh - gio tieng| <= 0,05 s o moi doan hinh lien; doan do duoc >= 80 %",
          "%d doan, do duoc %.1f/%.1f s; lech nho nhat %+.3f lon nhat %+.3f trung vi %+.3f s; vuot %d%s" % (
              len(rows), matched, tot, min(ds) if ds else 0, max(ds) if ds else 0, float(np.median(ds)) if ds else 0, len(bad),
              (" vd " + ", ".join("%.2f-%.2f s lech %+.2f" % (b[0] / 30, b[1] / 30, b[2]) for b in bad[:4])) if bad else ""))
    # ---- Y3
    if thu_lech:
        emit("INFO Y3 CA THU NGUOC: cong %+d khung vao src khai" % thu_lech)
        src = [k + thu_lech for k in src]
    try:
        import av
        import cv2
        pool = aroll_runs(fin, manifest, job) if manifest else fin   # 26/11: ban dung/master chi lay mau o canh A-roll
        if manifest:
            emit("INFO Y3 --manifest: %d doan A-roll de lay mau (tu %d doan hinh lien)" % (len(pool), len(fin)))
        pick = sorted(pool, key=lambda x: -(x[1] - x[0]))[:6]
        oks, det = 0, []
        mids = [int((s + e) // 2) for s, e in pick]
        with av.open(main) as c:
            vs = c.streams.video[0]
            vs.thread_type = "AUTO"
            got, want, i = {}, set(mids), 0
            for fr in c.decode(vs):
                if i in want:
                    got[i] = (fr.to_ndarray(format="gray", width=270, height=480)[20:200, 55:215] if manifest
                              else fr.to_ndarray(format="gray", width=108, height=192).astype(np.float32))
                    if len(got) == len(want):
                        break
                i += 1

        def nz(x):
            return (x - x.mean()) / (x.std() + 1e-6)

        # 30/12: bản dựng/master có chữ, chuyển sắc đáy và cú máy dời khung vài px, nên so cả khung tại đúng ô cắt là trượt oan
        # (bẫy ghi 30/11). Có --manifest: lấy mảnh phần trên (đầu người, không chữ) rồi TÌM nó trong khung gốc, thử cả cỡ 110/120 %.
        # Không manifest (bản cắt trần) vẫn so cả khung như cũ. Ngưỡng PASS giữ nguyên. Ca thử ngược: --thu-lech-src 3 phải FAIL.
        E = 0.25

        def lech_manh(g, manh, sc):
            v = -1.0
            for z in (1.0, 1.1, 1.2):
                q = cv2.resize(g, None, fx=E * sc * z, fy=E * sc * z, interpolation=cv2.INTER_AREA)
                if q.shape[0] >= manh.shape[0] and q.shape[1] >= manh.shape[1]:
                    v = max(v, float(cv2.matchTemplate(q, manh, cv2.TM_CCOEFF_NORMED).max()))
            return -v
        for k in mids:
            f = frames[k]
            if k not in got or f.get("cx") is None:
                continue
            ref, best = (got[k] if manifest else nz(got[k])), []
            t_mid = src[k] / sfps
            with av.open(raw) as c:
                vs = c.streams.video[0]
                vs.thread_type = "AUTO"
                c.seek(int(max(0.0, t_mid - 0.6) / vs.time_base), stream=vs)
                for fr in c.decode(vs):
                    t = float(fr.pts * vs.time_base) - sv
                    idx = int(round(t * sfps))
                    if idx < src[k] - 12:
                        continue
                    if idx > src[k] + 12:
                        break
                    g = fr.to_ndarray(format="gray")
                    H0, W0 = g.shape
                    sc = float(f["scale"])
                    if manifest:
                        best.append((lech_manh(g, ref, sc), idx - src[k]))
                        continue
                    cw, ch = 1080.0 / sc, 1920.0 / sc
                    x0 = int(round(f["cx"] - cw / 2))
                    y0 = int(round(f.get("top") or 0))
                    x0 = max(0, min(W0 - int(cw), x0))
                    y0 = max(0, min(H0 - int(ch), y0)) if H0 >= int(ch) else 0
                    crop = g[y0:y0 + int(ch), x0:x0 + int(cw)]
                    q = cv2.resize(crop, (108, 192), interpolation=cv2.INTER_AREA).astype(np.float32)
                    best.append((float(np.mean(np.abs(nz(q) - ref))), idx - src[k]))
            if best:
                best.sort()
                det.append("k%d:%+d" % (k, best[0][1]))
                oks += abs(best[0][1]) <= 1
        ok3 = bool(det) and oks >= 0.75 * len(det)
        check("Y3", ok3, "face_track khai dung khung goc (khung giong nhat lech <= 1 khung o >= 75 % mau)",
              "%d/%d mau dung; lech tung mau (khung goc) %s" % (oks, len(det), " ".join(det)))
    except ImportError as ex:
        emit("INFO Y3 thieu thu vien: %r" % (ex,))
    # ---- Y4
    if mouth:
        try:
            os.environ.setdefault("GLOG_minloglevel", "3")
            import av
            import mediapipe as mp
            from mediapipe.tasks.python import vision
            from mediapipe.tasks.python.core.base_options import BaseOptions
            _vfx = os.environ.get("MTH_VFX") or (r"E:\AI\Claude\.vfx-pc" if os.name == "nt" else os.path.expanduser("~/mth-env"))  # 30/11: PC + Mac
            model = glob.glob(os.path.join(_vfx, "models", "face_landmarker.task")) or \
                glob.glob(os.path.expanduser("~/**/face_landmarker.task"), recursive=True)
            opt = vision.FaceLandmarkerOptions(
                base_options=BaseOptions(model_asset_buffer=open(model[0], "rb").read()),
                running_mode=vision.RunningMode.IMAGE, num_faces=1)
            lm = vision.FaceLandmarker.create_from_options(opt)
            op = {}
            with av.open(main) as c:
                vs = c.streams.video[0]
                vs.thread_type = "AUTO"
                i = 0
                for fr in c.decode(vs):
                    if i % 2 == 0 and i < len(frames):
                        im = fr.to_ndarray(format="rgb24", width=540, height=960)
                        r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(im)))
                        if r.face_landmarks:
                            p = r.face_landmarks[0]
                            op[i] = abs(p[13].y - p[14].y) / (abs(p[10].y - p[152].y) + 1e-6)
                    i += 1
            y16 = pcm(main, 16000)
            cs = np.concatenate([[0.0], np.cumsum(y16 * y16)])

            def env(t):
                a, b = int((t - 0.04) * 16000), int((t + 0.04) * 16000)
                if a < 0 or b >= len(cs):
                    return np.nan
                return np.log10(np.sqrt((cs[b] - cs[a]) / (b - a)) + 1e-5)
            curve = []
            lags = np.round(np.arange(-0.8, 0.8001, 1 / 30.0), 4)
            for lag in lags:
                A, B = [], []
                for s, e in fin:
                    ks = [k for k in range(s, e) if k in op and s / 30.0 <= k / 30.0 + lag <= e / 30.0]
                    if len(ks) < 8:
                        continue
                    a = np.array([op[k] for k in ks])
                    b = np.array([env(k / 30.0 + lag - (msa - msv)) for k in ks])
                    m = ~np.isnan(b)
                    if m.sum() < 8:
                        continue
                    A.append(a[m] - a[m].mean())
                    B.append(b[m] - b[m].mean())
                if A:
                    a, b = np.concatenate(A), np.concatenate(B)
                    curve.append(float(np.sum(a * b) / (np.sqrt(np.sum(a * a) * np.sum(b * b)) + 1e-12)))
                else:
                    curve.append(0.0)
            cv = np.convolve(np.array(curve), np.ones(3) / 3, mode="same")
            j = int(np.argmax(cv))
            z = int(np.argmin(np.abs(lags)))
            ok4 = abs(lags[j]) <= 0.2 + 1e-9 and cv[j] >= 0.15
            check("Y4", ok4, "mieng - tieng: tuong quan dat dinh trong +-0,20 s, r >= 0,15",
                  "khung co mat %d; dinh r=%.2f o tre %+.2f s; tai 0: %.2f; thap nhat %.2f" % (
                      len(op), cv[j], lags[j], cv[z], float(np.min(cv))))
        except Exception as ex:
            emit("INFO Y4 khong chay duoc (mediapipe): %r" % (ex,))
    return res, off


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--job", required=True)
    ap.add_argument("--main")
    ap.add_argument("--face")
    ap.add_argument("--cutlog")
    ap.add_argument("--raw")
    ap.add_argument("--no-mouth", action="store_true")
    ap.add_argument("--manifest", default=None, help="scene_manifest.json cua ban dung: Y3 chi lay mau o canh A-roll (26/11)")
    ap.add_argument("--thu-lech-src", type=int, default=0, help="ca thu nguoc cho Y3: lech co y N khung, phai FAIL")
    a = ap.parse_args()
    r, _ = run_checks(a.job, a.main, a.face, a.cutlog, a.raw, not a.no_mouth, manifest=a.manifest, thu_lech=a.thu_lech_src)
    print("TỔNG %d/%d" % (sum(r), len(r)))
    sys.exit(0 if r and all(r) else 1)
