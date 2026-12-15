# Task: Soát 17 test bị skip trong CI (shadow, chưa giao)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-13T03:00+07:00
map_note=khong-doi: chỉ đọc test và ghi báo cáo, không sửa `map/` hay bộ kiểm
muc_tieu_cha=M-NEN
write_scope=.agents/runs/soat-test-skip-ci-1213/**
qc=test -s .agents/runs/soat-test-skip-ci-1213/REPORT.md
qc=grep -q "^|.*skip" .agents/runs/soat-test-skip-ci-1213/REPORT.md
-->

## Mục tiêu
CI gần nhất (`NOW.md` mục 6) xanh nhưng **skip 17 / pass 5**: 17 test không chạy nghĩa là
17 chỗ chưa ai canh. Lập bảng từng test bị skip, lý do skip, và nó còn cần hay bỏ hẳn.

## Input (chỉ đọc)
- `NOW.md` mục 6 (CI `2026-12-12T15:17:06.705Z · XANH · pass 5 warn 0 fail 0 skip 17 · 76s`).
- File cấu hình CI của repo và các file test có skip. Tìm bằng
  `grep -rn "skip" --include="*.mjs" --include="*.test.*" --include="*.yml" tools/ .github/ 2>/dev/null | head -60`.
- `.agents/runs/` của 3 run gần nhất có `QC.json` để đối chiếu số test thực chạy.

## Việc phải làm
1. Liệt kê đủ 17 test bị skip: file · tên test · kiểu skip (điều kiện môi trường, `skip: true`,
   thiếu binary, chờ viết) · lý do ghi trong code.
2. Phân loại 3 nhóm: (a) skip có lý do còn đúng, (b) skip che lỗi thật, (c) skip mục ruỗng
   (test đã chết, không ai dùng).
3. Mỗi test nhóm (b)/(c): một dòng đề xuất cụ thể (bật lại, viết lại, bỏ) và ước lượng rủi ro.
4. Ghi `REPORT.md` có bảng trên, thêm mục "3 việc nên làm trước" và mục "không đụng".

## Acceptance (đo được)
- [ ] `.agents/runs/soat-test-skip-ci-1213/REPORT.md` tồn tại; bảng skip có **đúng 17 dòng dữ liệu** (hoặc ghi rõ chênh lệch nếu `grep` ra số khác 17, kèm số thật).
- [ ] Mỗi dòng có đường dẫn file + số dòng.
- [ ] Tổng số test tìm được khớp với `skip 17` của NOW, hoặc có giải thích chỗ lệch.
- [ ] Không sửa test, không sửa cấu hình CI, không chạy test làm thay đổi trạng thái repo.
- [ ] Mọi `qc=` pass.

## Ràng buộc
- Chỉ đọc mã; file duy nhất được ghi nằm trong `write_scope`.
- Không gọi mạng, không `git push`, không `launchctl`, không cài thêm test framework.
- Không đụng `skills/minimal-talking-head/**`, `sokinl-ai/**`, `tools/night/checks/**`, `.agents/config/**`.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
