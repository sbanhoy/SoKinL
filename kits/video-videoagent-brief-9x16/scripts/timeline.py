"""Tính timeline: chương theo giọng đọc, mốc snap về beat, chia shot, voice track, SRT."""
import json, wave
import numpy as np

def dur(p):
    with wave.open(p) as w:
        return w.getnframes() / w.getframerate()

d = [dur(f"vo/l{i}.wav") for i in (1, 2, 3)]
beat = json.load(open("vo/beat.json"))
cuts, per = beat["cuts"], 60.0 / beat["bpm"]

def snap(t):
    cand = [c for c in cuts if abs(c - t) < per * 0.55]
    return min(cand, key=lambda c: abs(c - t)) if cand else t

gap = 0.30
b1 = snap(d[0] + gap)
b2 = snap(b1 + d[1] + gap)
b3 = snap(b2 + d[2] + gap)
total = max(15.0, b3 + 1.2)

chapters = [
    (0.0, b1, "VideoAgent", "1 câu lệnh → 1 video"),
    (b1, b2, "Hiểu + tự dựng", "tự chọn tool, cắt theo beat"),
    (b2, b3, "Mã mở · miễn phí", "cần GPU 8GB + 4 API key"),
    (b3, total, "Thử đi", "github.com/HKUDS/VideoAgent"),
]
json.dump([(t, s) for (_, _, t, s) in chapters], open("vo/chapters.json", "w"), ensure_ascii=False)

clips = ["aurora-field.mp4", "fractal-zoom.mp4", "chart-bars.mp4"]
shots, srt, idx = [], [], 1
for ci, (a, b, title, sub) in enumerate(chapters, 1):
    span = b - a
    if span > 2.6:
        mid = snap(a + span / 2)
        bounds = [a, mid, b] if a + 0.8 < mid < b - 0.8 else [a, b]
    else:
        bounds = [a, b]
    for s, e in zip(bounds, bounds[1:]):
        clip = clips[(idx - 1) % len(clips)]
        shots.append(f"{s:.3f} {e - s:.3f} {clip} {idx} {ci}")
        idx += 1
    srt.append((a, b, title, sub))

open("vo/shots.txt", "w").write("\n".join(shots) + "\n")

def ts(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}".replace(".", ",")

with open("out/captions.srt", "w") as f:
    for i, (a, b, title, sub) in enumerate(srt, 1):
        f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{title} — {sub}\n\n")

def read(p):
    with wave.open(p) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)

sr = 48000
sil = lambda s: np.zeros(int(s * sr), dtype=np.int16)
tail = max(0.3, total - d[0] - d[1] - d[2] - 2 * gap)
mix = np.concatenate([read("vo/l1.wav"), sil(gap), read("vo/l2.wav"), sil(gap),
                      read("vo/l3.wav"), sil(tail)])
with wave.open("vo/voice.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes(mix.tobytes())

json.dump({"total": total, "bpm": beat["bpm"]}, open("vo/timeline.json", "w"))
print(f"      {len(shots)} shot · {total:.2f}s · {beat['bpm']} BPM · voice {sum(d):.2f}s")
