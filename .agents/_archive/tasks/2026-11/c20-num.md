# Task: số trên bảng tech phải đúng như lời đọc (dec + dấu cách đơn vị)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("làm đợt 2C nhé" + "Giao DSH kiểu mới" — 14/11/2026)
approved_at=2026-11-14T21:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-tech.mjs
write_scope=.agents/runs/c20-num/**
qc=node --check sokinl-ai/app/tools/board-tech.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs --only=tech,num
qc=node tools/studio-ci/checks/check-board-util.mjs
-->

## LUẬT LÀM VIỆC
- **KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Chỉ đọc/sửa `board-tech.mjs`. Mỗi lượt nghĩ ngắn rồi gọi công cụ.

## Lỗi (Claude dựng thật 14/11 22:11)
Lời "Wi-Fi 7 nhanh hơn 2,4 lần" → màn hình **"2lần"**; lời "9,6 Gbps" → thanh **"10 Gbps"**. Kit đếm số theo `dec` (mặc định 0 → làm tròn) và ghép `suffix` liền sau số.

## Việc phải làm (1 hàm nội bộ mới + gọi ở `normalizeTechBoard` cho cảnh giữa sau `polishDisplay`)
- `stat`: nếu `value` không nguyên và `dec` thiếu/nhỏ hơn số chữ số thập phân của `value` → `dec` = số chữ số thập phân (2.4 → 1). `suffix` bắt đầu bằng chữ cái (không phải "%", "×", "x", "+") và chưa có dấu cách đầu → thêm 1 dấu cách (" lần", " Gbps"). Không đổi `value`.
- `bars`: mỗi bar có `value` không nguyên → `dec` như trên (9.6 → 1); bar nguyên thì không đặt `dec` > 0.
- Ghi repairs khi sửa.

## Cấm
Chỉ ghi `board-tech.mjs`. Không gọi LLM, không restart, không sửa bộ kiểm.

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 5 dòng.
