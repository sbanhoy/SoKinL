#!/usr/bin/env python3
"""Grade bước PREP: nền tối + hơi lạnh, người ấm và giữ sáng, vignette, grain.

Chép từ bản đã chạy F0 v6; ở đây đường dẫn lấy từ job_dir, không trỏ cứng.
Sinh <job>/f1/prep/graded.mp4 (1080x1920, 30 fps, KHÔNG tiếng).
"""
import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

W, H, FPS = 1080, 1920, 30

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
nx = (xx - W / 2) / (W / 2)
ny = (yy - H / 2) / (H / 2)
r = np.sqrt(nx * nx + ny * ny) / 1.30
vig = 1.0 - 0.30 * np.clip((r - 0.35) / 0.65, 0, 1) ** 1.7
VIG = vig[..., None].astype(np.float32)

rng = np.random.default_rng(20261114)
GRAIN = [(rng.normal(0, 3.2, (H, W, 1))).astype(np.float32) for _ in range(8)]


def grade_frame(rgb, m, fi):
    """rgb uint8 (H,W,3); m float32 (H,W,1) 0..1 độ phủ người."""
    x = rgb.astype(np.float32) / 255.0
    small = np.asarray(Image.fromarray(rgb).resize((W // 4, H // 4), Image.BOX), dtype=np.uint8)
    small = np.asarray(Image.fromarray(small).filter(ImageFilter.GaussianBlur(1.6)))
    blur = np.asarray(Image.fromarray(small).resize((W, H), Image.BILINEAR),
                      dtype=np.float32) / 255.0

    lum = blur @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    l3 = lum[..., None]
    bg = blur * 0.70 + (blur - l3) * 0.06
    bg = bg + np.array([-0.004, 0.001, 0.010], dtype=np.float32)
    bg = np.clip(bg, 0, 1)

    l = x @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    warm = np.array([1.035, 1.008, 0.978], dtype=np.float32)
    per = np.clip(x * warm, 0, 1)
    per = np.clip(per + (per - per * per) * 0.10 * (0.35 + 0.65 * (1 - l[..., None])), 0, 1)
    per = np.clip(per * 1.02, 0, 1)

    out = bg * (1.0 - m) + per * m
    vf = 1.0 - (1.0 - VIG) * (0.35 + 0.65 * (1.0 - m))
    out = out * vf
    out8 = out * 255.0 + GRAIN[fi % len(GRAIN)]
    return np.clip(out8 + 0.5, 0, 255).astype(np.uint8)


def run(job, prep):
    seg = json.load(open(prep / "segments.json", encoding="utf-8"))
    frames = int(seg["frames"])
    base = prep / "base.mp4"
    if not base.exists():
        raise SystemExit("thiếu base.mp4 - chạy bước cut trước")
    matte = prep / "matte"
    out = prep / "graded.mp4"
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", str(base), "-f", "rawvideo",
                            "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo",
                            "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, H),
                            "-r", str(FPS), "-i", "-", "-an",
                            "-c:v", "libx264", "-crf", "18", "-preset", "medium",
                            "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)],
                           stdin=subprocess.PIPE)
    nbytes = W * H * 3
    done = 0
    rc_e = None
    try:
        for i in range(frames):
            buf = dec.stdout.read(nbytes)
            if len(buf) < nbytes:
                print("grade: hết khung ở %d" % i, flush=True)
                break
            rgb = np.frombuffer(buf, dtype=np.uint8).reshape(H, W, 3)
            mp = matte / ("%05d.png" % i)
            if mp.exists():
                m = np.asarray(Image.open(mp).resize((W, H), Image.LANCZOS),
                               dtype=np.float32) / 255.0
                m = m[..., None]
            else:
                m = np.zeros((H, W, 1), np.float32)
            enc.stdin.write(grade_frame(rgb, m, i).tobytes())
            done = i + 1
            if i % 300 == 0:
                print("grade", i, "%.1fs" % (i / FPS), flush=True)
    except BrokenPipeError as e:
        print("grade: broken pipe ở khung", done, e, flush=True)
    finally:
        try:
            enc.stdin.close()
        except BrokenPipeError:
            pass
        rc_e = enc.wait()
        dec.kill()
        dec.wait()
    print("grade xong: %d/%d khung, enc_rc=%s" % (done, frames, rc_e), flush=True)
    return {"frames": done, "output": str(out)}
