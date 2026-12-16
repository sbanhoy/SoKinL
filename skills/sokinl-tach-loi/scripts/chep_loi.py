"""Chép TOÀN BỘ lời thành chữ, mốc thời gian TỪNG CHỮ (faster-whisper large-v3, tiếng Việt).

Dùng (trong ~/mth-env): python3 chep_loi.py --wav <sach48.wav> --out <thư mục> [--prompt <file từ vựng>] [--model large-v3]
Ra:
  loi_tho.json  {"nguon", "model", "prompt", "words": [{"i", "w", "t0", "t1", "p"}]}  (giây trên nguồn, i = số thứ tự từ 0)
  loi_tho.txt   bản đọc: mỗi dòng một câu whisper, mỗi chữ kèm số [i] để chọn giữ/bỏ
Không sửa chữ ở bước này: chữ là chữ whisper nghe được.
"""
import argparse
import json
from pathlib import Path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--wav", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--prompt", help="file chữ: tên riêng, thuật ngữ (initial_prompt)")
    ap.add_argument("--model", default="large-v3")
    ap.add_argument("--khuc", type=float, default=20.0, help="độ dài tối đa một khúc chép (giây)")
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    prompt = Path(a.prompt).read_text(encoding="utf-8").strip() if a.prompt else None

    from faster_whisper import WhisperModel
    from faster_whisper.audio import decode_audio
    from faster_whisper.vad import VadOptions, get_speech_timestamps
    m = WhisperModel(a.model, device="cpu", compute_type="int8")
    y = decode_audio(a.wav, sampling_rate=16000)
    # Chép THEO KHÚC: chép cả file một lần, whisper bỏ trọn 10-20 s lời và kéo giãn mốc chữ phủ qua chỗ bỏ (đo 15/12, Kin 14/12:
    # sót 108-125 s; chữ «rất» dài 5 s), còn chỗ lặng thì bịa «Cảm ơn các bạn». Khúc = các đoạn VAD có tiếng, gộp tới <= 20 s,
    # cắt ở chỗ lặng >= 300 ms; mỗi khúc chép riêng, đệm 0,3 s; chữ có tâm rơi ngoài khúc bị bỏ.
    sp = [(t["start"] / 16000, t["end"] / 16000) for t in get_speech_timestamps(y, VadOptions(min_silence_duration_ms=300, speech_pad_ms=100))]
    khuc = []
    for s0, s1 in sp:
        if khuc and s1 - khuc[-1][0] <= a.khuc:
            khuc[-1][1] = s1
        else:
            khuc.append([s0, s1])
    raw, prev = [], None
    for k0, k1 in khuc:
        o = max(0.0, k0 - 0.3)
        segs, _ = m.transcribe(y[int(o * 16000):int((k1 + 0.3) * 16000)], language="vi", beam_size=5, word_timestamps=True,
                               vad_filter=False, condition_on_previous_text=False, initial_prompt=prompt)
        ws = [(w.word.strip(), round(o + w.start, 3), round(o + w.end, 3), w.probability) for s in segs for w in (s.words or [])
              if w.word.strip() and k0 - 0.15 <= o + (w.start + w.end) / 2 <= k1 + 0.15]
        if ws:
            raw.append((k0, ws))
    dai = sum(1 for _, ws in raw for w in ws if w[2] - w[1] > 1.2)
    print("%d khúc VAD; %d chữ dài > 1,2 s (mốc nghi giãn)" % (len(khuc), dai))

    words, lines = [], []
    for st, ws in raw:
        row = []
        for t, t0, t1, p in ws:
            words.append({"i": len(words), "w": t, "t0": round(t0, 3), "t1": round(t1, 3), "p": round(p, 3)})
            row.append("[%d]%s" % (len(words) - 1, t))
        lines.append("%7.2f  %s" % (st, " ".join(row)))
    json.dump({"nguon": a.wav, "model": a.model, "prompt": prompt, "khuc": khuc, "words": words},
              open(out / "loi_tho.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    (out / "loi_tho.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    low = sum(1 for w in words if w["p"] < 0.5)
    print("%d chữ, %d câu; %d chữ whisper ít chắc (p < 0,5)" % (len(words), len(lines), low))


if __name__ == "__main__":
    main()
