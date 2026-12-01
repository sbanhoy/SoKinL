# -*- coding: utf-8 -*-
"""PHASE 1.3a - Do moc khuon mat (mui, mat, mieng, cam) tren moi khung 30 fps cua raw.mp4.
Ghi work/.tmp/face_raw_v5.json (toa do pixel tren khung goc; 26/11 them ear_r / ear_l = truoc tai, KHONG ghi de face_raw.json ban v4). Dung MediaPipe FaceLandmarker (Tasks API).
"""
import subprocess
import sys
import time
import urllib.request

import cv2
import numpy as np

from common import INPUT, TMP, VFX, ffmpeg_exe, jdump, log, probe

RAW = INPUT / "raw_clip.mp4"
DS = 1          # luot 2: nguon 1920x1080, khong giam; toa do giu nguyen
SRC_FPS = None   # luot 2: do tu PTS that cua nguon (VFR ~30,03), xem pts_list()
MODEL_DIR = VFX / "models"
MODEL = MODEL_DIR / "face_landmarker.task"
URLS = [
    "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
    "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
]
# chi so moc (canonical face mesh)
NOSE, CHIN, FOREHEAD = 1, 152, 10
EYE_R = (33, 133)      # mat phai cua nguoi (ben trai anh)
EYE_L = (362, 263)
LIP_UP, LIP_LO, MOUTH_L, MOUTH_R = 13, 14, 61, 291
EAR_R, EAR_L = 234, 454     # truoc tai (ben trai anh / ben phai anh); trung diem = tam dau (check-mth-tamdau.py)
OUT = TMP / "face_raw_v5.json"


def ensure_model():
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    if MODEL.exists() and MODEL.stat().st_size > 1_000_000:
        return
    last = None
    for u in URLS:
        try:
            log("tai model:", u)
            with urllib.request.urlopen(u, timeout=60) as r:
                data = r.read()
            if len(data) > 1_000_000:
                MODEL.write_bytes(data)
                log("model %.1f MB" % (len(data) / 1e6))
                return
        except Exception as ex:  # noqa
            last = ex
    raise SystemExit("khong tai duoc face_landmarker.task: %r" % (last,))


def pts_list():
    """PTS (giay container) cua tung khung hinh theo thu tu hien thi, bang PyAV (demux, khong giai ma)."""
    import av
    with av.open(str(RAW)) as c:
        v = c.streams.video[0]
        ps = sorted(float(p.pts * v.time_base) for p in c.demux(v) if p.pts is not None)
    return ps


def main():
    t0 = time.time()
    ensure_model()
    PTS = pts_list()
    SRC = (len(PTS) - 1) / (PTS[-1] - PTS[0])
    log("PTS: %d khung, %.4f..%.4f s, fps trung binh %.4f" % (len(PTS), PTS[0], PTS[-1], SRC))
    info = probe(RAW)
    W0, H0 = info["video"]["width"], info["video"]["height"]
    w, h = W0 // DS, H0 // DS
    import mediapipe as mp
    from mediapipe.tasks.python import vision
    from mediapipe.tasks.python.core.base_options import BaseOptions
    opts = vision.FaceLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=str(MODEL)),
        running_mode=vision.RunningMode.VIDEO, num_faces=1,
        min_face_detection_confidence=0.4, min_face_presence_confidence=0.4, min_tracking_confidence=0.4)
    lmk = vision.FaceLandmarker.create_from_options(opts)

    cmd = [ffmpeg_exe(), "-hide_banner", "-nostdin", "-v", "error", "-i", str(RAW),
           "-vf", "scale=%d:%d:flags=area" % (w, h), "-fps_mode", "passthrough",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=w * h * 3 * 2)
    n = w * h * 3
    frames = []
    i = 0
    miss = 0
    diffs, prev = [], None
    while True:
        buf = p.stdout.read(n)
        if len(buf) < n:
            break
        img = np.frombuffer(buf, np.uint8).reshape(h, w, 3)
        small = cv2.resize(img, (64, 36), interpolation=cv2.INTER_AREA).astype(np.int16)
        diffs.append(float(np.abs(small - prev).mean()) if prev is not None else 0.0)
        prev = small
        res = lmk.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img)),
                                   int(round(PTS[min(i, len(PTS) - 1)] * 1000)))
        if res.face_landmarks:
            L = res.face_landmarks[0]

            def pt(k):
                return (L[k].x * W0, L[k].y * H0)

            xs = [q.x * W0 for q in L]
            ys = [q.y * H0 for q in L]
            er = np.mean([pt(EYE_R[0]), pt(EYE_R[1])], axis=0)
            el = np.mean([pt(EYE_L[0]), pt(EYE_L[1])], axis=0)
            frames.append({
                "i": i, "nose": [round(v, 1) for v in pt(NOSE)],
                "eye_y": round(float((er[1] + el[1]) / 2), 1), "eye_x": round(float((er[0] + el[0]) / 2), 1),
                "mouth": [round((pt(MOUTH_L)[0] + pt(MOUTH_R)[0]) / 2, 1), round((pt(LIP_UP)[1] + pt(LIP_LO)[1]) / 2, 1)],
                "ear_r": [round(v, 1) for v in pt(EAR_R)], "ear_l": [round(v, 1) for v in pt(EAR_L)],
                "lip_lo_y": round(pt(LIP_LO)[1], 1), "chin_y": round(pt(CHIN)[1], 1), "top_y": round(pt(FOREHEAD)[1], 1),
                "box": [round(min(xs), 1), round(min(ys), 1), round(max(xs), 1), round(max(ys), 1)],
            })
        else:
            miss += 1
            frames.append({"i": i})
        i += 1
        if i % 600 == 0:
            log("  khung %d  (%.0fs)" % (i, time.time() - t0))
    p.wait()
    ok = [f for f in frames if "nose" in f]
    nx = np.array([f["nose"][0] for f in ok])
    ny = np.array([f["nose"][1] for f in ok])
    ey = np.array([f["eye_y"] for f in ok])
    ch = np.array([f["chin_y"] for f in ok])
    mo = np.array([f["mouth"][1] for f in ok])
    tp = np.array([f["top_y"] for f in ok])
    log("khung: %d, mat mat: %d" % (i, miss))
    for name, a in (("nose_x", nx), ("nose_y", ny), ("eye_y", ey), ("mouth_y", mo), ("chin_y", ch), ("forehead_y", tp)):
        log("  %-10s p1 %.0f  p5 %.0f  p50 %.0f  p95 %.0f  p99 %.0f" % (name, *np.percentile(a, [1, 5, 50, 95, 99])))
    jdump({"src_w": W0, "src_h": H0, "fps": SRC, "pts": [round(p, 5) for p in PTS], "diffs": [round(d, 2) for d in diffs], "n": i, "missing": miss, "frames": frames}, OUT, indent=None)
    log("XONG face %.1fs" % (time.time() - t0))


if __name__ == "__main__":
    sys.exit(main())

