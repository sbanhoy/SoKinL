# -*- coding: utf-8 -*-
"""check-mth-chu.py — bộ kiểm "preset chữ" (điều phối viết 30/11/2026, sau nhận xét của anh về 12 cặp lượt 1).

Đo một khối chữ lời nói trên video đã dựng, so với bản tác giả:
  C1 nét / chiều cao chữ x ≤ --net-max (mặc định 0,13). Tác giả cặp 6 đo 0,12 (bản 720p nén, nét còn bị phồng);
     bản mình v3 (Urbanist 400) đo 0,16 → anh chê "nét dày, không thanh".
     Chữ x bỏ qua chấm i và dấu thanh (30/12); ca thử: checks/test_check_mth_chu.py.
  C2 bề ngang khối chữ / bề ngang khung ≥ --rong-min (%). Không cờ thì chỉ in (INFO). Tác giả cặp 6: 59 %, mình v3: 50 %.
  C3 số khung một từ còn NHOÈ mà đã thấy được ≥ --nhoe-min (mặc định 3 ở 30 khung/giây).
     "Thấy được" = năng lượng sáng của từ ≥ 25 % lúc rõ hẳn; "còn nhoè" = độ sắc (Laplacian / năng lượng, đã trừ nền)
     ≤ 60 % lúc rõ hẳn. Tác giả "mean?" ~4 khung; mình v3: 1 khung → anh thấy "không có hiệu ứng mờ sang rõ".

Dùng:
  check-mth-chu.py --video V --box x0,y0,x1,y1 --tu x0,x1 --t0 GIÂY --t1 GIÂY [--khung-rong PX] [--rong-min %]
    --box : vùng chứa cả khối chữ (toạ độ điểm ảnh của video V)
    --tu  : khoảng ngang của MỘT từ trong box (từ hiện sau cùng), để đếm khung nhoè
    --t0  : trước lúc từ đó hiện ≥ 2 khung · --t1 : lúc cả khối đã rõ hẳn (khung cuối đo nét)
    --khung-rong : bề ngang khung hình dùng cho C2 (video tác giả quay màn hình thì là bề ngang màn điện thoại)
Thoát 0 khi mọi mục có ngưỡng đều ĐẠT, 1 khi có mục TRƯỢT.
Ca thử (30/11): tác giả kq.mp4 → C1 ĐẠT, C3 ĐẠT; master lượt 1 v3 → C1 TRƯỢT, C3 TRƯỢT (đúng lời anh).
"""
import argparse
import subprocess
import sys

import cv2
import numpy as np


