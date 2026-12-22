# Task: Kiểm LaunchAgent com.sokinl.claude-rc thoát mã 1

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
approved_at=2026-12-22T03:05:00+07:00
map_note=khong-doi: chỉ kiểm một LaunchAgent và ghi báo cáo, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/reports/kiem-claude-rc-1222/**
qc=test -f .agents/reports/kiem-claude-rc-1222/REPORT.md
-->

## Mục tiêu
Xác định trạng thái thật của LaunchAgent `com.sokinl.claude-rc` (NOW ghi exit 1 ở lần chạy gần nhất) và ghi báo cáo ngắn: có pid hay không, mã thoát, vài dòng log lỗi cuối nếu có, khuyến nghị việc tiếp theo. Chỉ đọc, không sửa, không restart, không gọi mạng.

## Input
- `NOW.md` mục 5 (LaunchAgent `com.sokinl.*` có exit ≠ 0)
- Trạng thái lấy từ `launchctl list` (chỉ đọc)
- Log gần nhất của nhãn nếu có trong workspace hoặc `/tmp` (không đọc file khoá)

## Việc phải làm
1. Chạy `launchctl list` và tìm dòng `com.sokinl.claude-rc`: ghi pid (nếu có), mã thoát, nhãn.
2. Chỉ khẳng định dịch vụ chết khi `launchctl list` không có pid; exit -15/1 lần trước không phải bằng chứng chết.
3. Tìm log lỗi gần nhất của nhãn; che mọi khoá/token nếu vô tình thấy (không chép giá trị khoá vào báo cáo).
4. Ghi `.agents/reports/kiem-claude-rc-1222/REPORT.md` (≤ 30 dòng): trạng thái, pid, mã thoát, bằng chứng, khuyến nghị. Không restart, không sửa gì.

## Acceptance (đo được)
- [ ] `.agents/reports/kiem-claude-rc-1222/REPORT.md` tồn tại, không rỗng
- [ ] REPORT nêu rõ có/không pid và chỉ kết luận chết khi thiếu pid trong `launchctl list`
- [ ] Không ghi file ngoài `write_scope`; không chạy lệnh xoá/mạng/push/restart/stop dịch vụ
- [ ] Tất cả `qc=` pass

## Ràng buộc
- Chỉ đọc; không restart/bật/tắt dịch vụ, không in khoá/token ra báo cáo.
- Không đọc file khoá: `~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch thì ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
