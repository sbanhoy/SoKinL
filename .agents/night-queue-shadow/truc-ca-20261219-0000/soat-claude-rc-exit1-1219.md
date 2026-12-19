# Task: Soát log com.sokinl.claude-rc exit 1 (shadow 1219)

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
approved_at=2026-12-19T00:00+07:00
map_note=khong-doi: chi bao cao R0, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/truc-ca-20261219-0000/claude-rc-exit1/**
qc=test -f .agents/reports/truc-ca-20261219-0000/claude-rc-exit1/BAO-CAO.md
qc=test -s .agents/reports/truc-ca-20261219-0000/claude-rc-exit1/BAO-CAO.md
-->

## Mục tiêu
Điều tra read-only vì sao LaunchAgent `com.sokinl.claude-rc` có lần thoát mã 1 (NOW.md mục 5) và ghi báo cáo R0. Không restart, không sửa plist/dịch vụ.

## Input
- Log của `com.sokinl.claude-rc` trong workspace: tìm trong `tmp/`, `.agents/state/`, `logs/` (nếu có); không đọc ngoài workspace
- `NOW.md` mục 5 và `.agents/state/HANDOFF-*` nếu có nhắc `claude-rc`

## Việc phải làm
1. Lần theo log/record trong workspace để lấy thông báo lỗi thật của lần exit 1 gần nhất.
2. Ghi rõ đã tìm những đường dẫn nào; nếu không thấy log thì ghi "không tìm thấy log trong workspace" kèm danh sách đã tìm.
3. Ghi `.agents/reports/truc-ca-20261219-0000/claude-rc-exit1/BAO-CAO.md` gồm các mục: Nguồn đã đọc, Thông báo lỗi, Nguyên nhân khả dĩ, Đề xuất (không thực hiện).

## Acceptance (đo được)
- [ ] `BAO-CAO.md` tồn tại, có đủ 4 mục nêu trên
- [ ] Hai `qc=` pass
- [ ] Chỉ ghi trong `write_scope`; không xoá file, không gọi mạng, không chạy `launchctl`, không restart

## Ràng buộc
- Chỉ đọc và ghi báo cáo; không sửa plist, mã nguồn, dịch vụ hay trạng thái LaunchAgent.
- Không đọc file khoá (`.env*`, `secrets*`, `.agents/config/*.yml`).
- Thời gian tối đa: 15 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