def ffmpeg_exe():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def doc_khung(video, t0, n, box):
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    cmd = [ffmpeg_exe(), "-v", "error", "-ss", f"{t0:.3f}", "-i", video, "-frames:v", str(n),
           "-vf", f"crop={w}:{h}:{x0}:{y0},format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, stdout=subprocess.PIPE, check=True).stdout
    k = len(raw) // (w * h)
    return np.frombuffer(raw[: k * w * h], np.uint8).reshape(k, h, w).astype(np.float32)


def net_va_rong(g):
    """Nét (2·diện tích / chu vi) chia chiều cao chữ x; bề ngang mực chữ."""
    bg = float(np.median(g))
    thr = bg + 0.4 * (float(g.max()) - bg)
    m = (g > thr).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    keep = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 8]
    if not keep:
        return None
    mm = np.isin(lab, keep).astype(np.uint8)
    xs = np.nonzero(mm)[1]
    rong = int(xs.max() - xs.min() + 1)
    hs = sorted(int(st[i, cv2.CC_STAT_HEIGHT]) for i in keep)
    # 30/12: chấm i và dấu thanh là mảng rời, thấp; tính chung thì "chữ x" tụt xuống bằng chấm i và nét/chữ x vọt lên 0,3-0,45
    # (câu nhiều i, dấu; đây là gốc của số 0,17 ở dòng dẫn 52 px lượt 2). Bỏ mảng thấp hơn 1/3 mảng cao nhất. Ngưỡng 0,13 giữ nguyên.
    hs = [h for h in hs if h > hs[-1] / 3.0]
    xh = float(np.median(hs[: max(1, len(hs) // 2)]))  # nửa thấp = chữ không nét lên/xuống
    cnts, _ = cv2.findContours(mm, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    P = sum(cv2.arcLength(c, True) for c in cnts)
    net = 2.0 * float(mm.sum()) / P
    return net, xh, rong


def nang_luong_sac(g, bg):
    d = np.clip(g - bg, 0, None)
    E = float(d.sum())
    L = float(np.abs(cv2.Laplacian(g, cv2.CV_32F, ksize=3)).sum())
    return E, L


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True)
    ap.add_argument("--box", required=True)
    ap.add_argument("--tu", required=True)
    ap.add_argument("--t0", type=float, required=True)
    ap.add_argument("--t1", type=float, required=True)
    ap.add_argument("--fps", type=float, default=30.0)
    ap.add_argument("--khung-rong", type=float, default=None)
    ap.add_argument("--rong-min", type=float, default=None)
    ap.add_argument("--net-max", type=float, default=0.13)
    ap.add_argument("--nhoe-min", type=int, default=3)
    a = ap.parse_args()

    box = [int(v) for v in a.box.split(",")]
    tx0, tx1 = [int(v) for v in a.tu.split(",")]
    n = int(round((a.t1 - a.t0) * a.fps)) + 1
    F = doc_khung(a.video, a.t0, n, box)
    if len(F) < 4:
        print("LỖI không đọc đủ khung"); return 2
    khung_rong = a.khung_rong
    if khung_rong is None:
        import av
        with av.open(a.video) as c:
            khung_rong = c.streams.video[0].codec_context.width

    ok = True
    # C1 + C2 ở khung cuối
    r = net_va_rong(F[-1])
    if r is None:
        print("LỖI không thấy chữ ở khung cuối"); return 2
    net, xh, rong = r
    ty = net / xh
    c1 = ty <= a.net_max
    ok &= c1
    print(f"{'PASS' if c1 else 'FAIL'} C1 nét/chữ x ≤ {a.net_max:.2f} | nét {net:.2f}px · chữ x {xh:.0f}px · tỉ lệ {ty:.3f}")
    pct = 100.0 * rong / khung_rong
    if a.rong_min is None:
        print(f"INFO C2 bề ngang khối chữ {rong}px = {pct:.1f}% khung ({khung_rong:.0f}px)")
    else:
        c2 = pct >= a.rong_min
        ok &= c2
        print(f"{'PASS' if c2 else 'FAIL'} C2 bề ngang khối chữ ≥ {a.rong_min:.0f}% | {rong}px = {pct:.1f}% khung")

    # C3 khung nhoè của một từ
    lx0, lx1 = tx0 - box[0], tx1 - box[0]
    W = F[:, :, lx0:lx1]
    bg = float(np.median(W[0]))
    EL = [nang_luong_sac(w, bg) for w in W]
    E0, L0 = EL[0]  # trước khi từ hiện: nền + nhiễu nén
    Eref, Lref = EL[-1]
    Sref = (Lref - L0) / max(Eref - E0, 1e-6)
    dem, dong = 0, []
    for i, (E, L) in enumerate(EL):
        e = (E - E0) / max(Eref - E0, 1e-6)
        s = ((L - L0) / max(E - E0, 1e-6)) / Sref if E - E0 > 1e-6 else 0.0
        thay, nhoe = e >= 0.25, s <= 0.60
        if thay and nhoe:
            dem += 1
        dong.append(f"{a.t0 + i / a.fps:.2f}s sáng {e:.2f} sắc {s:.2f}{' ←nhoè' if thay and nhoe else ''}")
    c3 = dem >= a.nhoe_min
    ok &= c3
    print(f"{'PASS' if c3 else 'FAIL'} C3 từ hiện bằng nhoè thấy được ≥ {a.nhoe_min} khung | {dem} khung")
    for d in dong:
        print("     " + d)
    print("TỔNG", "ĐẠT" if ok else "TRƯỢT")
    return 0 if ok else 1


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
