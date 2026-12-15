# Task: hedge.mjs phần 1/3 — normNum, numbersIn, hasHedge

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=12
risk=normal
approved_by=anh Long ("Sửa khâu viết" — 15/11/2026)
approved_at=2026-11-15T09:30+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/hedge.mjs
write_scope=.agents/runs/h1a-hedge-num/**
qc=node tools/studio-ci/checks/check-hedge.mjs --only=num
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ NGẮN: thuật toán đã cho sẵn bên dưới, chỉ cần chép thành JS rồi chạy qc. Mỗi Edit thay đúng 1 hàm. Chỉ làm 3 hàm này, KHÔNG đụng 3 hàm còn lại (vẫn để `throw`).

## Việc phải làm — thay thân 3 hàm trong `sokinl-ai/app/tools/hedge.mjs`
**normNum(raw)**
```
s = String(raw).trim()
nếu /^\d{1,3}(\.\d{3})+(,\d+)?$/ khớp s → trả s bỏ hết ".", rồi đổi "," thành "."
ngược lại → trả s đổi "," thành "."
```
**numbersIn(text)** — duyệt `/\d+(?:[.,]\d+)*/g` trên `String(text||"")`, với mỗi khớp `m`:
```
start = m.index; end = start + m[0].length
prevChar = text[start-1]; nếu prevChar là chữ cái (/\p{L}/u) → BỎ
small = m[0] không có "." hay "," và Number(m[0]) < 10
prevTok = text.slice(0, start).trimEnd().split(/\s+/).pop() || ""
nếu small và (prevTok có "-" hoặc /\p{Lu}/u khớp prevTok.slice(1)) → BỎ          // "Wi-Fi 7", "iOS 9"
rest = text.slice(end).match(/^\S*/)[0] bỏ các ký tự "-–—/" ở đầu
unitTok = rest nếu rest !== "" , ngược lại token kế tiếp = (text.slice(end).match(/^\s+(\S+)/) || [])[1] || ""
unit = unitTok.toLowerCase() bỏ các ký tự ,.;:!?)"'” ở CUỐI; nếu unit bắt đầu bằng chữ số → ""
push { raw: m[0], num: normNum(m[0]), unit, start, end }
```
Ví dụ tách token (đọc kỹ, đừng nhầm token sau số khác):
- "iOS 9 có 12 tính năng" → token: [iOS, 9, có, 12, tính, năng]. 9 bị BỎ (prevTok "iOS" có chữ hoa ở vị trí 2). Sau **12** là "tính" → `12:tính`.
- "Bước 2 làm 3 lần" → `2:làm 3:lần` ("Bước" chỉ hoa chữ đầu → giữ).
- "khoảng 300–500 chu kỳ" → 300: rest "–500" → bỏ "–" → "500" bắt đầu bằng số → unit "" ; 500: prevChar "–" không phải chữ → giữ, unit "chu" → `300: 500:chu`.

**hasHedge(str, list = HEDGES)**
```
nếu str chứa bất kỳ ký hiệu nào trong HEDGE_SYMBOLS → true
s = " " + String(str).normalize("NFC").toLowerCase() thay mọi ký tự ,.;:!?()"'“” bằng " ", gộp khoảng trắng, trim + " "
true nếu có p trong list mà s.includes(" " + p + " ")
```

## Cấm
Chỉ ghi trong `write_scope`. Không sửa hằng số, comment đặc tả, 3 hàm còn lại, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] `qc=` pass. RESULT.md ≤ 3 dòng.
