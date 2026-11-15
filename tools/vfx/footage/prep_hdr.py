#!/usr/bin/env python3
"""HDR -> SDR (bt709) cho bước PREP.

Nguồn HLG (arib-std-b67) / PQ (smpte2084) / primaries bt2020 thì đổi sang bt709 bằng
`avconvert` (AVFoundation của Apple, tone map của hệ điều hành). Nguồn SDR trả lại
đúng đường dẫn gốc, không đụng gì (đường F0 giữ nguyên).

Vì sao không dùng ffmpeg: bản Homebrew trên máy này không có zscale/libplacebo, và
filter `colorspace` không nhận `arib-std-b67` làm input -> chỉ còn cách coi HLG như
bt2020-10, cho ảnh sáng hơn và hơi bạc. Đường đó giữ làm dự phòng.

Sinh trong <job>/f1/prep/: src-sdr.mp4 (trung gian, xoá được), hdr.json, hdr-compare.jpg
"""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

HDR_TRC = {"arib-std-b67", "smpte2084"}
HDR_PRIM = {"bt2020"}
SRC_SDR = "src-sdr.mp4"
CMP_T = 0.35          # lấy khung so sánh ở 35% thời lượng


def _run(cmd):
    subprocess.run([str(c) for c in cmd], check=True, stdin=subprocess.DEVNULL,
                   stdout=subprocess.PIPE, stderr=subprocess.STDOUT)


def probe(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=width,height,pix_fmt,color_space,color_transfer,color_primaries,duration",
         "-show_entries", "format=duration", "-of", "json", str(path)])
    doc = json.loads(out.decode("utf-8", "replace"))
    st = (doc.get("streams") or [{}])[0]
    dur = st.get("duration") or doc.get("format", {}).get("duration") or 0
    return {"width": int(st.get("width") or 0), "height": int(st.get("height") or 0),
            "pix_fmt": st.get("pix_fmt"), "space": st.get("color_space"),
            "transfer": st.get("color_transfer"), "primaries": st.get("color_primaries"),
            "duration": round(float(dur), 3)}


def is_hdr(info):
    return info.get("transfer") in HDR_TRC or info.get("primaries") in HDR_PRIM


def sdr_filter():
    """Dự phòng: coi HLG/bt2020 như bt2020-10 rồi đổi ma trận + gamma về bt709."""
    return "colorspace=all=bt709:iall=bt2020:fast=0"


def _avconvert(src, dst, preset="PresetHighestQuality"):
    if not shutil.which("avconvert"):
        raise RuntimeError("không có avconvert")
    Path(dst).unlink(missing_ok=True)
    _run(["avconvert", "--source", src, "--output", dst, "--preset", preset])


def _ffmpeg_sdr(src, dst):
    Path(dst).unlink(missing_ok=True)
    _run(["ffmpeg", "-y", "-v", "error", "-i", src, "-map", "0:v:0", "-map", "0:a:0?",
          "-vf", sdr_filter(), "-c:v", "libx264", "-preset", "fast", "-crf", "15",
          "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709",
          "-colorspace", "bt709", "-c:a", "aac", "-b:a", "192k",
          "-movflags", "+faststart", dst])


def make_sdr(src, dst, method="auto"):
    info0 = probe(src)
    todo = ["avconvert", "ffmpeg"] if method in ("auto", "") else [method]
    errs = []
    for m in todo:
        try:
            (_avconvert if m == "avconvert" else _ffmpeg_sdr)(src, dst)
            got = probe(dst)
            if got["transfer"] != "bt709":
                raise RuntimeError("transfer=%s" % got["transfer"])
            if abs(got["duration"] - info0["duration"]) > 0.6:
                raise RuntimeError("lệch thời lượng %.2fs" % (got["duration"] - info0["duration"]))
        except (RuntimeError, subprocess.CalledProcessError) as e:
            errs.append("%s: %s" % (m, str(e).splitlines()[-1][:120]))
            Path(dst).unlink(missing_ok=True)
            continue
        return {"hdr": True, "method": m, "src": str(src), "sdr": str(dst),
                "size_in": src.stat().st_size, "errors": errs,
                "before": {k: info0[k] for k in ("width", "height", "pix_fmt",
                                                 "transfer", "primaries")},
                "after": {k: got[k] for k in ("width", "height", "pix_fmt",
                                              "transfer", "primaries")},
                "duration": got["duration"]}
    raise SystemExit("không đổi được HDR sang SDR: %s" % "; ".join(errs))


