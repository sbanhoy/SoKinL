# Task: Chẩn đoán LaunchAgent com.sokinl.* exit ≠ 0 (chỉ đọc, shadow)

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
approved_at=2026-12-20T06:11:00+07:00
map_note=khong-doi: chi chẩn đoán, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/reports/chan-doan-launchagent-exit-1220/**
qc=test -s .agents/reports/chan-doan-launchagent-exit-1220/BAO-CAO.md
qc=grep -q "com.sokinl.studio" .agents/reports/chan-doan-launchagent-exit-1220/BAO-CAO.md
qc=grep -q "com.sokinl.sre-daemon" .agents/reports/chan-doan-launchagent-exit-1220/BAO-CAO.md
qc=grep -q "com.sokinl.claude-rc" .agents/reports/chan-doan-launchagent-exit-1220/BAO-CAO.md
-->

## Mục tiêu
Chẩn đoán (chỉ đọc) nguyên nhân 3 LaunchAgent có exit ≠ 0 trong NOW mục 5: `com.sokinl.studio` (-15), `com.sokinl.sre-daemon` (-15), `com.sokinl.claude-rc` (1). Ghi BAO-CAO.md nêu bằng chứng và bước tiếp theo; không restart, không sửa plist, không gọi mạng.

## Input
- `NOW.md` mục 5 (LaunchAgent exit ≠ 0)
- `.agents/roles/truc-ca/CARD.md` (luật: `exit -15` là mã thoát lần trước, không phải bằng chứng dịch vụ đang chết; chỉ kết luận chết khi `launchctl list` không có pid)
- Dữ liệu sẵn có trong workspace: `.agents/state/run-ledger.csv`, log/báo cáo liên quan trong `.agents/runs/**`, `tmp/**`, `tools/**/README*`
- Có thể chạy `launchctl list | grep com.sokinl` (chỉ đọc) để xác nhận pid.

## Việc phải làm
1. Thu thập bằng chứng trong workspace (và `launchctl list` nếu cần); ghi rõ nguồn từng dòng.
2. Đọc ngoài workspace chỉ khi được phép; không đọc file khoá; không sửa gì ngoài `write_scope`.
3. Ghi bảng 3 service: label, exit code, pid hiện tại (nếu có), bằng chứng, nguyên nhân nghi ngờ, mức tin cậy, bước tiếp theo (đề xuất, không tự làm).
4. Không restart/bật/tắt dịch vụ, không đổi plist, không gọi `gflow`, không đăng bài, không gửi Telegram.

## Acceptance (đo được)
- [ ] Artifact: `.agents/reports/chan-doan-launchagent-exit-1220/BAO-CAO.md` tồn tại, có mục kết luận và bảng 3 service
- [ ] Tất cả `qc=` pass
- [ ] Không đụng file ngoài `write_scope`
- [ ] Báo cáo: JSON đúng schema

## Ràng buộc
- Chỉ đọc; không restart/bật/tắt dịch vụ live, không gọi mạng, không xoá file, không sửa bộ kiểm.
- Thời gian tối đa: `timeout_min` phút.
- Gợi ý kỹ thuật: `node tools/tool-registry/registry.mjs list` nếu cần.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
