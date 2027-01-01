"""Vẽ các chữ sáp còn thiếu + dấu Việt + số, dò viền mọi chữ -> net.json (đơn vị 1000/em). Chạy một lần khi đổi hình: python ve.py <chu.npz> <font số.ttf> net.json
20 chữ A B C D E F H I K L M N O P R S T U W Y đo từ các khung hình; G J Q V X Z, dấu, số tự vẽ theo cùng chất."""
import cv2, json, sys, unicodedata
import numpy as np
from PIL import Image, ImageDraw, ImageFont
CAO, CHAN, TREN = 1040, 555 + 260, 260          # khung vẽ; mọi chữ dời xuống 260 để chừa chỗ dấu
DV = 1000 / (145 * 4)                            # 1 điểm ảnh (phóng 4) = DV đơn vị; cỡ 145 px khớp cảnh gốc
N = np.load(sys.argv[1]); R = 760; LE = 60
def khung(): return np.zeros((CAO, R), np.float32)
def lay(c):
    m = khung(); a = N[c]; m[TREN:TREN + 720, LE:LE + 600] = a[:, :600]; return m
def da(m, diem, v=1.0, mem=3.0):
    t = np.zeros((CAO * 2, R * 2), np.uint8); cv2.fillPoly(t, [np.int32(np.array(diem, float) * 2 + [LE * 2, TREN * 2])], 255)
    t = cv2.GaussianBlur(cv2.resize(t, (R, CAO), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), mem); t = np.clip((t - .5) * 3 + .5, 0, 1)
    return np.maximum(m, t) if v else np.minimum(m, 1 - t)
def giot(m, xs, seed, y0=None):
    """giọt dưới chân: mỗi x một giọt nhọn, dài ngắn xen kẽ như chữ thật"""
    r = np.random.RandomState(seed)
    for i, (a, b) in enumerate(xs):
        x = a + 9
        while x < b - 4:
            w = r.uniform(9, 14); L = r.choice([16, 24, 30, 42, 66], p=[.2, .27, .25, .18, .1]); c = np.where(m[:, int(min(R - 1, x + LE))] > .5)[0]
            if len(c):
                y = c.max() - TREN; m = da(m, [(x - w, y - 12), (x - w * .8, y + 1), (x - w * .35, y + L * .5), (x - w * .12, y + L), (x + w * .12, y + L), (x + w * .35, y + L * .5), (x + w * .8, y + 1), (x + w, y - 12)], mem=1.6)
            x += r.uniform(21, 32)
    return m
C = {c: lay(c) for c in "ABCDEFHIKLMNOPRSTUWY"}
g = da(C["C"], [(150, 352), (284, 344), (286, 450), (200, 452), (196, 418), (152, 420)]); C["G"] = g
q = da(C["O"], [(196, 440), (236, 420), (318, 520), (366, 562), (372, 612), (360, 652), (348, 606), (334, 600), (326, 628), (312, 596), (262, 556)]); C["Q"] = q
j = C["U"].copy(); j = da(j, [(-20, 100), (150, 100), (150, 372), (118, 392), (60, 384), (-20, 392)], 0); C["J"] = j
C["V"] = giot(da(khung(), [(32, 150), (60, 138), (150, 142), (166, 156), (196, 330), (214, 372), (232, 318), (268, 158), (284, 144), (372, 140), (392, 156), (384, 190), (318, 430), (290, 548), (268, 560), (168, 556), (150, 540), (122, 420), (40, 196)]), [(150, 290)], 4)
C["X"] = giot(da(khung(), [(36, 152), (66, 140), (150, 142), (170, 158), (212, 262), (256, 156), (276, 142), (362, 146), (380, 166), (370, 200), (300, 344), (326, 400), (396, 536), (392, 556), (286, 560), (268, 546), (216, 436), (170, 548), (150, 560), (42, 556), (34, 536), (118, 352), (42, 196)]), [(36, 158), (276, 394)], 9)
C["Z"] = giot(da(khung(), [(40, 152), (70, 140), (320, 146), (338, 166), (334, 250), (192, 450), (330, 444), (348, 470), (344, 558), (44, 560), (30, 540), (36, 452), (178, 258), (52, 262), (36, 240)]), [(34, 342)], 6)
d = da(C["D"], [(-22, 318), (34, 306), (196, 312), (206, 330), (200, 360), (30, 366), (-20, 360), (-28, 340)]); C["Đ"] = d
# số và dấu câu: thân từ font số (OFL), đắp dày, thêm giọt
FT = ImageFont.truetype(sys.argv[2], 400)
def tu_font(ch, cao, day, chan=555, nho=False):
    x0, y0, x1, y1 = FT.getbbox(ch, anchor="ls"); im = Image.new("L", (x1 - x0 + 40, y1 - y0 + 40)); ImageDraw.Draw(im).text((20 - x0, 20 - y0), ch, fill=255, font=FT, anchor="ls"); h0 = -FT.getbbox("0", anchor="ls")[1]; s = cao / h0
    a = cv2.resize(np.asarray(im), None, fx=s * .86, fy=s, interpolation=cv2.INTER_AREA).astype(np.float32) / 255; a = cv2.dilate(a, cv2.getStructuringElement(2, (day, day))); m = khung(); yy = int(round(TREN + chan + (y0 - 20) * s)); hh, ww = a.shape; m[yy:yy + hh, LE + 10:LE + 10 + ww] = a[:, :R - LE - 10]
    nh = cv2.GaussianBlur(np.random.RandomState(ord(ch)).rand(CAO, R).astype(np.float32), (0, 0), 7); nh = (nh - .5) / nh.std() * .05; return np.clip((cv2.GaussianBlur(m, (0, 0), 4) - .5 + nh) * 3 + .5, 0, 1)
