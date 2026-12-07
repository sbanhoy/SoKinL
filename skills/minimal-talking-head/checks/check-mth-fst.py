#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""check-mth-fst.py: 4 lỗi anh Long bắt bằng mắt ở Kin tập 2 v5 (07/12/2026) mà bộ kiểm cũ để lọt.

  K1 KHUNG TRỐNG  (FS-T) nửa trên không có vật nào (mật độ cạnh < --e-min) liền > 0,6 s.
                  Gốc v5: ChuyenDan gắn biên lai vào chữ «5» nói ở giây 5,8 của cảnh → 5,8 s nền than trống (giây 61).
  K2 ĐỨNG CHỜ     (FS-T) nửa trên đứng yên ≥ --hold s rồi MỚI hiện thêm vật (chờ lời nói tới).
                  Gốc v5: Bu20 hiện «50» trần rồi đứng 4,2 s chờ chữ «30» (2:42). Đứng yên ở CUỐI cảnh (không còn gì hiện thêm) không tính.
                  Máy không phân biệt được «mảnh lạc lỏng» với «vật trọn nghĩa đứng chờ» → mỗi chỗ bắt phải soi bằng mắt;
                  chấp nhận thì khai --k2-ok "<cảnh>:<lý do>" (v5: cảnh 30, 32, 41 là vật trọn nghĩa; cảnh 38 «50» trần = lỗi).
  K3 PHỤ ĐỀ 1 CHỮ (FS-T) dải phụ đề trên thẻ người nói: khung có chữ mà bề ngang chữ < --cap-min px chiếm > 40 %.
                  Gốc v5: FsT.ChuTheoLoi hiện đúng 1 từ đang nói → giật, mất nhịp cụm từ kiểu Arthur Brooks.
  K4 PHỦ SÁT CẰM  (A-roll) lớp tối chuyển sắc đáy đã đậm > --a-max ở ngang cằm (mốc 152 MediaPipe trên footage gốc).
                  alpha = 1 - sáng(bản giao)/sáng(footage gốc) trên 20 hàng ngay trên cằm, dải giữa mặt ±120 px.

Dùng:  python3 check-mth-fst.py --video <bản giao.mp4> --plan <plan.json> --fst <fsmap.json | "2,3,4"> \
         --src <preprocessed_9x16.mp4> [--offset 3.5] [--out qc/fst.json] [--info]
  --offset: số giây bản giao đã cắt bỏ ở đầu so với timeline Remotion (Kin2: 3,50).
  K4 chỉ đo cảnh A-roll khung 100 % (punch rỗng hoặc 1) vì footage gốc mới trùng điểm ảnh.
