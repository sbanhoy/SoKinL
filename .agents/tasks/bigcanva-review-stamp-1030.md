# Task: đọc gate A/B đã chạy sẵn + stamp (review độc lập)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=12
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T13:34+07:00
write_scope=big-canvas-sample-9x16/review/**
qc=cd big-canvas-sample-9x16 && python3 scripts/review-gate.py require --project . --gates A,B
-->

## Bối cảnh
Project `big-canvas-sample-9x16` (video mẫu kit #9, đã render). **Các script gate đã chạy sẵn** — KHÔNG chạy lại chúng (lần trước chạy `review-ui.py --capture` nền bị treo):
- `review/content-review.md` + `content-review.json` — Gate A: 0 error / 0 warning.
- `review/ui-review.md` + `ui-review.json` + `review/ui-contact-sheet.jpg` — Gate B: 0 error / 0 warning, 8 frame.
- `snapshots/frame-0{1..8}-at-*.png` — frame từng scene.

## Việc phải làm (chỉ đọc + ghi trong `review/`, rồi stamp)
1. Đọc `data/script.json`, `data/storyboard.json`, `data/facts.md`, `review/content-review.md`.
2. **Điền checklist Gate A** ngay trong `review/content-review.md`: thay mỗi `- [ ]` thành `- [x]` kèm 1 dòng ngắn "ok — <lý do/bằng chứng>" (kiểm: claim trên map có trong facts.md; không tên brand thật; hook 3 giây; voice nói gì map hiện nấy). Nếu phát hiện lỗi thật: ghi lỗi kèm scene id/field và **không** stamp pass.
3. **Điền checklist Gate B** trong `review/ui-review.md`: mở `review/ui-contact-sheet.jpg` và các file `snapshots/frame-*.png` (đọc ảnh). Trả lời 5 mục, mỗi mục `- [x] ok — <bằng chứng: frame nào, thấy gì>`; nếu thấy lỗi (chữ bị cắt/chồng, dấu tiếng Việt lỗi, số không khớp lời) ghi rõ frame + lỗi và **không** stamp pass.
4. **Stamp** (dùng đúng 2 lệnh này, chạy từ `big-canvas-sample-9x16`):
   ```bash
   python3 scripts/review-gate.py stamp --project . --gate A --reviewer "gemini-3.8-flash-high (worker)" --reviewer-kind model --author "lead (DSH)" --verdict pass --notes "<tóm tắt những gì đã kiểm>"
   python3 scripts/review-gate.py stamp --project . --gate B --reviewer "gemini-3.8-flash-high (worker)" --reviewer-kind model --author "lead (DSH)" --verdict pass --notes "<frame + kết luận>"
   ```
5. Chạy `python3 scripts/review-gate.py require --project . --gates A,B` → phải exit 0.

## Acceptance
- [ ] `review/content-review.md` và `review/ui-review.md`: checklist đã tick + ghi chú bằng chứng.
- [ ] 2 stamp A, B tồn tại (reviewer kind model, reviewer ≠ author "lead (DSH)").
- [ ] `require --gates A,B` exit 0; báo cáo PASS/FAIL + lỗi (nếu có).

## Ràng buộc
- **KHÔNG chạy** `review-ui.py`, `review-motion-script.py`, render, hay lệnh nền dài (lần trước treo vì thế).
- **KHÔNG sửa** `data/**`, `index.html`, `out/**`, `renders/**`, `assets/**`, `sokinl-ai/**` — chỉ `review/**`.
- Nếu **không mở được file ảnh** (môi trường không cho đọc ảnh): dừng, báo status `blocked` với lý do, **tuyệt đối không stamp B**.
