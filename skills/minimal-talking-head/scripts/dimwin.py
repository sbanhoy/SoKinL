# -*- coding: utf-8 -*-
"""26/11 (v5) - Ha sang cua kinh lanh sau lung de MAT la vung sang nhat (Rule Book Q32). Dung boi p1e_preprocess.py.
m = lanh(B-R) x sang(Y) -> loc co huong dan (guided filter, kenh dan Y: giu mep dau/toc nen khong quang, giu tuong phan o kinh nen khong bet)
  -> chan da (B-R am) + chan trong bau mat + chan phan duoi (ao, mic, ban) o canh trung/Chris -> RGB *= 1 - k*m.
k co dinh theo GOC MAY (khong nhap nhay giua khung). O kinh chay sang (Y > 200..225) trang am (B-R toi -11): nguong lanh ha theo do sang,
vi da that o day khong sang qua ~205. Anh vao/ra: uint8 HxWx3 thu tu RGB."""
import cv2
import numpy as np

DIM_WINDOW = False
COLD = (-8.0, 12.0)       # B-R: 0 -> 1
BRIGHT = (105.0, 165.0)   # Y: 0 -> 1
GUARD = (-12.0, -4.0)     # B-R <= -12 (da, go, den vang): khong dung
HOT = (200.0, 225.0, 16.0)  # Y cang chay thi cong them toi 16 vao B-R (o kinh trang am)
GF_R, GF_EPS = 12, 0.012  # ban kinh (tren anh 1/2) va do tron cua guided filter
K = {"chris": 0.21, "trung": 0.26, "can": 0.23}   # nho nhat de kinh p99 <= da p95 o >= 90 % khung mau (do 26/11 tren cutplan v4)
_LUM = np.float32([[0.2126, 0.7152, 0.0722]])
_GRID = {}


def sst(x, lo, hi):
    t = np.clip((x - lo) * (1.0 / (hi - lo)), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def luma(f):
    return cv2.transform(f, _LUM)


def group(nose_x_src, face_w_src):
    """goc may theo toa do NGUON 3840: Chris (nua trai) / Huberman can (mat rong > 600) / Huberman trung."""
    if nose_x_src < 1700:
        return "chris"
    return "can" if face_w_src > 600 else "trung"


def mask(img, face=None, fade=None):
    """face = (cx, cy, ax, ay) bau mat tren khung anh (px) hoac None; fade = (y0, y1): mo dan ve 0 tu y0 xuong y1 hoac None.
    Tra ve m float32 0..1 cung co anh."""
    h, w = img.shape[:2]
    s = cv2.resize(img, (w // 2, h // 2), interpolation=cv2.INTER_AREA).astype(np.float32)
    if (h, w) not in _GRID:
        yy, xx = np.mgrid[0:h // 2, 0:w // 2].astype(np.float32)
        _GRID[(h, w)] = (yy, xx)
    yy, xx = _GRID[(h, w)]
    Ys = luma(s)
    br = cv2.GaussianBlur(s[..., 2] - s[..., 0], (0, 0), 1.2) + HOT[2] * sst(Ys, HOT[0], HOT[1])
    p = sst(br, *COLD) * sst(Ys, *BRIGHT)
    g = sst(br, *GUARD)
    if face is not None:
        cx, cy, ax, ay = [v / 2 for v in face]
        g = g * sst(np.sqrt(((xx - cx) / ax) ** 2 + ((yy - cy) / ay) ** 2), 0.86, 1.0)
    I = Ys * (1 / 255.0)
    p = p * g

    def box(a):
        return cv2.boxFilter(a, -1, (2 * GF_R + 1, 2 * GF_R + 1), borderType=cv2.BORDER_REFLECT)
    # lap p vao vung da sat kinh (trung binh cua phan kinh quanh do) -> m khong hut dan khi toi sat tai/ma (khong quang sang);
    # chan da g no them 2 px (anh 1/2: 3x3) -> pixel chuyen tiep kinh-da cung ha, khong con vien sang manh quanh tai
    p = p + (1.0 - g) * box(p) / (box(g) + 1e-3)
    g = cv2.GaussianBlur(cv2.dilate(g, np.ones((3, 3), np.uint8)), (0, 0), 0.6)
    if fade is not None:
        g = g * (1.0 - sst(yy, fade[0] / 2, fade[1] / 2))
    mi, mp = box(I), box(p)
    a = (box(I * p) - mi * mp) / (box(I * I) - mi * mi + GF_EPS)
    b = mp - a * mi
    a, b, g = [cv2.resize(v, (w, h), interpolation=cv2.INTER_LINEAR) for v in (box(a), box(b), g)]
    Yf = luma(img.astype(np.float32)) * (1 / 255.0)
    return np.clip(a * Yf + b, 0.0, 1.0) * g


def apply(img, k, m):
    if k <= 0:
        return img
    q = 1.0 - k * m
    return cv2.multiply(img.astype(np.float32), cv2.merge([q, q, q]).astype(np.float32), dtype=cv2.CV_8U)


def geom(rec, box_src):
    """rec = ban ghi face_track (toa do ra); box_src = hop mat NGUON -> (face, fade, nhom) cho mask()."""
    S = rec["scale"]
    x0, x1 = (box_src[0] - rec["cx"]) * S + 540, (box_src[2] - rec["cx"]) * S + 540
    h = rec["chin_y"] - rec["top_y"]
    nose_src = (rec["nose"][0] - 540) / S + rec["cx"]
    gr = group(nose_src, box_src[2] - box_src[0])
    face = ((x0 + x1) / 2, (rec["top_y"] + rec["chin_y"]) / 2, 0.5 * (x1 - x0), 0.52 * h)
    fade = None if gr == "can" else (rec["chin_y"] + 0.65 * h, rec["chin_y"] + 1.1 * h)
    return face, fade, gr


def measure(img, rec, box_src):
    """(da p95, cua kinh p99) do sang Y' cua khung: cung cach qa12_v4/q32_so_tacgia.md (da = tran + ma tren mui, bo mat/rau; kinh = tren cam,
    ngoai bau mat, B >= R - 4, Y >= 110). Tra None neu kinh < 500 px."""
    face, _, _ = geom(rec, box_src)
    s = img[:, :].astype(np.float32)
    H, W = s.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    Y, BR = luma(s), s[..., 2] - s[..., 0]
    w, h, ey, ny = 2 * face[2], rec["chin_y"] - rec["top_y"], rec["eye_y"], rec["nose"][1]
    x0, x1 = face[0] - w / 2, face[0] + w / 2
    skin = (xx > x0 + .12 * w) & (xx < x1 - .12 * w) & (BR < -8) & (Y > 40) & (
        ((yy > rec["top_y"]) & (yy < ey - .10 * h)) | ((yy > ey + .08 * h) & (yy < ny + .06 * h)))
    ell = ((xx - face[0]) / (.56 * w)) ** 2 + ((yy - face[1]) / (.62 * h)) ** 2 < 1
    win = (yy < rec["chin_y"]) & ~ell & (BR > -4) & (Y >= 110)
    if skin.sum() < 500 or win.sum() < 500:
        return None
    return float(np.percentile(Y[skin], 95)), float(np.percentile(Y[win], 99)), skin, win, Y

