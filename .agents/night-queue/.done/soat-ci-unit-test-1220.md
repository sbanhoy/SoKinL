# Task: Soát CI đỏ mục unit test sokinl-ai/app/*.test.mjs (chỉ đọc, shadow)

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
approved_at=2026-12-20T09:11+07:00
map_note=khong-doi: chi doc va ghi bao cao chan doan
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-ci-unit-1220/**
qc=test -s .agents/reports/soat-ci-unit-1220/BAO-CAO.md
qc=grep -q "sokinl-ai/app" .agents/reports/soat-ci-unit-1220/BAO-CAO.md
qc=grep -q "operator" .agents/reports/soat-ci-unit-1220/BAO-CAO.md
-->

## Mục tiêu
Chỉ ra mục unit test nào trong `sokinl-ai/app/*.test.mjs` làm CI 19/12 đỏ (NOW mục 6: pass 6 warn 2 fail 13 skip 1, lỗi `operator: 'match'` trong diff) và nguyên nhân gốc, để task sửa sau có phạm vi hẹp. Queue hiện chỉ có task soát mục links (`soat-ci-links-studio-1220`), chưa có task mục unit.

## Input
- `NOW.md` mục 6 (CI gần nhất).
- `.agents/reports/` hoặc log CI gần nhất nếu tìm thấy trong workspace (chỉ đọc).
- Các file `sokinl-ai/app/*.test.mjs` và `package.json` (chỉ đọc, không sửa).

## Việc phải làm
1. Xác định lệnh test CI chạy (`node --test app/*.test.mjs` trong `sokinl-ai`) và test nào fail theo bằng chứng đo được (chạy lại `node --test` chỉ đọc, ghi lệnh + exit code + số fail/pass; không sửa file).
2. Với mỗi test fail: ghi tên file, tên test, thông số `operator`/`diff`/`actual`/`expected` nếu có, và đoán nguyên nhân gốc (không đoán bừa nếu thiếu log).
3. Ghi `BAO-CAO.md` trong `write_scope`: bảng file test | tên test | số đo | nguyên nhân | hướng sửa đề xuất | rủi ro, kèm lệnh chạy lại và exit code.
4. Không sửa code, không cài lại, không gọi mạng, không xoá.

## Acceptance (đo được)
- [ ] `.agents/reports/soat-ci-unit-1220/BAO-CAO.md` tồn tại, nêu đủ test fail tìm thấy trong `sokinl-ai/app`.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không mạng, không push, không launchctl.
- Thời gian tối đa: 15 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
