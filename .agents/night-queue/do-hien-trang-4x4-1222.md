# Task: Đo hiện trạng long16 v1 và số tập dài/bản dọc cho mốc 4X4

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
approved_at=2026-12-22T06:05:00+07:00
map_note=khong-doi: chỉ đo hiện trạng và ghi báo cáo, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=.agents/reports/do-hien-trang-4x4-1222/**
qc=test -s .agents/reports/do-hien-trang-4x4-1222/BAO-CAO.md
qc=grep -q "^| " .agents/reports/do-hien-trang-4x4-1222/BAO-CAO.md
qc=grep -q "^## Kết luận" .agents/reports/do-hien-trang-4x4-1222/BAO-CAO.md
-->

## Mục tiêu
Đo hiện trạng mốc `M2412-4X4` (hạn 24/12): `long16` v1 đã có chưa và đã có bao nhiêu tập dài + bản dọc so với mục tiêu 4 tập dài + 4 bản dọc. Chỉ đo và báo cáo, chưa nghiệm thu nếu thiếu bằng chứng.

## Input
- `NOW.md`, `map/kenh/lo-trinh.md` (bảng Mốc và Hiện trạng)
- `tools/vfx/long16/` (chỉ liệt kê/đọc tên file, script)
- `work/` và thư mục đầu ra/tài nguyên liên quan (tìm bằng glob, chỉ đọc metadata/tên file)
- Không đọc bộ kiểm; không đọc file khoá

## Việc phải làm
1. Đo trạng thái `tools/vfx/long16/`: file/script hiện có, phiên bản v0/v1 nhận biết được từ tên/README (ghi bằng chứng, không đoán).
2. Đếm tập dài và bản dọc đã có (nêu tiêu chí đếm, đường dẫn, ngày sửa gần nhất) so với mục tiêu 4 tập dài + 4 bản dọc.
3. Ghi `.agents/reports/do-hien-trang-4x4-1222/BAO-CAO.md` gồm bảng `| hạng mục | giá trị đo | mục tiêu | đạt? | ghi chú |`, danh sách thiếu, và mục `## Kết luận` (nêu rõ chưa nghiệm thu nếu thiếu bằng chứng).
4. Chỉ đọc; không render, không sửa file ngoài `write_scope`, không chạy mạng/push/launchctl.

## Acceptance (đo được)
- [ ] `.agents/reports/do-hien-trang-4x4-1222/BAO-CAO.md` tồn tại, có bảng số đo và mục `## Kết luận`
- [ ] Mỗi kết luận kèm số đo/đường dẫn bằng chứng; ghi chưa nghiệm thu khi thiếu bằng chứng
- [ ] Không ghi ngoài `write_scope`; không đụng `sokinl-ai`, `skills/minimal-talking-head`, `AGENTS.md`
- [ ] Tất cả `qc=` pass

## Ràng buộc
- Chỉ đọc; không render/xoá/sửa code, không mạng, không push, không launchctl, không gọi `gflow`.
- Không đọc file khoá: `~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `.agents/state/*.env`.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch thì ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
