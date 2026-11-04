#!/usr/bin/env python3
"""QC clip động: đúng thông số, người không bị chỉnh, frame đầu/cuối không trắng đen."""
import json, subprocess
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "out/vfx-anim"
FR = ROOT / "tmp/anim/frames"
MK = ROOT / "tmp/anim/masks"
FPS = 30
FREEZE = {3: 45}
MASKED = {1, 3, 5}


def probe(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0",
                        "-show_entries", "stream=width,height,nb_frames,r_frame_rate",
                        "-show_entries", "format=duration", "-of", "json", str(p)],
                       capture_output=True, text=True)
    d = json.loads(r.stdout)
    st = d["streams"][0]
    return dict(w=st["width"], h=st["height"], frames=int(st["nb_frames"]),
                fps=st["r_frame_rate"], dur=float(d["format"]["duration"]))


def grab(p, t):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t}", "-i", str(p),
                        "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"],
                       capture_output=True)
    from io import BytesIO
    return np.asarray(Image.open(BytesIO(r.stdout)).convert("RGB"), dtype=np.float32)


def main():
    frames = sorted(FR.glob("f*.jpg"))
    masks = sorted(MK.glob("*.png"))
    rows = []
    for e in range(1, 7):
        p = OUT / f"e{e}.mp4"
        if not p.exists():
            rows.append(dict(effect=e, status="thiếu file"))
            continue
        info = probe(p)
        diffs = []
        for t in (0.5, 2.5, 4.5):
            idx = min(int(t * FPS), len(frames) - 1, FREEZE.get(e, 10 ** 9))
            ref = np.asarray(Image.open(frames[idx]).convert("RGB"), dtype=np.float32)
            cur = grab(p, t)
            if e in MASKED:
                m = np.asarray(Image.open(masks[idx])) > 128
                diffs.append(round(float(np.abs(cur - ref).mean(2)[m].mean()), 2))
            else:
                diffs.append(None)
        first, last = grab(p, 0.02), grab(p, info["dur"] - 0.05)
        rows.append(dict(effect=e, status="ok", info=info, lech_nguoi=diffs,
                         sang_dau=round(float(first.mean()), 1), sang_cuoi=round(float(last.mean()), 1)))
    (OUT / "qc.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1))
    for r in rows:
        if r["status"] != "ok":
            print(r); continue
        i = r["info"]
        print(f"e{r['effect']}: {i['w']}x{i['h']} {i['frames']}f {i['dur']:.2f}s | lệch người {r['lech_nguoi']} | sáng đầu/cuối {r['sang_dau']}/{r['sang_cuoi']}")


if __name__ == "__main__":
    main()
