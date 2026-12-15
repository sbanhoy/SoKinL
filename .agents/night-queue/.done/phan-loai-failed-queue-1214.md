# Task: Phân loại 13 task trong .failed — bỏ hẳn, giao lại hẹp hơn hay cần phiếu

<!-- meta
mode=accept-edits
# depth: spec 1 trang
depth=spec 1 trang
model=
timeout_min=20
# risk=R0: chỉ đọc task + RESULT cũ, ghi 1 báo cáo trong tmp/
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T15:07+07:00
map_note=khong-doi: việc phân loại chỉ đọc, không chuyển file, không giao lại task
muc_tieu_cha=M-NEN
write_scope=tmp/truc-ca-1214-failed-queue/**
qc=test -s tmp/truc-ca-1214-failed-queue/BANG-FAILED.md
qc=grep -c '^| ' tmp/truc-ca-1214-failed-queue/BANG-FAILED.md
-->

## Mục tiêu
`.agents/night-queue/.failed/` đang có 13 task chết, không ai chốt sống chết. Dựng bảng mỗi task một dòng:
task · mốc · lý do fail (lấy từ `.agents/runs/<id>/RESULT.md` nếu có) · đã có phiếu `fail2` chưa ·
khuyến nghị **bỏ hẳn / giao lại bản hẹp hơn / cần phiếu**. Cuối bảng chốt đúng 3 task đáng giao lại,
mỗi task một dòng lý do và độ hẹp đề xuất.

## Input (chỉ đọc)
- `.agents/night-queue/.failed/*.md` (13 file).
- `.agents/runs/*/RESULT.md` tương ứng nếu tồn tại.
- `.agents/decisions/pending/*.json` để biết task nào đã có phiếu `fail2`.
- `NOW.md` mục 1–2 (run fail và QC đỏ trong 24h).

## Việc phải làm
1. Với từng task trong `.failed`: đọc meta + Acceptance, tìm run id trùng tên để lấy RESULT.md.
2. Ghi rõ lý do chết: thiếu quyền, qc đỏ, hết giờ, sai write_scope hay không có RESULT.
3. Ghi bảng vào `tmp/truc-ca-1214-failed-queue/BANG-FAILED.md` ngay khi chốt nửa đầu danh sách.
4. Không chuyển file khỏi `.failed`, không giao lại task, không lập phiếu thật.

## Acceptance (đo được)
- [ ] `BANG-FAILED.md` có ≥ 13 dòng bắt đầu bằng `| `, mỗi task một dòng, đủ cột khuyến nghị.
- [ ] Mỗi task ghi được lý do fail có bằng chứng (đường dẫn RESULT hoặc ghi rõ "không có RESULT").
- [ ] Có mục `## Kết luận` với đúng 3 task đáng giao lại + độ hẹp đề xuất.
- [ ] Không đụng file ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc và ghi trong `tmp/truc-ca-1214-failed-queue/`.
- Không chạy lại task đã fail, không sửa `.agents/night-queue/`, không tạo phiếu thật.
- Không chạy lệnh dịch vụ, không gọi mạng, không đọc file khoá.
