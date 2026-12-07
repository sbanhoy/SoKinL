#!/usr/bin/env python3
"""Cat lai DUNG 1 khung bang chung cho mot bo, khi buoc vet da don khung.

Dung khi hop-nhat.py thay mot bo trong presets.json chua co khung bang chung
(vd bo duoc gop tu nhieu manh, hoac ten bo da doi thu_tu).
"""
import json
import os
import subprocess
import tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BANG_CHUNG = os.path.join(ROOT, "bang-chung")


def lay(b):
    """Cat khung tai t_bat_dau (+0.3 s de the kip hien) -> bang-chung."""
    vid = b["video_id"]
    t = float(b.get("t_bat_dau") or 0) + 0.35
    d = os.path.join(BANG_CHUNG, vid)
    os.makedirs(d, exist_ok=True)
    dich = os.path.join(d, "bo%d-t%06.2f.png" % (b["thu_tu"], b.get("t_bat_dau") or 0))
    if os.path.exists(dich):
        return dich
    mp4 = os.path.join(ROOT, "video", vid + ".mp4")
    tmp = tempfile.mkdtemp(prefix="bc-", dir="/tmp/hathanh")
    try:
        p = os.path.join(tmp, "x.png")
        r = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-ss", "%.3f" % t,
                            "-i", mp4, "-frames:v", "1", p],
                           capture_output=True, text=True)
        if not os.path.exists(p):
            return None
        with Image.open(p) as im:
            im.convert("RGB").save(dich)
        return dich
    finally:
        for f in os.listdir(tmp):
            os.unlink(os.path.join(tmp, f))
        os.rmdir(tmp)


if __name__ == "__main__":
    import sys
    for p in sys.argv[1:]:
        lay(json.load(open(p)))
