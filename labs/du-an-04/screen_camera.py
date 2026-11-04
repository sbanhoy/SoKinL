#!/usr/bin/env python3
"""screen_camera.py — "quay phim hướng dẫn" cho clip quay màn hình.

KỸ THUẬT (anh Long chốt 2026-11-01): KHÔNG dùng punch-in/zoom giật kiểu nhịp nhạc.
Camera đi chậm, có chủ đích, theo trình tự người xem cần hiểu:
  1. mở bằng toàn khung (establish)
  2. zoom sát thanh địa chỉ → giữ → zoom out về toàn khung
  3. zoom vào hàng kit trên, lia máy từ từ trái → phải (vẫn thấy trọn từng kit)
  4. zoom out → zoom vào hàng kit dưới, lia trái → phải
  5. zoom out về gốc
  6. khi con trỏ vào kit cần bấm (Bán nông sản): zoom sát vào thẻ đó
  7. trang mới load xong: zoom out ra, giữ toàn khung tới hết clip

Toạ độ camera tính trên CANVAS 2x (2160×3840): khung hình quay màn hình đặt giữa,
hai bên là nền mờ cùng khung (blur) để giữ tỉ lệ 9:16 mà không cắt mất UI.
Mọi chuyển động dùng easeInOutCubic nên không bao giờ giật ở điểm nối.

Dùng:
    python3 du-an-04/screen_camera.py [--src ...] [--out ...] [--z-addr 2.6]
"""
from __future__ import annotations
import argparse, json, subprocess, sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "du-an-01/Quay-v2/screen-v2.mp4"
OUT = ROOT / "du-an-04/demo-cam.mp4"
FPS = 30
CW, CH = 2160, 3840          # canvas 2x của 1080x1920


# ---------- keyframe camera: (giây, zoom, tâm_u, tâm_v) — u,v tính theo KHUNG QUAY ----------
# u,v ∈ [0,1]: 0 = mép trái/trên của ảnh quay màn hình; zoom 1 = toàn khung.
KEYFRAMES = [
    (0.00, 1.00, 0.50, 0.50),   # toàn khung (establish)
    (0.30, 1.00, 0.50, 0.50),
    (1.50, 2.20, 0.46, 0.08),   # sát thanh địa chỉ
    (1.95, 2.20, 0.46, 0.08),   # giữ
    (2.95, 1.00, 0.50, 0.50),   # out về toàn khung
    (3.55, 2.00, 0.50, 0.375),  # vào hàng kit trên
    (5.60, 2.00, 0.70, 0.375),  # lia trái → phải
    (6.15, 1.00, 0.50, 0.50),   # out
    (6.60, 2.00, 0.35, 0.625),  # vào hàng kit dưới, bên trái
    (7.70, 2.00, 0.70, 0.625),  # lia trái → phải
    (8.15, 1.00, 0.50, 0.50),   # out về gốc
    (8.55, 2.60, 0.375, 0.375), # con trỏ vào thẻ Bán nông sản -> zoom sát
    (9.10, 2.60, 0.375, 0.375), # trang đang load
    (10.15, 1.00, 0.50, 0.50),  # load xong -> zoom out
    (11.93, 1.00, 0.50, 0.50),  # giữ toàn khung tới hết clip
]


def ease(t: float) -> float:
    return t * t * (3.0 - 2.0 * t)          # smoothstep


def cam_at(t: float) -> tuple[float, float, float]:
    kf = KEYFRAMES
    if t <= kf[0][0]:
        return kf[0][1], kf[0][2], kf[0][3]
    for (t0, z0, u0, v0), (t1, z1, u1, v1) in zip(kf, kf[1:]):
        if t0 <= t <= t1:
            k = ease((t - t0) / (t1 - t0)) if t1 > t0 else 1.0
            return (z0 + (z1 - z0) * k, u0 + (u1 - u0) * k, v0 + (v1 - v0) * k)
    return kf[-1][1], kf[-1][2], kf[-1][3]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=str(SRC))
    ap.add_argument("--out", default=str(OUT))
    args = ap.parse_args()
    src, out = Path(args.src), Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)

    probe = json.loads(subprocess.run(
        ["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(src)],
        capture_output=True, text=True).stdout)
    vs = [s for s in probe["streams"] if s["codec_type"] == "video"][0]
    sw, sh = int(vs["width"]), int(vs["height"])
    dur = float(probe["format"]["duration"])
    n_frames = int(round(dur * FPS))
    print(f"nguồn {sw}x{sh} {dur:.2f}s -> {n_frames} khung {FPS}fps")

    # --- nền mờ tĩnh (một lần): phóng to phủ kín canvas rồi làm mờ + tối ---
    first = subprocess.run(["ffmpeg", "-v", "error", "-ss", "0.4", "-i", str(src),
                            "-frames:v", "1", "-f", "image2", "-vcodec", "png", "-"],
                           capture_output=True).stdout
    import io
    bg_img = Image.open(io.BytesIO(first)).convert("RGB")
    scale = max(CW / sw, CH / sh)
    bg = bg_img.resize((int(sw * scale) + 2, int(sh * scale) + 2), Image.LANCZOS)
    bg = bg.crop(((bg.width - CW) // 2, (bg.height - CH) // 2,
                  (bg.width - CW) // 2 + CW, (bg.height - CH) // 2 + CH))
    bg = bg.filter(ImageFilter.GaussianBlur(42))
    bg = Image.eval(bg, lambda v: int(v * 0.55))

    # khung quay màn hình đặt giữa canvas
    fw = CW
    fh = int(round(CW * sh / sw))
    fy = (CH - fh) // 2

    dec = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-i", str(src), "-vf", f"fps={FPS}",
         "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        stdout=subprocess.PIPE, bufsize=10**8)
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{CW//2}x{CH//2}", "-r", str(FPS), "-i", "-",
         "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", str(out)],
        stdin=subprocess.PIPE, bufsize=10**8)

    def read_exact(n: int) -> bytes:
        buf = b""
        while len(buf) < n:
            chunk = dec.stdout.read(n - len(buf))
            if not chunk:
                break
            buf += chunk
        return buf

    canvas = bg.copy()
    for i in range(n_frames):
        raw = read_exact(sw * sh * 3)
        if len(raw) < sw * sh * 3:
            break
        frame = Image.frombytes("RGB", (sw, sh), raw).resize((fw, fh), Image.BILINEAR)
        canvas.paste(frame, (0, fy))

        t = i / FPS
        z, u, v = cam_at(t)
        # tâm camera: u,v theo khung quay (0..1) -> toạ độ canvas
        cx = u * fw
        cy = fy + v * fh
        z = max(1.0, z)          # không zoom-out vượt khung (canvas đã là toàn khung)
        cw, chh = min(CW, CW / z), min(CH, CH / z)
        # Khi phóng đủ lớn, khoá khung vào ĐÚNG vùng ảnh quay (không lộ nền mờ trên/dưới).
        if chh <= fh:
            y0 = min(max(cy - chh / 2, fy), fy + fh - chh)
        else:
            y0 = min(max(cy - chh / 2, 0), CH - chh)
        x0 = min(max(cx - cw / 2, 0), CW - cw)
        shot = canvas.resize((CW // 2, CH // 2), Image.LANCZOS,
                             box=(x0, y0, x0 + cw, y0 + chh))
        enc.stdin.write(shot.tobytes())

    enc.stdin.close(); enc.wait(); dec.wait()
    print("xong ->", out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
