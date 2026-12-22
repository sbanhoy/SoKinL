# Task: Đọc trạng thái và log com.sokinl.studio, com.sokinl.sre-daemon (exit -15)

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
approved_at=2026-12-22T09:02:53+07:00
map_note=khong-doi: chỉ đọc trạng thái LaunchAgent và log, ghi báo cáo trong .agents/reports/doc-log-studio-sre-1222
muc_tieu_cha=M-NEN
write_scope=.agents/reports/doc-log-studio-sre-1222/**
qc=test -s .agents/reports/doc-log-studio-sre-1222/REPORT.md
qc=grep -q "com.sokinl.studio" .agents/reports/doc-log-studio-sre-1222/REPORT.md
qc=grep -q "com.sokinl.sre-daemon" .agents/reports/doc-log-studio-sre-1222/REPORT.md
-->

## Mục tiêu
Làm rõ vì sao LaunchAgent `com.sokinl.studio` và `com.sokinl.sre-daemon` có mã thoát `-15` trong NOW mục 5: bị dừng chủ động hay bị kill bất thường. Chỉ đọc trạng thái và log, ghi báo cáo có bằng chứng; không bật/tắt/restart dịch vụ.

## Input
- `NOW.md` mục 5 (LaunchAgent `com.sokinl.*` có exit ≠ 0).
- Kết quả `launchctl list` (chỉ đọc) lọc hai nhãn `com.sokinl.studio`, `com.sokinl.sre-daemon`.
- Log gần nhất của hai nhãn nếu có trong workspace hoặc `/tmp` (không đọc file khoá; che mọi khoá/token nếu vô tình thấy).
- Không đọc bộ kiểm; không quét `.agents/tasks/`.

## Việc phải làm
1. Chạy `launchctl list` và ghi cho từng nhãn: có pid hay không, mã thoát, trạng thái.
2. Chỉ khẳng định dịch vụ chết khi `launchctl list` không có pid; `exit -15` là mã thoát lần trước (SIGTERM), không phải bằng chứng đang chết.
3. Tìm log lỗi/dừng gần nhất của hai nhãn; ghi vài dòng chính kèm thời điểm, phân biệt dấu hiệu dừng chủ động (unload/stop, SIGTERM theo lịch) với kill bất thường; thiếu log thì ghi rõ chưa đủ bằng chứng.
4. Ghi `.agents/reports/doc-log-studio-sre-1222/REPORT.md` (≤ 30 dòng): bảng `| nhãn | pid | mã thoát | bằng chứng log | nhận định | khuyến nghị |`.
5. Không restart/bật/tắt job, không sửa plist, không gọi mạng.

## Acceptance (đo được)
- [ ] `.agents/reports/doc-log-studio-sre-1222/REPORT.md` tồn tại, nêu cả `com.sokinl.studio` và `com.sokinl.sre-daemon`, có pid (nếu có) và mã thoát
- [ ] Chỉ kết luận chết khi thiếu pid trong `launchctl list`; nêu rõ bằng chứng hoặc lý do thiếu log
- [ ] Không ghi file ngoài `write_scope`; không đụng `sokinl-ai`, `skills/minimal-talking-head`, `AGENTS.md`
- [ ] Tất cả `qc=` pass

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không restart/stop/launchctl đổi trạng thái, không gọi `gflow`.
- Không đọc file khoá: `~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch thì ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
