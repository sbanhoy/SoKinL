# Task: sell-facts — parsePrice (giá trong câu người bán)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("Sửa khâu viết trước" — hợp đồng dữ liệu video bán hàng, 24/11/2026)
approved_at=2026-11-24T07:00+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/sell-facts.mjs
write_scope=.agents/runs/w1-price/**
qc=node tools/studio-ci/checks/check-sell-facts.mjs --only=price
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ ngắn. Chỉ sửa THÂN hàm `parsePrice` trong `sokinl-ai/app/tools/sell-facts.mjs` (đọc dòng 1–45: hằng `COUNT_UNITS`, `CONTAINERS` và comment đặc tả). Có thể thêm hàm phụ KHÔNG export ngay trên `parsePrice`.

## Việc phải làm
Viết thân `parsePrice(text)` đúng THUẬT TOÁN + VÍ DỤ trong comment. Lưu ý:
- Regex có chữ tiếng Việt: dùng cờ `u` và `(?![\p{L}])` thay cho `\b`.
- "Số" khớp nhánh 1 `\d{1,3}(?:[.,]\d{3})+` = có dấu ngăn nghìn (bỏ dấu khi lấy chữ số); nhánh 2 `\d+(?:[.,]\d+)?` có `[.,]` = thập phân.
- Không phải chuỗi hoặc rỗng → `null`.

## Cấm
Chỉ ghi trong `write_scope`. Không đổi chữ ký/các hàm khác. Không restart, không render.

## Acceptance
- [ ] qc pass. RESULT.md ≤ 3 dòng.
