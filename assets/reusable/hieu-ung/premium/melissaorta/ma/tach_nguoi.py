"""Tách người khỏi ảnh bằng Vision của macOS (không cần Swift): ra PNG nền trong suốt, cùng cỡ.
UV_CACHE_DIR=/tmp/uvc uvx --with pyobjc-framework-Vision --with pyobjc-framework-Quartz --with pillow python tach_nguoi.py <vào> <ra.png>
"""
import sys

import Quartz
import Vision
from Foundation import NSURL
from PIL import Image, ImageFilter


def mat_na(tep):
    yc = Vision.VNGeneratePersonSegmentationRequest.alloc().initWithCompletionHandler_(None)
    yc.setQualityLevel_(Vision.VNGeneratePersonSegmentationRequestQualityLevelAccurate)
    yc.setOutputPixelFormat_(Quartz.kCVPixelFormatType_OneComponent8)
    xu_ly = Vision.VNImageRequestHandler.alloc().initWithURL_options_(NSURL.fileURLWithPath_(tep), None)
    dat, loi = xu_ly.performRequests_error_([yc], None)
    if not dat or not yc.results():
        sys.exit(f"Vision không tách được: {loi}")
    dem = yc.results()[0].pixelBuffer()
    anh = Quartz.CIImage.imageWithCVPixelBuffer_(dem)
    rong, cao = int(anh.extent().size.width), int(anh.extent().size.height)
    cg = Quartz.CIContext.context().createCGImage_fromRect_(anh, anh.extent())
    dong = Quartz.CGImageGetBytesPerRow(cg)
    buoc = Quartz.CGImageGetBitsPerPixel(cg) // 8
    du_lieu = bytes(Quartz.CGDataProviderCopyData(Quartz.CGImageGetDataProvider(cg)))
    return Image.frombytes("L", (rong, cao), b"".join(du_lieu[y * dong:y * dong + rong * buoc:buoc] for y in range(cao)))


def main(vao, ra):
    anh = Image.open(vao).convert("RGB")
    m = mat_na(vao).resize(anh.size, Image.LANCZOS)
    m = m.point(lambda v: max(0, min(255, int((v - 90) * 255 / 130))))  # thu mép: bỏ viền mờ của nền
    m = m.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(0.9))  # gọt 2 px viền sáng còn sót của nền
    anh.putalpha(m)
    anh.save(ra)


if __name__ == "__main__":
    main(*sys.argv[1:3])
