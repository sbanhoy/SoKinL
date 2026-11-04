#!/usr/bin/env python3
"""build_inputs.py — sinh src-cut.srt + work/words-curated.json cho du-an-02.

Timeline footage gốc (raw.mkv) — demo giờ là bản CAMERA MOVE đầy đủ 11,93s:
  01 hook  cam-truoc-v2      0.00 –  5.89
  02 demo  demo-cam.mp4      5.89 – 17.82   (im lặng; zoom thanh địa chỉ → lia kit → zoom thẻ → chuyển trang)
  03 proof cam-sau-v2       17.82 – 33.43   (đã cắt 1s đầu)
  04 cta   A003 cũ          33.43 – 45.92   (đã cắt 1s đầu)

Vì sao viết tay words-curated thay vì để kit tự ghép:
  - clip quay màn hình KHÔNG có tiếng -> whisper không có mốc, cần mốc neo tổng hợp;
  - whisper nghe sai vài chỗ ("AI tích capcut", "Móng muốn") -> chữ đúng lấy tay, mốc giữ nguyên;
  - kit coi "kiểu", "ở", "thôi", "đó" là từ đệm -> tránh dùng.
"""
from __future__ import annotations
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
W = lambda w, s, e: {"w": w, "s": round(s, 3), "e": round(e, 3), "p": 1.0}

DEMO_START = 5.89
DEMO_END = 17.82          # demo-cam.mp4 dài 11,93s
PROOF_START = DEMO_END
PROOF_END = 33.43         # 15,61s (cam-sau sau khi cắt 1s đầu)
CTA_START = PROOF_END
CTA_END = 45.92           # 12,49s (A003 sau khi cắt 1s đầu)

words: list[dict] = []

# ---------- 01 hook: mốc thật từ whisper ----------
for w, s, e in [
    ("video", 0.0, 0.98), ("này", 0.98, 1.3), ("sẽ", 1.3, 1.66), ("giúp", 1.66, 1.8),
    ("bạn", 1.8, 2.12), ("hiểu", 2.12, 2.54), ("được", 2.54, 3.4), ("cách", 3.4, 3.62),
    ("AI", 3.62, 4.2), ("tạo", 4.2, 4.56), ("ra", 4.56, 4.72), ("video", 4.72, 5.0),
    ("như", 5.0, 5.16), ("thế", 5.16, 5.3), ("nào", 5.3, 5.46),
]:
    words.append(W(w, s, e))

# ---------- 02 demo: chia đều theo nhịp camera (im lặng) ----------
demo = ("giao diện studio 9 mẫu đã ra 11 mẫu sắp ra "
        "chọn bán nông sản đã vào form").split()
s, e = DEMO_START + 0.55, DEMO_END - 0.20
step = (e - s) / len(demo)
for i, w in enumerate(demo):
    words.append(W(w, s + i * step, s + (i + 1) * step - 0.05))

# ---------- 03 proof: mốc thật (giữ tương quan, dịch theo PROOF_START) ----------
D = PROOF_START - 13.35    # dịch so với bản demo cũ (dài 7,46s)
for w, s, e in [
    ("con", 13.36, 14.2), ("số", 14.2, 14.34), ("mình", 14.34, 14.82), ("tiết", 14.82, 15.04),
    ("kiệm", 15.04, 15.36), ("được", 15.36, 15.62), ("có", 15.62, 15.9), ("công", 16.66, 16.88),
    ("cụ", 16.88, 17.0), ("này", 17.0, 17.72), ("là", 17.72, 18.0), ("khoảng", 18.0, 19.32),
    ("hơn", 19.32, 19.72), ("1", 19.72, 19.98), ("tuần", 19.98, 20.26),
]:
    words.append(W(w, s + D, e + D))
for w, s, e in [
    ("mình", 20.76, 21.12), ("không", 21.12, 21.2), ("biết", 21.2, 21.46), ("edit", 21.46, 21.84),
    ("capcut", 21.84, 22.2), ("gì", 22.2, 22.44), ("hết", 22.44, 23.0),
]:
    words.append(W(w, s + D, e + D))
p5 = "nhiều thời gian capcut tốn thời gian".split()
s, e = 23.70 + D, 26.36 + D
step = (e - s) / len(p5)
for i, w in enumerate(p5):
    words.append(W(w, s + i * step, s + (i + 1) * step - 0.03))
p6 = "còn ở đây nó làm luôn rất nhanh".split()
s, e = 26.42 + D, 28.58 + D
step = (e - s) / len(p6)
for i, w in enumerate(p6):
    words.append(W(w, s + i * step, s + (i + 1) * step - 0.03))

# ---------- 04 CTA (A003, cắt 1s đầu) ----------
OFF = CTA_START - 1.0
for w, s, e in [
    ("mình", 2.60, 3.10), ("đang", 3.10, 3.60), ("làm", 3.60, 4.10), ("trang", 4.10, 4.70),
    ("studio.kimminso.com", 4.70, 6.45),
    ("mình", 7.30, 7.75), ("để", 7.75, 8.20), ("trên", 8.20, 8.70), ("video", 8.70, 9.20),
    ("này", 9.20, 9.60),
    ("mấy", 9.90, 10.10), ("bạn", 10.10, 10.30), ("vô", 10.30, 10.50), ("xài", 10.50, 10.70),
    ("thoải", 10.70, 10.85), ("mái", 10.85, 11.00),
    ("có", 12.00, 12.35), ("gì", 12.35, 12.65), ("cứ", 12.65, 12.90), ("comment", 12.90, 13.14),
]:
    words.append(W(w, s + OFF, e + OFF))

words.sort(key=lambda x: x["s"])
(ROOT / "work" / "words-curated.json").write_text(
    json.dumps({"words": words, "segments": []}, ensure_ascii=False, indent=1), encoding="utf-8"
)

CUES = [
    (0.00, 5.46, "Video này sẽ giúp bạn hiểu được, cách AI tạo ra video như thế nào."),
    (DEMO_START + 0.10, DEMO_END - 0.15,
     "Giao diện studio, 9 mẫu đã ra, 11 mẫu sắp ra, chọn Bán nông sản, đã vào form."),
    (13.36 + D, 20.26 + D, "Con số, mình tiết kiệm được, có công cụ này, là khoảng hơn 1 tuần."),
    (20.76 + D, 23.00 + D, "Mình không biết edit CapCut gì hết."),
    (23.70 + D, 26.36 + D, "Nhiều thời gian, CapCut tốn thời gian."),
    (26.42 + D, 28.90 + D, "Còn đây, nó làm luôn, rất nhanh."),
    (CTA_START + 1.54, CTA_START + 5.64, "Mình đang làm trang studio.kimminso.com."),
    (CTA_START + 6.24, CTA_START + 8.09, "Mình để trên video này. Mấy bạn vô xài thoải mái."),
    (CTA_START + 9.04, CTA_END - 0.30, "Có gì cứ comment."),
]


def ts(t: float) -> str:
    h, m = int(t // 3600), int(t % 3600 // 60)
    s = int(t % 60)
    ms = int(round((t - int(t)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


(ROOT / "src-cut.srt").write_text(
    "\n".join(f"{i}\n{ts(a)} --> {ts(b)}\n{t}\n" for i, (a, b, t) in enumerate(CUES, 1)),
    encoding="utf-8",
)
print(f"words={len(words)} cues={len(CUES)} · hook<{DEMO_START} demo<{DEMO_END} proof<{PROOF_END} cta<{CTA_END}")
