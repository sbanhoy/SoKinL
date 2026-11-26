#!/usr/bin/env python3
"""Helper long16 v0: doc thong so ffprobe/loudnorm/ebur128.

Chi doc so do, khong sua file nao. Khong import F1 (luat 0b).
Dung boi tools/vfx/long16/make.sh.

Lenh:
  loud.py probe <file>            -> KEY=VALUE (rong,cao,fps,transfer,primaries,pix_fmt,duration)
  loud.py analyze <file>          -> JSON do loudnorm 1 luot (I,TP,LRA,thresh,offset)
  loud.py measure <file>          -> I=<LUFS> TP=<dBTP> (ebur128, 2 luot peak=true)
  loud.py audio_dur <file>        -> thoi luong stream audio dau
"""
import json
import re
import subprocess
import sys


def sh(cmd):
    return subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                          text=True, errors="replace")


def die(msg):
    sys.stderr.write("loud.py: %s\n" % msg)
    sys.exit(1)


def probe(path):
    p = sh(["ffprobe", "-v", "error", "-select_streams", "v:0",
            "-show_entries", "stream=width,height,r_frame_rate,avg_frame_rate,"
            "color_transfer,color_primaries,pix_fmt:stream_side_data=rotation",
            "-show_entries", "format=duration", "-of", "json", path])
    try:
        j = json.loads(p.stdout or "{}")
    except ValueError:
        die("ffprobe khong tra JSON cho %s" % path)
    st = (j.get("streams") or [{}])[0]
    dur = (j.get("format") or {}).get("duration", "")
    fps = st.get("r_frame_rate") or st.get("avg_frame_rate") or "0/1"
    w = st.get("width") or 0
    h = st.get("height") or 0
    rot = 0
    for sd in st.get("side_data_list") or []:
        if "rotation" in sd:
            try:
                rot = int(float(sd["rotation"]))
            except (TypeError, ValueError):
                rot = 0
    # ffmpeg tu xoay khung khi phat (autorotate); huong thuc te doi w/h khi goc 90/270
    if abs(rot) % 180 == 90:
        w, h = h, w
    rows = {
        "w": w,
        "h": h,
        "fps": fps,
        "transfer": st.get("color_transfer") or "unknown",
        "primaries": st.get("color_primaries") or "unknown",
        "pix_fmt": st.get("pix_fmt") or "",
        "duration": dur,
        "rot": rot,
    }
    for k in ("w", "h", "fps", "transfer", "primaries", "pix_fmt", "duration", "rot"):
        print("%s=%s" % (k, rows[k]))


def last_json_block(text):
    """Loudnorm in JSON o cuoi stderr; lay khoi { ... } cuoi cung."""
    end = text.rfind("}")
    if end < 0:
        return None
    start = text.rfind("{", 0, end)
    while start >= 0:
        try:
            return json.loads(text[start:end + 1])
        except ValueError:
            start = text.rfind("{", 0, start)
    return None


def analyze(path, target_i="-16", target_tp="-1.5"):
    p = sh(["ffmpeg", "-hide_banner", "-nostats", "-i", path,
            "-vn", "-af",
            "loudnorm=I=%s:TP=%s:LRA=11:print_format=json" % (target_i, target_tp),
            "-f", "null", "-"])
    j = last_json_block(p.stderr)
    if not j or "input_i" not in j:
        die("loudnorm khong tra so (xem log)")
    print(json.dumps(j, ensure_ascii=False))


def measure(path):
    p = sh(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-vn",
            "-af", "ebur128=peak=true", "-f", "null", "-"])
    t = p.stderr
    i = tp = ""
    m = list(re.finditer(r"Integrated loudness:.*?I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", t, re.S))
    if m:
        i = m[-1].group(1)
    m = list(re.finditer(r"True peak:.*?Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS", t, re.S))
    if m:
        tp = m[-1].group(1)
    if not i or not tp:
        die("ebur128 khong ra so do")
    print("I=%s TP=%s" % (i, tp))


def audio_dur(path):
    p = sh(["ffprobe", "-v", "error", "-select_streams", "a:0",
            "-show_entries", "stream=duration", "-of", "csv=p=0", path])
    print((p.stdout or "").strip())


def get_field(path, key):
    try:
        with open(path, encoding="utf-8") as fh:
            j = json.load(fh)
    except (OSError, ValueError) as exc:
        die("doc %s: %s" % (path, exc))
    if key not in j:
        die("khong co khoa %s trong %s" % (key, path))
    print(j[key])


def main():
    if len(sys.argv) < 3:
        die("usage: loud.py probe|analyze|measure|audio_dur|get <file> [khoa]")
    cmd, path = sys.argv[1], sys.argv[2]
    if cmd == "get":
        if len(sys.argv) < 4:
            die("usage: loud.py get <file.json> <khoa>")
        get_field(path, sys.argv[3])
        return
    if cmd == "probe":
        probe(path)
    elif cmd == "analyze":
        analyze(path, *sys.argv[3:5])
    elif cmd == "measure":
        measure(path)
    elif cmd == "audio_dur":
        audio_dur(path)
    else:
        die("lenh la: %s" % cmd)


if __name__ == "__main__":
    main()
