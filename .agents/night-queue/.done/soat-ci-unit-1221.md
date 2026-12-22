# Task: Soát lỗi CI `unit` — `node --test app/*.test.mjs` (chỉ đọc)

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
approved_at=2026-12-21T09:12:00+07:00
map_note=khong-doi: chi doc va ghi bao cao trong .agents/reports/ci-unit-1221, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/ci-unit-1221/**
qc=test -s .agents/reports/ci-unit-1221/BAO-CAO.md
qc=grep -Eq '^(TEST_HONG|NGUYEN_NHAN|DE_XUAT_SUA)=' .agents/reports/ci-unit-1221/BAO-CAO.md
-->

## Mục tiêu
Chẩn đoán lỗi CI `unit` gần nhất (NOW.md mục 6 báo `node --test app/*.test.mjs` đỏ với `operator: 'match'`, `diff: 'simple'`) để có bằng chứng và đề xuất sửa tối thiểu, không sửa code trong task này.

## Input
- `NOW.md` mục 6 (CI gần nhất 2026-12-19).
- Các file kiểm `app/*.test.mjs` và module `app/` liên quan (chỉ đọc).
- `package.json` hoặc cấu hình CI nếu có (chỉ đọc).

## Việc phải làm
1. Xác định test nào trong `app/*.test.mjs` fail và assertion/dòng cụ thể; ghi lại output thật khi chạy riêng phần test đó ở chế độ đọc.
2. Truy vết nguyên nhân ở mã nguồn (file + dòng), phân biệt lỗi test hay lỗi mã.
3. Đề xuất 1 phương án sửa tối thiểu (file + dòng + nội dung sửa), ghi rõ nếu cần task R1 riêng; không tự sửa.

## Acceptance (đo được)
- [ ] Artifact: `.agents/reports/ci-unit-1221/BAO-CAO.md` tồn tại, có đúng 3 dòng khoá `TEST_HONG=`, `NGUYEN_NHAN=`, `DE_XUAT_SUA=`.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi ngoài `write_scope`, không sửa code, không xoá file.

## Ràng buộc
- Chỉ đọc; mọi sửa chữa để lại thành đề xuất trong báo cáo.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- không

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
