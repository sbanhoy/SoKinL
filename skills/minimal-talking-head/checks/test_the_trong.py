# -*- coding: utf-8 -*-
"""Ca thử Q35 thẻ trống (chạy: ~/mth-env/venv/bin/python checks/test_the_trong.py). Có ca PHẢI bắt và ca KHÔNG được bắt."""
import os
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import the_trong as T  # noqa: E402

FPS, BUOC = 30, 3


def khung(the=(100, 880, 880, 560), chu=False, vach=False, nen=232, mau=212):
    g = np.full((1920, 1080), nen, np.uint8)
    if the:
        x, y, w, h = the
        g[y:y + h, x:x + w] = mau
        if chu:
            cv2.putText(g, "30 trieu", (x + 80, y + h // 2), cv2.FONT_HERSHEY_SIMPLEX, 4, 0, 12)
        if vach:
            g[y + h - 120:y + h - 117, 480:600] = 120
    return g


def canh(*doan):
    """doan = (số giây, tham số khung) nối tiếp nhau."""
    ds = [khung(**kw) for giay, kw in doan for _ in range(round(giay * FPS / BUOC))]
    return T.doan_trong([(i * BUOC, g) for i, g in enumerate(ds)], FPS, BUOC)


A, B = (100, 300, 880, 560), (100, 1000, 880, 560)
CA = [
    ("thẻ trống 2 giây", 1, lambda: canh((2, {}))),
    ("thẻ chỉ có vạch mảnh vẫn là trống", 1, lambda: canh((2, dict(vach=True)))),
    ("trống 1 giây rồi chữ mới vào", 1, lambda: canh((1, {}), (1, dict(chu=True)))),
    ("chữ ra, thẻ trống ở cuối cảnh", 1, lambda: canh((1, dict(chu=True)), (1, {}))),
    ("thẻ sáng trên nền tối", 1, lambda: canh((1, dict(nen=20, mau=60)))),
    ("trống 0,5 giây rồi có chữ", 0, lambda: canh((0.5, {}), (1, dict(chu=True)))),
    ("thẻ có chữ ngay", 0, lambda: canh((2, dict(chu=True)))),
    ("không có thẻ", 0, lambda: canh((2, dict(the=None)))),
    ("nhãn nhỏ không phải thẻ", 0, lambda: canh((2, dict(the=(400, 900, 250, 90))))),
    ("hai thẻ khác chỗ, mỗi thẻ trống 0,5 giây", 0, lambda: canh((0.5, dict(the=A)), (0.5, dict(the=B)))),
]

hong = 0
for ten, can, chay in CA:
    ra = chay()
    dat = len(ra) == can
    hong += not dat
    print("%s %s | cần %d, ra %d" % ("ĐẠT" if dat else "HỎNG", ten, can, len(ra)))
print("TỔNG %d/%d" % (len(CA) - hong, len(CA)))
sys.exit(1 if hong else 0)