for ch in "0123456789":
    m = tu_font(ch, 412, 9); v, u = np.where(m[TREN + 500:] > .5); cot = np.unique(u) - LE; doan = np.split(cot, np.where(np.diff(cot) > 1)[0] + 1); C[ch] = giot(m, [(s[0], s[-1]) for s in doan if len(s) > 20], ord(ch))
for ch in "%$&?!+": C[ch] = tu_font(ch, 400, 7)
for ch in ".,:;-–/'\"()": C[ch] = tu_font(ch, 400, 11)
C["’"] = C["‘"] = C["'"]; C["“"] = C["”"] = C['"']; m2 = tu_font("2", 190, 5, 335); C["²"] = m2
# dấu Việt: đặt theo đỉnh và tâm thân chữ
def dinh(m, x): c = np.where(m[:, int(x) + LE - 18:int(x) + LE + 18].max(1) > .5)[0]; return c.min() - TREN
TAM = {"A": 212, "E": 170, "I": 100, "O": 156, "U": 166, "Y": 186}
H = {"mu": [(-78, -6), (-66, -26), (-16, -78), (14, -80), (70, -30), (80, -8), (58, 2), (34, -12), (2, -42), (-32, -10), (-58, 2)], "trang": [(-74, -74), (-50, -82), (-34, -52), (0, -38), (34, -54), (48, -84), (74, -76), (66, -34), (30, -6), (-28, -4), (-64, -32)],
     "sac": [(-34, -4), (-20, -44), (6, -90), (48, -84), (54, -70), (20, -30), (-14, 2)], "huyen": [(34, -4), (22, -42), (-6, -88), (-48, -84), (-54, -70), (-20, -28), (14, 2)],
     "hoi": [(-40, -80), (-14, -98), (22, -96), (42, -74), (36, -46), (14, -32), (12, -4), (-14, -2), (-18, -36), (8, -56), (10, -68), (-6, -72), (-26, -58), (-42, -64)],
     "nga": [(-82, -22), (-66, -62), (-36, -72), (4, -52), (34, -46), (52, -74), (78, -66), (68, -28), (38, -10), (-4, -26), (-38, -38), (-56, -8)], "nang": [(-26, -14), (-16, -30), (16, -32), (30, -14), (28, 12), (8, 26), (-18, 22), (-28, 6)]}
def dat(m, ten, x, y, s=1.0):
    s *= 1.16 if ten != 'nang' else 1
    return da(m, [(x + a * s, y + b * s) for a, b in H[ten]], mem=2.4)
MOC = {"O": [(232, 196), (262, 176), (268, 132), (300, 122), (322, 140), (318, 186), (288, 222), (244, 240)], "U": [(262, 172), (296, 166), (308, 120), (340, 112), (360, 132), (354, 182), (322, 212), (268, 220)]}
DAU = {0x300: "huyen", 0x301: "sac", 0x309: "hoi", 0x303: "nga", 0x323: "nang", 0x302: "mu", 0x306: "trang"}
ra = {}
for cp in list(range(0xC0, 0x180)) + [0x1A0, 0x1AF] + list(range(0x1EA0, 0x1EFA)):
    c = chr(cp)
    if c != c.upper() or c in "Đ": continue
    p = unicodedata.normalize("NFD", c); b, marks = p[0], [ord(x) for x in p[1:]]
    if b not in TAM or not marks or any(x not in DAU and x != 0x31B for x in marks): continue
    m = C[b]; x = TAM[b]
    if 0x31B in marks: m = da(m, MOC[b])
    y = min(dinh(C[b], x + d) for d in ((-70, -40, 0, 40, 70) if b in 'UY' else (-20, 0, 20))) - 14; mu = next((t for t in marks if t in (0x302, 0x306)), None); th = next((t for t in marks if t in (0x300, 0x301, 0x309, 0x303)), None)
    if mu: m = dat(m, DAU[mu], x, y)
    if th: m = dat(m, DAU[th], x + (0 if not mu else 92 if th != 0x300 else -92), y - (0 if not mu else 40), .9 if mu else 1.0) if not mu or th != 0x303 else dat(m, "nga", x, y - 98, .85)
    if 0x323 in marks:
        v = np.where(m[:, LE + x - 72:LE + x + 72].max(1) > .5)[0].max() - TREN; m = dat(m, "nang", x, v + 40, 1.25)
    ra[c] = m
C.update(ra)
def vien(m):
    """viền mượt mức 0,5 -> danh sách đa giác, đơn vị em, trục y hướng lên"""
    U = 3; a = cv2.resize(cv2.GaussianBlur(m, (0, 0), 1.3), None, fx=U, fy=U, interpolation=cv2.INTER_CUBIC); cs, cay = cv2.findContours((a > .5).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); o = []
    for c, k in zip(cs, cay[0]):
        if cv2.contourArea(c) < 90 * U * U: continue
        p = c[:, 0].astype(np.float64); n = len(p); t = np.concatenate([p[-30:], p, p[:30]]); t = cv2.GaussianBlur(t, (1, 0) if 0 else (0, 0), sigmaX=.01, sigmaY=3.2)[30:-30]; q = cv2.approxPolyDP(t.astype(np.float32)[:, None], .8, True)[:, 0]
        q = (q + .5) / U - .5; o.append([[round(float((x - LE) * DV), 1), round(float((CHAN - y) * DV), 1)] for x, y in q])
    return o
json.dump({c: vien(m) for c, m in C.items()}, open(sys.argv[3], "w"), separators=(",", ":"), ensure_ascii=False); print(len(C), "chữ")
