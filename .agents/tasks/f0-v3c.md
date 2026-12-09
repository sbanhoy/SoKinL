# Task: F0 v3c — khoanh dòng "$20 if billed monthly" trên ảnh thẻ Claude Pro

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=low
approved_by=anh Long ("Dùng logo + ảnh thật", 14/11/2026); Claude quyết cách sửa sau khi v3b dừng đúng luật
approved_at=2026-11-14T18:05+07:00
resource=heavy
subagents=no
write_scope=work/2026-11-14-f0-footage/v3b/**
write_scope=work/2026-11-14-f0-footage/out/f0.v3b-effects.mp4
write_scope=work/2026-11-14-f0-footage/out/v3b-layout.json
write_scope=work/2026-11-14-f0-footage/qc/**
write_scope=work/2026-11-14-f0-footage/RESULT-v3b.md
write_scope=.agents/runs/f0-v3c/**
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-price-card.py work/2026-11-14-f0-footage/v3b/assets/claude-pro-card.png '$20 if billed monthly'
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-f0-v2.py work/2026-11-14-f0-footage v3b
qc=test -f work/2026-11-14-f0-footage/qc/sheet-v3b.jpg
-->

## Quyết định của Claude
Trang giá Claude không còn nút Monthly; thẻ Pro thật ghi "$17 … annual … **$20 if billed monthly**". Giữ ẢNH THẬT, không cắt bỏ $17, nhưng làm rõ cho người xem:
1. Dùng thẻ Pro đã cắt trong `v3b/assets/claude-pro-card.png` (giữ nguyên ảnh gốc; muốn phóng to thì cắt từ `raw-claude-pricing.png`).
2. Trong cảnh e3, **khoanh nổi dòng "$20 if billed monthly"**: khung bo góc màu nhấn #FFD23F + mũi tên ngắn, xuất hiện 0,3 s sau khi thẻ vào. Ảnh thẻ to hơn v3 (rộng ≥ 420 px) để dòng chữ đọc được trên điện thoại.
3. Dòng chú thích dưới thẻ: "Ảnh chụp trang giá Claude · 14/11/2026 · $20 nếu trả theo tháng, $17/tháng nếu trả theo năm".
4. Chữ to "20 USD / mỗi tháng" giữ nguyên. Không đổi gì ở các cảnh khác.
5. Render → `out/f0.v3b-effects.mp4`, `out/v3b-layout.json` (ảnh = `"kind":"image"`; khung khoanh = `"kind":"image"`), `qc/sheet-v3b.jpg`.
6. Tự soi `qc/sheet-v3b.jpg` (đường dẫn tuyệt đối): dòng "$20 if billed monthly" có đọc được và được khoanh không.
7. Cập nhật `RESULT-v3b.md` (status, đã đổi gì, kết quả 3 dòng qc, nhận xét tự soi).
Không sửa `v3/`. Không xoá gì.
