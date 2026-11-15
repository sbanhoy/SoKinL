#!/usr/bin/env python3
"""Matte bước PREP: tách người MỌI khung bằng Apple Vision, song song N tiến trình.

Đầu ra <job>/f1/prep/matte/00000.png ... (L, 540x960). Giải mã khung ở nửa cỡ cho nhanh;
prep_grade.py phóng mask lên 1080x1920 khi ghép.
"""
import json
import multiprocessing as mp
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
MCORE = (os.cpu_count() or 4)
NPROC = int(os.environ.get("PREP_MATTE_PROCS", max(2, min(6, MCORE // 2))))
MW, MH = 540, 960


def extract(base, src, frames):
    src.mkdir(parents=True, exist_ok=True)
    have = len(list(src.glob("*.jpg")))
    if have >= frames:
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
    paths, dst = args
    from matte import person_mask
    done = 0
    for p in paths:
        out = dst / ("%05d.png" % int(p.stem))
        if out.exists() and not _blank(out):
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


def run(job, prep):
    seg = json.load(open(prep / "segments.json", encoding="utf-8"))
    frames = int(seg["frames"])
    base = prep / "base.mp4"
    if not base.exists():
        raise SystemExit("thiếu base.mp4 - chạy bước cut trước")
    src = prep / "matte-src"
    dst = prep / "matte"
    dst.mkdir(parents=True, exist_ok=True)
    have = extract(base, src, frames)
    if have < frames:
        print("cảnh báo: chỉ giải mã được %d/%d khung" % (have, frames), flush=True)
    paths = sorted(src.glob("*.jpg"))[:frames]
    chunks = [paths[i::NPROC] for i in range(NPROC)]
    print("matte: %d khung, %d tiến trình" % (len(paths), NPROC), flush=True)
    # spawn: Apple Vision sau fork trả mask rỗng trên macOS -> mỗi con khởi tạo sạch
    with mp.get_context("spawn").Pool(NPROC) as pool:
        pool.map(worker, [(c, dst) for c in chunks if c])
    # bù mask rỗng cho khung thiếu, để grade không lệch số khung
    for i in range(frames):
        out = dst / ("%05d.png" % i)
        if not out.exists():
            Image.new("L", (MW, MH), 0).save(out)
    n = len(list(dst.glob("*.png")))
    print("matte xong: %d/%d mask" % (n, frames), flush=True)
    return {"frames": frames, "masks": n}
