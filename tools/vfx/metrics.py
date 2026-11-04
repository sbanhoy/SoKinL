#!/usr/bin/env python3
"""Đo các tiêu chí khách quan thay cho chấm bằng mắt: người có bị chỉnh, graphic có đè mặt, viền dày bao nhiêu."""
import json
import numpy as np
import Quartz, Vision
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
DEMO, OUT = ROOT / "tmp/demo", ROOT / "out/vfx-demo"
W, H = 1080, 1920


def face_box(p):
    url = Quartz.CFURLCreateFromFileSystemRepresentation(None, str(p).encode(), len(str(p)), False)
    cg = Quartz.CGImageSourceCreateImageAtIndex(Quartz.CGImageSourceCreateWithURL(url, None), 0, None)
    h = Vision.VNImageRequestHandler.alloc().initWithCGImage_options_(cg, {})
    r = Vision.VNDetectFaceRectanglesRequest.alloc().initWithCompletionHandler_(None)
    h.performRequests_error_([r], None)
    bb = r.results()[0].boundingBox()
    return (int(bb.origin.x * W), int((1 - bb.origin.y - bb.size.height) * H),
            int(bb.size.width * W), int(bb.size.height * H))


def arr(p):
    return np.asarray(Image.open(p).convert("RGB"), dtype=np.float32)


def main():
    base = arr(DEMO / "base.jpg")
    base_img = Image.open(DEMO / "base.jpg").convert("RGB")
    mask_img = Image.open(DEMO / "cut.png").getchannel("A")
    mask = np.asarray(mask_img)
    fx, fy, fw, fh = face_box(DEMO / "base.jpg")
    res = {"face_box": [fx, fy, fw, fh]}

    ef = Image.new("L", (W, H), 0)
    ef.paste(mask_img.filter(ImageFilter.MinFilter(25)))
    core = np.asarray(ef) > 200

    for k in (1, 3, 5):
        r = arr(OUT / f"e{k}.png")
        d = np.abs(r - base).mean(axis=2)
        core_head = core.copy(); core_head[1300:] = False
        res[f"e{k}"] = {
            "lech_dau_than_trung_binh": round(float(d[core_head].mean()), 2),
            "lech_dau_than_p99": round(float(np.percentile(d[core_head], 99)), 2),
            "pixel_doi_dau_than_pct": round(float((d[core_head] > 8).mean() * 100), 2),
        }
        back = np.asarray(Image.open(DEMO / f"b{k}.png").getchannel("A")) > 10
        face = np.zeros((H, W), bool)
        face[fy:fy + fh, fx:fx + fw] = True
        res[f"e{k}"]["graphic_de_mat_px"] = int((back & face).sum())
        res[f"e{k}"]["graphic_tren_mat_pct"] = round(float((back & face).sum() / max(1, back.sum()) * 100), 2)

    # viền trắng e3: đo bề dày vòng trắng ngoài thân
    r3 = arr(OUT / "e3.png")
    mask_hard = (np.asarray(Image.open(DEMO / "cut.png").getchannel("A")) > 128)
    widths = []
    for y in range(950, 1450, 25):
        row = r3[y]
        white = (row.min(axis=1) > 232)
        xs = np.where(mask_hard[y])[0]
        if not len(xs):
            continue
        for edge, step in ((xs.max() + 1, 1), (xs.min() - 1, -1)):
            cnt = sum(1 for x in range(edge, min(W, max(0, edge + 30 * step)), step) if white[x])
            if cnt:
                widths.append(cnt)
                break
    res["e3_vien_trang_px"] = {"trung_vi": int(np.median(widths)) if widths else 0,
                               "min": int(min(widths)) if widths else 0,
                               "max": int(max(widths)) if widths else 0}

    # kính: độ mờ (giảm chi tiết) và độ đậm
    def sharp(a):
        g = a.mean(axis=2)
        return float(np.abs(np.diff(g, axis=0)).mean() + np.abs(np.diff(g, axis=1)).mean())
    box = (60, 900, 1020, 1400)
    y0, y1, x0, x1 = box[1], box[3], box[0], box[2]
    g2 = arr(OUT / "e2.png")
    res["e2"] = {
        "chi_tiet_truoc": round(sharp(base[y0:y1, x0:x1]), 2),
        "chi_tiet_sau": round(sharp(g2[y0:y1, x0:x1]), 2),
        "do_sang_truoc": round(float(base[y0:y1, x0:x1].mean()), 1),
        "do_sang_sau": round(float(g2[y0:y1, x0:x1].mean()), 1),
    }
    res["e2"]["do_net_con_lai_pct"] = round(res["e2"]["chi_tiet_sau"] / max(1e-6, res["e2"]["chi_tiet_truoc"]) * 100, 1)

    (OUT / "metrics.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
    print(json.dumps(res, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
