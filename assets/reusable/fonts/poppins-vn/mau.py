"""Bảng mẫu để soi mắt: python mau.py <ra.png> <ttf>..."""
import sys

from PIL import Image, ImageDraw, ImageFont

DONG = ["ảạằắẳẵặầấẩẫậẻẽẹềếểễệỉĩị", "ỏọồốổỗộơờớởỡợủũụưừứửữự", "ỷỹỵýđ₫ẢẠẰẮẲẴẶẦẤẨẪẬỂỄỆ", "ỈỊỎỌỒỐỔỖỘƠỜỚỞỠỢỦỤƯỪỨỬỮỰỶỴ", "Người Việt hiểu những điều thật", "giá chưa tới 3 tỷ, ối ấi ới ốt ất"]
ra, tep = sys.argv[1], sys.argv[2:]
CO, CAO = 96, 172
anh = Image.new("RGB", (1900, CAO * len(DONG) * len(tep) + 20), "white")
but = ImageDraw.Draw(anh)
for i, t in enumerate(tep):
    f = ImageFont.truetype(t, CO)
    for k, d in enumerate(DONG):
        but.text((24, 24 + CAO * (i * len(DONG) + k)), d, font=f, fill="black")
anh.save(ra)
