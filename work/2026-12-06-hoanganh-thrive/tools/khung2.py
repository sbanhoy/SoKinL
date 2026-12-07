#!/usr/bin/env python3
"""Trich khung 2 fps vao khung2/<id>/, KHONG bo khung trung.

Ban cu (tools/khung.py) cat 1 fps roi bo khung gan trung bang aHash 8x8
(khac < 3 bit). Voi video talking-head, nen gan nhu dung yen nen aHash coi
moi khung la trung va chi giu 5-8 khung/video; the mau chi hien 1-2 giay nen
bi rot. O day giu du khung, khong loc gi.

Khung luu PNG (lossless) de buoc do mau pixel khong bi sai vi nen JPEG.
Chay lai duoc: id nao da co khung2/<id>/day du thi bo qua.
"""
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VID = os.path.join(ROOT, "video")
KHUNG2 = os.path.join(ROOT, "khung2")
FPS = 2


def so_khung_mong_doi(mp4):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", mp4], capture_output=True, text=True)
    try:
        giay = float(r.stdout.strip())
    except ValueError:
        return None
    return int(giay * FPS)


def trich(vid):
    out = os.path.join(KHUNG2, vid)
    mp4 = os.path.join(VID, vid + ".mp4")
    mong_doi = so_khung_mong_doi(mp4)
    if os.path.isdir(out):
        co = len([f for f in os.listdir(out) if f.endswith(".png")])
        # cho phep lech 1 khung do lam tron thoi luong
        if mong_doi and abs(co - mong_doi) <= 1:
            return "co roi (%d khung)" % co
    os.makedirs(out, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="kh2-", dir="/tmp/hathanh")
    try:
        r = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-i", mp4,
                            "-vf", "fps=%d" % FPS, os.path.join(tmp, "f%05d.png")],
                           capture_output=True, text=True)
        files = sorted(f for f in os.listdir(tmp) if f.endswith(".png"))
        if not files:
            return "ffmpeg hong: " + (r.stderr or "")[-120:]
        for f in files:
            os.replace(os.path.join(tmp, f), os.path.join(out, f))
        return "trich %d khung" % len(files)
    finally:
        if os.path.isdir(tmp):
            for f in os.listdir(tmp):
                os.unlink(os.path.join(tmp, f))
            os.rmdir(tmp)


def main():
    os.makedirs("/tmp/hathanh", exist_ok=True)
    os.makedirs(KHUNG2, exist_ok=True)
    ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt"), encoding="utf-8") if l.strip()]
    for i, vid in enumerate(ids, 1):
        print("[%d/%d] %s: %s" % (i, len(ids), vid, trich(vid)), flush=True)
    print("xong khung2", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
