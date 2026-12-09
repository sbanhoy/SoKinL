# Task: F0 v4 (tiếp) — CHỈ dựng + kiểm, dùng lại chỉnh màu/matte đã có

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=70
risk=low
approved_by=anh Long ("Duyệt, làm đi" — 14/11/2026); giao lại 1 lần sau khi f0-v4 hết giờ
approved_at=2026-11-14T20:15+07:00
resource=heavy
subagents=no
write_scope=work/2026-11-14-f0-footage/v4/**
write_scope=work/2026-11-14-f0-footage/out/f0.v4-effects.mp4
write_scope=work/2026-11-14-f0-footage/out/f0.v4-effects-draft.mp4
write_scope=work/2026-11-14-f0-footage/out/v4-base.mp4
write_scope=work/2026-11-14-f0-footage/out/v4-layout.json
write_scope=work/2026-11-14-f0-footage/qc/**
write_scope=work/2026-11-14-f0-footage/RESULT-v4.md
write_scope=.agents/runs/f0-v4b/**
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-f0-v2.py work/2026-11-14-f0-footage v4
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-f0-v4.py work/2026-11-14-f0-footage /Users/luongthanhvanlong/VScode/Content\ Creater
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-price-card.py work/2026-11-14-f0-footage/v4/assets/claude-pro-card.png '$20 if billed monthly'
qc=test -f work/2026-11-14-f0-footage/qc/sheet-v4.jpg
-->

## Bối cảnh
Task `f0-v4` (đọc `.agents/tasks/f0-v4.md` để biết đủ yêu cầu thẩm mỹ) đã làm xong và **KHÔNG được làm lại**:
`v4/graded-base.mp4` (chỉnh màu toàn video), `v4/matte/` (mask mọi khung), `v4/assets/`, `v4/events.json`, `v4/faces.json`, `v4/segments.json`, `v4/words-final.json`, `v4/grade.py`. Phiên trước hết giờ khi đang viết `render.py`.

## Việc (theo thứ tự, mỗi bước xong ghi 1 dòng vào RESULT-v4.md)
1. Kiểm nhanh các file trên tồn tại và đúng độ dài (ffprobe), đúng 1 lần. Thiếu gì → chỉ làm lại đúng phần thiếu.
2. `out/v4-base.mp4` = chép `out/v3b-base.mp4` (bản CHƯA chỉnh màu, để bộ kiểm so sánh).
3. Viết `v4/render.py` dựng trên `v4/graded-base.mp4` theo `f0-v4.md` mục 2–8 (phụ đề brand, chữ to glow, thẻ theme claude/deepseek, logo hãng dạng ô app, pixel wipe, e8, watermark). Dùng lại mã `v3b/render.py` càng nhiều càng tốt — chỉ đổi màu/font/hiệu ứng theo `brand/sokinl/brand.json`. **Không tái cấu trúc.**
4. Render nháp nửa độ phân giải trước (`out/f0.v4-effects-draft.mp4`), xuất `qc/sheet-v4.jpg`, tự soi vòng 1 (3 điểm xấu nhất → sửa).
5. Render bản đủ `out/f0.v4-effects.mp4` + `out/v4-layout.json` (đủ trường như f0-v4.md mục 9), soi vòng 2.
6. Chạy 3 bộ kiểm tới 0 FAIL. Không sửa bộ kiểm.
Nếu còn ≤ 10 phút mà chưa xong bước 5: dừng, ghi RESULT phần đã xong + việc còn lại (đừng để mất kết quả).
