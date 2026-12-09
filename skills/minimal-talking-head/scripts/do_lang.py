#!/usr/bin/env python3
"""Mục 19 bảng kiểm Kallaway: đo khoảng lặng/phút của MỘT tập (bản đọc thử, dựng thô hoặc MP4 xong).

Chạy:  python3 scripts/do_lang.py <file.mp4|wav|m4a> [--delta 4] [--toi-thieu 0.25] [--nguong 8] [--json out.json]
Ra:    in JSON {lang_per_min, n_lang, lang_max, lang_tong_pct, moc, dat}; exit 0 nếu ĐẠT (≤ nguong/phút), 1 nếu TRƯỢT, 2 lỗi.

Cách đo giống hệt `work/2026-12-01-kin-kallaway-the/cong-thuc/scripts/lang.py` (đã đo 20 reel Kallaway):
ffmpeg giải mã 16 kHz mono -> RMS mỗi 20 ms (dB) -> ngưỡng = trung vị dB của file - delta ->
đếm chuỗi liên tục dưới ngưỡng dài >= toi-thieu giây, bỏ 0,5 s đầu/cuối.
Mốc so (05/12): Kallaway trung vị 4,75/phút, 18/20 reel ≤ 7,87; Kin v3 = 13,5/phút.
Phép đo THÔ (hiệu chuẩn: khớp 9/21 khoảng đã căn tay của v3), dùng so chiều hướng, không thay nghe bằng tai.
Chỉ stdlib + ffmpeg.
"""
import argparse
import array
import json
import math
import statistics
import subprocess
import sys

SR, FR = 16000, 320  # 20 ms mỗi khung


def doc_mau(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                       capture_output=True)
    if r.returncode != 0 or not r.stdout:
        raise RuntimeError(f"ffmpeg không đọc được tiếng: {path}: {r.stderr.decode(errors='replace').strip()[:200]}")
    a = array.array("h")
    a.frombytes(r.stdout[: len(r.stdout) // 2 * 2])
    return a


def do_lang(mau, delta=4.0, toi_thieu=0.25):
    db = [10 * math.log10(sum(x * x for x in mau[i:i + FR]) / FR + 1e-9) for i in range(0, len(mau) - FR, FR)]
    if not db:
        raise RuntimeError("tiếng quá ngắn để đo")
    nguong_db = statistics.median(db) - delta
    runs, cur, start = [], 0, 0
    for j, v in enumerate(db):
        if v < nguong_db:
            if cur == 0:
                start = j
            cur += 1
        elif cur:
            runs.append((start * FR / SR, cur * FR / SR))
            cur = 0
    dur = len(mau) / SR
    keep = [(s, d) for s, d in runs if d >= toi_thieu and s > 0.5 and s + d < dur - 0.5]
    return {"dur": round(dur, 2), "n_lang": len(keep), "lang_per_min": round(len(keep) / dur * 60, 2),
            "lang_max": round(max((d for _, d in keep), default=0), 2),
            "lang_tong_pct": round(100 * sum(d for _, d in keep) / dur, 1),
            "moc": [[round(s, 2), round(d, 2)] for s, d in keep]}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("file")
    ap.add_argument("--delta", type=float, default=4.0)
    ap.add_argument("--toi-thieu", type=float, default=0.25)
    ap.add_argument("--nguong", type=float, default=8.0, help="lặng/phút tối đa để ĐẠT (bảng kiểm: 8)")
    ap.add_argument("--json", help="ghi kết quả ra file")
    a = ap.parse_args(argv)
    try:
        kq = do_lang(doc_mau(a.file), a.delta, a.toi_thieu)
    except RuntimeError as e:
        print(f"LỖI: {e}", file=sys.stderr)
        return 2
    kq.update({"file": a.file, "delta_db": a.delta, "toi_thieu_s": a.toi_thieu, "nguong_per_min": a.nguong,
               "dat": kq["lang_per_min"] <= a.nguong})
    if a.json:
        with open(a.json, "w") as f:
            json.dump(kq, f, ensure_ascii=False, indent=1)
    print(json.dumps(kq, ensure_ascii=False))
    print(f"MỤC 19: {'ĐẠT' if kq['dat'] else 'TRƯỢT'} {kq['lang_per_min']}/phút (ngưỡng {a.nguong}; Kallaway trung vị 4,75)",
          file=sys.stderr)
    return 0 if kq["dat"] else 1


if __name__ == "__main__":
    sys.exit(main())
