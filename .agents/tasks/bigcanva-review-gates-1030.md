# Task: review gate A + B độc lập cho video mẫu big-canvas

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=20
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T13:15+07:00
write_scope=big-canvas-sample-9x16/review/**
write_scope=big-canvas-sample-9x16/snapshots/**
qc=test -f big-canvas-sample-9x16/review/content-review.md
qc=cd big-canvas-sample-9x16 && python3 scripts/review-gate.py require --project . --gates A,B
-->

## Mục tiêu
Bạn là **người review độc lập** (không phải người dựng) cho project `big-canvas-sample-9x16` (video mẫu kit #9, 100,5 s, đã render). Chạy **gate A (nội dung)** và **gate B (UI)** theo đúng quy trình của kit, tự stamp bằng tên bạn, kết thúc bằng PASS/FAIL + danh sách lỗi (nếu có).

## Input
- Project: `big-canvas-sample-9x16/` — `data/script.json` (8 scene, tiếng Việt), `data/storyboard.json` (hub + 6 nhánh + recap), `data/facts.md`, `index.html` (đã inject TIMING), `renders/sokinl-ai.mp4` (đã render, đừng render lại).
- Quy trình: `~/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/references/review-gates.md` (đọc kỹ bảng gate A/B + mục "Who reviews").
- Kit: `~/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16` (`references/writing-voice.md`, `references/craft.md` để đối chiếu lỗi).

## Việc phải làm
1. `cd big-canvas-sample-9x16`
2. **Gate A**: `python3 scripts/review-motion-script.py --project .` → đọc `review/content-review.md`, xử lý từng cảnh báo (nếu là lỗi thật thì ghi lỗi + file/field; nếu chấp nhận được thì ghi lý do vào phần ghi chú), mở `data/facts.md` đối chiếu các claim trên map (nguồn là quy trình nội bộ, không có link ngoài), trả lời từng mục checklist trong file review. Nếu script yêu cầu `review/plain-retell.json` (khi `data/script.json` có `audience`) thì đóng vai người trong `audience` và điền đúng template; nếu không yêu cầu thì ghi rõ "không yêu cầu".
3. **Gate B**: `python3 scripts/review-ui.py --project . --capture` → mở `review/ui-contact-sheet.jpg` và các frame trong `snapshots/`, kiểm theo checklist (bản đồ chỉ hiện thứ voice nói, không cắt chữ/không lệch khung, sticky recap che map có chủ đích, pen không vẽ tràn scene). Ghi từng mục + lỗi cụ thể (scene id, field).
4. **Stamp** (bạn tự stamp):
   ```bash
   python3 scripts/review-gate.py stamp --project . --gate A --reviewer "gemini-3.8-flash-high (worker)" --reviewer-kind model --author "lead (DSH)" --verdict pass --notes "<cách xử lý từng cảnh báo>"
   python3 scripts/review-gate.py stamp --project . --gate B --reviewer "gemini-3.8-flash-high (worker)" --reviewer-kind model --author "lead (DSH)" --verdict pass --notes "<...>"
   ```
   Chỉ stamp `pass` khi thật sự đạt; nếu có lỗi blocking thì stamp `fail`/không stamp và ghi rõ lỗi.
5. Chạy lại `python3 scripts/review-gate.py require --project . --gates A,B` để chắc stamp còn hiệu lực trên file hiện tại.

## Acceptance (đo được)
- [ ] `review/content-review.md` có checklist đã trả lời + ghi chú xử lý cảnh báo.
- [ ] Stamp A và B tồn tại, reviewer kind = model, reviewer khác author ("lead (DSH)").
- [ ] `python3 scripts/review-gate.py require --project . --gates A,B` exit 0.
- [ ] Báo cáo PASS/FAIL + danh sách lỗi; 0 file ngoài `review/**`, `snapshots/**` bị sửa.

## Ràng buộc
- **KHÔNG render lại** (`render-and-verify`), **KHÔNG sửa** `data/*.json`, `index.html`, `out/**`, `renders/**`, `sokinl-ai/**`. Chỉ ghi trong `review/**` và `snapshots/**`.
- Nếu phát hiện lỗi cần sửa nội dung/hình: **chỉ báo cáo**, không tự sửa (sửa sẽ làm stamp/render cũ stale — lead sẽ quyết).
- Gate C (xem MP4) không cần làm trong task này.
- Không in API key, không gọi mạng ngoài.

## Báo cáo cần có (RESULT.md)
- Kết luận gate A / gate B (pass/fail), danh sách cảnh báo gốc + cách xử lý, danh sách lỗi kèm scene id/field, lệnh stamp đã chạy + output `require`, việc tiếp theo.
