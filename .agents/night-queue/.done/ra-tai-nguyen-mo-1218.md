# Task: Rà 2 tài nguyên mở chưa dùng trong NOW mục 8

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
approved_at=2026-12-18T00:09:00+07:00
map_note=khong-doi: task chi doc va ghi bao cao
muc_tieu_cha=M-NEN
write_scope=.agents/reports/ra-tai-nguyen-mo-1218/**
qc=test -s .agents/reports/ra-tai-nguyen-mo-1218/BAO-CAO.md
qc=grep -q '^## Kết luận' .agents/reports/ra-tai-nguyen-mo-1218/BAO-CAO.md
-->

## Mục tiêu
Kiểm bằng chứng thực tế cho 2 mục "Tài nguyên mở" ở NOW mục 8 (`assets/reusable/brooks-thu/` và manifest `work/2026-12-13-chi-huy-don-work/DRIVE-MANIFEST.json`): có tồn tại, đủ số lượng, đã ghi `assets/INDEX.md` chưa, ai nhận; ghi báo cáo ngắn. Chỉ đọc.

## Input
- `NOW.md` mục 8 (15 ảnh minh hoạ brooks-thu; Drive `SoKinL-luu-tru/2026-12-13-don-dep/` + manifest)
- `assets/reusable/brooks-thu/`, `assets/INDEX.md`, `work/2026-12-13-chi-huy-don-work/DRIVE-MANIFEST.json`
- Không đọc file khoá, không đọc bộ kiểm

## Việc phải làm
1. Đếm file ảnh trong `assets/reusable/brooks-thu/` (vd `ls`), ghi số thật và so với con số 15 trong NOW.
2. Grep `assets/INDEX.md` xem có dòng/danh mục cho `brooks-thu` không; ghi nguyên trạng có/không.
3. Kiểm `work/2026-12-13-chi-huy-don-work/DRIVE-MANIFEST.json` có tồn tại không; nếu có, kiểm tính hợp lệ JSON và ghi số mục; nếu không có, ghi rõ "không có bằng chứng" và không thử mount Drive/gọi mạng.
4. Ghi bảng: tài nguyên | tồn tại | chi tiết đo được | đã ghi INDEX | người nhận theo NOW | việc cần làm (nếu thiếu).
5. Chỉ ghi `.agents/reports/ra-tai-nguyen-mo-1218/BAO-CAO.md`; không sửa `assets/**`, không mạng, không xoá, không push.

## Acceptance (đo được)
- [ ] `.agents/reports/ra-tai-nguyen-mo-1218/BAO-CAO.md` tồn tại, có bảng 2 tài nguyên và mục `## Kết luận`.
- [ ] Mọi `qc=` pass.
- [ ] Không ghi file ngoài `write_scope`.
- [ ] RESULT.md/RESULT.json đúng hợp đồng task.

## Ràng buộc
- Thời gian tối đa 15 phút. Chỉ đọc và ghi đúng 1 file báo cáo.
- Không đọc file khoá. Không gọi mạng, không mount Drive.

## Lệch spec
- Ghi rõ mọi chỗ làm khác spec, không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
