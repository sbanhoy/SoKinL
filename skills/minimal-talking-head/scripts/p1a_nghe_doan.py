# -*- coding: utf-8 -*-
"""Nghe vài đoạn raw cụ thể (whisper large-v3, không prompt). Dùng: python l3_nghe_doan.py <J> a-b [a-b ...]"""
import subprocess, sys
import numpy as np, imageio_ffmpeg
from faster_whisper import WhisperModel
J = sys.argv[1]
pcm = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", J + "/work/.tmp/audio16k.wav", "-f", "s16le", "-"],
                     capture_output=True, check=True).stdout
y = np.frombuffer(pcm, np.int16).astype("float32") / 32768
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
for rg in sys.argv[2:]:
    a, b = map(float, rg.split("-"))
    segs, _ = m.transcribe(y[int(a * 16000):int(b * 16000)], language="vi", beam_size=5, vad_filter=False, condition_on_previous_text=False)
    print("%s | %s" % (rg, " ".join(s.text.strip() for s in segs)))
