#!/usr/bin/env python3
"""Bộ phụ kiện cho hiệu ứng bản tin: OCR Apple Vision, đổi toạ độ ảnh→thẻ,
thanh tiến trình, quầng sáng, logo SoKinL. Không vẽ toàn cảnh (việc của fx_news).
"""
import re

from PIL import Image, ImageDraw, ImageFilter

from lib_brand import WS, clamp, rgba

_cache = {}
CNT_MIN = 0.45          # tâm dòng lệch quá 45% chiều cao chữ thì sang dòng mới


def _norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


_CONF = str.maketrans({"l": "i", "1": "i", "|": "i", "0": "o"})
def _eq(a, b):
    """So từ chịu lỗi OCR hay nhầm: I/l/1, O/0."""
    return a == b or a.translate(_CONF) == b.translate(_CONF)


def ocr(path):
    """OCR Apple Vision trên ảnh GỐC: trả [{text, box:[x0,y0,x1,y1]}] pixel, thứ tự đọc."""
    key = str(path)
    if key in _cache:
        return _cache[key]
    import Quartz
    import Vision
    from PIL import Image as _Im
    p = str(path).encode()
    url = Quartz.CFURLCreateFromFileSystemRepresentation(None, p, len(p), False)
    cg = Quartz.CGImageSourceCreateImageAtIndex(Quartz.CGImageSourceCreateWithURL(url, None), 0, None)
    req = Vision.VNRecognizeTextRequest.alloc().init()
    req.setRecognitionLevel_(0)          # 0 = accurate
    req.setUsesLanguageCorrection_(True)
    req.setRecognitionLanguages_(["en-US"])
    Vision.VNImageRequestHandler.alloc().initWithCGImage_options_(cg, {}).performRequests_error_([req], None)
    iw, ih = _Im.open(str(path)).size
    words = []
    for ob in req.results() or []:
        cand = ob.topCandidates_(1)
        if not cand:
            continue
        s, pos = str(cand[0].string()), 0
        for wd in s.split():
            i = s.find(wd, pos)
            if i < 0:
                continue
            pos = i + len(wd)
            res = cand[0].boundingBoxForRange_error_((i, len(wd)), None)
            o2 = res[0] if isinstance(res, tuple) else res
            if o2 is None:
                continue
            bb = o2.boundingBox()
            x, y = bb.origin.x * iw, (1 - bb.origin.y - bb.size.height) * ih
            w, h = bb.size.width * iw, bb.size.height * ih
            words.append({"text": wd, "box": [x, y, x + w, y + h]})
    words.sort(key=lambda w: (round((w["box"][1] + w["box"][3]) / 2.0 / (ih * 0.02)), w["box"][0]))
    _cache[key] = words
    return words


def _lines(words):
    """Xếp từ thành dòng theo tâm y, mỗi dòng sắp trái→phải; trả [(dòng, [từ])] trên→dưới."""
    rows = []
    for w in sorted(words, key=lambda q: (q["box"][1] + q["box"][3]) / 2.0):
        yc = (w["box"][1] + w["box"][3]) / 2.0
        h = max(1.0, w["box"][3] - w["box"][1])
        if rows and abs(yc - rows[-1][1]) <= max(6.0, 0.45 * max(h, rows[-1][2])):
            rows[-1][0].append(w)
            rows[-1][1] = (rows[-1][1] * len(rows[-1][0]) + yc) / (len(rows[-1][0]) + 1)
            rows[-1][2] = max(h, rows[-1][2])
        else:
            rows.append([[w], yc, h])
    return [sorted(r[0], key=lambda q: q["box"][0]) for r in rows]


def _bands(boxes):
    """Gộp box của các từ cùng một dòng thành dải ngang (x0,y0,x1,y1)."""
    out = []
    for b in sorted(boxes, key=lambda q: q[1]):
        yc, hb = (b[1] + b[3]) / 2.0, max(1.0, b[3] - b[1])
        if out and abs(yc - out[-1][4]) < hb * CNT_MIN:
            q = out[-1]
            q[0], q[1] = min(q[0], b[0]), min(q[1], b[1])
            q[2], q[3] = max(q[2], b[2]), max(q[3], b[3])
            q[4] = (q[1] + q[3]) / 2.0
        else:
            out.append([b[0], b[1], b[2], b[3], yc])
    return [[q[0], q[1], q[2], q[3]] for q in out]


