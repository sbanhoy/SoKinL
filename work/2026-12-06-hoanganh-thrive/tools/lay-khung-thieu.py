#!/usr/bin/env python3
"""Cat 3 khung tieu bieu cho moi video trong thieu.md -> bang-chung/<id>/thieu-*.

Buoc don dep da xoa khung/ va khung2/ nen thieu.md khong con anh minh hoa;
task yeu cau video khong ra ma phai giu dung 3 khung tieu bieu de xem tay.
"""
import json
import os
import subprocess
import sys
import tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BC = os.path.join(ROOT, "bang-chung")


def lay(vid, giay):
    d = os.path.join(BC, vid)
    os.makedirs(d, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="th-", dir="/tmp/hathanh")
    try:
        ra = []
        for i, t in enumerate(giay, 1):
            dich = os.path.join(d, "thieu-%d-t%06.1f.png" % (i, t))
            if os.path.exists(dich):
                ra.append(dich)
                continue
            p = os.path.join(tmp, "x.png")
            subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-ss", "%.2f" % t,
                            "-i", os.path.join(ROOT, "video", vid + ".mp4"),
                            "-frames:v", "1", p], capture_output=True)
            if os.path.exists(p):
                with Image.open(p) as im:
                    im.convert("RGB").save(dich)
                ra.append(dich)
            if os.path.exists(p):
                os.unlink(p)
        return ra
    finally:
        for f in os.listdir(tmp):
            os.unlink(os.path.join(tmp, f))
        os.rmdir(tmp)


def main():
    p = os.path.join(ROOT, "thieu.json")
    thieu = json.load(open(p, encoding="utf-8"))
    for t in thieu:
        vid = t["video_id"]
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                            "-of", "csv=p=0",
                            os.path.join(ROOT, "video", vid + ".mp4")],
                           capture_output=True, text=True)
        try:
            dai = float(r.stdout.strip())
        except ValueError:
            dai = 10.0
        giay = [dai * 0.15, dai * 0.5, dai * 0.85]
        ra = lay(vid, giay)
        t["khung"] = ["bang-chung/%s/%s" % (vid, os.path.basename(x)) for x in ra]
        print("%s: %d khung" % (vid, len(ra)), flush=True)
    json.dump(thieu, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("xong: %d video" % len(thieu))
    return 0


if __name__ == "__main__":
    sys.exit(main())
