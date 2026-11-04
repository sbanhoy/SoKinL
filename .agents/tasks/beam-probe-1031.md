# Task: beam-probe-1031 — đo chất lượng model free

<!-- meta
mode=accept-edits
effort=low
model=reflection/beam:free
timeout_min=8
risk=normal
approved_by=lead
resource=normal
subagents=no
approved_at=2026-10-31T13:30+07:00
write_scope=.tmp-beam/**
qc=test -f .tmp-beam/captions.txt
qc=test "$(wc -l < .tmp-beam/captions.txt | tr -d ' ')" = "5"
qc=python3 -c "import json;d=json.load(open('.tmp-beam/meta.json'));assert len(d['captions'])==5 and all(len(c)<=60 for c in d['captions'])"
-->

## Việc
Tạo đúng 2 file, không tạo file khác:

1. `.tmp-beam/captions.txt` — đúng 5 dòng, mỗi dòng một caption tiếng Việt cho video bán xoài cát
   (TikTok, người xem là mẹ bỉm ở thành phố). Mỗi dòng **≤ 60 ký tự** (tính cả dấu cách). Không đánh số, không emoji.
2. `.tmp-beam/meta.json` — JSON đúng cú pháp: `{"captions": [5 chuỗi giống hệt file txt], "total_chars": <tổng ký tự của 5 caption>}`.

## Xong khi
`qc=` pass. Trả lời ngắn: 1 câu mô tả đã làm gì.
