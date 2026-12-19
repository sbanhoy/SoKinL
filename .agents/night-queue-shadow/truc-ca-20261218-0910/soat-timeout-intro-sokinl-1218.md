# Task: Soát timeout intro-sokinl-v3-tieng.lan1 (1/3 FAIL, chỉ ghi nhận nguyên nhân)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=10
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-18T02:15:00.000Z
map_note=khong-doi: chi doc log va ghi bao cao trong .agents/reports
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-timeout-intro-sokinl-1218/**
qc=test -s .agents/reports/soat-timeout-intro-sokinl-1218/BAO-CAO.md
qc=grep -q "^## Kết luận" .agents/reports/soat-timeout-intro-sokinl-1218/BAO-CAO.md
-->

## Mục tiêu
Ghi nhận nguyên nhân mục QC FAIL của run `intro-sokinl-v3-tieng.lan1` (timeout, 1/3 FAIL) để mốc M-NEN có bằng chứng sửa xưởng; chỉ đọc và ghi báo cáo, không chạy lại render.

## Đầu vào (chỉ đọc)
- Thư mục run trong `.agents/runs/` có tên chứa `intro-sokinl-v3-tieng` (RESULT.md, RESULT.json, QC.json, log nếu có)
- `.agents/state/run-ledger.csv` dòng của run này (nếu có)
- `NOW.md` mục 2 (QC đỏ trong 24h)

## Việc phải làm
1. Tìm đúng thư mục run bằng tên và ghi đường dẫn thật; nếu không có thư mục thì ghi rõ "không thấy thư mục run" và chỉ dùng dòng trong `NOW.md`.
2. Trích mục QC FAIL, lệnh QC, thời gian/exit nếu có; xác định bước nào bị timeout (hoặc ghi "không đủ bằng chứng xác định bước").
3. Ghi báo cáo `.agents/reports/soat-timeout-intro-sokinl-1218/BAO-CAO.md` gồm bảng `| hạng mục | bằng chứng/đường dẫn | ghi chú |`, mục `## Kết luận` (2-4 dòng) và đề xuất bước sửa hẹp nhất (không tự làm).

## Acceptance (đo được)
- [ ] `.agents/reports/soat-timeout-intro-sokinl-1218/BAO-CAO.md` tồn tại, có mục `## Kết luận`, nêu rõ mục QC FAIL và nguyên nhân/không đủ bằng chứng.
- [ ] Mọi `qc=` pass.
- [ ] Chỉ đọc file đầu vào, chỉ ghi trong `write_scope`; không chạy lại render/task, không gọi mạng, không xoá, không push, không `launchctl`.
- [ ] Báo cáo có mục `Lệch spec` (ghi `không` nếu không lệch).

## Ràng buộc
- Không đọc `.agents/config/*.yml`, `.env*`, `~/.config/sokinl/secrets.env`, không in khoá.
- Không sửa bộ kiểm, không nới `qc=`.
- Thời gian tối đa: `timeout_min` phút. Hết giờ thì ghi phần đã làm và việc còn lại.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
