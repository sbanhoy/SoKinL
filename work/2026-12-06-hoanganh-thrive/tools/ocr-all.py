#!/usr/bin/env python3
"""OCR toan bo khung cua tung video -> ocr/<id>.json.

Anh 720x1280 co nhan ma mau chi cao ~11 px; Vision fast doc khong ra o ti le goc
nhung doc duoc sau khi phong 2x. Vi vay: phong 2x vao /tmp, OCR, roi quy toa do
ve he 0..1 cua khung goc.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KHUNG = os.path.join(ROOT, "khung")
OCR = os.path.join(ROOT, "ocr")
BIN = os.path.join(ROOT, "tools", "ocr")
SCALE = 2


def chay_video(vid):
    out = os.path.join(OCR, vid + ".json")
    if os.path.exists(out) and os.path.getsize(out) > 20:
        return "co roi"
    d = os.path.join(KHUNG, vid)
    fs = sorted(f for f in os.listdir(d) if f.endswith(".png"))
    if not fs:
        return "khong co khung"
    tmp = tempfile.mkdtemp(prefix="ocr-", dir="/tmp/hathanh")
    mapp = {}
    try:
        for f in fs:
            with Image.open(os.path.join(d, f)) as im:
                im = im.convert("RGB")
                w, h = im.size
                p = os.path.join(tmp, f)
                im.resize((w * SCALE, h * SCALE), Image.LANCZOS).save(p, quality=95)
                mapp[p] = (f, w, h)
        r = subprocess.run([BIN] + list(mapp), capture_output=True, text=True)
        frames = []
        for line in r.stdout.splitlines():
            if not line.strip():
                continue
            o = json.loads(line)
            f, w, h = mapp[o["file"]]
            items = []
            for it in o.get("items", []):
                items.append({
                    "text": it["text"],
                    "conf": it["conf"],
                    "x": round(it["x"], 5),
                    "y": round(it["y"], 5),
                    "w": round(it["w"], 5),
                    "h": round(it["h"], 5),
                })
            frames.append({"file": f, "lines": items})
        with open(out, "w") as fh:
            json.dump({"video_id": vid, "width": w, "height": h,
                       "scale": SCALE, "frames": frames}, fh, ensure_ascii=False)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    n = sum(len(fr["lines"]) for fr in frames)
    return "khung %d / dong %d" % (len(frames), n)


def main():
    os.makedirs(OCR, exist_ok=True)
    os.makedirs("/tmp/hathanh", exist_ok=True)
    ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt")) if l.strip()]
    for i, vid in enumerate(ids, 1):
        print("[%d/%d] %s: %s" % (i, len(ids), vid, chay_video(vid)), flush=True)
    print("xong ocr", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
