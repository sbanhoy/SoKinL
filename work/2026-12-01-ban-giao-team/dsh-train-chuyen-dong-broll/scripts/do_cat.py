#!/usr/bin/env python3
"""do_cat.py: đo NHỊP CẮT của một video.

Tìm điểm cắt (đổi hình đột ngột hoặc chuyển dần), độ dài từng khối hình, kiểu vào cảnh
(cắt cứng / vào mềm bằng nhoè / ra mềm / chuyển dần), rồi in tóm tắt kèm đơn vị.

Cách đo (chạy lại được, không dùng model):
  - Giải mã bằng ffmpeg ở độ phân giải thấp (mặc định rộng 180 px, 15 khung/giây, ảnh xám).
  - d[t] = trung bình |khung t - khung t-1| (thang 0..1). Điểm cắt cứng: d[t] vượt ngưỡng tuyệt đối
    VÀ gấp K lần trung vị d quanh đó VÀ là đỉnh cục bộ. Chuyển dần: d trên 4 khung lớn nhưng không có đỉnh đơn.
  - Độ nét = phương sai Laplacian. "vào mềm" = độ nét ở khung sau cắt < 25 % độ nét ổn định của khối mới
    (bắt nhoè 14 → 0 px 200 ms; chữ hiện dần chỉ làm tỉ lệ còn 0,3–1,0). "ra mềm" = khung trước cắt < 25 % khối cũ.
  - Với --nhan (TSV t0 t1 nhan), mỗi khối được gắn nhãn chiếm nhiều thời gian nhất → tóm tắt theo nhãn
    (ví dụ: khối A-roll đứng yên dài nhất, độ dài clip B-roll).
  - Với --moc-chuan (mỗi dòng 1 mốc giây), in độ phủ/độ chính xác của máy dò so với mốc thật (sai ±0,1 s).

Ví dụ:
  source ~/mth-env/env.sh
  "$MTH_PY" -I do_cat.py --video master.mp4 --ra do-duoc/v4_cat.tsv --nhan do-duoc/v4_nhan.tsv
  "$MTH_PY" -I do_cat.py --video ref.mp4 --crop 0,0,1,0.66 --json
Đầu ra TSV: dòng 'khoi' (stt, t0_s, t1_s, dai_s, vao, nhan) + dòng 'tom' (khoá, giá trị, đơn vị).
"""
import argparse
import json
import subprocess
import sys

import numpy as np

try:
    import cv2
except ImportError:  # cv2 chỉ cần cho độ nét; thiếu thì dùng sai phân thô
    cv2 = None


def probe(video):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height:format=duration", "-of", "json", video],
                       capture_output=True, text=True, check=True)
    j = json.loads(r.stdout)
    s = j["streams"][0]
    return int(s["width"]), int(s["height"]), float(j["format"]["duration"])


