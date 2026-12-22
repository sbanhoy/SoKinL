# Task: Soát lỗi CI `links` — thiếu link `studio-next.html:/studio.html` (chỉ đọc)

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
map_note=khong-doi: chi doc va ghi bao cao trong .agents/reports/ci-links-1221, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/ci-links-1221/**
qc=test -s .agents/reports/ci-links-1221/BAO-CAO.md
qc=grep -Eq '^(LINK_THIEU|FILE_NGUON|DE_XUAT_SUA)=' .agents/reports/ci-links-1221/BAO-CAO.md
-->

## Mục tiêu
Chẩn đoán lỗi CI `links` gần nhất (NOW.md mục 6 báo thiếu `studio-next.html:/studio.html`) để có bằng chứng và đề xuất sửa tối thiểu, không sửa code trong task này.

## Input
- `NOW.md` mục 6 (CI gần nhất).
- Bộ kiểm link của CI trong workspace (tìm trong `tools/**`, `scripts/**`, `.github/**` hoặc file cấu hình CI liên quan — chỉ đọc).
- `studio-next.html` và `studio.html` nếu tồn tại ở gốc workspace.

## Việc phải làm
1. Tìm bộ kiểm `links` của CI và xác định chính xác nó kiểm cặp link nào, vì sao báo thiếu `studio-next.html:/studio.html` (file nguồn + dòng).
2. Chạy lại riêng phần kiểm link ở chế độ đọc (không gọi mạng, không sửa file) nếu lệnh chạy được local; ghi lại kết quả thật.
3. Đề xuất 1 phương án sửa tối thiểu (file + dòng + nội dung sửa), ghi rõ nếu cần task R1 riêng.

## Acceptance (đo được)
- [ ] Artifact: `.agents/reports/ci-links-1221/BAO-CAO.md` tồn tại, có đúng 3 dòng khoá `LINK_THIEU=`, `FILE_NGUON=`, `DE_XUAT_SUA=`.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi ngoài `write_scope`, không sửa code, không gọi mạng, không xoá file.

## Ràng buộc
- Chỉ đọc; mọi sửa chữa để lại thành đề xuất trong báo cáo.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- không

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
