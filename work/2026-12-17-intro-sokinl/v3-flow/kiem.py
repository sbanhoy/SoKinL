#!/usr/bin/env python3
"""Phép thử intro thương hiệu (skill sokinl-thumbnail-intro §2). python3 kiem.py <mp4> <giây chuẩn>
(1) 1080×1920, 30 fps, thời lượng ±1 khung, có tiếng aac 48 kHz
(2) khung cuối: pixel navy logo (#0029AA ±40 mỗi kênh) > 2000, pixel cam chấm (#FE9A11 ±40) > 300
(3) góc phải dưới sạch (không dấu sao Gemini): độ lệch chuẩn vùng 840–1040 × 1640–1880 < 4 ở mọi khung mốc
"""
import json, subprocess, sys
import numpy as np

f, chuan = sys.argv[1], float(sys.argv[2])
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', f], capture_output=True, text=True).stdout)
v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]
a = [s for s in pr['streams'] if s['codec_type'] == 'audio']
dur = float(pr['format']['duration'])
loi = []
if (v['width'], v['height']) != (1080, 1920): loi.append(f"kich thuoc {v['width']}x{v['height']}")
if v['r_frame_rate'] != '30/1': loi.append(f"fps {v['r_frame_rate']}")
if abs(dur - chuan) > 1 / 30 + 0.01: loi.append(f'thoi luong {dur:.3f} != {chuan}')
if not a or a[0]['codec_name'] != 'aac' or a[0]['sample_rate'] != '48000': loi.append('thieu tieng aac 48k')

def khung(t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', f, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(1920, 1080, 3).astype(int)

cuoi = khung(max(0, dur - 0.05))
navy = (np.abs(cuoi - [0, 41, 170]).max(2) <= 40).sum()
cam = (np.abs(cuoi - [254, 154, 17]).max(2) <= 40).sum()
if navy <= 2000: loi.append(f'navy {navy}')
if cam <= 300: loi.append(f'cam {cam}')
for t in np.linspace(0, dur - 0.05, 6):
    g = khung(t)[1640:1880, 840:1040]
    sd = g.std(axis=(0, 1)).max()
    if sd >= 4: loi.append(f'goc khong sach t={t:.2f} sd={sd:.1f}')
print(json.dumps({'file': f, 'dur': round(dur, 3), 'navy': int(navy), 'cam': int(cam), 'loi': loi}, ensure_ascii=False))
sys.exit(1 if loi else 0)