def doc_khung(video, fps, rong, t0=0.0, t1=None, crop=None):
    """Trả mảng uint8 (n, cao, rong) ảnh xám + danh sách mốc giây."""
    w, h, dur = probe(video)
    x0, y0, x1, y1 = crop if crop else (0.0, 0.0, 1.0, 1.0)
    cw, ch = w * (x1 - x0), h * (y1 - y0)
    cao = max(2, int(round(rong * ch / cw / 2.0)) * 2)
    vf = []
    if crop:
        vf.append(f"crop={int(cw)}:{int(ch)}:{int(w * x0)}:{int(h * y0)}")
    vf += [f"fps={fps}", f"scale={rong}:{cao}:flags=area", "format=gray"]
    cmd = ["ffmpeg", "-v", "error", "-nostdin", "-threads", "2"]
    if t0:
        cmd += ["-ss", f"{t0:.3f}"]
    cmd += ["-i", video]
    if t1 is not None:
        cmd += ["-t", f"{t1 - t0:.3f}"]
    cmd += ["-vf", ",".join(vf), "-an", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    n = len(raw) // (rong * cao)
    arr = np.frombuffer(raw[: n * rong * cao], dtype=np.uint8).reshape(n, cao, rong)
    ts = t0 + np.arange(n) / float(fps)
    return arr, ts, dur


def do_net(f):
    if cv2 is None:
        g = f.astype(np.float32)
        return float(np.var(np.diff(g, axis=0)) + np.var(np.diff(g, axis=1)))
    return float(cv2.Laplacian(f, cv2.CV_32F).var())


def tim_cat(F, fps, net, nguong=0.035, k=3.0, nguong_doi=0.03, min_khoi=0.2):
    """Trả danh sách sự kiện (index, cach, doi_khung) và d.

    cach: 'dinh' (đổi hình trong 1 khung), 'dan' (đổi dần qua nhiều khung), 'nhoe' (độ nét sụt rồi hồi).
    doi_khung = 1 nếu khung trước sự kiện khác hẳn khung 5 sau đó (dd ≥ nguong_doi): đổi cảnh/đổi cỡ thật.
    doi_khung = 0: chỉ nhoè rồi nét lại tại chỗ, không đổi hình (nhịp giả).
    """
    G = F.astype(np.float32) / 255.0
    n = len(G)
    d = np.zeros(n, np.float32)
    d[1:] = np.abs(G[1:] - G[:-1]).mean(axis=(1, 2))
    d4 = np.zeros(n, np.float32)
    for t in range(2, n - 2):
        d4[t] = np.abs(G[t + 2] - G[t - 2]).mean()
    ev = []
    for t in range(1, n):
        lo, hi = max(1, t - 8), min(n, t + 9)
        win = np.concatenate([d[lo:max(lo, t - 1)], d[min(hi, t + 2):hi]])
        base = float(np.median(win)) if len(win) else 0.0
        dinh = d[t] >= d[max(1, t - 2):min(n, t + 3)].max() - 1e-9
        sut = net[t] < 0.35 * net[t - 1] and t + 3 < n and net[t + 3] > 2.0 * net[t]
        if d[t] > nguong and d[t] > k * max(base, 0.004) and dinh:
            ev.append([t, "dinh"])
        elif sut:
            ev.append([t, "nhoe"])
        elif 2 <= t < n - 2 and d4[t] > nguong * 2.5 and d[max(1, t - 2):t + 3].max() < 0.6 * d4[t] \
                and d4[t] >= d4[max(2, t - 3):min(n - 2, t + 4)].max() - 1e-9:
            ev.append([t, "dan"])
    gop = []
    for c in ev:  # gộp sự kiện gần nhau hơn min_khoi, giữ cái có d lớn hơn
        if gop and (c[0] - gop[-1][0]) / fps < min_khoi:
            if d[c[0]] > d[gop[-1][0]]:
                gop[-1] = c
        else:
            gop.append(c)
    out = []
    for t, cach in gop:
        dd = max(float(np.abs(G[min(n - 1, j + 5)] - G[max(0, j - 1)]).mean()) for j in range(t, min(n, t + 2)))
        out.append((t, cach, 1 if dd >= nguong_doi else 0))
    return out, d


def kieu_vao(net, cuts, n):
    out = []
    idx = [c[0] for c in cuts]
    for j, (c, cach, _doi) in enumerate(cuts):
        nxt = idx[j + 1] if j + 1 < len(idx) else n
        prv = idx[j - 1] if j > 0 else 0
        sau = net[c + 3:min(nxt, c + 9)]
        truoc = net[max(prv, c - 9):max(prv, c - 3)]
        on_sau = float(np.median(sau)) if len(sau) else net[c]
        on_truoc = float(np.median(truoc)) if len(truoc) else net[max(0, c - 1)]
        vao_mem = net[c] < 0.25 * on_sau
        ra_mem = c >= 1 and net[c - 1] < 0.25 * on_truoc
        if cach == "dan":
            k = "chuyen-dan"
        elif vao_mem and ra_mem:
            k = "mem-2-dau"
        elif vao_mem:
            k = "vao-mem"
        elif ra_mem:
            k = "ra-mem"
        else:
            k = "cung"
        out.append(k)
    return out


def doc_nhan(path):
    rows = []
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            p = line.rstrip("\n").split("\t")
            if len(p) < 3 or p[0].startswith("#") or p[0] == "t0":
                continue
            rows.append((float(p[0]), float(p[1]), p[2]))
    return rows


def nhan_khoi(t0, t1, rows):
    best, bl = "?", 0.0
    tong = {}
    for a, b, lab in rows:
        ov = min(t1, b) - max(t0, a)
        if ov > 0:
            tong[lab] = tong.get(lab, 0.0) + ov
    for lab, v in tong.items():
        if v > bl:
            best, bl = lab, v
    return best


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True)
    ap.add_argument("--fps", type=float, default=15.0, help="khung/giây khi lấy mẫu (mặc định 15)")
    ap.add_argument("--rong", type=int, default=180, help="bề rộng giải mã, px (mặc định 180)")
    ap.add_argument("--t0", type=float, default=0.0, help="bắt đầu đo từ giây này")
    ap.add_argument("--t1", type=float, default=None, help="dừng đo ở giây này")
    ap.add_argument("--crop", default=None, help="x0,y0,x1,y1 theo tỉ lệ khung (vd 0,0.34,1,0.66)")
    ap.add_argument("--nguong", type=float, default=0.035, help="ngưỡng d tuyệt đối cho sự kiện (0..1)")
    ap.add_argument("--k", type=float, default=3.0, help="d phải gấp k lần trung vị quanh đó")
    ap.add_argument("--nguong-doi", type=float, default=0.03,
                    help="khác biệt khung trước/sau 5 khung để tính là đổi hình thật (0..1)")
    ap.add_argument("--nhan", default=None, help="TSV t0<TAB>t1<TAB>nhan để gắn nhãn từng khối")
    ap.add_argument("--moc-chuan", default=None, help="file mốc cắt thật (giây, mỗi dòng 1 số) để kiểm máy dò")
    ap.add_argument("--ra", default=None, help="ghi TSV kết quả vào đây")
    ap.add_argument("--json", action="store_true", help="in tóm tắt dạng JSON")
    a = ap.parse_args()
    crop = tuple(float(x) for x in a.crop.split(",")) if a.crop else None
    F, ts, dur = doc_khung(a.video, a.fps, a.rong, a.t0, a.t1, crop)
    n = len(F)
    if n < 10:
        print(f"LỖI: chỉ đọc được {n} khung từ {a.video}", file=sys.stderr)
        sys.exit(2)
    net = np.array([do_net(f) for f in F], np.float32)
    ev, d = tim_cat(F, a.fps, net, a.nguong, a.k, a.nguong_doi)
    kieu_ev = kieu_vao(net, ev, n)
    cuts = [e for e in ev if e[2] == 1]
    kieu = [k for e, k in zip(ev, kieu_ev) if e[2] == 1]
    gia = [(e, k) for e, k in zip(ev, kieu_ev) if e[2] == 0]
    bien = [0] + [c[0] for c in cuts] + [n]
    t_end = float(ts[-1] + 1.0 / a.fps)
    rows = doc_nhan(a.nhan) if a.nhan else None
    khoi = []
    for i in range(len(bien) - 1):
        t0 = float(ts[bien[i]])
        t1 = float(ts[bien[i + 1]]) if bien[i + 1] < n else t_end
        vao = "dau" if i == 0 else kieu[i - 1]
        lab = nhan_khoi(t0, t1, rows) if rows else "-"
        khoi.append((i + 1, t0, t1, t1 - t0, vao, lab))
    L = np.array([k[3] for k in khoi])
    tong_s = t_end - float(ts[0])
    n_cat = len(cuts)
    dem = {x: kieu.count(x) for x in ["cung", "vao-mem", "ra-mem", "mem-2-dau", "chuyen-dan"]}
    tom = [
        ("thoi_luong_do", round(tong_s, 2), "s"),
        ("so_diem_cat", n_cat, "điểm (đổi hình thật)"),
        ("so_nhoe_tai_cho", len(gia), "lần nhoè/nháy mà hình không đổi"),
        ("cat_moi_phut", round(n_cat / tong_s * 60, 1), "điểm/phút"),
        ("khoi_trung_vi", round(float(np.median(L)), 2), "s"),
        ("khoi_p10", round(float(np.percentile(L, 10)), 2), "s"),
        ("khoi_p90", round(float(np.percentile(L, 90)), 2), "s"),
        ("khoi_dai_nhat", round(float(L.max()), 2), "s"),
        ("khoi_dai_nhat_luc", round(khoi[int(L.argmax())][1], 2), "s"),
        ("ti_le_cat_cung", round(100.0 * dem["cung"] / max(1, n_cat), 1), "% điểm cắt"),
    ]
    for kx, v in dem.items():
        tom.append((f"dem_{kx}", v, "điểm"))
    if rows:
        for lab in sorted({k[5] for k in khoi}):
            Ls = np.array([k[3] for k in khoi if k[5] == lab])
            tom.append((f"{lab}_so_khoi", len(Ls), "khối"))
            tom.append((f"{lab}_tong", round(float(Ls.sum()), 2), "s"))
            tom.append((f"{lab}_ti_le", round(100.0 * Ls.sum() / tong_s, 1), "% thời lượng"))
            tom.append((f"{lab}_khoi_trung_vi", round(float(np.median(Ls)), 2), "s"))
            tom.append((f"{lab}_khoi_dai_nhat", round(float(Ls.max()), 2), "s"))
    if a.moc_chuan:
        with open(a.moc_chuan, encoding="utf-8") as fh:
            moc = [float(x) for x in fh.read().split() if x.strip()]
        moc = [m for m in moc if ts[0] < m < t_end]
        tc = [float(ts[e[0]]) for e in ev]
        tol = 0.1 + 1.0 / a.fps
        bat = sum(1 for m in moc if any(abs(m - x) <= tol for x in tc))
        dung = sum(1 for x in tc if any(abs(m - x) <= tol for m in moc))
        tom.append(("moc_chuan_so", len(moc), "mốc"))
        tom.append(("do_phu", round(100.0 * bat / max(1, len(moc)), 1), "% mốc thật bắt được"))
        tom.append(("do_chinh_xac", round(100.0 * dung / max(1, len(tc)), 1), "% điểm dò trùng mốc thật"))
    lines = ["#loai\tstt\tt0_s\tt1_s\tdai_s\tvao\tnhan"]
    for k in khoi:
        lines.append(f"khoi\t{k[0]}\t{k[1]:.2f}\t{k[2]:.2f}\t{k[3]:.2f}\t{k[4]}\t{k[5]}")
    lines.append("#loai\tt_s\tcach\tdoi_khung\tkieu\td")
    for e, kx in zip(ev, kieu_ev):
        lines.append(f"su_kien\t{float(ts[e[0]]):.2f}\t{e[1]}\t{e[2]}\t{kx}\t{float(d[e[0]]):.3f}")
    for key, v, u in tom:
        lines.append(f"tom\t{key}\t{v}\t{u}")
    if a.ra:
        with open(a.ra, "w", encoding="utf-8") as fh:
            fh.write(f"#video\t{a.video}\n#lenh\tfps={a.fps} rong={a.rong} crop={a.crop} nguong={a.nguong} k={a.k}\n")
            fh.write("\n".join(lines) + "\n")
    if a.json:
        print(json.dumps({k: v for k, v, _ in tom}, ensure_ascii=False))
    else:
        for key, v, u in tom:
            print(f"{key}\t{v}\t{u}")


if __name__ == "__main__":
    main()
