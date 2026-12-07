#!/usr/bin/env python3
"""Chep loi tung video: ffmpeg tach tieng -> whisper (vi) -> loi/<id>.txt + .srt."""
import os
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VID = os.path.join(ROOT, "video")
LOI = os.path.join(ROOT, "loi")
MODEL = os.environ.get("WHISPER_MODEL", "medium")
DEV = os.environ.get("WHISPER_DEVICE", "mps")
CACHE = "/tmp/hathanh/cache"


def xong(vid):
    t = os.path.join(LOI, vid + ".txt")
    s = os.path.join(LOI, vid + ".srt")
    return os.path.exists(t) and os.path.exists(s) and os.path.getsize(t) > 0


def chay(vid):
    mp4 = os.path.join(VID, vid + ".mp4")
    tmp = tempfile.mkdtemp(prefix="whis-", dir="/tmp/hathanh")
    wav = os.path.join(tmp, vid + ".wav")
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp4,
                        "-ac", "1", "-ar", "16000", wav], capture_output=True, text=True)
    if not os.path.exists(wav):
        shutil.rmtree(tmp, ignore_errors=True)
        return False, "ffmpeg: " + (r.stderr or "")[-200:]
    env = dict(os.environ, XDG_CACHE_HOME=CACHE)
    # MPS thinh thoang tra NaN tren vai video -> thu lai bang CPU.
    for dev in ("mps", "cpu"):
        r = subprocess.run(["whisper", wav, "--language", "vi", "--model", MODEL,
                            "--device", dev, "--output_format", "all",
                            "--output_dir", tmp, "--fp16", "False"],
                           capture_output=True, text=True, env=env)
        txt = os.path.join(tmp, vid + ".txt")
        if os.path.exists(txt) and os.path.getsize(txt) > 0:
            for ext in (".txt", ".srt"):
                src = os.path.join(tmp, vid + ext)
                if os.path.exists(src):
                    shutil.copyfile(src, os.path.join(LOI, vid + ext))
            shutil.rmtree(tmp, ignore_errors=True)
            return True, "device=" + dev
        sys.stderr.write("%s device=%s loi: %s\n" % (vid, dev, (r.stderr or "")[-160:]))
    shutil.rmtree(tmp, ignore_errors=True)
    return False, "ca mps va cpu deu loi"


def main():
    os.makedirs(LOI, exist_ok=True)
    os.makedirs("/tmp/hathanh", exist_ok=True)
    ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt")) if l.strip()]
    tong = len(ids)
    hong = []
    for i, vid in enumerate(ids, 1):
        if xong(vid):
            print("[%d/%d] co roi %s" % (i, tong, vid), flush=True)
            continue
        ok, err = chay(vid)
        print("[%d/%d] %s %s" % (i, tong, "OK" if ok else "HONG", vid), flush=True)
        if not ok:
            hong.append(vid)
            sys.stderr.write("%s: %s\n" % (vid, err))
    with open(os.path.join(ROOT, "loi-chep.txt"), "w") as f:
        for vid in hong:
            f.write(vid + "\n")
    print("xong chep loi: hong %d/%d" % (len(hong), tong), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
