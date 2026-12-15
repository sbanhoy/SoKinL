# -*- coding: utf-8 -*-
"""PHASE 1.3b (luot 2, anh Long tu quay dien thoai 1080p ngang ~30,03 khung/s) - dung work/preprocessed_9x16.mp4 (1080x1920, 30 fps)
tu raw_clip.mp4 theo cutplan (p1d_auto.py) + 2 ban phong 110 % / 120 % quanh TAM DAU (X = trung diem hai diem truoc tai, Y = mat).
Cat 9:16 tu khung 1920x1080: rong 1080/S px quanh tam dau (S >= 1080/1080*1,778 = 607,5 px rong khi phong nho nhat), phong len 1080x1920.
Khung ra -> khung nguon theo THOI GIAN (PTS that cua nguon, face_raw_v5.json "pts"). Moi canh 1 may -> MOT muc phong chung cho ca video
(chon sao cho mat Y 400-560 o >= ~97 % khung ma van dung duoc), tam dau X 540, damping 0,85 trong moi doan lien (cung run cua cutplan).
Khong lam min da, khong doi mau da, khong ha sang (DIM_WINDOW = False). Logo luot 1 (LOGO_R) bo.
"""
import math
import os
import subprocess
import time

import cv2
import numpy as np

import dimwin  # noqa: F401  (DIM_WINDOW = False)
from common import FPS, H, INPUT, TMP, W, WORK, av_off, ffmpeg_exe, jdump, jload, log, probe

RAW = INPUT / "raw_clip.mp4"
OUTS = {1.0: WORK / "preprocessed_9x16.mp4", 1.1: WORK / "preprocessed_9x16_z110.mp4", 1.2: WORK / "preprocessed_9x16_z120.mp4"}
PLAN_P, WAV_P, TRACK_P, PRESET, CRF = TMP / "cutplan.json", TMP / "dialogue_out.wav", WORK / "face_track.json", "medium", "14"
if os.environ.get("P1E_Z_ONLY") in ("1", "120"):          # chi dung lai ban phong (ban 1,0x giu nguyen)
    OUTS = {1.1: OUTS[1.1], 1.2: OUTS[1.2]}
if os.environ.get("P1E_Z_ONLY") == "120":
    OUTS = {1.2: OUTS[1.2]}
if os.environ.get("P1E_TEST") == "1":
    OUTS = {1.0: TMP / "k_test.mp4"}
    TRACK_P, PRESET, CRF = TMP / "k_face_track.json", "ultrafast", "18"
DAMP = 0.85
HEAD_T = 540.0
MED = 5
EYE_T = 480.0          # muc tieu mat (giua 400-560)
EYE_LO, EYE_HI = 410.0, 550.0
# 30/11 (luot 3): Y mat muc tieu cho BAN PHONG (110/120 %), vd 540 = 28 % nhu tac gia; khong dat = giu Y mat cua ban 1,0x
Z_EYE = float(os.environ["P1E_Z_EYE"]) if os.environ.get("P1E_Z_EYE") else None


def smooth(xs):
    n = len(xs)
    fwd = np.empty(n)
    cur = float(np.mean(xs[:5]))
    for k in range(n):
        cur = DAMP * cur + (1 - DAMP) * float(xs[k])
        fwd[k] = cur
    bwd = np.empty(n)
    cur = float(np.mean(fwd[-5:]))
    for k in range(n - 1, -1, -1):
        cur = DAMP * cur + (1 - DAMP) * float(fwd[k])
        bwd[k] = cur
    return bwd


def med_filter(a, n):
    r = n // 2
    pad = np.pad(a, r, mode="edge")
    return np.median(np.lib.stride_tricks.sliding_window_view(pad, n), axis=1)


def fill_nan(a):
    ok = ~np.isnan(a)
    if ok.all():
        return a
    idx = np.arange(len(a))
    a = a.copy()
    a[~ok] = np.interp(idx[~ok], idx[ok], a[ok])
    return a


