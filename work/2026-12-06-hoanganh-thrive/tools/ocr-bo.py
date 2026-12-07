#!/usr/bin/env python3
"""Luot OCR bo sung cho video chua tim ra ma mau.

OCR cua Vision o che do fast bo sot nhan hex nho; phong 3x va 4x giup doc duoc
nhieu khung hon. Ket qua duoc GOP vao ocr/<id>.json (khong ghi de), giu toa do
chuan hoa 0..1 va ten file khung goc de buoc lay mau pixel van mo dung anh.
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


def ocr_mot(vid, scale):
    d = os.path.join(KHUNG, vid)
    fs = sorted(f for f in os.listdir(d) if f.endswith(".png"))
    if not fs:
        return {}
    tmp = tempfile.mkdtemp(prefix="ocrb-", dir="/tmp/hathanh")
    mapp = {}
    try:
        for f in fs:
            with Image.open(os.path.join(d, f)) as im:
                im = im.convert("RGB")
                w, h = im.size
                p = os.path.join(tmp, f)
                im.resize((w * scale, h * scale), Image.LANCZOS).save(p)
                mapp[p] = f
        r = subprocess.run([BIN] + list(mapp), capture_output=True, text=True)
        ra = {}
        for line in r.stdout.splitlines():
            if not line.strip():
                continue
            o = json.loads(line)
            f = mapp[o["file"]]
            ra[f] = [{"text": it["text"], "conf": it["conf"],
                      "x": round(it["x"], 5), "y": round(it["y"], 5),
                      "w": round(it["w"], 5), "h": round(it["h"], 5)}
                     for it in o.get("items", [])]
        return ra
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def gop(vid, them):
    p = os.path.join(OCR, vid + ".json")
    d = json.load(open(p))
    moi = 0
    for fr in d["frames"]:
        cu = {l["text"] for l in fr["lines"]}
        for l in them.get(fr["file"], []):
            if l["text"] not in cu:
                fr["lines"].append(l)
                cu.add(l["text"])
                moi += 1
    d.setdefault("bo_sung", []).append({"scale": 3})
    json.dump(d, open(p, "w"), ensure_ascii=False)
    return moi


def main():
    os.makedirs("/tmp/hathanh", exist_ok=True)
    thieu = [t["video_id"] for t in json.load(open(os.path.join(ROOT, "thieu.json")))]
    print("bo sung cho %d video" % len(thieu), flush=True)
    tong = 0
    for i, vid in enumerate(thieu, 1):
        n = 0
        for scale in (3, 4):
            try:
                n += gop(vid, ocr_mot(vid, scale))
            except subprocess.CalledProcessError:
                continue
        tong += n
        print("[%d/%d] %s: +%d dong" % (i, len(thieu), vid, n), flush=True)
    print("xong: +%d dong OCR" % tong, flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
