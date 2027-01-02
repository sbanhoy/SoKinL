# -*- coding: utf-8 -*-
"""Dò THẺ TRỐNG trên khung hình (mục Q35 của check-mth-p3.py, 02/01/2027).

Thẻ trống = một khung chữ nhật phẳng, rộng, đứng trên màn hình mà bên trong chưa có gì (hoặc chỉ có một vạch mảnh).
Gốc lỗi: Kin 1 v6, cảnh s13, s17, s37: thẻ xám đứng 1-2 giây chờ lời nói tới chữ. Thẻ không khai trong
manifest.graphics nên phải dò trên hình. Giới hạn: thẻ chỉ lệch nền vài mức sáng (Kin 3 s06) thì không thấy. Ngưỡng "có vật" và 0,6 s lấy từ K1 của check-mth-fst.py (luật 14b).
"""
import cv2
import numpy as np

RONG_MIN, CAO_MIN = 0.30, 0.07   # phần khung hình: nhỏ hơn thì là nhãn, viên thuốc, không phải thẻ
RONG_MAX, CAO_MAX = 0.97, 0.90   # lớn hơn thì là nền cả khung
DAY_MIN = 0.90                   # diện tích đường bao / hộp: thẻ bo góc vẫn trên 0,95
VAT_MIN = 0.004                  # mật độ nét tối thiểu để coi là có vật (như K1)
TRONG_MAX_S = 0.6


def mat_do_net(xam):
    """Tỉ lệ điểm ảnh có nét rõ, đo ở nửa độ phân giải."""
    nho = cv2.resize(xam, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
    do_doc = cv2.magnitude(cv2.Sobel(nho, cv2.CV_32F, 1, 0), cv2.Sobel(nho, cv2.CV_32F, 0, 1))
    return float((do_doc > 60).mean())


def tim_the(xam):
    """Các hộp (x, y, w, h) của thẻ chữ nhật trong một khung xám."""
    cao, rong = xam.shape
    nho = cv2.GaussianBlur(cv2.resize(xam, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA), (3, 3), 0)
    vien = cv2.dilate(cv2.Canny(nho, 12, 30), np.ones((3, 3), np.uint8))
    bao, _ = cv2.findContours(vien, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    the = []
    for b in bao:
        x, y, w, h = (2 * v for v in cv2.boundingRect(b))
        if not (RONG_MIN * rong <= w <= RONG_MAX * rong and CAO_MIN * cao <= h <= CAO_MAX * cao):
            continue
        if 4 * cv2.contourArea(b) < DAY_MIN * w * h or any(trung((x, y, w, h), t) for t in the):
            continue
        the.append((x, y, w, h))
    return the


def trung(a, b):
    """Hai hộp có phải cùng một thẻ không (chồng nhau từ 80 %)."""
    ngang = min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0])
    doc = min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1])
    if ngang <= 0 or doc <= 0:
        return False
    chung = ngang * doc
    return chung / (a[2] * a[3] + b[2] * b[3] - chung) >= 0.8


def la_trong(xam, hop):
    x, y, w, h = hop
    mx, my = max(8, int(w * 0.06)), max(8, int(h * 0.06))
    return mat_do_net(xam[y + my:y + h - my, x + mx:x + w - mx]) < VAT_MIN


def doan_trong(khung, fps, buoc):
    """khung = [(chỉ số, ảnh xám)] của MỘT cảnh, cách nhau `buoc` khung.
    Trả [{hop, tu, giay}]: các thẻ trống liền nhau quá TRONG_MAX_S."""
    dang, xong = [], []
    for i, xam in khung:
        con = []
        for hop in (t for t in tim_the(xam) if la_trong(xam, t)):
            cu = next((d for d in dang if trung(d["hop"], hop)), None)
            if cu:
                dang = [d for d in dang if d is not cu]
            con.append({"hop": hop, "tu": cu["tu"] if cu else i, "den": i})
        xong += dang
        dang = con
    ra = [{"hop": d["hop"], "tu": d["tu"], "giay": (d["den"] - d["tu"] + buoc) / fps} for d in xong + dang]
    return sorted((d for d in ra if d["giay"] > TRONG_MAX_S + 1e-6), key=lambda d: d["tu"])


def quet(video, canh, fps, buoc=3):
    """canh = [(mã cảnh, khung đầu, khung cuối + 1)]. Đọc video một lượt, trả ({mã: [thẻ trống]}, {mã: số khung đã đọc})."""
    o_dau = {f: ma for ma, dau, cuoi in canh for f in range(dau, cuoi, buoc)}
    khung = {ma: [] for ma, _, _ in canh}
    if not o_dau:
        return {}, {}
    cap = cv2.VideoCapture(video)
    for i in range(max(o_dau) + 1):
        if not cap.grab():
            break
        if i in o_dau:
            ok, hinh = cap.retrieve()
            if ok:
                khung[o_dau[i]].append((i, cv2.cvtColor(hinh, cv2.COLOR_BGR2GRAY)))
    cap.release()
    return {ma: doan_trong(ds, fps, buoc) for ma, ds in khung.items()}, {ma: len(ds) for ma, ds in khung.items()}
