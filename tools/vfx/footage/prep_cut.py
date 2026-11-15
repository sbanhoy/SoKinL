#!/usr/bin/env python3
"""Cắt bước PREP: bỏ lặng dài + từ đệm, tăng tốc 1.12 giữ cao độ, nối fade 10 ms.

Sinh <job>/f1/prep/base.mp4 (1080x1920, 30 fps, có tiếng), segments.json, words-final.json.
"""
import json
import subprocess
from pathlib import Path

import prep_edits
import prep_hdr

SPEED = 1.12
FPS = 30
W, H = 1080, 1920
MAX_GAP = 0.45       # khoảng lặng dài hơn thì cắt
PAD_S = 0.10         # giữ thêm trước từ đầu
PAD_E = 0.16         # giữ thêm sau từ cuối
MIN_SEG = 0.30
FILLERS = {"ờ", "ừm", "ừ", "à", "uh", "hmm", "um", "ờm", "ơ", "ah", "à ừ"}


def _norm(tok):
    return tok.strip().lower().strip(",.!?;:\"'()[]…-–—")


def probe_duration(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                                   "format=duration", "-of", "csv=p=0", str(path)])
    return float(out.decode().strip())


def plan(words, total, fps=FPS, speed=SPEED, edits=()):
    """Chia words (đã sửa) thành đoạn liền mạch; trả về segments + words thuộc đoạn."""
    kept = [w for w in words
            if _norm(w["w"]) not in FILLERS and w["e"] > w["s"]
            and not prep_edits.inside((w["s"] + w["e"]) / 2.0, edits)]
    groups, cur = [], []
    prev_end = None
    for w in kept:
        if cur and (w["s"] - prev_end > MAX_GAP or w["s"] < prev_end - 0.01):
            groups.append(cur)
            cur = []
        cur.append(w)
        prev_end = w["e"]
    if cur:
        groups.append(cur)

    segs = []
    for gi, g in enumerate(groups):
        s = max(0.0, g[0]["s"] - PAD_S)
        e = min(total, g[-1]["e"] + PAD_E)
        se = prep_edits.trim(s, e, edits)
        if se is None:
            continue
        s, e = se
        if segs and s < segs[-1]["src_end"]:
            s = segs[-1]["src_end"]
        if e - s < MIN_SEG:
            e = min(total, s + MIN_SEG)
        se = prep_edits.trim(s, e, edits)
        if se is None or se[1] - se[0] <= 0.05:
            continue
        s, e = se
        segs.append({"words": [w for w in g if s <= (w["s"] + w["e"]) / 2.0 <= e],
                     "src_start": round(s, 3), "src_end": round(e, 3)})
    # không để đoạn trước tràn sang đoạn sau
    for i in range(len(segs) - 1):
        lim = segs[i + 1]["src_start"]
        if segs[i]["src_end"] > lim:
            segs[i]["src_end"] = max(segs[i]["src_start"] + MIN_SEG, lim - 0.001)

    info, bounds = [], [0]
    acc = 0.0
    for i, s in enumerate(segs):
        old_dur = s["src_end"] - s["src_start"]
        acc += old_dur
        f1 = round(acc / speed * fps)
        f0 = bounds[-1]
        info.append({"i": i, "old_start": round(sum(x["src_end"] - x["src_start"]
                                                    for x in segs[:i]), 3),
                     "old_dur": round(old_dur, 3), "new_start": f0 / fps,
                     "new_dur": (f1 - f0) / fps, "frames": f1 - f0,
                     "src_start": s["src_start"], "src_end": s["src_end"]})
        bounds.append(f1)
    return info, segs


def _run(cmd):
    subprocess.run([str(c) for c in cmd], check=True, stdin=subprocess.DEVNULL)


