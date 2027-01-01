"""Dò viền H O C U S P của cụm «HOCUS POCUS» (bảy khung chồng, phóng 4 lần) -> net.json, đơn vị 1000/em. python ve.py <HPg.npy> net.json"""
import cv2, json, sys
import numpy as np
A = np.load(sys.argv[1]); DV = 708 / 454; yy, xx = np.mgrid[0:A.shape[0], 0:A.shape[1]]
def o(m, x0, y0, x1, y1, v=1.0): m = m.copy(); m[y0:y1, x0:x1] = v; return m
def net(m, diem, day): t = np.zeros(m.shape, np.uint8); cv2.polylines(t, [np.int32(np.array(diem) * 16)], False, 255, day, cv2.LINE_AA, 4); return np.maximum(m, t / 255.)
def dg(m, diem, v=1): t = np.zeros(m.shape, np.uint8); cv2.fillPoly(t, [np.int32(diem)], 255); return np.maximum(m, t / 255.) if v else np.where(t > 0, 0, m)
def trong(x0, x1): return np.where((xx >= x0) & (xx < x1), A, 0).clip(0, 1)
def chan(m, a, b, y0, len_, s0, s1):
    """chân nét mảnh a..b dày 11, bo góc vào thân s0..s1; len_ = 1 chân dưới, -1 chân trên"""
    m = dg(m, [(a, y0), (b, y0), (b - 3, y0 - 9 * len_), (s1 + 12, y0 - 13 * len_), (s1, y0 - 34 * len_), (s0, y0 - 34 * len_), (s0 - 12, y0 - 13 * len_), (a + 3, y0 - 9 * len_)]); return m
def lon(m, k=1):  # khối to nhất
    n, L, S, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8), connectivity=8); i = np.argsort(-S[1:, 4])[:k] + 1; return np.where(cv2.dilate(np.isin(L, i).astype(np.uint8), np.ones((5, 5))) > 0, m, 0)
H = lon(np.where((xx < 757) | (((yy < 250) | (yy > 640)) & (xx < 790)), A, 0).clip(0, 1)); H = o(H, 300, 0, 800, 222, 0)
for a, b, s0, s1 in ((324, 532, 383, 486), (582, 784, 636, 736)): H = chan(chan(H, a, b, 222, -1, s0, s1), a, b, 676, 1, s0, s1)
Ht = dg(H, [(0, 300), (383, 300), (383, 640), (0, 640)], 0)
OO = lon(np.where((yy > 250) & (yy < 640) | (xx > 790), trong(740, 1103), trong(740, 1103)))
C = trong(2861, 3245); C = net(C, [(3060, 240), (3094, 237), (3122, 242), (3142, 252)], 8); C = lon(C)
U = lon(trong(3240, 3612)); U = o(U, 3200, 0, 3640, 238, 0); U = chan(chan(U, 3252, 3409, 238, -1, 3266, 3364), 3492, 3616, 238, -1, 3546, 3560)
S = lon(trong(3575, 3900)); S = dg(S, [(3862, 600), (3851, 634), (3832, 660), (3806, 678), (3790, 660), (3830, 600)])
P = np.where(xx < np.interp(yy, [150, 320, 332, 420, 440, 760], [2540, 2540, 2532, 2504, 2480, 2480]), trong(2190, 2560), 0); P = o(P, 2180, 0, 2540, 238, 0); P = o(P, 2237, 560, 2334, 690); P = dg(P, [(2180, 560), (2236, 560), (2236, 700), (2180, 700)], 0); P = chan(P, 2194, 2389, 691, 1, 2237, 2334); P = dg(P, [(2194, 238), (2440, 238), (2470, 246), (2440, 250), (2197, 247)]); P = chan(P, 2194, 2360, 238, -1, 2237, 2334); P = dg(P, [(2400, 200), (2700, 200), (2560, 330), (2535, 318), (2522, 296), (2500, 272), (2474, 256), (2440, 244), (2400, 238)], 0); P = lon(P)
def vien(m, x0, chan_):
    U_ = 3; a = cv2.resize(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.2), None, fx=U_, fy=U_, interpolation=cv2.INTER_CUBIC); cs, _ = cv2.findContours((a > .5).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); ra = []
    for c in cs:
        if cv2.contourArea(c) < 300 * 9: continue
        p = c[:, 0].astype(np.float64); t = np.concatenate([p[-40:], p, p[:40]]); t = cv2.GaussianBlur(t, (0, 0), sigmaX=.01, sigmaY=4.5)[40:-40]; q = cv2.approxPolyDP(t.astype(np.float32)[:, None], .7, True)[:, 0]; q = (q + .5) / U_ - .5
        ra.append([[round(float((x - x0) * DV), 1), round(float((chan_ - y) * DV), 1)] for x, y in q])
    return ra
# gốc x = mép thân dùng để tính lề (chân chữ, không kể đuôi vẩy); bề rộng thân, lề trái, lề phải (điểm ảnh)
K = {"H": (Ht, 324, 676, 460, 10, -17), "H.vay": (H, 324, 676, 460, 10, -17), "O": (OO, 757, 676, 346, -10, 0), "C": (C, 2861, 691, 366, 0, 12), "U": (U, 3252, 691, 364, 13, -15), "S": (S, 3585, 691, 295, -16, 5), "P": (P, 2194, 691, 336, 10, 2)}
json.dump({k: {"net": vien(m, x0, c), "rong": r * DV, "trai": t * DV, "phai": f * DV} for k, (m, x0, c, r, t, f) in K.items()}, open(sys.argv[2], "w"), separators=(",", ":"))