Exit 0 chỉ khi đạt cả 4 (trừ --info). Cần ~/mth-env (cv2 + mediapipe + face_landmarker.task).
"""
import argparse
import json
import os
import sys

import cv2
import numpy as np

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ap = argparse.ArgumentParser()
ap.add_argument("--video", required=True)
ap.add_argument("--plan", required=True)
ap.add_argument("--fst", required=True, help="fsmap.json (khoá = số cảnh FS-T) hoặc danh sách số cảnh '2,3,4'")
ap.add_argument("--src", required=True, help="footage A-roll khung 100 %% cùng timeline Remotion")
ap.add_argument("--offset", type=float, default=0.0)
ap.add_argument("--top", default="120,1290", help="dải đồ hoạ FS-T (y0,y1 px), KHÔNG chạm dải phụ đề")
ap.add_argument("--cap", default="1318,1388", help="dải phụ đề FS-T (y0,y1 px)")
ap.add_argument("--e-min", type=float, default=0.004, help="mật độ cạnh tối thiểu để coi là có vật")
ap.add_argument("--hold", type=float, default=2.5)  # 2,0 bắt cả 2 chỗ 2,0 s anh không chê (v5 cảnh 7, 26)
ap.add_argument("--k2-ok", default="", help="cảnh K2 đã soi bằng mắt và chấp nhận: '30:điện thoại có số + nhãn, nghĩa trọn;41:danh sách có tiêu đề'")
ap.add_argument("--cap-min", type=int, default=240)
ap.add_argument("--a-max", type=float, default=0.12)
ap.add_argument("--out", default=None)
ap.add_argument("--info", action="store_true")
ap.add_argument("--model", default=os.path.join(os.environ.get("MTH_VFX") or os.path.expanduser("~/mth-env"), "models", "face_landmarker.task"))
a = ap.parse_args()

P = json.load(open(a.plan, encoding="utf-8"))
FPS = P.get("fps", 30)
if a.fst.endswith(".json"):
    FST = {int(k) for k in json.load(open(a.fst, encoding="utf-8"))}
else:
    FST = {int(x) for x in a.fst.split(",") if x}
scenes = sorted(P["scenes"], key=lambda s: s["from"])
T0, T1 = [int(v) for v in a.top.split(",")]
C0, C1 = [int(v) for v in a.cap.split(",")]


def scene_at(F):
    for s in scenes:
        if s["from"] <= F < s["from"] + s["dur"]:
            return s
    return None


def tc(t):
    return f"{int(t // 60)}:{t % 60:05.2f}"


# ---- lượt 1: đọc bản giao tuần tự, lấy mẫu 10 khung/giây ----
cap = cv2.VideoCapture(a.video)
vfps = cap.get(cv2.CAP_PROP_FPS) or 30
step = max(1, round(vfps / 10))
fst_rows = {}   # n -> [(t, small, edge, capw)]
aroll_pick = []  # (t, F, gray)
k, last_a = 0, -9.0
while True:
    ok = cap.grab()
    if not ok:
        break
    if k % step:
        k += 1
        continue
    _, img = cap.retrieve()
    t = k / vfps
    F = int(round((t + a.offset) * FPS))
    s = scene_at(F)
    k += 1
    if s is None:
        continue
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    if s["n"] in FST:
        top = g[T0:T1]
        half = cv2.resize(top, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
        mag = cv2.magnitude(cv2.Sobel(half, cv2.CV_32F, 1, 0), cv2.Sobel(half, cv2.CV_32F, 0, 1))
        edge = float((mag > 60).mean())
        small = cv2.resize(top, (270, 302), interpolation=cv2.INTER_AREA).astype(np.int16)
        band = g[C0:C1, 60:1020]
        cols = np.where(band.max(axis=0) > 170)[0]
        capw = int(cols[-1] - cols[0] + 1) if len(cols) > 3 else 0
        fst_rows.setdefault(s["n"], []).append((t, small, edge, capw))
    elif s.get("punch") in (None, 1, "1") and t - last_a >= 1.0 and F - s["from"] > 6:
        aroll_pick.append((t, F, g.copy()))
        last_a = t
cap.release()

fails, report = {}, {}

# ---- K1 khung trống + K2 đứng chờ ----
k1, k2 = [], []
for n, rows in sorted(fst_rows.items()):
    ts = [r[0] for r in rows]
    t_start = ts[0]
    run0 = None
    for t, _, e, _ in rows:
        empty = e < a.e_min and t - t_start >= 0.6
        if empty and run0 is None:
            run0 = t
        if (not empty or t == ts[-1]) and run0 is not None:
            if t - run0 > 0.6:
                k1.append({"canh": n, "tu": tc(run0), "dai_s": round(t - run0, 2)})
            run0 = None
    hold0 = None
    for i in range(1, len(rows)):
        d = float((np.abs(rows[i][1] - rows[i - 1][1]) > 24).mean() * 1000)  # ‰ điểm ảnh đổi rõ
        if d < 3.0:  # nhịp nén x264 đổi ~2‰ mỗi 0,7 s dù hình đứng yên (đo v5 Bu20)
            hold0 = rows[i - 1][0] if hold0 is None else hold0
        else:
            if hold0 is not None and rows[i][0] - hold0 >= a.hold and d > 6.0 and rows[i - 1][2] >= a.e_min * 0.25:  # có ít nhất 1 vật nhỏ (vd «50»); trống hẳn là việc của K1
                k2.append({"canh": n, "tu": tc(hold0), "dung_s": round(rows[i][0] - hold0, 2), "doi_permille": round(d, 1)})
            hold0 = None
report["K1_khung_trong"] = k1
K2OK = {}
for it in [x for x in a.k2_ok.split(";") if x.strip()]:
    n, _, why = it.partition(":")
    K2OK[int(n)] = why.strip()
for x in k2:
    if x["canh"] in K2OK:
        x["da_soi_chap_nhan"] = K2OK[x["canh"]]
k2_bad = [x for x in k2 if "da_soi_chap_nhan" not in x]
report["K2_dung_cho"] = k2
if k1:
    fails["K1"] = f"{len(k1)} chỗ nửa trên trống > 0,6 s"
if k2_bad:
    fails["K2"] = f"{len(k2_bad)} chỗ đứng yên ≥ {a.hold} s rồi mới hiện thêm, chưa soi: " + ", ".join(f"cảnh {x['canh']} @{x['tu']}" for x in k2_bad)

# ---- K3 phụ đề 1 chữ ----
widths = [r[3] for rows in fst_rows.values() for r in rows if r[3] > 0]
narrow = float(np.mean(np.array(widths) < a.cap_min)) if widths else 0.0
report["K3_phu_de"] = {"khung_co_chu": len(widths), "ti_le_hep": round(narrow, 3),
                       "be_ngang_trung_vi_px": int(np.median(widths)) if widths else 0}
if widths and narrow > 0.40:
    fails["K3"] = f"{narrow:.0%} khung phụ đề FS-T hẹp < {a.cap_min} px (1 chữ/khung)"

# ---- K4 lớp phủ sát cằm ----
import mediapipe as mp  # noqa: E402
from mediapipe.tasks.python import vision  # noqa: E402
from mediapipe.tasks.python.core.base_options import BaseOptions  # noqa: E402

lm = vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=a.model), running_mode=vision.RunningMode.IMAGE, num_faces=1,
    min_face_detection_confidence=0.4, min_face_presence_confidence=0.4))
src = cv2.VideoCapture(a.src)
k4 = []
for t, F, g in aroll_pick:
    src.set(cv2.CAP_PROP_POS_FRAMES, F)
    ok, im = src.read()
    if not ok:
        continue
    r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB))))
    if not r.face_landmarks:
        continue
    L = r.face_landmarks[0]
    cy, cx = int(L[152].y * im.shape[0]), int(L[152].x * im.shape[1])
    sg = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    y0, y1, x0, x1 = max(0, cy - 20), cy, max(0, cx - 120), min(1080, cx + 120)
    num, den = g[y0:y1, x0:x1].astype(np.float32), sg[y0:y1, x0:x1]
    m = den > 25
    if m.sum() < 200:
        continue
    alpha = float(1 - np.median(num[m] / den[m]))
    k4.append({"t": tc(t), "cam_y": cy, "cam_y_pct": round(cy / 19.2, 1), "alpha": round(alpha, 3)})
src.release()
over = [x for x in k4 if x["alpha"] > a.a_max]
report["K4_phu_cam"] = {"mau": len(k4), "qua_nguong": len(over),
                        "alpha_trung_vi": round(float(np.median([x["alpha"] for x in k4])), 3) if k4 else None,
                        "cam_y_pct_trung_vi": round(float(np.median([x["cam_y_pct"] for x in k4])), 1) if k4 else None,
                        "vi_du": sorted(over, key=lambda x: -x["alpha"])[:5]}
if k4 and len(over) / len(k4) > 0.10:
    fails["K4"] = f"{len(over)}/{len(k4)} mẫu A-roll lớp tối ở cằm > {a.a_max:.0%}"

report["ket_qua"] = "ĐẠT" if not fails else "TRƯỢT"
report["loi"] = fails
print(json.dumps(report, ensure_ascii=False, indent=1))
if a.out:
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    json.dump(report, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
sys.exit(0 if a.info or not fails else 1)
