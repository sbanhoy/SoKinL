#!/usr/bin/env python3
"""Tiếng cho bản dựng: nén đỉnh + chuẩn hoá −14 LUFS / TP ≤ −1,5 rồi đo lại.

AAC có thể nhô đỉnh sau khi mã hoá nên `master()` tự hạ mục tiêu true peak một
lần nếu lần đầu vượt −1,45 dBTP.
"""
import json
import re
import subprocess


def measure(path):
    """Đo loudness thật của file bằng loudnorm (input_i / input_tp)."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", "-i", str(path), "-af",
                        "loudnorm=print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    found = re.findall(r"\{[^{}]*input_i[^{}]*\}", r.stderr, re.S)
    if not found:
        return None
    d = json.loads(found[-1])
    return {"lufs": round(float(d["input_i"]), 2),
            "true_peak": round(float(d["input_tp"]), 2)}


def mux(video, audio_src, dst, tp=-1.5):
    af = ("acompressor=threshold=-17dB:ratio=5:attack=6:release=110,"
          f"loudnorm=I=-14:TP={tp}:LRA=11")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(video), "-i", str(audio_src),
                    "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-af", af,
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart",
                    "-shortest", str(dst)], check=True, stdin=subprocess.DEVNULL)
    return measure(dst)


def master(video, audio_src, dst):
    """Mux + chuẩn âm; trả số đo cuối (lufs, true_peak)."""
    audio = mux(video, audio_src, dst)
    if audio and audio["true_peak"] > -1.45:
        audio = mux(video, audio_src, dst, -1.9)
    return audio
