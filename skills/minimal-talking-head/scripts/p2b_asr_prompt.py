# -*- coding: utf-8 -*-
"""Lượt 2 — chép lời lần 2 có từ chuyên ngành (initial_prompt) để chọn đoạn cắt chuẩn hơn lần 1 (p2a, không prompt).
Ra: work/asr_raw_large-v3_prompt.json (cùng định dạng p2a)."""
import json, time
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import JOB as L   # MTH_JOB
WAV = L / "work" / ".tmp" / "audio16k.wav"
PROMPT = ("Thẻ tín dụng, sao kê, chốt sao kê, dư nợ, thanh toán tối thiểu, lãi suất, trả góp 0 phần trăm, phí chuyển đổi, "
          "ngân hàng, mảng thế chấp, mảng thẻ, thẻ classic, thẻ gold, thẻ platinum, thẻ premium, 30 triệu, 1 triệu rưỡi, "
          "28 triệu 500, 900 ngàn, 29 triệu 400, 600 ngàn, tiệm cầm đồ.")   # mặc định = từ vựng lượt 2
# 30/11 (lượt 3): từ vựng RIÊNG từng video = work/p1/asr_prompt.txt (tên riêng, số, thuật ngữ trong kịch bản). Có file thì dùng file.
_PF = L / "work" / "p1" / "asr_prompt.txt"
if _PF.exists():
    PROMPT = _PF.read_text(encoding="utf-8").strip()
else:   # 15/12: khong roi ve tu vung the tin dung cua video cu (vid1214 da chay nham)
    sys.exit("THIEU %s: ghi ten rieng/so/thuat ngu cua video nay (1 dong, khong chep ca cau)" % _PF)


def main():
    from faster_whisper import WhisperModel
    t = time.time()
    m = WhisperModel("large-v3", device="cpu", compute_type="int8")
    segs, info = m.transcribe(str(WAV), language="vi", beam_size=5, word_timestamps=True, vad_filter=False,
                              condition_on_previous_text=False, initial_prompt=PROMPT)
    out = []
    for s in segs:
        ws = [{"w": w.word.strip(), "t0": round(w.start, 3), "t1": round(w.end, 3), "p": round(w.probability, 3)} for w in (s.words or [])]
        out.append({"t0": round(s.start, 3), "t1": round(s.end, 3), "text": s.text.strip(), "words": ws})
        print("%7.2f–%7.2f %s" % (s.start, s.end, s.text.strip()), flush=True)
    json.dump({"model": "large-v3", "prompt": PROMPT, "segments": out},
              open(L / "work" / "asr_raw_large-v3_prompt.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("XONG %d đoạn, %.0f s" % (len(out), time.time() - t))


if __name__ == "__main__":
    main()
