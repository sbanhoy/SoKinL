# Task: Kiểm trạng thái LaunchAgent `com.sokinl.claude-rc` đang exit 1 (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-21T03:11:00+07:00
map_note=khong-doi: chi doc va ghi bao cao trong .agents/reports/claude-rc-1221, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/claude-rc-1221/**
qc=test -s .agents/reports/claude-rc-1221/BAO-CAO.md
qc=grep -Eq '^(LAUNCHCTL_CO_PID|EXIT_GAN_NHAT|NGUYEN_NHAN_NGHI)=' .agents/reports/claude-rc-1221/BAO-CAO.md
-->

## Mục tiêu
Xác định `com.sokinl.claude-rc` có đang chạy hay không và vì sao exit 1, bằng `launchctl list` và log đọc-được, trước khi cân nhắc phiếu restart.

## Input
- `NOW.md` mục 5 (LaunchAgent exit ≠ 0).
- `map/he-thong/dich-vu.md` nếu có mô tả dịch vụ.
- Log của `com.sokinl.claude-rc` trong workspace hoặc `~/Library/Logs` (chỉ đọc phần liên quan, không in token/khoá).

## Việc phải làm
1. Chạy `launchctl list | grep com.sokinl.claude-rc` (chỉ đọc) để lấy PID và mã thoát hiện tại; ghi `LAUNCHCTL_CO_PID=co|khong`.
2. Đọc log gần nhất của dịch vụ (không in giá trị khoá/token) để tìm nguyên nhân exit 1; ghi `EXIT_GAN_NHAT=<mã + thời điểm nếu có>`.
3. Kết luận `NGUYEN_NHAN_NGHI=<1 dòng ngắn hoặc "chua-ro">`; nếu cần restart, ghi rõ đó là việc R3a phải lập phiếu, không tự làm.

## Acceptance (đo được)
- [ ] Artifact: `.agents/reports/claude-rc-1221/BAO-CAO.md` tồn tại, có đúng 3 dòng khoá `LAUNCHCTL_CO_PID=`, `EXIT_GAN_NHAT=`, `NGUYEN_NHAN_NGHI=`.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi ngoài `write_scope`, không restart/bật/tắt dịch vụ, không gọi mạng, không xoá file.

## Ràng buộc
- Chỉ đọc; tuyệt đối không `launchctl kickstart/stop/bootstrap` hay sửa plist.
- Không in khoá/token ra báo cáo.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- không

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
