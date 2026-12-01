#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-mth-tamdau.py --video <9x16 mp4> [--crop x,y,w,h] [--step 3] [--exclude a-b,a-b (khung)] [--info]
Do TAM DAU nguoi noi bang MediaPipe ngay tren file hinh (khong tin face_track.json cua nguoi dung).
Vi sao: 25/11 cham tang 3 thay ban tac gia giu tam dau X 0,46-0,52 ca 9 canh (mui lech tu do 0,27-0,55), minh khoa MUI 0,50
nen dau lech 0,57-0,68, canh can cut mep phai. Dieu phoi 26/11: doi T6 tu "mui |x-540|<=30" sang "tam dau |x-540|<=30"
(mui chi bao so, vi nguoi quay ngang thi mui va tam dau khong the cung o 540).
Tam dau X = trung diem hai diem truoc tai (moc 234, 454 cua face mesh) = truc so.
  H1 tam dau |x - 540| <= 30 px (tren be ngang 1080) o >= 97 % khung do duoc
  H2 do duoc mat o >= 85 % khung lay mau
  H3 khong giat: buoc nhay tam dau giua 2 khung lay mau lien tiep cung canh <= 40 px o >= 99 % (canh moi: anh thu nho doi > 18)
Exit 0 chi khi dat het (tru --info).
"""
import argparse
import os
import subprocess
import sys

import cv2
import numpy as np

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass
ap = argparse.ArgumentParser()
ap.add_argument("--video", required=True)
ap.add_argument("--crop", default=None)
ap.add_argument("--step", type=int, default=3)
ap.add_argument("--exclude", default="")
ap.add_argument("--info", action="store_true")
ap.add_argument("--model", default=os.path.join(os.environ.get("MTH_VFX") or (r"E:\AI\Claude\.vfx-pc" if os.name == "nt" else os.path.expanduser("~/mth-env")), "models", "face_landmarker.task"))  # 30/11: PC + Mac
a = ap.parse_args()

import mediapipe as mp                                                   # noqa: E402
from mediapipe.tasks.python import vision                                # noqa: E402
from mediapipe.tasks.python.core.base_options import BaseOptions         # noqa: E402

lm = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=a.model), running_mode=vision.RunningMode.VIDEO, num_faces=1,
    min_face_detection_confidence=0.4, min_face_presence_confidence=0.4, min_tracking_confidence=0.4))
ex = [tuple(int(v) for v in r.split("-")) for r in a.exclude.split(",") if r]
cap = cv2.VideoCapture(a.video)
fps = cap.get(cv2.CAP_PROP_FPS)
rows, k, prev, shot = [], 0, None, 0
while True:
    ok, img = cap.read()
    if not ok:
        break
    if a.crop:
        x, y, w, h = [int(v) for v in a.crop.split(",")]
        img = img[y:y + h, x:x + w]
    small = cv2.resize(img, (64, 36), interpolation=cv2.INTER_AREA).astype(np.int16)
    if prev is not None and np.abs(small - prev).mean() > 18:
        shot += 1
    prev = small
    if k % a.step == 0 and not any(s <= k < e for s, e in ex):
        hh, ww = img.shape[:2]
        sc = 960.0 / hh
        im = cv2.cvtColor(cv2.resize(img, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_CUBIC), cv2.COLOR_BGR2RGB)
        r = lm.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(im)), int(k * 1000 / fps))
        if r.face_landmarks:
            L = r.face_landmarks[0]
            rows.append((k, shot, 1080 * (L[234].x + L[454].x) / 2, 1080 * L[1].x, 1080 * min(q.x for q in L), 1080 * max(q.x for q in L),
                         abs(L[152].y - L[10].y)))
        else:
            rows.append((k, shot, None, None, None, None, None))
    k += 1
g = [r for r in rows if r[2] is not None]
hx = np.array([r[2] for r in g])
nx = np.array([r[3] for r in g])
pin = 100.0 * np.mean(np.abs(hx - 540) <= 30) if len(g) else 0.0
det = 100.0 * len(g) / max(1, len(rows))
jumps = [abs(q[2] - p[2]) for p, q in zip(g, g[1:]) if q[1] == p[1] and q[0] - p[0] <= a.step]
pj = 100.0 * np.mean(np.array(jumps) <= 40) if jumps else 100.0
res = [pin >= 97, det >= 85, pj >= 99]
print("%s H1 tam dau |x-540|<=30 o >=97%% | %.1f%% ; X tam dau p5 %.0f trung vi %.0f p95 %.0f (= %.3f %.3f %.3f); mui p5 %.0f trung vi %.0f p95 %.0f" % (
    "PASS" if res[0] else "FAIL", pin, *np.percentile(hx, [5, 50, 95]), *(np.percentile(hx, [5, 50, 95]) / 1080), *np.percentile(nx, [5, 50, 95])))
print("%s H2 do duoc mat >=85%% | %d/%d = %.1f%%" % ("PASS" if res[1] else "FAIL", len(g), len(rows), det))
print("%s H3 khong giat | buoc <=40 px %.1f%%, lon nhat %.0f" % ("PASS" if res[2] else "FAIL", pj, max(jumps or [0])))
by = {}
for r in g:
    by.setdefault(r[1], []).append(r)
for s, v in by.items():
    if len(v) >= 3:
        h = np.array([q[2] for q in v])
        print("INFO canh %d khung %d-%d: tam dau %.3f (%.0f..%.0f) mui %.3f, mep mat %.0f..%.0f, cao mat %.2f, trong dai %.0f%%" % (
            s, v[0][0], v[-1][0], np.median(h) / 1080, h.min(), h.max(), np.median([q[3] for q in v]) / 1080,
            np.median([q[4] for q in v]), np.median([q[5] for q in v]), np.median([q[6] for q in v]), 100 * np.mean(np.abs(h - 540) <= 30)))
print("TONG %d/3" % sum(res))
sys.exit(0 if all(res) or a.info else 1)
