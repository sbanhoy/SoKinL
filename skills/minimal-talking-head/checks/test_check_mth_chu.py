# -*- coding: utf-8 -*-
"""Ca thử C1 (chạy: python checks/test_check_mth_chu.py). Vẽ chữ Urbanist biết trước độ đậm, nén nhẹ như video.
1) câu có dấu phải ra gần bằng câu không dấu cùng độ đậm (±18 %, vì câu nhiều chữ cao h, k, t kéo chữ x lên); 2) nét 600 vẫn phải vượt ngưỡng 0,13 (bộ kiểm không bị nới)."""
import importlib.util
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location("chu", os.path.join(D, "check-mth-chu.py"))
chu = importlib.util.module_from_spec(sp)
sp.loader.exec_module(chu)
FONT = os.path.join(D, "..", "remotion", "public", "fonts", "Urbanist-wght.ttf")


def ti_le(cau, co, dam):
    f = ImageFont.truetype(FONT, co)
    f.set_variation_by_axes([dam])
    im = Image.new("L", (co * 18, co * 2), 60)
    ImageDraw.Draw(im).text((co * .3, co * .3), cau, font=f, fill=235)
    g = cv2.imdecode(cv2.imencode(".jpg", np.array(im), [1, 88])[1], 0).astype(np.float32)
    net, xh, _ = chu.net_va_rong(g)
    return net / xh


loi = 0
for co in (42, 52, 70, 110):
    for dam in (300, 400, 600):
        chuan = ti_le("sao ma nhanh qua", co, dam)
        for cau in ("chỉ vì ít điều kiện gì đó", "nói ít thì khỏi lỗi", "một hai ba", "một ngày bán hàng"):
            r = ti_le(cau, co, dam)
            dat = abs(r - chuan) <= 0.18 * chuan and (dam != 600 or r > 0.13)
            loi += not dat
            if not dat:
                print(f"FAIL {co}px nét {dam} «{cau}» {r:.3f}, chuẩn {chuan:.3f}")
print("TỔNG", "ĐẠT" if not loi else f"TRƯỢT {loi}")
sys.exit(bool(loi))
