#!/usr/bin/env python3
"""do_broll.py: đo B-ROLL theo HÌNH THẬT, không theo lời khai của người dựng.

Đọc khối hình từ do_cat.py (--cat), giải mã video 4 khung/giây (rộng 180 px, màu), rồi với mỗi khối:
  mat_lon   : có mặt người rộng ≥ 12 % khung ở ≥ 2/3 khung lấy mẫu (Haar) → khối người nói (A-roll)
  phang_%   : % ô 8×8 gần như phẳng (độ lệch chuẩn < 3/255): thẻ đồ hoạ, nền trơn
  sang      : độ sáng trung bình 0..255 · bao_hoa: độ bão hoà HSV trung bình 0..255 · am: R − B trung bình
  loai_hinh : 'aroll' (mat_lon) | 'do-hoa' (phang ≥ 85, hoặc phang ≥ --nguong-phang VÀ (sang ≥ 150 hoặc bao_hoa ≥ 150):
              thẻ kem, thẻ xanh, trang trắng) | 'quay-that' (còn lại: footage, ảnh chụp, kể cả footage tối có hạt)
  Giới hạn: Haar chỉ bắt mặt nhìn thẳng; người nói quay nghiêng 3/4 có thể bị xếp 'quay-that' (soi lưới để chắc).
Với --nhan (TSV t0 t1 nhan ma, vd nhãn khai từ manifest): mỗi khối mang thêm nhãn khai → đếm
'khai_broll_ma_la_aroll' (khai B-roll nhưng hình là người nói: lỗi v4 lượt 3).

Tóm tắt (kèm đơn vị): tỉ lệ thời lượng từng loại hình · số clip quay-that, độ dài clip (trung vị, p10, p90) ·
cụm quay-that liền nhau (dài nhất, trung vị) · clip/phút · lúc chèn clip đầu · đoạn người nói liền dài nhất ·
màu B-roll (sáng, bão hoà, ấm) và độ lệch giữa các clip (đồng bộ grade).
Ví dụ:
  "$MTH_PY" -I do_broll.py --video master.mp4 --cat do-duoc/v4_cat.tsv --nhan do-duoc/v4_nhan_khai.tsv --ra do-duoc/v4_broll.tsv
"""
import argparse
import json
import subprocess
import sys

import cv2
import numpy as np


def probe(video):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height", "-of", "json", video], capture_output=True, text=True, check=True)
    s = json.loads(r.stdout)["streams"][0]
    return int(s["width"]), int(s["height"])


