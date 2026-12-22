# Task: Đọc log LaunchAgent com.sokinl.backup-drive exit 1 và báo trạng thái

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
approved_at=2026-12-22T06:05:00+07:00
map_note=khong-doi: chỉ đọc trạng thái LaunchAgent và ghi báo cáo, không đổi hệ thống
muc_tieu_cha=M1208-DRIVE
write_scope=.agents/reports/doc-log-backup-drive-1222/**
qc=test -s .agents/reports/doc-log-backup-drive-1222/REPORT.md
qc=grep -q "com.sokinl.backup-drive" .agents/reports/doc-log-backup-drive-1222/REPORT.md
-->

## Mục tiêu
Làm rõ vì sao LaunchAgent `com.sokinl.backup-drive` có lần chạy gần nhất exit 1 (NOW mục 5) trong khi lộ trình ghi `backup-drive` đang tạm dừng. Chỉ đọc trạng thái và log, ghi báo cáo có bằng chứng; không bật/tắt/restart job.

## Input
- `NOW.md` mục 5 (LaunchAgent `com.sokinl.*` có exit ≠ 0)
- `map/kenh/lo-trinh.md` mục Hiện trạng (backup-drive tạm dừng)
- Trạng thái `launchctl list` (chỉ đọc)
- Log gần nhất của nhãn nếu có trong workspace hoặc `/tmp` (không đọc file khoá)

## Việc phải làm
1. Chạy `launchctl list` và tìm dòng `com.sokinl.backup-drive`: ghi pid (nếu có), mã thoát, nhãn.
2. Chỉ khẳng định dịch vụ chết khi `launchctl list` không có pid; exit 1 lần trước không phải bằng chứng chết.
3. Tìm log lỗi gần nhất của nhãn, ghi vài dòng lỗi chính; che mọi khoá/token nếu vô tình thấy.
4. Đối chiếu với lộ trình (tạm dừng) để nêu giả thuyết có căn cứ; nếu thiếu log thì ghi rõ chưa đủ bằng chứng.
5. Ghi `.agents/reports/doc-log-backup-drive-1222/REPORT.md` (≤ 30 dòng): trạng thái, pid, mã thoát, bằng chứng, khuyến nghị. Không restart, không sửa gì.

## Acceptance (đo được)
- [ ] `.agents/reports/doc-log-backup-drive-1222/REPORT.md` tồn tại, không rỗng
- [ ] REPORT nêu rõ pid/có pid không, mã thoát, log hoặc lý do thiếu log; chỉ kết luận chết khi thiếu pid trong `launchctl list`
- [ ] Không ghi file ngoài `write_scope`; không chạy lệnh xoá/mạng/push/restart/stop dịch vụ
- [ ] Tất cả `qc=` pass

## Ràng buộc
- Chỉ đọc; không bật/tắt/restart job, không đăng bài, không gửi Telegram, không in khoá/token.
- Không đọc file khoá: `~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch thì ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
