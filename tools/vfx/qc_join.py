#!/usr/bin/env python3
"""QC mối nối: thông số, frame đen, im lặng, khớp thời lượng."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
from io import BytesIO


def probe(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0",
                        "-show_entries", "stream=width,height,r_frame_rate,pix_fmt",
                        "-show_entries", "format=duration", "-of", "json", str(p)],
                       capture_output=True, text=True)
    d = json.loads(r.stdout); st = d["streams"][0]
    return dict(w=st["width"], h=st["height"], fps=st["r_frame_rate"], pix=st["pix_fmt"],
                dur=float(d["format"]["duration"]))


def frame(p, t):
    o = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", str(p),
                        "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"],
                       capture_output=True).stdout
    return np.asarray(Image.open(BytesIO(o)).convert("RGB"), dtype=np.float32)


def main(path, segments):
    segs = json.load(open(segments))
    info = probe(path)
    expected = sum(s["dur"] for s in segs)
    joins, t = [], 0.0
    for s in segs[:-1]:
        t += s["dur"]; joins.append(round(t, 3))
    rows = {"file": str(path), "probe": info, "expected_dur": round(expected, 2),
            "dur_delta": round(info["dur"] - expected, 3), "joins": []}
    ok = abs(info["dur"] - expected) <= 0.2
    for j in joins:
        a = frame(path, max(0, j - 0.05)); b = frame(path, min(info["dur"] - 0.05, j + 0.05))
        dark = float(min(a.mean(), b.mean())) < 8
        diff = float(np.abs(a - b).mean())
        rows["joins"].append({"t": j, "sang": round(float(min(a.mean(), b.mean())), 1),
                              "lech_frame": round(diff, 1), "toi": dark})
        ok = ok and not dark
    rows["pass"] = bool(ok)
    out = Path(path).with_suffix(".qc.json")
    out.write_text(json.dumps(rows, ensure_ascii=False, indent=1))
    print(json.dumps({"pass": rows["pass"], "dur": info["dur"], "expected": rows["expected_dur"],
                      "joins": [(j["t"], j["sang"], j["toi"]) for j in rows["joins"]]}, ensure_ascii=False))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
