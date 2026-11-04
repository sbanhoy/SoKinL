#!/usr/bin/env python3
"""Tách người khỏi nền bằng Apple Vision (Neural Engine), xuất PNG có alpha.

Dùng: .venv-vfx/bin/python tools/vfx/matte.py in.jpg out.png [--pad 0]
"""
import sys, os
import numpy as np
import Quartz
import Vision
from PIL import Image, ImageFilter


def cgimage(path):
    url = Quartz.CFURLCreateFromFileSystemRepresentation(None, path.encode(), len(path), False)
    src = Quartz.CGImageSourceCreateWithURL(url, None)
    if src is None:
        raise SystemExit(f"không đọc được ảnh: {path}")
    cg = Quartz.CGImageSourceCreateImageAtIndex(src, 0, None)
    if cg is None:
        raise SystemExit(f"không decode được: {path}")
    return cg


def person_mask(path):
    cg = cgimage(path)
    req = Vision.VNGeneratePersonSegmentationRequest.alloc().initWithCompletionHandler_(None)
    req.setQualityLevel_(Vision.VNGeneratePersonSegmentationRequestQualityLevelAccurate)
    req.setOutputPixelFormat_(1278226488)  # kCVPixelFormatType_OneComponent8
    handler = Vision.VNImageRequestHandler.alloc().initWithCGImage_options_(cg, {})
    ok, err = handler.performRequests_error_([req], None)
    if not ok or not req.results():
        raise SystemExit("Vision không tìm thấy người trong ảnh")
    pb = req.results()[0].pixelBuffer()
    Quartz.CVPixelBufferLockBaseAddress(pb, 1)
    w = Quartz.CVPixelBufferGetWidth(pb)
    h = Quartz.CVPixelBufferGetHeight(pb)
    stride = Quartz.CVPixelBufferGetBytesPerRow(pb)
    base = Quartz.CVPixelBufferGetBaseAddress(pb)
    buf = base.as_buffer(stride * h)
    m = np.frombuffer(buf, dtype=np.uint8).reshape(h, stride)[:, :w].copy()
    Quartz.CVPixelBufferUnlockBaseAddress(pb, 1)
    return m, (cg.width if hasattr(cg, "width") else Quartz.CGImageGetWidth(cg),
               Quartz.CGImageGetHeight(cg))


def main():
    if len(sys.argv) < 3:
        raise SystemExit("usage: matte.py in.jpg out.png")
    src, dst = sys.argv[1], sys.argv[2]
    feather = 2.0
    if "--feather" in sys.argv:
        feather = float(sys.argv[sys.argv.index("--feather") + 1])
    mask, (w, h) = person_mask(src)
    mi = Image.fromarray(mask, mode="L").resize((w, h), Image.LANCZOS)
    if feather > 0:
        mi = mi.filter(ImageFilter.GaussianBlur(feather))
    img = Image.open(src).convert("RGBA")
    if img.size != (w, h):
        img = img.resize((w, h), Image.LANCZOS)
    img.putalpha(mi)
    os.makedirs(os.path.dirname(os.path.abspath(dst)), exist_ok=True)
    img.save(dst)
    cov = (mask > 127).mean()
    print(f"ok {w}x{h} coverage={cov:.3f} -> {dst}")


if __name__ == "__main__":
    main()
