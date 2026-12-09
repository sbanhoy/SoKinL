# -*- coding: utf-8 -*-
"""P3 luot 1 dong 10: lop nguoi tach nen cho chu "focus" sau chu the (19,4-20,8 s, khung 582-624).
Dung Apple Vision (tools/vfx/matte.py, muc Accurate) vi mediapipe 1.2.3 tren PC khong co selfie segmentation + khong co model.
Vao: thu muc fNNNN.png (khung footage 1080x1920). Ra: RGBA cung ten (RGB = khung goc, alpha = mat na, mem 1,2 px).
Chay: $WS/.venv-vfx/bin/python p3/matte_person.py <vao> <ra>
"""
import os
import sys
from pathlib import Path

from PIL import Image, ImageFilter

sys.path.insert(0, os.path.join(os.environ["WS"], "tools", "vfx"))
from matte import person_mask  # noqa: E402

src, dst = Path(sys.argv[1]), Path(sys.argv[2])
dst.mkdir(parents=True, exist_ok=True)
n = 0
cover = []
for f in sorted(src.glob("f*.png")):
    mask, (w, h) = person_mask(str(f))
    m = Image.fromarray(mask, mode="L").resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
    im = Image.open(f).convert("RGB")
    im.putalpha(m)
    im.save(dst / f.name, compress_level=3)
    hist = m.histogram()
    cover.append(sum(hist[128:]) / float(w * h))
    n += 1
print("matte %d khung; nguoi chiem %.0f-%.0f %% khung" % (n, 100 * min(cover or [0]), 100 * max(cover or [0])))