def main():
    t0 = time.time()
    plan = jload(PLAN_P)
    face = jload(TMP / "face_raw_v5.json")
    sw, sh = face["src_w"], face["src_h"]
    sfps = face["fps"]
    PTS = np.array(face["pts"])
    F = face["frames"]
    NS = len(F)
    assert NS == len(PTS), "so khung face (%d) != so PTS (%d)" % (NS, len(PTS))
    S0 = H / sh                                   # phong toi thieu (lap day chieu cao): 1,7778
    if W / S0 >= sw - 1:                          # nguon da 9:16 (doc): cat rong = ca be ngang nguon, khong pan duoc (15/12, vid1214 T6 H1 63,7%)
        S0 *= float(os.environ.get("P1E_S_MIN_PAN", "1.10"))   # chua cho pan ngang; 1,10 -> |x-540|<=30 o 99,3% (do vid1214)

    def arr(key, j=None):
        return np.array([(f[key][j] if j is not None else f[key]) if key in f else np.nan for f in F], float)
    nose_x, nose_y = fill_nan(arr("nose", 0)), fill_nan(arr("nose", 1))
    eye_y, chin_y, top_y = fill_nan(arr("eye_y")), fill_nan(arr("chin_y")), fill_nan(arr("top_y"))
    head_x = med_filter(fill_nan((arr("ear_r", 0) + arr("ear_l", 0)) / 2), MED)
    box_l, box_r = fill_nan(arr("box", 0)), fill_nan(arr("box", 2))
    detected = np.array(["nose" in f for f in F])

    AV = av_off()
    log("AV_OFF = %.6f s (container = wav + AV_OFF); nguon %dx%d, %d khung, fps tb %.4f" % (AV, sw, sh, NS, sfps))

    def src_of(ts):
        return int(min(NS - 1, max(0, np.searchsorted(PTS, ts + AV + 1e-4, side="right") - 1)))

    segs = plan["segments"]
    N = plan["out_frames"]
    out_src, out_run, out_seg, out_wav = [], [], [], []
    for sgi, s in enumerate(segs):
        for q in range(s["n"]):
            if s.get("freeze"):
                ts = s["fz_wav"]
            else:
                ts = s["src_s"] + q / FPS
            out_wav.append(ts)
            out_src.append(src_of(ts))
            out_run.append(s["run"])
            out_seg.append(sgi)
    assert len(out_src) == N, (len(out_src), N)
    out_src = np.array(out_src)
    assert all(out_src[i] <= out_src[i + 1] for i in range(N - 1)), "khung nguon khong tien dan"
    # doan lien = cac khung ra cung run
    runs, st = [], 0
    for k in range(1, N + 1):
        if k == N or out_run[k] != out_run[st]:
            runs.append((st, k))
            st = k
    # ---- MOT muc phong chung: mat Y 400-560 o ~97 % khung (mat bam muc tieu, ket qua bi chan boi mep nguon) ----
    S = S0      # vong 2 (30/11, dieu phoi): cao tron khung nguon, KHONG cat doc; mat Y ~600 (chi bao)
    log('phong S = %.4f (cat rong %.1f px nguon), cao tron khung' % (S, W / S))
    ZDX = {}
    if os.environ.get("P1E_Z_DX") == "1":              # p1h_zcalib.py: dich ngang cho ban phong (hieu chuan theo do tam dau tren file hinh)
        for z_ in (1.1, 1.2):
            pz = TMP / ("z_dx_z%d.json" % round(z_ * 100))
            if pz.exists():
                ZDX[z_] = np.array(jload(pz)["dx"])
                log("dich tam dau ban %.1f: %s (|dx| max %.0f)" % (z_, pz.name, np.abs(ZDX[z_]).max()))
    cx = np.zeros(N)
    cy_top = np.zeros(N)
    scl = np.full(N, S)
    piv_y = np.zeros(N)
    cw = W / S
    for a, b in runs:
        src = out_src[a:b]
        ex, ey = head_x[src], eye_y[src]
        sx = smooth(ex)
        lim = 22.0 / S
        sx = ex + np.clip(sx - ex, -lim, lim)
        sy = smooth(ey)
        sx = sx - (HEAD_T - W / 2) / S
        cx[a:b] = np.clip(sx, cw / 2, sw - cw / 2)
        piv_y[a:b] = sy
        cy_top[a:b] = 0.0
    sx_edge = int(np.sum((cx <= cw / 2 + 1e-6) | (cx >= sw - cw / 2 - 1e-6)))
    log("%d khung ra, %d doan lien; khung kep mep ngang %d" % (N, len(runs), sx_edge))

    # ---- giai ma + dung 3 ban ----
    need = {}
    for k in range(N):
        need.setdefault(int(out_src[k]), []).append(k)
    last = max(need)
    encs = {}
    for z, path in OUTS.items():
        encs[z] = subprocess.Popen(
            [ffmpeg_exe(), "-hide_banner", "-nostdin", "-y", "-v", "error",
             "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, H), "-r", str(FPS), "-i", "-",
             "-i", str(WAV_P),
             "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
             "-c:v", "libx264", "-preset", PRESET, "-crf", CRF, "-profile:v", "high",
             "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
             "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", str(path)],
            stdin=subprocess.PIPE)
    dec = subprocess.Popen([ffmpeg_exe(), "-hide_banner", "-nostdin", "-v", "error", "-i", str(RAW),
                            "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                           stdout=subprocess.PIPE, bufsize=sw * sh * 3)
    nbytes = sw * sh * 3
    i, written, fo = 0, 0, {}
    while i <= last:
        buf = dec.stdout.read(nbytes)
        if len(buf) < nbytes:
            break
        if i in need:
            img = np.frombuffer(buf, np.uint8).reshape(sh, sw, 3)
            for k in need[i]:
                Sk, x0, y0 = scl[k], cx[k], cy_top[k]

                def tx(v):
                    return round(float((v - x0) * Sk + W / 2), 1)

                def ty(v):
                    return round(float((v - y0) * Sk), 1)
                rec = {"k": k, "t": round(k / FPS, 4), "src": int(i), "spk": "long", "seg": int(out_seg[k]), "run": int(out_run[k]),
                       "wav": round(float(out_wav[k]), 4), "cx": round(float(x0), 1), "top": round(float(y0), 1), "scale": round(float(Sk), 4),
                       "freeze": bool(segs[out_seg[k]].get("freeze")),
                       "nose": [tx(nose_x[i]), ty(nose_y[i])], "eye_y": ty(eye_y[i]), "chin_y": ty(chin_y[i]), "top_y": ty(top_y[i]),
                       "detected": bool(detected[i]), "head_x": tx(head_x[i])}
                for z, enc in encs.items():
                    Sz = Sk * z
                    px, py = head_x[i], piv_y[k]
                    # v2 (30/11): ban phong GHIM tam dau o X 540 (khong cong do tre damping cua ban 1,0x: ban phong nhan do lech len 1,1-1,2 lan)
                    nx_o, ny_o = W / 2, (py - y0) * Sk
                    if z == 1.0:
                        M = np.float32([[Sk, 0, W / 2 - Sk * x0], [0, Sk, -Sk * y0]])
                    else:
                        nx_o = nx_o + (ZDX[z][k] if z in ZDX and k < len(ZDX[z]) else 0.0)
                        if Z_EYE is not None:
                            ny_o = Z_EYE
                        # 30/11 (luot 3, nguon DOC, nguoi ngoi lech): KEP de khung phong luon nam trong anh nguon — truoc day ghim dau X 540
                        # bang BORDER_REPLICATE -> mep bi keo gian 52 px (p50), 154 px (max) o 93 % khung ban 110 %. Kep thi dau lech theo nguon.
                        nx_o = min(max(nx_o, W - Sz * (sw - px)), Sz * px)
                        ny_o = min(max(ny_o, H - Sz * (sh - py)), Sz * py)
                        M = np.float32([[Sz, 0, nx_o - Sz * px], [0, Sz, ny_o - Sz * py]])
                    o = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_AREA if Sz < 1 else cv2.INTER_LANCZOS4,
                                       borderMode=cv2.BORDER_REPLICATE)
                    enc.stdin.write(o.tobytes())
                fo[k] = rec
                written += 1
            if written and written % 300 < len(need[i]):
                log("  %d/%d khung (%.0fs)" % (written, N, time.time() - t0))
        i += 1
    dec.stdout.close()
    dec.kill()
    for enc in encs.values():
        enc.stdin.close()
    rcs = [enc.wait() for enc in encs.values()]
    assert all(r == 0 for r in rcs) and written == N, "encode loi rc=%s %d/%d" % (rcs, written, N)
    frames = [fo[k] for k in range(N)]
    jdump({"w": W, "h": H, "fps": FPS, "src": str(RAW.name), "src_fps": sfps, "av_off": round(AV, 6), "damping": DAMP,
           "note": "luot 2: toa do tren khung ra 1080x1920; MOT muc phong chung S=%.4f; tam dau muc tieu X 540 (head_x = trung diem hai diem truoc tai, trung vi 5 khung nguon); "
                   "mat muc tieu Y %.0f; ban phong 110/120 %% quanh (head_x, mat); cam chi bao so (nguon quay thap)" % (S, EYE_T),
           "scale_global": round(float(S), 4), "frames": frames}, TRACK_P, indent=None)
    g = [f for f in frames if f["detected"]]
    hx = np.array([f["head_x"] for f in g])
    nx = np.array([f["nose"][0] for f in g])
    ey = np.array([f["eye_y"] for f in g])
    ch = np.array([f["chin_y"] for f in g])
    log("tam dau |x-540|<=30: %.1f%% (p1 %.0f p99 %.0f)" % (100 * np.mean(np.abs(hx - 540) <= 30), *np.percentile(hx, [1, 99])))
    log("mui (chi bao) |x-540|<=30: %.1f%%  mat 400-560: %.1f%%  cam max %.0f  khong mat: %d" % (
        100 * np.mean(np.abs(nx - 540) <= 30), 100 * np.mean((ey >= 400) & (ey <= 560)), ch.max(), N - len(g)))
    for z, path in OUTS.items():
        info = probe(path)
        log("XONG", path.name, info["video"], info.get("audio"), "dur", info["duration"])
    log("tong %.0fs" % (time.time() - t0))


if __name__ == "__main__":
    main()






