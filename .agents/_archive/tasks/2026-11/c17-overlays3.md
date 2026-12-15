# Task: Lớp phủ vòng 3 — hết đè HUD (option-compare), hết chữ lẻ dòng (tech)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026)
approved_at=2026-11-14T17:05+07:00
resource=light
subagents=no
write_scope=sokinl-core/engines/**
write_scope=tools/core/overlay-geometry.mjs
write_scope=tools/core/overlay-geometry.test.mjs
write_scope=tools/core/overlay-compare.sh
write_scope=.agents/runs/c17-overlays3/**
qc=node --check tools/core/overlay-geometry.mjs
qc=node tools/studio-ci/checks/check-overlays.mjs
qc=node tools/studio-ci/checks/check-overlays3.mjs
-->

## Claude soi ảnh vòng 2 (khung thật, cỡ lớn)
- **comic: ĐẠT** — giữ nguyên, không sửa thêm.
- **tech:** khung 0,5 s có hook (tốt), nội dung lấp khung (tốt). LỖI: chữ to lên nhưng cột hai bên giữ độ rộng cũ → **xuống dòng lẻ 1 chữ**: "Đáng nâng khi / chọn thiết / bị", "Nhà đông thiết / bị", "nhiều kết / nối", "Cloud game, / VR", "cần độ trễ / thấp", "Mạng nhà còn / chậm".
- **option-compare:** thẻ/cột cao hơn (tốt). LỖI NẶNG: nội dung kéo lên y330 nên **đè lên thanh HUD** ("AGENTVID … ● REC 00:00:07"): "1 CÁCH" nằm trên thanh; số thẻ 01–04 và chữ PREMIERE/AFTER FX chồng chữ REC; cảnh trích dẫn: chữ "KHÔNG CÓ CÔNG CỤ…" đè thanh HUD và đè dấu ngoặc kép.
- Bộ kiểm vòng 2 bỏ lọt cả hai vì không có role HUD và không đo số dòng; ảnh ghép 360 px quá nhỏ để model thấy chồng lấn → vòng 3 soi TỪNG khung 720 px.

## Việc phải làm
1. `overlay-geometry.mjs`: (a) role `hud` từ `roles.json` (thanh đầu/chân, nhãn REC, số đếm, khung trang trí cố định — khai đúng phần tử, không khai cả nền); (b) với mỗi phần tử chữ thêm `lines` (số dòng hiển thị, đếm bằng `Range.getClientRects()` gộp theo top) và `lastLineWords` (số từ trên dòng cuối).
2. **option-compare:** đẩy vùng nội dung xuống DƯỚI thanh HUD (đỉnh nội dung ≥ đáy HUD + 24 px) mà vẫn giữ đáy ~y1420–1440 và chữ to ≥ 1,15× so với gốc (ngưỡng vòng 2 vẫn phải đạt); cảnh trích dẫn: chữ không đè dấu ngoặc và không đè HUD.
3. **tech:** hết chữ lẻ dòng: nới cột chữ/giảm khoảng đệm, `text-wrap: balance` (Chrome của HyperFrames hỗ trợ) hoặc rút cỡ chữ riêng cho cột phải; chữ trung vị vẫn ≥ 1,15× gốc.
4. Tự soi sau mỗi lần sửa: `tools/core/overlay-compare.sh <kit>` rồi `tools/llm/look.mjs` trên TỪNG khung đã thu 720 px (không hỏi trên ảnh ghép nhỏ). Ghi câu trả lời vào RESULT. Tối đa 4 vòng.
5. Cập nhật `OVERLAYS.md`.

## Cấm
- Chỉ ghi trong `write_scope`; KHÔNG sửa lớp phủ comic. Không sửa template kit, project mẫu, `sokinl-ai/**`, `sokinl-core/pipeline/**`, `sokinl-core/core.json`. Không render video đầy đủ, không restart. Gọi LLM thật ≤ 80 lần. Ghi file từng phần nhỏ.

## Acceptance
- [ ] 3 lệnh `qc=` pass (vòng 3 chạy lại cả bộ kiểm vòng 2). Claude vẫn tự soi ảnh cuối.