def doc_mau(video, fps=4.0, rong=180):
    w, h = probe(video)
    cao = max(2, int(round(rong * h / w / 2.0)) * 2)
    cmd = ["ffmpeg", "-v", "error", "-nostdin", "-threads", "2", "-i", video, "-vf",
           f"fps={fps},scale={rong}:{cao}:flags=area,format=rgb24", "-an", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    n = len(raw) // (rong * cao * 3)
    return np.frombuffer(raw[: n * rong * cao * 3], np.uint8).reshape(n, cao, rong, 3), np.arange(n) / fps + 0.5 / fps


def doc_khoi(path):
    out = []
    for line in open(path, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if p and p[0] == "khoi":
            out.append((float(p[2]), float(p[3])))
    return out


def doc_nhan(path):
    rows = []
    for line in open(path, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if len(p) >= 3 and p[0] != "t0" and not p[0].startswith("#"):
            rows.append((float(p[0]), float(p[1]), p[2]))
    return rows


def nhan_chinh(rows, t0, t1):
    best, bl = "-", 0.0
    acc = {}
    for a, b, lab in rows:
        ov = min(t1, b) - max(t0, a)
        if ov > 0:
            acc[lab] = acc.get(lab, 0) + ov
    for k, v in acc.items():
        if v > bl:
            best, bl = k, v
    return best


def casc_mat():
    """B0d: frontal (cũ) + profileface hai phía bằng lật ảnh. Cùng scaleFactor/minNeighbors/minSize."""
    goc = cv2.data.haarcascades
    return [(cv2.CascadeClassifier(goc + "haarcascade_frontalface_default.xml"), False),
            (cv2.CascadeClassifier(goc + "haarcascade_profileface.xml"), True)]


def co_mat(g, casc_list, mat_rong, min_neighbors):
    m = int(g.shape[1] * mat_rong)
    for c, lat in casc_list:
        for img in ((g, cv2.flip(g, 1)) if lat else (g,)):
            fc = c.detectMultiScale(img, 1.1, min_neighbors, minSize=(m, m))
            if len(fc):
                return True
    return False


def do_khoi(fr, casc, mat_rong):
    gray = [cv2.cvtColor(f, cv2.COLOR_RGB2GRAY) for f in fr]
    co_mat_n = 0
    for g in gray:
        co_mat_n += 1 if co_mat(g, casc, mat_rong, 4) else 0
    g0 = np.stack(gray).astype(np.float32)
    H, W = g0.shape[1] // 8 * 8, g0.shape[2] // 8 * 8
    blk = g0[:, :H, :W].reshape(len(gray), H // 8, 8, W // 8, 8).std(axis=(2, 4))
    phang = float((blk < 3.0).mean() * 100)
    rgb = np.stack(fr).astype(np.float32)
    hsv = np.stack([cv2.cvtColor(f, cv2.COLOR_RGB2HSV) for f in fr]).astype(np.float32)
    return {"mat": co_mat_n / len(fr), "phang": phang, "sang": float(rgb.mean()),
            "bao_hoa": float(hsv[..., 1].mean()), "am": float((rgb[..., 0] - rgb[..., 2]).mean())}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True)
    ap.add_argument("--cat", required=True, help="TSV của do_cat.py (dòng 'khoi')")
    ap.add_argument("--nhan", default=None, help="TSV nhãn khai (tuỳ chọn)")
    ap.add_argument("--mat-rong", type=float, default=0.12)
    ap.add_argument("--nguong-phang", type=float, default=55.0, help="%% ô phẳng để coi là thẻ đồ hoạ")
    ap.add_argument("--ra", default=None)
    ap.add_argument("--ra-nhan", default=None, help="ghi thêm TSV nhãn theo hình thật (t0 t1 loai_hinh) cho do_chuyen_dong.py")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    F, ts = doc_mau(a.video)
    casc = casc_mat()
    for c, _ in casc:
        if c.empty():
            print("LỖI: không nạp được cascade", file=sys.stderr)
            sys.exit(2)
    rows = doc_nhan(a.nhan) if a.nhan else []
    khoi = []
    for t0, t1 in doc_khoi(a.cat):
        idx = np.where((ts >= t0) & (ts < t1))[0]
        if len(idx) == 0:
            idx = np.array([min(len(F) - 1, int(t0 * 4))])
        if len(idx) > 6:
            idx = idx[np.linspace(0, len(idx) - 1, 6).astype(int)]
        m = do_khoi([F[i] for i in idx], casc, a.mat_rong)
        the = m["phang"] >= 85 or (m["phang"] >= a.nguong_phang and (m["sang"] >= 150 or m["bao_hoa"] >= 150))
        loai = "aroll" if m["mat"] >= 0.6 else ("do-hoa" if the else "quay-that")
        khoi.append({"t0": t0, "t1": t1, "dai": t1 - t0, "loai": loai, "khai": nhan_chinh(rows, t0, t1), **m})
    if not khoi:
        print("LỖI: không có khối nào trong --cat", file=sys.stderr)
        sys.exit(2)
    T = khoi[-1]["t1"] - khoi[0]["t0"]
    tom = []
    for lo in ("aroll", "quay-that", "do-hoa"):
        s = sum(k["dai"] for k in khoi if k["loai"] == lo)
        tom.append((f"ti_le_{lo}", round(100 * s / T, 1), "% thời lượng"))
    br = [k for k in khoi if k["loai"] == "quay-that"]
    L = np.array([k["dai"] for k in br]) if br else np.zeros(0)
    tom += [("so_clip_quay_that", len(br), "clip"),
            ("clip_moi_phut", round(len(br) / T * 60, 1), "clip/phút")]
    if len(L):
        tom += [("clip_trung_vi", round(float(np.median(L)), 2), "s"),
                ("clip_p10", round(float(np.percentile(L, 10)), 2), "s"),
                ("clip_p90", round(float(np.percentile(L, 90)), 2), "s"),
                ("clip_dau_luc", round(br[0]["t0"], 2), "s")]
    cum, cur = [], 0.0
    for k in khoi:
        if k["loai"] == "quay-that":
            cur += k["dai"]
        elif cur:
            cum.append(cur)
            cur = 0.0
    if cur:
        cum.append(cur)
    if cum:
        tom += [("so_cum", len(cum), "cụm"), ("cum_dai_nhat", round(max(cum), 2), "s"),
                ("cum_trung_vi", round(float(np.median(cum)), 2), "s")]
    run, best = 0.0, 0.0
    for k in khoi:
        run = run + k["dai"] if k["loai"] == "aroll" else 0.0
        best = max(best, run)
    tom.append(("aroll_lien_dai_nhat", round(best, 2), "s (người nói liền, không chèn hình khác)"))
    if br:
        S = np.array([[k["sang"], k["bao_hoa"], k["am"]] for k in br])
        tom += [("broll_sang_tv", round(float(np.median(S[:, 0])), 1), "0..255"),
                ("broll_bao_hoa_tv", round(float(np.median(S[:, 1])), 1), "0..255"),
                ("broll_am_tv", round(float(np.median(S[:, 2])), 1), "R−B"),
                ("broll_lech_sang", round(float(S[:, 0].std()), 1), "độ lệch chuẩn giữa clip"),
                ("broll_lech_bao_hoa", round(float(S[:, 1].std()), 1), "độ lệch chuẩn giữa clip")]
    if rows:
        gia = [k for k in khoi if k["khai"] == "broll" and k["loai"] == "aroll"]
        khai = [k for k in khoi if k["khai"] == "broll"]
        tom += [("khai_broll_tong", round(sum(k["dai"] for k in khai), 2), "s"),
                ("khai_broll_ma_la_aroll", round(sum(k["dai"] for k in gia), 2), "s (khai B-roll, hình là người nói)")]
    lines = ["#loai\tt0\tt1\tdai_s\tloai_hinh\tkhai\tmat\tphang_%\tsang\tbao_hoa\tam"]
    for k in khoi:
        lines.append(f"khoi\t{k['t0']:.2f}\t{k['t1']:.2f}\t{k['dai']:.2f}\t{k['loai']}\t{k['khai']}\t{k['mat']:.2f}\t"
                     f"{k['phang']:.1f}\t{k['sang']:.1f}\t{k['bao_hoa']:.1f}\t{k['am']:.1f}")
    for key, v, u in tom:
        lines.append(f"tom\t{key}\t{v}\t{u}")
    if a.ra:
        with open(a.ra, "w", encoding="utf-8") as fh:
            fh.write(f"#video\t{a.video}\n#lenh\tmat_rong={a.mat_rong} nguong_phang={a.nguong_phang}\n")
            fh.write("\n".join(lines) + "\n")
    if a.ra_nhan:
        with open(a.ra_nhan, "w", encoding="utf-8") as fh:
            fh.write("t0\tt1\tnhan\tma\n")
            for i, k in enumerate(khoi):
                fh.write(f"{k['t0']:.3f}\t{k['t1']:.3f}\t{k['loai']}\tkhoi{i + 1}:{k['khai']}\n")
    if a.json:
        print(json.dumps({k: v for k, v, _ in tom}, ensure_ascii=False))
    else:
        for key, v, u in tom:
            print(f"{key}\t{v}\t{u}")


if __name__ == "__main__":
    main()
