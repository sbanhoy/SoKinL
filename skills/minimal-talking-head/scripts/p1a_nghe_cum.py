# -*- coding: utf-8 -*-
"""NGHE TỪNG CỤM (lượt 3, 30/11): tách cụm tiếng theo năng lượng (khung 20 ms, ngưỡng nền p12 + 6,5 dB, gộp khe < GOP s),
chép RIÊNG từng cụm bằng whisper large-v3 KHÔNG prompt (prompt làm whisper bịa chữ trong danh sách từ vựng).
Mục đích: biết chắc cụm [a-b] nói gì để đặt điểm cắt (mốc chữ whisper cả file lệch/dồn ở chỗ vấp).
Dùng: python l3_nghe_cum.py <J> [GOP=0.25] > work/p1/nghe_cum.txt"""
import json, sys, subprocess
import numpy as np
import imageio_ffmpeg
J = sys.argv[1]
GOP = float(sys.argv[2]) if len(sys.argv) > 2 else 0.25
pcm = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", J + "/work/.tmp/audio16k.wav", "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
y = np.frombuffer(pcm, np.int16).astype("float32") / 32768
H = 320
db = np.array([20 * np.log10(np.sqrt(np.mean(y[i:i + H] ** 2)) + 1e-9) for i in range(0, len(y) - H, H)])
thr = np.percentile(db, 12) + 6.5
sp = db > thr
runs, k = [], 0
while k < len(sp):
    if sp[k]:
        j = k
        while j < len(sp) and sp[j]:
            j += 1
        runs.append([k * 0.02, j * 0.02])
        k = j
    else:
        k += 1
cum = []
for a, b in runs:
    if cum and a - cum[-1][1] < GOP:
        cum[-1][1] = b
    else:
        cum.append([a, b])
cum = [c for c in cum if c[1] - c[0] >= 0.10]
from faster_whisper import WhisperModel
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
out = []
for a, b in cum:
    s0, s1 = max(0, int((a - 0.08) * 16000)), min(len(y), int((b + 0.08) * 16000))
    seg = y[s0:s1]
    segs, _ = m.transcribe(seg, language="vi", beam_size=5, vad_filter=False, condition_on_previous_text=False)
    txt = " ".join(s.text.strip() for s in segs)
    out.append({"a": round(a, 2), "b": round(b, 2), "text": txt})
    print("%6.2f-%6.2f (%4.2f) | %s" % (a, b, b - a, txt), flush=True)
json.dump(out, open(J + "/work/p1/nghe_cum.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
