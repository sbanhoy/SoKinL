#!/usr/bin/env python3
"""Chuẩn hoá đoạn + ghép + loudnorm. Dùng: từ segments.json ra 1 file cuối."""
import argparse, json, re, subprocess, sys
from pathlib import Path

KIND = {"over-the-shoulder": "e1", "glass-graph": "e2", "freeze-frame": "e3",
        "tier-list": "e4", "text-behind": "e5", "color-grade": "e6"}

V = ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-profile:v", "high",
     "-pix_fmt", "yuv420p", "-g", "30", "-keyint_min", "30", "-sc_threshold", "0",
     "-force_key_frames", "0", "-r", "30"]
A = ["-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "192k"]
VF = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1"


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        print(r.stderr[-800:], file=sys.stderr)
        raise SystemExit(f"lỗi: {' '.join(cmd[:6])}...")
    return r


def probe(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0",
                        "-show_entries", "stream=width,height,r_frame_rate,pix_fmt,codec_name,nb_frames",
                        "-show_entries", "format=duration",
                        "-of", "json", str(p)], capture_output=True, text=True)
    d = json.loads(r.stdout)
    st = d["streams"][0]
    return dict(w=st["width"], h=st["height"], fps=st["r_frame_rate"], pix=st["pix_fmt"],
                codec=st["codec_name"], frames=int(st.get("nb_frames") or 0),
                dur=float(d["format"]["duration"]))


def normalize(src, out, start=None, dur=None, silent=False):
    cmd = ["ffmpeg", "-y", "-v", "error"]
    if start is not None:
        cmd += ["-ss", f"{start:.3f}"]
    cmd += ["-i", str(src)]
    if dur is not None:
        cmd += ["-t", f"{dur:.3f}"]
    cmd += ["-vf", VF] + V
    cmd += ["-an"] if silent else (["-af", "aresample=async=1:first_pts=0"] + A)
    cmd += ["-movflags", "+faststart", str(out)]
    run(cmd)
    return out


def concat(files, out):
    out = Path(out)
    lst = Path(out).with_suffix(".list.txt")
    lst.write_text("".join(f"file '{Path(f).resolve()}'\n" for f in files))
    # thử stream copy trước
    ok = subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
                         "-i", str(lst), "-c", "copy", "-movflags", "+faststart", str(out)],
                        capture_output=True, text=True)
    expect = sum(probe(f)["dur"] for f in files)
    if ok.returncode == 0 and out.exists():
        got = probe(out)["dur"]
        ref = probe(files[0])
        if abs(got - expect) <= 0.15 and all(probe(f)["w"] == ref["w"] and probe(f)["fps"] == ref["fps"] for f in files):
            return "copy", got
    # fallback: concat filter, re-encode
    ins, flt, n = [], [], len(files)
    for f in files:
        ins += ["-i", str(f)]
        flt.append(f"[{len(ins)//2-1}:v][{len(ins)//2-1}:a]")
    graph = "".join(flt) + f"concat=n={n}:v=1:a=1[v][a]"
    run(["ffmpeg", "-y", "-v", "error"] + ins + ["-filter_complex", graph,
        "-map", "[v]", "-map", "[a]"] + V + A + ["-movflags", "+faststart", str(out)])
    return "filter", probe(out)["dur"]


def loudnorm(p):
    r = subprocess.run(["ffmpeg", "-i", str(p), "-af", "loudnorm=I=-14:TP=-1.5:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S)
    if not m:
        return None
    d = json.loads(m.group(0))
    flt = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:"
           f"measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:linear=true")
    tmp = Path(p).with_name(Path(p).stem + ".norm.mp4")
    run(["ffmpeg", "-y", "-v", "error", "-i", str(p), "-af", flt] + V + A + ["-movflags", "+faststart", str(tmp)])
    tmp.replace(p)
    return d


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--segments", required=True)
    ap.add_argument("--src", required=True)
    ap.add_argument("--fx-dir", default="out/vfx-anim")
    ap.add_argument("--out", required=True)
    ap.add_argument("--work", default="tmp/seg/parts")
    a = ap.parse_args()
    segs = json.load(open(a.segments))
    work = Path(a.work); work.mkdir(parents=True, exist_ok=True)
    parts = []
    for s in segs:
        p = work / f"{s['id']}.mp4"
        if s["type"] == "talk":
            normalize(a.src, p, s["start"], s["dur"])
        else:
            name = KIND.get(str(s["kind"]), str(s["kind"]))
            fx = Path(a.fx_dir) / f"{name}.mp4"
            if not fx.exists():
                raise SystemExit(f"thiếu clip hiệu ứng: {fx}")
            normalize(fx, p, 0.0, s["dur"])     # cắt đúng độ dài cửa sổ, không lấy cả 5s
        parts.append(p)
        print("part", p.name, probe(p)["dur"])
    mode, dur = concat(parts, a.out)
    print("concat", mode, f"{dur:.2f}s")
    print("loudnorm", bool(loudnorm(a.out)))
    print("final", probe(a.out))
