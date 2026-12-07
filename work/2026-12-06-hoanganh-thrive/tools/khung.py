#!/usr/bin/env python3
"""Trich khung 1 fps va bo khung gan trung (aHash 8x8, khac < 3 bit thi bo).

Giu lai anh goc cua khung dai dien; khung bi bo duoc ghi trong khung/<id>/bo.txt
de con truy nguoc thoi diem.
"""
import os
import subprocess
import sys
import tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VID = os.path.join(ROOT, "video")
KHUNG = os.path.join(ROOT, "khung")
NGUONG = 3


def ahash(path):
    with Image.open(path) as im:
        g = im.convert("L").resize((8, 8), Image.LANCZOS)
        px = list(g.getdata())
        tb = sum(px) / 64.0
        bits = 0
        for i, v in enumerate(px):
            if v > tb:
                bits |= 1 << i
        return bits


def hamming(a, b):
    return bin(a ^ b).count("1")


def trich(vid):
    out = os.path.join(KHUNG, vid)
    if os.path.isdir(out) and any(f.endswith(".png") for f in os.listdir(out)):
        return "co roi"
    os.makedirs(out, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="kh-", dir="/tmp/hathanh")
    mp4 = os.path.join(VID, vid + ".mp4")
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp4,
                        "-vf", "fps=1", os.path.join(tmp, "f%04d.png")],
                       capture_output=True, text=True)
    files = sorted(f for f in os.listdir(tmp) if f.endswith(".png"))
    if not files:
        return "ffmpeg hong: " + (r.stderr or "")[-120:]
    giu, bo = [], []
    for f in files:
        p = os.path.join(tmp, f)
        h = ahash(p)
        if giu and hamming(h, giu[-1][1]) < NGUONG:
            bo.append((f, giu[-1][0]))
            continue
        giu.append((f, h))
    for f, _ in giu:
        subprocess.run(["cp", os.path.join(tmp, f), os.path.join(out, f)], check=False)
    with open(os.path.join(out, "bo.txt"), "w") as fh:
        for f, giu_lai in bo:
            fh.write("%s\t%s\n" % (f, giu_lai))
    import shutil
    shutil.rmtree(tmp, ignore_errors=True)
    return "giu %d / bo %d" % (len(giu), len(bo))


def main():
    os.makedirs("/tmp/hathanh", exist_ok=True)
    ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt")) if l.strip()]
    for i, vid in enumerate(ids, 1):
        kq = trich(vid)
        print("[%d/%d] %s: %s" % (i, len(ids), vid, kq), flush=True)
    print("xong khung", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
