# -*- coding: utf-8 -*-
"""Lượt 2: chép lời tiếng Việt (faster-whisper large-v3, CPU int8), mốc từ theo giờ của file wav (= giờ tiếng container − start_time).
Vào: luot2/raw/raw_clip.mp4. Ra: work/.tmp/audio16k.wav, work/asr_raw_large-v3.json (đoạn + từ), work/transcript_ms.json (từ, ms)."""
import json, os, subprocess, sys, time
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import JOB as L   # MTH_JOB
RAW = L / "raw" / "raw_clip.mp4"
TMP = L / "work" / ".tmp"
TMP.mkdir(parents=True, exist_ok=True)


def main():
    import imageio_ffmpeg
    wav = TMP / "audio16k.wav"
    if not wav.exists():
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-y", "-i", str(RAW), "-map", "0:a:0", "-ac", "1", "-ar", "16000", str(wav)], check=True)
    from faster_whisper import WhisperModel
    t = time.time()
    m = WhisperModel("large-v3", device="cpu", compute_type="int8")
    segs, info = m.transcribe(str(wav), language=os.environ.get("MTH_LANG", "vi"), beam_size=5, word_timestamps=True, vad_filter=False,
                              condition_on_previous_text=False)
    out, words = [], []
    for s in segs:
        ws = [{"w": w.word.strip(), "t0": round(w.start, 3), "t1": round(w.end, 3), "p": round(w.probability, 3)} for w in (s.words or [])]
        out.append({"t0": round(s.start, 3), "t1": round(s.end, 3), "text": s.text.strip(), "words": ws})
        words += ws
        print("%7.2f–%7.2f %s" % (s.start, s.end, s.text.strip()), flush=True)
    json.dump({"model": "large-v3", "lang": info.language, "segments": out}, open(L / "work" / "asr_raw_large-v3.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump({"words": [{"w": w["w"], "t0": int(w["t0"] * 1000), "t1": int(w["t1"] * 1000)} for w in words if w["w"]]},
              open(L / "work" / "transcript_ms.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("XONG %d đoạn, %d từ, %.0f s" % (len(out), len(words), time.time() - t))


if __name__ == "__main__":
    main()
