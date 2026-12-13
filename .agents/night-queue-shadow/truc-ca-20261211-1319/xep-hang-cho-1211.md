# Task: Xếp 13 task chờ theo mốc trễ, chỉ ra task trùng và task mồ côi (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-11T13:26+07:00
map_note=khong-doi: chỉ đọc hàng đợi và ghi báo cáo trong .agents/runs/, không sửa queue hay map
muc_tieu_cha=M-NEN
write_scope=.agents/runs/xep-hang-cho-1211/**
qc=test -s .agents/runs/xep-hang-cho-1211/BANG-XEP-HANG.md
qc=grep -q '^## Bảng xếp hạng' .agents/runs/xep-hang-cho-1211/BANG-XEP-HANG.md
qc=test $(grep -c '^- task: ' .agents/runs/xep-hang-cho-1211/BANG-XEP-HANG.md) -eq 13
-->

## Mục tiêu
Hàng đợi đang có 13 task chờ trong khi 7 mốc 08/12 đã trễ 3 ngày; hiện không ai biết task nào chặn mốc nào.
Đầu ra: một bảng xếp hạng 13 task chờ theo mốc trễ + độ chặn, kèm danh sách task trùng phạm vi và task mồ côi (không bám mốc nào trong `map/kenh/lo-trinh.md`), chốt thứ tự chạy 3 việc đầu.

## Input
- 13 file `.agents/night-queue/*.md` (bỏ `README.md` và thư mục `_cho-anh`).
- Bảng `## Mốc` trong `map/kenh/lo-trinh.md` để đối chiếu `muc_tieu_cha`.
- `.agents/state/team/ke-hoach-2026-12-11.json` để biết việc nào Team nền đã xếp hạng ưu tiên.
- `NOW.md` mục 1 và 2 để biết run nào gần đây đã đụng cùng file.

## Việc phải làm
1. Với mỗi task chờ: đọc meta, lấy `muc_tieu_cha`, `risk`, `timeout_min`, `write_scope`, ngày `approved_at`; ghi mốc tương ứng và số ngày trễ so với hôm nay (2026-12-11).
2. Chấm "độ chặn" 1–5: 5 = mốc đã trễ và task là bước cuối để đạt mốc; 1 = việc nền không gấp.
3. Tìm cặp task trùng phạm vi: `write_scope` giao nhau, hoặc cùng `muc_tieu_cha` và cùng mục tiêu.
4. Tìm task mồ côi: `muc_tieu_cha` không có trong bảng Mốc, hoặc task không còn đúng với hiện trạng NOW.md.
5. Ghi `BANG-XEP-HANG.md` gồm: `## Bảng xếp hạng` (bảng markdown: hạng, tên task, mốc, ngày trễ, độ chặn, lý do 1 dòng), `## Trùng phạm vi`, `## Mồ côi`, `## 3 việc chạy trước` (mỗi việc 1 dòng `- task: <tên-file-không-.md>`).

## Acceptance (đo được)
- [ ] `.agents/runs/xep-hang-cho-1211/BANG-XEP-HANG.md` tồn tại, có đủ 4 mục, đúng 13 dòng `- task: `.
- [ ] Mọi `qc=` pass.
- [ ] Không sửa file ngoài `write_scope`; không xoá file; không gọi mạng; không chạy task nào.

## Ràng buộc
- Chỉ đọc hàng đợi, không sửa, không di chuyển, không xoá task nào.
- Không đọc file khoá, không in token.
- Không đề xuất việc R2 trở lên trong báo cáo; gặp thì ghi "cần phiếu" kèm lý do.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
