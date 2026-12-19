# Task: Chẩn đoán LaunchAgent com.sokinl.studio và com.sokinl.sre-daemon exit -15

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
approved_at=2026-12-15T09:18:00+07:00
map_note=khong-doi: chi doc log va bao cao, khong restart dich vu
muc_tieu_cha=M-NEN
write_scope=.agents/reports/launchagent-exit15-1215/**
qc=test -s .agents/reports/launchagent-exit15-1215/BAO-CAO.md
qc=grep -q "exit -15" .agents/reports/launchagent-exit15-1215/BAO-CAO.md
-->

## Mục tiêu
Chẩn đoán nguyên nhân hai LaunchAgent `com.sokinl.studio` và `com.sokinl.sre-daemon` có exit -15 trong `NOW.md`, chỉ đọc log và ghi báo cáo; không restart, không kết luận dịch vụ chết chỉ từ mã thoát cũ.

## Input
- `NOW.md` mục 5 (LaunchAgent có exit ≠ 0)
- Log/câu hình liên quan trong workspace nếu có (chỉ đọc)
- `.agents/state/run-ledger.csv` 20 dòng cuối và báo cáo run gần nhất nếu có (chỉ đọc)

## Việc phải làm
1. Tìm log ghi rõ thời điểm và nguyên nhân SIGTERM/restart của hai nhãn, nếu không có log trong workspace thì ghi rõ "thiếu log".
2. Phân biệt mã thoát lần trước với trạng thái hiện tại; không khẳng định dịch vụ chết nếu không có bằng chứng trong dữ liệu đọc được.
3. Đề xuất 1–2 việc tiếp theo (gồm phiếu restart nếu cần) nhưng không tự restart hay ghi ngoài scope.

## Acceptance (đo được)
- [ ] File `.agents/reports/launchagent-exit15-1215/BAO-CAO.md` tồn tại, nêu rõ cả hai nhãn và bằng chứng/thiếu bằng chứng.
- [ ] Mọi `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`; không restart/bật/tắt dịch vụ.

## Ràng buộc
- Chỉ đọc và báo cáo, không chạy lệnh đổi dịch vụ, không gọi mạng.
- Không đọc file khoá/plist bí mật; không in khoá/token.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
