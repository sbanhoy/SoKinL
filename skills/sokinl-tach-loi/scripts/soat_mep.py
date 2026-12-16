# -*- coding: utf-8 -*-
"""Soat mep tung manh keep_<luot>.json tren song tieng goc cua job (DSH viet cho Kin 14/12, chi huy dua vao skill 16/12):
mep roi vao GIUA mot dao tieng = nghi cat chu -> in khoang cach toi dau/cuoi dao.
Cung tham so p1d (nen p12 + 6,5 dB, gop khe < 120 ms, bo dao < 30 ms).
Dung: python3 soat_mep.py <J> [keep_<luot>.json]   (mac dinh keep_ll.json; can <J>/work/.tmp/audio48k.wav, p1d prep tao ra)
"""
import json
import subprocess

import numpy as np

import sys
J = sys.argv[1]
WAV = J + "/work/.tmp/audio48k.wav"
KEEP = J + "/work/p1/" + (sys.argv[2] if len(sys.argv) > 2 else "keep_ll.json")
SR = 48000
THR_ABOVE, MERGE, MIN_ISL = 6.5, 0.120, 0.030

p = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", WAV, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                   capture_output=True)
x = np.frombuffer(p.stdout, np.float32).astype(np.float64)
hop, win = int(SR * 0.005), int(SR * 0.020)
cs = np.concatenate([[0.0], np.cumsum(x * x)])
n = 1 + (len(x) - win) // hop
idx = np.arange(n) * hop
env = 10 * np.log10(np.maximum((cs[idx + win] - cs[idx]) / win, 1e-12))
t = idx / SR + 0.010
floor = float(np.percentile(env, 12))
thr = floor + THR_ABOVE
m = env >= thr
isl, i, N = [], 0, len(m)
while i < N:
    if m[i]:
        j = i
        while j + 1 < N and m[j + 1]:
            j += 1
        isl.append([t[i] - 0.010, t[j] + 0.010]); i = j + 1
    else:
        i += 1
mg = []
for s, e in isl:
    if mg and s - mg[-1][1] < MERGE:
        mg[-1][1] = e
    else:
        mg.append([s, e])
mg = [q for q in mg if q[1] - q[0] >= MIN_ISL]
print("floor %.2f dB thr %.2f dB · %d dao" % (floor, thr, len(mg)))


def around(x0):
    for s, e in mg:
        if s - 0.005 <= x0 <= e + 0.005:
            return s, e
    return None


keep = json.load(open(KEEP, encoding="utf-8"))
n_bad = 0
for pc in keep["pieces"]:
    a, b = pc["src"]
    ra, rb = around(a), around(b)
    fa = "TRONG LANG" if not ra else ("dau dao %.3f (+%.0f ms)" % (ra[0], 1000 * (a - ra[0])) if a - ra[0] < 0.020
                                      else "GIUA DAO %.3f-%.3f (con %.0f ms toi cuoi)" % (ra[0], ra[1], 1000 * (ra[1] - a)))
    rb2 = "TRONG LANG" if not rb else ("cuoi dao %.3f (-%.0f ms)" % (rb[1], 1000 * (rb[1] - b)) if rb[1] - b < 0.020
                                       else "GIUA DAO %.3f-%.3f (con %.0f ms toi cuoi)" % (rb[0], rb[1], 1000 * (rb[1] - b)))
    if (ra and "GIUA DAO" in fa) or (rb and "GIUA DAO" in rb2):
        n_bad += 1
    print("%-3s vao %.3f %-46s | ra %.3f %s" % (pc["id"], a, fa, b, rb2))
print("manh co mep giua dao: %d/%d" % (n_bad, len(keep["pieces"])))
