# Task: Rà 2 tài nguyên mở ở NOW mục 8, chỉ ra chỗ dùng lại được ngay

<!-- meta
mode=accept-edits
# depth: spec 1 trang
depth=spec 1 trang
model=
timeout_min=15
# risk: R0 = chỉ đọc + ghi 1 báo cáo trong tmp/
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T12:07+07:00
map_note=khong-doi: việc rà chỉ đọc, không sửa assets/ hay work/
muc_tieu_cha=M-NEN
write_scope=tmp/truc-ca-1214-tai-nguyen/**
qc=test -s tmp/truc-ca-1214-tai-nguyen/BANG-TAI-NGUYEN.md
qc=grep -c '^| ' tmp/truc-ca-1214-tai-nguyen/BANG-TAI-NGUYEN.md
-->

## Mục tiêu
`NOW.md` mục 8 ghi 2 tài nguyên đã nghiệm thu nhưng "chưa dùng hết": 15 ảnh `assets/reusable/brooks-thu/`
và bản sao lưu Drive `2026-12-13-don-dep/`. Chốt xem tài nguyên nào dùng được ngay cho mốc nào,
tài nguyên nào nên đóng (không còn phù hợp) để khỏi treo trong danh sách.

## Input (chỉ đọc)
- `NOW.md` mục 8 và mục 7 (đề xuất chờ duyệt).
- `assets/INDEX.md` (bảng tài nguyên tái dùng) và `assets/reusable/brooks-thu/` (đếm file, xem tên).
- `work/2026-12-13-chi-huy-don-work/DRIVE-MANIFEST.json`.
- `map/kenh/lo-trinh.md` bảng "## Mốc" để biết tài nguyên khớp mốc nào.

## Việc phải làm
1. Đếm thật số file trong 2 tài nguyên; so với con số NOW ghi (15 ảnh) và ghi lệch nếu có.
2. Với mỗi tài nguyên, nêu mốc khớp được (`M1208-*`, `M2412-*`, `M-NEN`) và lý do khớp.
3. Chốt 1 trong 3 việc: dùng ngay (ghi task nào sẽ dùng) · giữ chờ (ghi điều kiện dùng) · đóng
   (ghi lý do). Không tự sửa `assets/INDEX.md`, không xoá gì.
4. Nếu tài nguyên đã dùng hết, ghi rõ đã dùng ở đâu (đường dẫn), đừng chỉ nói "đã dùng".

## Acceptance (đo được)
- [ ] `tmp/truc-ca-1214-tai-nguyen/BANG-TAI-NGUYEN.md` tồn tại, có bảng ≥2 dòng dữ liệu.
- [ ] Bảng có đủ 5 cột: tài nguyên · số file thật · mốc khớp · việc chốt · bằng chứng (đường dẫn).
- [ ] Mỗi dòng có ít nhất 1 đường dẫn làm bằng chứng, không có dòng nào chỉ ghi suy đoán.
- [ ] Không ghi file nào ngoài `write_scope`, không xoá file, không gọi mạng, không đụng Drive.

## Ràng buộc
- Chỉ đọc trên đĩa. Không mount Drive, không upload, không gọi API nào.
- Không sửa `assets/INDEX.md` (việc của chỉ huy); muốn đề xuất sửa thì ghi vào mục "việc còn lại".
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
