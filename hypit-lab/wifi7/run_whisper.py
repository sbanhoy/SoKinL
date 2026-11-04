import time
import json
from faster_whisper import WhisperModel

print("Loading faster-whisper model 'small'...")
t0 = time.time()
model = WhisperModel("small", device="cpu", compute_type="int8")
t_load = time.time() - t0
print(f"Model loaded in {t_load:.2f}s")

t1 = time.time()
print("Transcribing hypit-lab/wifi7/assets/mix.wav with word_timestamps=True...")
segments, info = model.transcribe(
    "hypit-lab/wifi7/assets/mix.wav",
    language="vi",
    word_timestamps=True,
    beam_size=5
)

raw_words = []
segment_list = []

for seg in segments:
    seg_words = []
    if seg.words:
        for w in seg.words:
            w_item = {
                "word": w.word.strip(),
                "start": round(w.start, 3),
                "end": round(w.end, 3),
                "probability": round(w.probability, 3)
            }
            raw_words.append(w_item)
            seg_words.append(w_item)
    segment_list.append({
        "id": seg.id,
        "start": round(seg.start, 3),
        "end": round(seg.end, 3),
        "text": seg.text.strip(),
        "words": seg_words
    })

t_transcribe = time.time() - t1
print(f"Transcribed {len(raw_words)} words across {len(segment_list)} segments in {t_transcribe:.2f}s")

with open("hypit-lab/wifi7/assets/whisper_raw_words.json", "w", encoding="utf-8") as f:
    json.dump(raw_words, f, ensure_ascii=False, indent=2)

with open("hypit-lab/wifi7/assets/whisper_segments.json", "w", encoding="utf-8") as f:
    json.dump(segment_list, f, ensure_ascii=False, indent=2)

print("Saved whisper_raw_words.json and whisper_segments.json")
