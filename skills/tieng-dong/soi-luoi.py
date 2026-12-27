# soi-luoi.py: .venv-vfx/bin/python soi-luoi.py <video> <su-kien.json> <ra.jpg> [y0 y1]: lưới khung quanh từng tiếng của bản nhẹ, để mắt soi trước khi giao.
import json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
v, su, ra, *yy = sys.argv[1:]; y0, y1 = map(int, yy or (0, 1920)); S = json.load(open(su)); QUANH = (-6, -3, -1, 0, 1, 4); COT = 3
W = 150; H = round(W * (y1 - y0) / 1080); n = S["so_khung"]
s1 = []
for s in S["su"]:
    if s["bac"] == 1 and not (s1 and s["moc"] in ("nhip", "keo") and s1[-1]["kieu"] == s["kieu"] and s1[-1]["moc"] == s["moc"] and s["f"] - s1[-1]["f"] < 40): s1.append(s)
lay = lambda s, k: min(n - 1, max(0, round(s["f"]) + k)); can = sorted({lay(s, k) for s in s1 for k in QUANH})
p = subprocess.Popen(["ffmpeg", "-v", "error", "-nostdin", "-i", v, "-vf", f"scale=1080:1920,crop=1080:{y1 - y0}:0:{y0},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE); I = {}; f = 0; tap = set(can)
while len(b := p.stdout.read(W * H * 3)) == W * H * 3:
    if f in tap: I[f] = Image.frombytes("RGB", (W, H), b)
    f += 1
hang = -(-len(s1) // COT); im = Image.new("RGB", (COT * (6 * W + 14), hang * (H + 15)), "white"); d = ImageDraw.Draw(im)
for i, s in enumerate(s1):
    x, y = (i // hang) * (6 * W + 14), (i % hang) * (H + 15); d.text((x + 2, y + 2), f"{s.get('so', '')} {s['kieu'][:40]} | {s['tep'] or s['nhom']} @{s['moc']} khung {s['f']:.0f}", fill="black")
    for j, k in enumerate(QUANH): im.paste(I[lay(s, k)], (x + j * W, y + 14))
    d.rectangle((x + 3 * W, y + 14, x + 4 * W - 1, y + 13 + H), outline="red", width=3)
im.save(ra, quality=88); print(ra, im.size, len(s1))