def _frame(path, t, out, vf=None, w=540, h=960):
    cmd = ["ffmpeg", "-y", "-v", "error", "-ss", "%.3f" % t, "-i", str(path),
           "-frames:v", "1", "-vf",
           (("%s," % vf) if vf else "") + "scale=%d:%d" % (w, h), "-q:v", "3", str(out)]
    _run(cmd)


def write_compare(src, prep, hdr, t=None):
    """Ảnh 3 ô: nguồn HLG giải mã thẳng | ffmpeg colorspace | cách đã chọn."""
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        return None
    prep = Path(prep)
    t = round(float(t if t is not None else hdr["duration"] * CMP_T), 2)
    tmp = prep / "tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    panels = [
        (src, None, "① nguồn HLG giải mã thẳng (sai màu)"),
        (src, sdr_filter(), "② ffmpeg colorspace (dự phòng)"),
        (hdr["sdr"], None, "③ avconvert (%s)" % ("đã chọn" if hdr["method"] == "avconvert"
                                                 else "dự phòng")),
    ]
    font_path = "/System/Library/Fonts/Supplemental/Arial Unicode.ttf"
    try:
        font = ImageFont.truetype(font_path, 24)
    except OSError:
        font = ImageFont.load_default()
    imgs = []
    for i, (p, vf, label) in enumerate(panels):
        f = tmp / ("cmp-%d.jpg" % i)
        _frame(p, t, f, vf)
        im = Image.open(f).convert("RGB")
        strip = Image.new("RGB", (im.width, 40), (16, 16, 16))
        ImageDraw.Draw(strip).text((10, 8), label, font=font, fill=(240, 240, 240))
        canvas = Image.new("RGB", (im.width, im.height + 40))
        canvas.paste(im, (0, 0))
        canvas.paste(strip, (0, im.height))
        imgs.append(canvas)
    total_w = sum(i.width for i in imgs)
    out = Image.new("RGB", (total_w, imgs[0].height), (0, 0, 0))
    x = 0
    for im in imgs:
        out.paste(im, (x, 0))
        x += im.width
    dst = prep / "hdr-compare.jpg"
    out.save(dst, quality=88)
    return dst


def read_json(p, default=None):
    try:
        return json.load(open(p, encoding="utf-8"))
    except (OSError, ValueError):
        return default


def ensure_sdr(src, prep):
    """Trả (đường_dẫn_nguồn_dùng_để_cắt, thông_tin_hdr). SDR thì không đổi gì."""
    src = Path(src)
    info = probe(src)
    if not is_hdr(info):
        return src, {"hdr": False, "src": str(src), "transfer": info.get("transfer")}
    prep = Path(prep)
    prep.mkdir(parents=True, exist_ok=True)
    dst = prep / SRC_SDR
    cache = read_json(prep / "hdr.json", {}) or {}
    if dst.exists() and cache.get("src") == str(src) and cache.get("size_in") == src.stat().st_size:
        return dst, cache
    hdr = make_sdr(src, dst, os.environ.get("PREP_HDR_METHOD", "auto"))
    hdr["compare"] = str(write_compare(src, prep, hdr) or "")
    (prep / "hdr.json").write_text(json.dumps(hdr, ensure_ascii=False, indent=1),
                                   encoding="utf-8")
    print("hdr: %s -> bt709 bằng %s, %.2fs" % (info.get("transfer"), hdr["method"],
                                               hdr["duration"]), flush=True)
    return dst, hdr


def main():
    if len(sys.argv) < 3:
        raise SystemExit("dùng: prep_hdr.py <video> <prep_dir>")
    src, prep = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
    path, hdr = ensure_sdr(src, prep)
    print(json.dumps({"use": str(path), "hdr": hdr}, ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
