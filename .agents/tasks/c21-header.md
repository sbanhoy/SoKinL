# Task: cảnh giữa tech có tiêu đề phụ (header) + dặn LLM viết bảng đầy đặn hơn

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Làm vòng bố cục" — 15/11/2026)
approved_at=2026-11-15T08:00+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-tech.mjs
write_scope=sokinl-ai/app/tools/board-prompt.mjs
write_scope=.agents/runs/c21-header/**
qc=node --check sokinl-ai/app/tools/board-tech.mjs && node --check sokinl-ai/app/tools/board-prompt.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs
qc=node tools/studio-ci/checks/check-board-util.mjs
-->

## LUẬT LÀM VIỆC
- **KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Chỉ đọc/sửa 2 file trong scope. Mỗi lượt nghĩ ngắn rồi gọi công cụ; mỗi Edit 1 chỗ.

## Bối cảnh
Khuôn kit tech dặn mỗi khung có 3 lớp: header + sơ đồ + chân (chips/note/source). LLM sau Đợt 2C viết bảng chỉ 2 mục, không header → khung thưa (Claude dựng thật 14/11).

## Việc phải làm
1. `board-tech.mjs` (`normalizeTechBoard`, chỉ cảnh GIỮA): board chưa có `header` → gắn `header: { text: polishText(on_screen_text của chính cảnh đó, 40) }` khi chữ màn hình không rỗng, không `isGenericText`, và KHÔNG trùng (so không phân biệt hoa thường, bỏ khoảng trắng thừa) với chữ hiển thị nào đã có trên bảng của cảnh đó. Board đã có header → giữ. Cảnh đầu/cuối không gắn. Ghi repairs khi gắn.
2. `board-prompt.mjs` (tech): thêm 1–2 dòng: cảnh giữa nên có `"header":{"text":"≤ 28 ký tự"}`; mỗi bảng 3–4 mục khi nội dung cho phép (flow 3–4 bước, stack 3–4 dòng, compare 2–3 dòng); có thể thêm `"chips":[{"text","at"}]` hoặc `"note"` ở chân. Giữ chuỗi < 4000 ký tự.

## Cấm
Chỉ ghi 2 file trong scope. Không gọi LLM, không restart, không sửa bộ kiểm.

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 6 dòng.