def find_phrase(words, phrase):
    """Dò cụm từ trên kết quả OCR (bỏ dấu câu), trả dải box từng dòng; [] nếu không thấy.

    Đi theo thứ tự đọc: từ sau phải nằm ở dòng dưới, hoặc cùng dòng và bên phải từ
    trước; nhờ vậy cụm từ trải 2–3 dòng vẫn khớp đúng chỗ trên ảnh chụp bài báo.
    """
    want = [_norm(w) for w in re.sub(r"[-/]", " ", phrase).split()]
    want = [w for w in want if w]
    if not want:
        return []
    toks = [(li, _norm(w["text"]), w["box"]) for li, ln in enumerate(_lines(words))
            for w in ln]
    for s in range(len(toks)):
        if not _eq(toks[s][1], want[0]):
            continue
        hit, li, x = [toks[s][2]], toks[s][0], toks[s][2][2]
        for j in range(1, len(want)):
            nxt = None
            for k in range(s + 1, len(toks)):
                if not _eq(toks[k][1], want[j]):
                    continue
                if toks[k][0] > li or (toks[k][0] == li and toks[k][2][0] >= x - 2):
                    nxt = k
                    break
            if nxt is None:
                hit = None
                break
            hit.append(toks[nxt][2])
            li, x = toks[nxt][0], toks[nxt][2][2]
        if hit:
            return _bands(hit)
    return []


def fit(size, box, zoom=1.0, bias=0.5, pan=(0.0, 0.0)):
    """Hệ số phóng + gốc cắt kiểu cover (phủ kín, không méo) cho ảnh `size` vào `box`."""
    iw, ih = size
    k = max(box[2] / float(iw), box[3] / float(ih)) * zoom
    return k, (iw * k - box[2]) / 2.0 + pan[0], (ih * k - box[3]) * bias + pan[1]


def mapbox(box, k, ox, oy):
    """Đổi box trên ảnh gốc sang toạ độ khung hiển thị theo cùng phép cover."""
    return [box[0] * k - ox, box[1] * k - oy, box[2] * k - ox, box[3] * k - oy]


def content(src, cw, ch, zoom=1.0, bias=0.5, pan=(0.0, 0.0), radius=36, mode="cover"):
    """Nhét ảnh vào thẻ cw×ch: cover = phủ kín, contain = vừa khung (nền trắng).

    Trả (layer RGBA, k, ox, oy) để `mapbox` đổi toạ độ ảnh gốc sang thẻ.
    """
    if mode == "contain":
        k = min(cw / float(src.width), ch / float(src.height)) * zoom
        nw, nh = max(2, int(round(src.width * k))), max(2, int(round(src.height * k)))
        px, py = (cw - nw) / 2.0 + pan[0], (ch - nh) / 2.0 + pan[1] * 0.5
        lay = Image.new("RGBA", (cw, ch), (255, 255, 255, 255))
        lay.alpha_composite(src.convert("RGBA").resize((nw, nh), Image.LANCZOS),
                            (int(px), int(py)))
        m = Image.new("L", (cw, ch), 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, cw - 1, ch - 1], radius=radius, fill=255)
        lay.putalpha(m)
        return lay, k, -px, -py
    k, ox, oy = fit(src.size, (0, 0, cw, ch), zoom, bias, pan)
    nw, nh = max(cw, int(round(src.width * k))), max(ch, int(round(src.height * k)))
    big = src.convert("RGBA").resize((nw, nh), Image.LANCZOS)
    lay = big.crop((int(round(ox)), int(round(oy)), int(round(ox)) + cw,
                    int(round(oy)) + ch))
    m = Image.new("L", (cw, ch), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, cw - 1, ch - 1], radius=radius, fill=255)
    lay.putalpha(m)
    return lay, k, ox, oy


def progress(lay, x, y, w, p, h=8, track=None, color=None):
    """Thanh tiến trình mảnh: nền xám, phần đã chạy xanh SoKinL, đầu có chấm spark."""
    p = clamp(p)
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([x, y, x + w, y + h], radius=h // 2, fill=track or rgba("light"))
    if p > 0:
        cx = x + max(h, int(w * p))
        d.rounded_rectangle([x, y, cx, y + h], radius=h // 2, fill=color or rgba("blue"))
        d.ellipse([cx - h, y - h // 2, cx + h, y + h + h // 2], fill=rgba("spark"))


def glow(w, h, color="sky", alpha=90, blur=60):
    """Quầng sáng tròn mềm; chừa lề ≥ 1,5 lần blur để mép không bị cắt thành vệt thẳng."""
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    p = int(blur * 1.5)
    ImageDraw.Draw(lay).ellipse([p, p, w - 1 - p, h - 1 - p], fill=rgba(color, alpha))
    return lay.filter(ImageFilter.GaussianBlur(blur))


def logo(w=620, white=True):
    """Logo SoKinL (mặc định bản đầy đủ) thu về rộng `w` px, giữ trong suốt."""
    key = ("logo", w, white)
    if key not in _cache:
        f = "logo-full.png" if w > 300 else ("logo-icon-white.png" if white else "logo-icon.png")
        im = Image.open(WS / "brand/sokinl" / f).convert("RGBA")
        _cache[key] = im.resize((int(w), max(2, int(round(w * im.height / float(im.width))))),
                                Image.LANCZOS)
    return _cache[key]