def encode(src, prep, info, segs, speed=SPEED, fps=FPS, hdr=False):
    tmp = prep / "tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    # nguồn HDR: đóng dấu bt709 + bù tương phản. Tone map của AVFoundation ra ảnh
    # hơi phẳng (p99-p1 ~144/255), bù nhẹ ở đây; nguồn SDR giữ y nguyên đường cũ.
    tags = (["-color_primaries", "bt709", "-color_trc", "bt709",
             "-colorspace", "bt709", "-color_range", "tv"] if hdr else [])
    tune = ",eq=contrast=1.06:saturation=1.02" if hdr else ""
    vlist, alist = [], []
    for s, meta in zip(segs, info):
        i, n = meta["i"], meta["frames"]
        vseg = tmp / ("seg-%03d.mp4" % i)
        aseg = tmp / ("seg-%03d.wav" % i)
        nd = n / fps
        _run(["ffmpeg", "-y", "-v", "error", "-ss", "%.3f" % s["src_start"],
              "-t", "%.3f" % (s["src_end"] - s["src_start"]), "-i", src,
              "-vf", ("scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,"
                      "setsar=1%s,setpts=(PTS-STARTPTS)/%s,fps=%d,"
                      "tpad=stop_mode=clone:stop_duration=0.4")
                     % (W, H, W, H, tune, speed, fps),
              "-frames:v", n, "-an", "-c:v", "libx264", "-crf", "16",
              "-preset", "veryfast", "-pix_fmt", "yuv420p"] + tags +
             ["-r", fps, "-video_track_timescale", "90000", vseg])
        _run(["ffmpeg", "-y", "-v", "error", "-ss", "%.3f" % s["src_start"],
              "-t", "%.3f" % (s["src_end"] - s["src_start"]), "-i", src, "-vn",
              "-af", ("atempo=%s,afade=t=in:st=0:d=0.010,"
                      "afade=t=out:st=%.4f:d=0.010,apad") % (speed, max(0.0, nd - 0.010)),
              "-t", "%.4f" % nd, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", aseg])
        vlist.append(vseg)
        alist.append(aseg)
    len_ = len(vlist)
    (tmp / "video-list.txt").write_text("".join("file '%s'\n" % v for v in vlist))
    (tmp / "audio-list.txt").write_text("".join("file '%s'\n" % a for a in alist))
    _run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
          "-i", tmp / "video-list.txt", "-c", "copy", tmp / "base-video.mp4"])
    _run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
          "-i", tmp / "audio-list.txt", "-c:a", "pcm_s16le", tmp / "base-audio.wav"])
    dur = info[-1]["new_start"] + info[-1]["new_dur"] if len_ else 0
    _run(["ffmpeg", "-y", "-v", "error", "-i", tmp / "base-video.mp4",
          "-i", tmp / "base-audio.wav", "-map", "0:v:0", "-map", "1:a:0",
          "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-af", "apad",
          "-t", "%.4f" % dur, "-movflags", "+faststart", prep / "base.mp4"])


def run(job, prep):
    prep.mkdir(parents=True, exist_ok=True)
    src = job / "input"
    cands = sorted([p for p in src.glob("raw.*")
                    if p.suffix.lower() in (".mp4", ".mov", ".mkv", ".m4v")])
    if not cands:
        raise SystemExit("không thấy input/raw.*")
    words = json.load(open(prep / "words-raw.json", encoding="utf-8"))["words"]
    edits = prep_edits.load(job)
    src_path, hdr = prep_hdr.ensure_sdr(cands[0], prep)
    total = probe_duration(src_path)
    info, segs = plan(words, total, edits=edits)
    if not info:
        raise SystemExit("không tạo được đoạn nào từ words-raw.json")
    encode(src_path, prep, info, segs, hdr=bool(hdr.get("hdr")))
    # mốc từ trên timeline mới
    out = []
    for meta, s in zip(info, segs):
        for w in s["words"]:
            if prep_edits.inside((w["s"] + w["e"]) / 2.0, edits):
                continue
            ns = meta["new_start"] + (w["s"] - s["src_start"]) / SPEED
            ne = meta["new_start"] + (w["e"] - s["src_start"]) / SPEED
            lo, hi = meta["new_start"], meta["new_start"] + meta["new_dur"]
            out.append({"w": w["w"], "s": round(max(lo, min(hi, ns)), 4),
                        "e": round(max(lo, min(hi, ne)), 4)})
    out.sort(key=lambda x: x["s"])
    dur = info[-1]["new_start"] + info[-1]["new_dur"]
    json.dump({"speed": SPEED, "duration": round(dur, 3), "words": out},
              open(prep / "words-final.json", "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    frames = sum(m["frames"] for m in info)
    json.dump({"duration": round(dur, 3), "frames": frames, "segments": info},
              open(prep / "segments.json", "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print("cut: %d đoạn, %d từ, %.2fs -> %.2fs (edits %d, hdr %s)"
          % (len(info), len(out), total, dur, len(edits), bool(hdr.get("hdr"))))
    return {"segments": len(info), "words_in": len(words), "words_out": len(out),
            "duration": round(dur, 3), "frames": frames, "edits": len(edits),
            "hdr": bool(hdr.get("hdr")), "src": str(src_path)}
