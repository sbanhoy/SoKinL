# Task: Kiểm trạng thái 2 LaunchAgent studio và sre-daemon (chỉ đọc, shadow)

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
approved_at=2026-12-21T06:12:00+07:00
map_note=khong-doi: chi doc va ghi bao cao trong .agents/reports/launchagent-studio-sre-1221
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/reports/launchagent-studio-sre-1221/**
qc=test -s .agents/reports/launchagent-studio-sre-1221/BAO-CAO.md
qc=grep -Eq '^(LAUNCHCTL_STUDIO|LAUNCHCTL_SRE|NGUYEN_NHAN_NGHI)=' .agents/reports/launchagent-studio-sre-1221/BAO-CAO.md
-->

## Mục tiêu
Xác nhận bằng bằng chứng chỉ-đọc trạng thái hiện tại của `com.sokinl.studio` và `com.sokinl.sre-daemon` (NOW.md mục 5 báo exit -15), vì exit -15 chỉ là mã thoát lần trước, chưa chứng minh dịch vụ đang chết. Không khởi động lại, không sửa gì.

## Input
- `NOW.md` mục 5 (LaunchAgent `com.sokinl.*` có exit ≠ 0).
- Kết quả chỉ-đọc của `launchctl list` lọc nhãn `com.sokinl.studio`, `com.sokinl.sre-daemon`.
- Log của launchd/agent liên quan nếu có trong workspace hoặc `~/Library/Logs` (chỉ đọc, không in khoá/token).
- `.agents/roles/truc-ca/CARD.md` mục Cấm về cách khẳng định dịch vụ chết.

## Việc phải làm
1. Chạy chỉ-đọc `launchctl list | grep -E 'com\.sokinl\.(studio|sre-daemon)' || true`; ghi kết quả thô (cột PID, mã thoát, nhãn) vào báo cáo. Có PID thì dịch vụ đang chạy; không có PID mới kết luận không chạy.
2. Đọc log liên quan nếu có để nêu nguyên nhân nghi (ví dụ thoát bởi tín hiệu, lỗi cấu hình, chưa từng chạy) kèm đường dẫn bằng chứng.
3. Ghi `.agents/reports/launchagent-studio-sre-1221/BAO-CAO.md` có đúng các dòng khoá `LAUNCHCTL_STUDIO=`, `LAUNCHCTL_SRE=`, `NGUYEN_NHAN_NGHI=`.
4. Không làm `claude-rc` (đã có task `kiem-claude-rc-exit-1221` trong hàng đợi thật; không đề xuất trùng). Không restart/bootstrap/bootout/load/unload/kickstart, không sửa plist, không gọi mạng, không gửi Telegram.

## Acceptance (đo được)
- [ ] `.agents/reports/launchagent-studio-sre-1221/BAO-CAO.md` tồn tại, có đủ 3 dòng khoá.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`, không chạy lệnh đổi trạng thái dịch vụ.

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl thao tác thay đổi.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
