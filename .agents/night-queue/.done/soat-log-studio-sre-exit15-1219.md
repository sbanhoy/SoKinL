# Task: Soát log com.sokinl.studio và com.sokinl.sre-daemon exit -15 (shadow 1219-1200)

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
approved_at=2026-12-19T12:00+07:00
map_note=khong-doi: chi bao cao R0, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/truc-ca-20261219-1200/launchagent-exit-15/**
qc=test -s .agents/reports/truc-ca-20261219-1200/launchagent-exit-15/BAO-CAO.md
qc=grep -q "^## Kết luận" .agents/reports/truc-ca-20261219-1200/launchagent-exit-15/BAO-CAO.md
qc=grep -q "^| " .agents/reports/truc-ca-20261219-1200/launchagent-exit-15/BAO-CAO.md
-->

## Mục tiêu
Điều tra read-only vì sao LaunchAgent `com.sokinl.studio` và `com.sokinl.sre-daemon` có mã thoát `-15` (NOW.md mục 5), ghi báo cáo R0. Lưu ý `-15` thường là bị kill (SIGTERM), không mặc nhiên là dịch vụ chết. Không restart, không sửa plist/dịch vụ, không chạy `launchctl`.

## Input
- `NOW.md` mục 5 (nguồn mã thoát)
- Log/record của hai LaunchAgent trong workspace: `tmp/`, `.agents/state/`, `logs/` (nếu có); không đọc ngoài workspace
- `map/he-thong/dich-vu.md` để đối chiếu mô tả dịch vụ

## Việc phải làm
1. Lần theo log/record trong workspace cho hai nhãn `com.sokinl.studio` và `com.sokinl.sre-daemon`; ghi rõ đã tìm những đường dẫn nào.
2. Lập bảng: nhãn | mã thoát | nguồn ghi nhận | dấu hiệu SIGTERM/kill hay lỗi thật | ghi chú.
3. Nếu không thấy log trong workspace thì ghi "không tìm thấy log trong workspace" kèm danh sách đường dẫn đã tìm; không suy đoán quá dữ liệu.
4. Ghi `.agents/reports/truc-ca-20261219-1200/launchagent-exit-15/BAO-CAO.md` gồm các mục: Nguồn đã đọc, Bảng chẩn đoán, Kết luận, Đề xuất (không thực hiện).

## Acceptance (đo được)
- [ ] `BAO-CAO.md` tồn tại, có đủ 4 mục nêu trên và bảng chẩn đoán
- [ ] Ba `qc=` pass
- [ ] Chỉ ghi trong `write_scope`; không xoá file, không gọi mạng, không chạy `launchctl`, không restart

## Ràng buộc
- Chỉ đọc và ghi báo cáo; không sửa plist, mã nguồn, dịch vụ hay trạng thái LaunchAgent.
- Không đọc file khoá (`.env*`, `secrets*`, `.agents/config/*.yml`).
- Thời gian tối đa: 15 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
