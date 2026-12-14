# Task: F0 v3b — chụp lại thẻ Claude Pro ở chế độ TRẢ THEO THÁNG ($20)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=30
risk=low
approved_by=anh Long ("Dùng logo + ảnh thật", 14/11/2026); Claude phát hiện lỗi sự thật ở v3
approved_at=2026-11-14T18:00+07:00
resource=heavy
subagents=no
write_scope=work/2026-11-14-f0-footage/v3b/**
write_scope=work/2026-11-14-f0-footage/out/f0.v3b-effects.mp4
write_scope=work/2026-11-14-f0-footage/out/v3b-base.mp4
write_scope=work/2026-11-14-f0-footage/out/v3b-layout.json
write_scope=work/2026-11-14-f0-footage/qc/**
write_scope=work/2026-11-14-f0-footage/RESULT-v3b.md
write_scope=.agents/runs/f0-v3b/**
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-price-card.py work/2026-11-14-f0-footage/v3b/assets/claude-pro-card.png '$20' '$17'
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-f0-v2.py work/2026-11-14-f0-footage v3b
qc=test -f work/2026-11-14-f0-footage/qc/sheet-v3b.jpg
-->

## Lỗi
Ở v3, ảnh chụp thẻ Claude Pro (`v3/assets/claude-pro-card.png`) hiện **$17** (giá trả theo năm), nằm cạnh chữ to "20 USD mỗi tháng" → người xem thấy mâu thuẫn. Anh nói "20 đô" = giá trả theo tháng.

## Việc
1. Chép `v3/` → `v3b/`, `out/v3-base.mp4` → `out/v3b-base.mp4`. Không sửa `v3/`.
2. Chụp lại https://claude.com/pricing bằng Chrome thật, **chuyển công tắc sang trả theo tháng (Monthly)** trước khi chụp (bấm nút chuyển trên trang bằng script; không đăng nhập, không bấm mua). Cắt đúng thẻ Pro → `v3b/assets/claude-pro-card.png`. Ảnh phải đọc được **$20**, không có **$17**.
   - Không chuyển được sang Monthly → dừng, ghi RESULT, KHÔNG dùng ảnh $17.
3. Cập nhật `v3b/assets/SOURCES.md` (ghi "chế độ Monthly", ngày 2026-11-14).
4. Render lại → `out/f0.v3b-effects.mp4`, `out/v3b-layout.json`, `qc/sheet-v3b.jpg`. Không đổi gì khác so với v3.
5. Tự soi `qc/sheet-v3b.jpg` (đường dẫn tuyệt đối), xác nhận thẻ e3 hiện $20.
6. Ghi `RESULT-v3b.md` ngắn: đã đổi gì, kết quả 3 dòng qc.
