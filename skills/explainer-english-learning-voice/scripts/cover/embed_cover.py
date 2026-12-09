"""Paint the cover image over the first 2 frames of an MP4, so the cover is also the video's own first frame.

Why: posting tools (GoHighLevel, scheduler APIs) often ignore a separate thumbnail upload, and a video that starts on an
empty background gives a feed full of blank tiles. With the cover on frames 0-1 the platform's auto-thumbnail is the cover.

  python <SKILL_DIR>/scripts/cover/embed_cover.py --video renders/<slug>-9x16.mp4 --cover <project>/cover.png
  -> renders/<slug>-9x16-cover.mp4        (the file to post; the original stays untouched)
  python ... --post-dir <dir>              -> <dir>/<same name as the original>.mp4 instead

x264 crf 17 on the picture, audio stream copied, same fps / size / pixel format, faststart. Checks after encoding:
duration equals the original within 0.05 s, frame 0 looks like the cover, the frame at 0.5 s looks like the original video.
Exit code 1 when a check fails.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

FRAMES = 2          # how many frames carry the cover
DUR_TOLERANCE = 0.05
SAME = 20           # frame 0 vs cover: mean abs gray difference (0-255) must stay below this (colour range + codec move it ~10)
DIFFERENT = 12      # the frame at 0.5 s vs cover must be above this, and frame 0 must be under a third of it


def probe(path):
    """(video stream dict, duration seconds)."""
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=pix_fmt,avg_frame_rate,width,height:format=duration", "-of", "json", str(path)],
                         capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    return j["streams"][0], float(j["format"]["duration"])


def gray(src, t=None):
    """64x64 gray bytes of one frame of a video (at t seconds) or an image."""
    cmd = ["ffmpeg", "-v", "error"] + (["-ss", str(t)] if t is not None else []) + ["-i", str(src), "-frames:v", "1",
           "-vf", "format=yuv420p,scale=64:64,format=gray", "-f", "rawvideo", "-"]
    return subprocess.run(cmd, capture_output=True, check=True).stdout


def diff(a, b):
    return sum(abs(x - y) for x, y in zip(a, b)) / max(len(a), 1)


def embed(video, cover, out):
    st, dur = probe(video)
    fps, pix, w, h = st["avg_frame_rate"], st["pix_fmt"], st["width"], st["height"]
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(video), "-loop", "1", "-framerate", fps, "-i", str(cover),
           "-filter_complex",
           f"[1:v]scale={w}:{h},format=yuv420p[c];[0:v][c]overlay=enable='lt(n,{FRAMES})':shortest=1,format={pix}[v]",
           "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-r", fps,
           "-pix_fmt", pix, "-c:a", "copy", "-movflags", "+faststart", "-threads", "4", str(out)]
    subprocess.run(cmd, check=True)
    _, dur2 = probe(out)
    cov = gray(cover)
    d0 = diff(gray(out, 0), cov)
    d1 = diff(gray(out, 0.5), cov)
    ok = abs(dur2 - dur) <= DUR_TOLERANCE and d0 < SAME and d1 > DIFFERENT and d0 < d1 / 3
    return ok, {"duration_in": round(dur, 3), "duration_out": round(dur2, 3), "frame0_vs_cover": round(d0, 1),
                "frame_0.5s_vs_cover": round(d1, 1)}


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--video", required=True, help="the finished MP4")
    ap.add_argument("--cover", required=True, help="cover PNG from make_cover.py (any size: scaled to the video)")
    ap.add_argument("--out", help="output MP4 (default <video stem>-cover.mp4 next to the video)")
    ap.add_argument("--post-dir", help="write <post-dir>/<video name> instead (same file name as the original)")
    a = ap.parse_args()
    video, cover = Path(a.video), Path(a.cover)
    for f in (video, cover):
        if not f.is_file():
            sys.exit(f"missing file: {f}")
    if a.post_dir:
        out = Path(a.post_dir) / video.name
    else:
        out = Path(a.out) if a.out else video.with_name(video.stem + "-cover.mp4")
    if out.resolve() == video.resolve():
        sys.exit("output would overwrite the original video; pick another --out / --post-dir")
    out.parent.mkdir(parents=True, exist_ok=True)
    ok, info = embed(video, cover, out)
    print(("OK  " if ok else "BAD ") + str(out), info)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
