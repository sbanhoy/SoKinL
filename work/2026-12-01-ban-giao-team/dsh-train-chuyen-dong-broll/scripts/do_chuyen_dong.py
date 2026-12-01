#!/usr/bin/env python3
"""do_chuyen_dong.py: đo CHUYỂN ĐỘNG trong hình, theo từng đoạn nhãn.

Mỗi cửa sổ 0,4 s (không chứa điểm cắt) tính luồng quang Farneback giữa khung đầu và khung cuối cửa sổ,
rồi khớp phép đồng dạng bền (RANSAC) quanh tâm khung để tách:
  - zoom   : tốc độ phóng/thu của cả khung, %/s (dương = phóng vào, đẩy máy; âm = thu ra)
  - lia    : tốc độ trượt cả khung, % chiều cao khung mỗi giây (%H/s): lia máy, cầm tay, trôi đồ hoạ
  - rieng  : chuyển động riêng của vật trong khung sau khi trừ chuyển động máy, phân vị 90, %H/s
  - vung   : % diện tích khung có chuyển động riêng > --nguong-rieng (người làm việc, tay, vật trượt vào)
Một cửa sổ "có chuyển động" khi |zoom| ≥ --nguong-zoom HOẶC lia ≥ --nguong-lia HOẶC vung ≥ --nguong-vung.
Với --dau: dò mặt (Haar) mỗi cửa sổ, in tâm đầu X/Y và bề rộng mặt (% khung) để đo "ghim đầu".

Đơn vị đã quy đổi về khung gốc nên không phụ thuộc độ phân giải giải mã. Độ nhạy: trôi ≥ ~0,5 %/s.
Ví dụ:
  "$MTH_PY" -I do_chuyen_dong.py --video master.mp4 --nhan do-duoc/v4_nhan_khai.tsv --ra do-duoc/v4_cd.tsv
  "$MTH_PY" -I do_chuyen_dong.py --video broll.mp4 --json            # cả video là một đoạn
Đầu ra TSV: dòng 'cs' (từng cửa sổ), 'doan' (từng đoạn nhãn), 'nhan' (gộp theo nhãn, có trọng số thời gian).
"""
import argparse
import json
import subprocess
import sys

import cv2
import numpy as np


def probe(video):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height:format=duration", "-of", "json", video],
                       capture_output=True, text=True, check=True)
    j = json.loads(r.stdout)
    s = j["streams"][0]
    return int(s["width"]), int(s["height"]), float(j["format"]["duration"])


