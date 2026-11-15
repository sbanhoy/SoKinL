#!/usr/bin/env python3
"""Lưới ảnh duyệt nhanh cho một lần render: `<tag>-sheet.jpg` và 6 khung của `--clip`."""
import json
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from lib_brand import FONTS, W, WS

TW, TH = 270, 480
COLS = 4
ACC = (255, 168, 0)
_FONT = str(WS / "brand/sokinl" / FONTS["body"]["file"])


def _grab(mp4, t, dst):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{max(0, t):.3f}", "-i", str(mp4),
                    "-frames:v", "1", str(dst)], check=True, stdin=subprocess.DEVNULL)


def _duration(mp4):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", str(mp4)], capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


def stills(mp4, out, tag, n=6):
    """Tách n khung rải đều clip để tự soi, nửa độ phân giải."""
    dur = _duration(mp4) or 1.0
    for k in range(n):
        t = dur * (k + 0.5) / n
        _grab(mp4, t, Path(out) / f"clip-{tag}-{k:02d}.png")


def build(mp4, dst, layout):
    picks = [(e["id"], (e["t0"] + e["t1"]) / 2) for e in layout["events"]
             if not e.get("skipped")]
    picks += [(f"normal{k}", t) for k, t in enumerate(layout.get("normal_samples") or [], 1)]
    picks = picks[:12]
    rows = (len(picks) + COLS - 1) // COLS
    sheet = Image.new("RGB", (TW * COLS, (TH + 34) * rows), (10, 12, 16))
    d = ImageDraw.Draw(sheet)
    font = ImageFont.truetype(_FONT, 22)
    with tempfile.TemporaryDirectory() as td:
        for k, (eid, t) in enumerate(picks):
            p = Path(td) / f"s{k:02d}.png"
            _grab(mp4, t, p)
            im = Image.open(p).convert("RGB").resize((TW, TH), Image.LANCZOS)
            x, y = (k % COLS) * TW, (k // COLS) * (TH + 34)
            sheet.paste(im, (x, y))
            d.text((x + 8, y + TH + 5), f"{eid}  {t:05.2f}s", font=font, fill=ACC)
    sheet.save(dst, quality=88)
    print(f"sheet {sheet.size} {len(picks)} khung -> {dst}", flush=True)
