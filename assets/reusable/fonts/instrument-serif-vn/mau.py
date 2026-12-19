import sys
from PIL import Image, ImageDraw, ImageFont
font, out = sys.argv[1], sys.argv[2]
lines=["ả ạ ằ ắ ẳ ẵ ặ ầ ấ ẩ ẫ ậ ẻ ẽ ẹ ề ế ể ễ ệ","ỉ ĩ ị ỏ ọ ồ ố ổ ỗ ộ ơ ờ ớ ở ỡ ợ","ủ ũ ụ ư ừ ứ ử ữ ự ỷ ỹ ỵ đ","Ả Ạ Ằ Ắ Ẳ Ẵ Ặ Ầ Ấ Ẩ Ẫ Ậ Ể Ễ Ệ Ố Ộ Ợ Ừ Ự Ỹ",
"Người Việt hiểu những điều thật sự","Cuộc sống trước mắt vượt qua nỗi sợ","Thuế quá hạn, chưa nộp đủ: bị hoãn xuất cảnh"]
W=2000; im=Image.new("RGB",(W,140+len(lines)*150),"#F3EDE2"); d=ImageDraw.Draw(im)
F=ImageFont.truetype(font,110)
for i,l in enumerate(lines): d.text((40,30+i*150),l,font=F,fill="#1d1a17")
im.save(out); print(out, im.size)