def doc_khung(video, fps, rong, t0=0.0, t1=None):
    w, h, dur = probe(video)
    cao = max(2, int(round(rong * h / w / 2.0)) * 2)
    cmd = ["ffmpeg", "-v", "error", "-nostdin", "-threads", "2"]
    if t0:
        cmd += ["-ss", f"{t0:.3f}"]
    cmd += ["-i", video]
    if t1 is not None:
        cmd += ["-t", f"{t1 - t0:.3f}"]
    cmd += ["-vf", f"fps={fps},scale={rong}:{cao}:flags=area,format=gray", "-an", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    n = len(raw) // (rong * cao)
    return np.frombuffer(raw[: n * rong * cao], np.uint8).reshape(n, cao, rong), t0 + np.arange(n) / fps


def do_cua_so(a, b, span_s, nguong_rieng, luoi=6):
    H, W = a.shape
    flow = cv2.calcOpticalFlowFarneback(a, b, None, 0.5, 4, 15, 3, 5, 1.2, 0)
    ys, xs = np.mgrid[luoi // 2:H:luoi, luoi // 2:W:luoi]
    p = np.stack([xs.ravel() - W / 2.0, ys.ravel() - H / 2.0], 1).astype(np.float32)
    f = flow[ys.ravel(), xs.ravel()].astype(np.float32)
    M, _ = cv2.estimateAffinePartial2D(p, p + f, method=cv2.RANSAC, ransacReprojThreshold=0.6,
                                       maxIters=500, refineIters=5)
    if M is None:
        M = np.array([[1, 0, 0], [0, 1, 0]], np.float32)
    s = float(np.hypot(M[0, 0], M[1, 0]))
    zoom = (s - 1.0) * 100.0 / span_s
    lia = float(np.hypot(M[0, 2], M[1, 2])) / H * 100.0 / span_s
    du = (p + f) - (p @ M[:, :2].T + M[:, 2])  # phần không giải thích được bằng chuyển động máy
    r = np.hypot(du[:, 0], du[:, 1]) / H * 100.0 / span_s  # %H/s
    return zoom, lia, float(np.percentile(r, 90)), float((r > nguong_rieng).mean() * 100.0)


def doc_nhan(path):
    rows = []
    for line in open(path, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) >= 3 and p[0] != "t0" and not p[0].startswith("#"):
            rows.append((float(p[0]), float(p[1]), p[2], p[3] if len(p) > 3 else ""))
    return rows


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True)
    ap.add_argument("--nhan", default=None, help="TSV t0 t1 nhan ma; không có thì cả video là 1 đoạn")
    ap.add_argument("--fps", type=float, default=15.0)
    ap.add_argument("--rong", type=int, default=180)
    ap.add_argument("--cua-so", type=float, default=0.4, help="độ dài cửa sổ đo, s")
    ap.add_argument("--buoc", type=float, default=0.2, help="bước trượt cửa sổ, s")
    ap.add_argument("--nguong-zoom", type=float, default=1.0, help="%%/s")
    ap.add_argument("--nguong-lia", type=float, default=1.5, help="%%H/s")
    ap.add_argument("--nguong-rieng", type=float, default=4.0, help="%%H/s cho một điểm 'đang chuyển động riêng'")
    ap.add_argument("--nguong-vung", type=float, default=3.0, help="%% diện tích khung")
    ap.add_argument("--nguong-cat", type=float, default=0.035, help="d giữa 2 khung liền để coi là điểm cắt")
    ap.add_argument("--dau", action="store_true", help="đo vị trí đầu (Haar) ở từng cửa sổ")
    ap.add_argument("--t0", type=float, default=0.0)
    ap.add_argument("--t1", type=float, default=None)
    ap.add_argument("--ra", default=None)
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    F, ts = doc_khung(a.video, a.fps, a.rong, a.t0, a.t1)
    n = len(F)
    if n < 8:
        print(f"LỖI: chỉ đọc được {n} khung", file=sys.stderr)
        sys.exit(2)
    G = F.astype(np.float32) / 255.0
    d = np.zeros(n, np.float32)
    d[1:] = np.abs(G[1:] - G[:-1]).mean(axis=(1, 2))
    net = np.array([cv2.Laplacian(f, cv2.CV_32F).var() for f in F], np.float32)
    cat = (d > a.nguong_cat) | np.r_[False, net[1:] < 0.35 * net[:-1]]
    k = max(1, int(round(a.cua_so * a.fps)))
    st = max(1, int(round(a.buoc * a.fps)))
    casc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml") if a.dau else None
    cs = []
    for i in range(0, n - k, st):
        if cat[i + 1:i + k + 1].any():
            continue
        z, l, rp, vg = do_cua_so(F[i], F[i + k], k / a.fps, a.nguong_rieng)
        co = abs(z) >= a.nguong_zoom or l >= a.nguong_lia or vg >= a.nguong_vung
        dx = dy = dw = float("nan")
        if casc is not None:
            fc = casc.detectMultiScale(F[i], 1.1, 4, minSize=(int(a.rong * 0.12), int(a.rong * 0.12)))
            if len(fc):
                x, y, w, h = max(fc, key=lambda r: r[2] * r[3])
                dx, dy, dw = (x + w / 2) / F.shape[2] * 100, (y + h / 2) / F.shape[1] * 100, w / F.shape[2] * 100
        cs.append((float(ts[i] + k / a.fps / 2), z, l, rp, vg, int(co), dx, dy, dw))
    t_end = float(ts[-1] + 1 / a.fps)
    rows = doc_nhan(a.nhan) if a.nhan else [(float(ts[0]), t_end, "tat-ca", "")]
    C = np.array([c[:6] for c in cs]) if cs else np.zeros((0, 6))

    def tom(mask):
        if mask.sum() == 0:
            return None
        c = C[mask]
        return {"so_cs": int(mask.sum()), "zoom_tv": round(float(np.median(c[:, 1])), 2),
                "zoom_abs_tb": round(float(np.mean(np.abs(c[:, 1]))), 2),
                "lia_tv": round(float(np.median(c[:, 2])), 2), "rieng_p90_tv": round(float(np.median(c[:, 3])), 2),
                "vung_tv": round(float(np.median(c[:, 4])), 2),
                "ti_le_co_chuyen_dong": round(float(c[:, 5].mean() * 100), 1)}

    out_doan = []
    for t0, t1, lab, ma in rows:
        m = (C[:, 0] >= t0) & (C[:, 0] < t1) if len(C) else np.zeros(0, bool)
        r = tom(m) if len(C) else None
        out_doan.append((t0, t1, lab, ma, r))
    out_nhan = {}
    for lab in sorted({r[2] for r in rows}):
        m = np.zeros(len(C), bool)
        for t0, t1, lb, _ in rows:
            if lb == lab and len(C):
                m |= (C[:, 0] >= t0) & (C[:, 0] < t1)
        r = tom(m) if len(C) else None
        if r:
            dur = sum(t1 - t0 for t0, t1, lb, _ in rows if lb == lab)
            r["thoi_luong_s"] = round(dur, 2)
            if a.dau:
                hx = np.array([cs[j][6] for j in range(len(cs)) if m[j] and not np.isnan(cs[j][6])])
                hw = np.array([cs[j][8] for j in range(len(cs)) if m[j] and not np.isnan(cs[j][8])])
                if len(hx):
                    r["dau_x_tv"] = round(float(np.median(hx)), 1)
                    r["dau_x_p10_p90"] = [round(float(np.percentile(hx, 10)), 1), round(float(np.percentile(hx, 90)), 1)]
                    r["mat_rong_p10_p90"] = [round(float(np.percentile(hw, 10)), 1), round(float(np.percentile(hw, 90)), 1)]
                    r["ti_le_cs_thay_mat"] = round(100.0 * len(hx) / max(1, int(m.sum())), 1)
            out_nhan[lab] = r
    allr = tom(np.ones(len(C), bool)) if len(C) else None
    if a.ra:
        with open(a.ra, "w", encoding="utf-8") as fh:
            fh.write(f"#video\t{a.video}\n#lenh\tcua_so={a.cua_so}s buoc={a.buoc}s fps={a.fps} rong={a.rong} "
                     f"nguong zoom={a.nguong_zoom}%/s lia={a.nguong_lia}%H/s rieng={a.nguong_rieng}%H/s vung={a.nguong_vung}%\n")
            fh.write("#loai\tt_s\tzoom_%/s\tlia_%H/s\trieng_p90_%H/s\tvung_%\tco_cd\tdau_x_%\tdau_y_%\tmat_rong_%\n")
            for c in cs:
                fh.write("cs\t" + "\t".join(f"{v:.2f}" if isinstance(v, float) else str(v) for v in c) + "\n")
            fh.write("#loai\tt0\tt1\tnhan\tma\tso_cs\tzoom_tv\tzoom_abs_tb\tlia_tv\trieng_p90_tv\tvung_tv\tti_le_co_chuyen_dong_%\n")
            for t0, t1, lab, ma, r in out_doan:
                if r:
                    fh.write(f"doan\t{t0:.2f}\t{t1:.2f}\t{lab}\t{ma}\t{r['so_cs']}\t{r['zoom_tv']}\t{r['zoom_abs_tb']}\t"
                             f"{r['lia_tv']}\t{r['rieng_p90_tv']}\t{r['vung_tv']}\t{r['ti_le_co_chuyen_dong']}\n")
                else:
                    fh.write(f"doan\t{t0:.2f}\t{t1:.2f}\t{lab}\t{ma}\t0\t-\t-\t-\t-\t-\t-\n")
            for lab, r in out_nhan.items():
                fh.write(f"nhan\t{lab}\t{json.dumps(r, ensure_ascii=False)}\n")
            if allr:
                fh.write(f"nhan\ttat-ca\t{json.dumps(allr, ensure_ascii=False)}\n")
    res = {"tat_ca": allr, "theo_nhan": out_nhan}
    if a.json:
        print(json.dumps(res, ensure_ascii=False))
    else:
        print("nhan\tthoi_luong_s\tti_le_co_chuyen_dong_%\tzoom_abs_tb_%/s\tlia_tv_%H/s\trieng_p90_tv_%H/s\tvung_tv_%")
        for lab, r in list(out_nhan.items()) + [("tat-ca", allr)]:
            if r:
                print(f"{lab}\t{r.get('thoi_luong_s', '-')}\t{r['ti_le_co_chuyen_dong']}\t{r['zoom_abs_tb']}\t"
                      f"{r['lia_tv']}\t{r['rieng_p90_tv']}\t{r['vung_tv']}")


if __name__ == "__main__":
    main()
