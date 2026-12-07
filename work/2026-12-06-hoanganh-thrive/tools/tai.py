#!/usr/bin/env python3
"""Tai video TikTok ve video/<id>.mp4. Chay lai duoc, bo qua file da co."""
import os
import random
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VID = os.path.join(ROOT, "video")
LOI = os.path.join(ROOT, "loi-tai.txt")
MIN = 100 * 1024


def da_co(vid):
    p = os.path.join(VID, vid + ".mp4")
    try:
        return os.path.getsize(p) >= MIN
    except OSError:
        return False


def tai(vid):
    url = "https://www.tiktok.com/@hoanganh_thrive/video/" + vid
    out = os.path.join(VID, vid + ".%(ext)s")
    for lan in range(1, 4):
        r = subprocess.run(
            ["yt-dlp", "--no-update", "-q", "--no-warnings",
             "-f", "bv*[height<=1280]/b", "--remux-video", "mp4",
             "-o", out, url],
            capture_output=True, text=True)
        if da_co(vid):
            return True, lan
        sys.stderr.write("lan %d %s: %s\n" % (lan, vid, (r.stderr or "")[-300:]))
        time.sleep(min(20, 4 * lan))
    return False, 3


def main():
    os.makedirs(VID, exist_ok=True)
    ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt")) if l.strip()]
    hong = []
    for i, vid in enumerate(ids, 1):
        if da_co(vid):
            print("[%d/%d] co roi %s" % (i, len(ids), vid), flush=True)
            continue
        ok, lan = tai(vid)
        print("[%d/%d] %s %s (lan %d)" % (i, len(ids), "OK" if ok else "HONG", vid, lan), flush=True)
        if not ok:
            hong.append(vid)
        time.sleep(random.uniform(2, 3))
    with open(LOI, "w") as f:
        for vid in hong:
            f.write(vid + "\n")
    print("xong tai: hong %d/%d" % (len(hong), len(ids)), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
