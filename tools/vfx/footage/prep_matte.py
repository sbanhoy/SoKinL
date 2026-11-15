#!/usr/bin/env python3
"""Matte bước PREP: tách người MỌI khung bằng Apple Vision, song song N tiến trình.

Đầu ra <job>/f1/prep/matte/00000.png ... (L, 540x960). Giải mã khung ở nửa cỡ cho nhanh;
prep_grade.py phóng mask lên 1080x1920 khi ghép.
"""
import hashlib
import json
import multiprocessing as mp
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
MCORE = (os.cpu_count() or 4)
NPROC = int(os.environ.get("PREP_MATTE_PROCS", max(2, min(6, MCORE // 2))))
MW, MH = 540, 960
MAX_COVER = 0.75      # trần tỉ lệ pixel người (bộ kiểm chấp nhận 5–75%)


_sha = {}


def base_sha(base):
    """sha256 của base.mp4 (nhớ theo mtime+dung lượng để bước sau khỏi băm lại)."""
    key = (str(base), base.stat().st_mtime_ns, base.stat().st_size)
    if key not in _sha:
        h = hashlib.sha256()
        with open(base, "rb") as f:
            for chunk in iter(lambda: f.read(1 << 20), b""):
                h.update(chunk)
        _sha[key] = h.hexdigest()
    return _sha[key]


def stamp_path(prep):
    return prep / "matte" / ".stamp"


def read_stamp(prep):
    try:
        return json.loads(stamp_path(prep).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def fresh(prep, frames):
    """Mask còn khớp base.mp4 hiện tại + đủ số khung thì mới được bỏ qua."""
    base = prep / "base.mp4"
    if not base.exists() or frames <= 0:
        return False
    st = read_stamp(prep)
    n = len(list((prep / "matte").glob("*.png"))) if (prep / "matte").exists() else 0
    return (st.get("frames") == frames and st.get("base_sha256") == base_sha(base)
            and n >= frames)


def write_stamp(prep, frames):
    st = {"base_sha256": base_sha(prep / "base.mp4"), "frames": int(frames)}
    stamp_path(prep).parent.mkdir(parents=True, exist_ok=True)
    stamp_path(prep).write_text(json.dumps(st), encoding="utf-8")
    return st


def extract(base, src, frames, force=False):
    src.mkdir(parents=True, exist_ok=True)
    have = len(list(src.glob("*.jpg")))
    if have >= frames and not force:
        return have
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(base),
                    "-vf", "scale=%d:%d" % (MW, MH), "-q:v", "3",
                    "-start_number", "0", str(src / "%05d.jpg")],
                   check=True, stdin=subprocess.DEVNULL)
    return len(list(src.glob("*.jpg")))


def _blank(path):
    """Mask toàn 0 coi như hỏng (Vision sau fork trả rỗng) -> làm lại."""
    try:
        return Image.open(path).getextrema()[1] == 0
    except OSError:
        return True


def worker(args):
    paths, dst, force = args
    from matte import person_mask
    done = 0
    for p in paths:
        out = dst / ("%05d.png" % int(p.stem))
        if out.exists() and not _blank(out) and not force:
            done += 1
            continue
        try:
            mask, _ = person_mask(str(p))
            m = Image.fromarray(mask, mode="L").resize((MW, MH), Image.LANCZOS)
            m = m.filter(ImageFilter.GaussianBlur(1.4))
            m.save(out)
        except (SystemExit, Exception) as e:  # khung không có người -> mask rỗng
            print("matte skip", p.stem, e, flush=True)
            Image.new("L", (MW, MH), 0).save(out)
        done += 1
    return done


def cap_coverage(m, limit=MAX_COVER, max_px=30):
    """Vision phủ gần hết khung khi mặt/hand sát máy: bào viền cho tỉ lệ người <= limit.

    Bào bằng MinFilter 3x3 (mỗi vòng ~1 px ở 540x960) nên cũng dọn luôn viền halo quanh
    silhouette. Tối đa `max_px` vòng; chạy lại nhiều lần vẫn dừng ở cùng chỗ.
    """
    cov = float((np.asarray(m) > 127).mean())
    if cov <= limit or cov <= 0:
        return m, cov
    for _ in range(max_px):
        m = m.filter(ImageFilter.MinFilter(3))
        if float((np.asarray(m) > 127).mean()) <= limit:
            break
    if float((np.asarray(m) > 127).mean()) > limit:  # mask phủ kín khung: bỏ 4 px sát mép
        m.paste(0, (0, 0, m.width, 4))
        m.paste(0, (0, m.height - 4, m.width, m.height))
        m.paste(0, (0, 0, 4, m.height))
        m.paste(0, (m.width - 4, 0, m.width, m.height))
    return m, cov


def normalize(prep):
    """Áp cap_coverage cho mọi mask đã có; trả số mask bị hạ."""
    n = 0
    for p in sorted((prep / "matte").glob("*.png")):
        m, cov = cap_coverage(Image.open(p))
        if cov > MAX_COVER:
            m.save(p)
            n += 1
    return n


def run(job, prep):
    seg = json.load(open(prep / "segments.json", encoding="utf-8"))
    frames = int(seg["frames"])
    base = prep / "base.mp4"
    if not base.exists():
        raise SystemExit("thiếu base.mp4 - chạy bước cut trước")
    src = prep / "matte-src"
    dst = prep / "matte"
    dst.mkdir(parents=True, exist_ok=True)
    if fresh(prep, frames):
        print("matte: stamp khớp base.mp4, bỏ qua", flush=True)
        return {"frames": frames, "masks": len(list(dst.glob("*.png"))),
                "capped": 0, "skip": "stamp"}
    have = extract(base, src, frames, force=True)
    if have < frames:
        print("cảnh báo: chỉ giải mã được %d/%d khung" % (have, frames), flush=True)
    paths = sorted(src.glob("*.jpg"))[:frames]
    chunks = [paths[i::NPROC] for i in range(NPROC)]
    print("matte: %d khung, %d tiến trình" % (len(paths), NPROC), flush=True)
    # spawn: Apple Vision sau fork trả mask rỗng trên macOS -> mỗi con khởi tạo sạch
    with mp.get_context("spawn").Pool(NPROC) as pool:
        pool.map(worker, [(c, dst, True) for c in chunks if c])
    # bù mask rỗng cho khung thiếu, để grade không lệch số khung
    for i in range(frames):
        out = dst / ("%05d.png" % i)
        if not out.exists():
            Image.new("L", (MW, MH), 0).save(out)
    n = len(list(dst.glob("*.png")))
    capped = normalize(prep)
    write_stamp(prep, frames)
    print("matte xong: %d/%d mask, hạ tỉ lệ %d mask > %.0f%%"
          % (n, frames, capped, MAX_COVER * 100), flush=True)
    return {"frames": frames, "masks": n, "capped": capped}
