#!/usr/bin/env python3
"""Matte hàng loạt cho chuỗi frame: xuất mask L 1080x1920 mỗi frame."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
from matte import person_mask

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "tmp/anim/frames"
DST = ROOT / "tmp/anim/masks"


def main():
    DST.mkdir(parents=True, exist_ok=True)
    frames = sorted(SRC.glob("f*.jpg"))
    for i, f in enumerate(frames, 1):
        out = DST / (f.stem + ".png")
        if out.exists():
            continue
        mask, (w, h) = person_mask(str(f))
        Image.fromarray(mask, mode="L").resize((w, h), Image.LANCZOS).save(out)
        if i % 25 == 0:
            print("done", i, flush=True)
    print("total", len(list(DST.glob('*.png'))))


if __name__ == "__main__":
    main()
