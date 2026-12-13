# Task: Soát 4 phiếu chờ — tuổi, thiếu gì để quyết, ai có quyền quyết (chỉ đọc)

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
constitution=
approved_at=2026-12-12T12:10+07:00
map_note=khong-doi: chỉ đọc phiếu + schema, không sửa phiếu nào
muc_tieu_cha=M-NEN
write_scope=.agents/runs/soat-phieu-cho-1212/**
qc=test -s .agents/runs/soat-phieu-cho-1212/SOAT-PHIEU.md
qc=grep -q "restart-dich-vu" .agents/runs/soat-phieu-cho-1212/SOAT-PHIEU.md
qc=grep -q "fail2" .agents/runs/soat-phieu-cho-1212/SOAT-PHIEU.md
-->

## Mục tiêu
`.agents/decisions/pending/` có 4 phiếu nằm chờ, cũ nhất từ 09/12, không phiếu nào có hạn hay người
theo dõi. Task này chấm từng phiếu theo `schema.json`: options có hợp lệ không, `mac_dinh` có an toàn
không, tham số bắt buộc có đủ không, ai có quyền quyết. Chỉ đọc và ghi báo cáo.

## Input
- `.agents/decisions/pending/*.json` (4 file tại thời điểm tạo ca).
- `.agents/decisions/schema.json` (mục `loai`, `tham_so`, `quyen`, `nguoi_quyet`).
- `NOW.md` mục 7 (đề xuất chờ anh duyệt) để đối chiếu phiếu nào trùng việc đang chờ anh.

## Việc phải làm
1. Liệt kê từng phiếu: tên file, `loai`, `mac_dinh`, `chon_dsh`, `nguoi_tao`, ngày tạo (nếu có), tuổi tính tới lúc chạy.
2. Đối chiếu `options` với danh mục của `loai` trong `schema.json`: ghi `hợp lệ` hoặc nêu option lạ.
3. Kiểm tham số `bat_buoc` của loại đó: thiếu cái nào; với `task` thì kiểm file có trong `.agents/tasks/` (chỉ `test -f`, không đọc nội dung).
4. Ghi quyền quyết theo `schema.quyen[risk]` của `loai` — phiếu nào chỉ anh Long quyết thì ghi rõ `R3b`.
5. Bảng kết luận: phiếu, tuổi, thiếu gì, ai quyết, đề xuất 1 dòng (`giữ chờ` / `đủ điều kiện chuyển Team` / `đóng vì trùng`).

## Acceptance (đo được)
- [ ] `.agents/runs/soat-phieu-cho-1212/SOAT-PHIEU.md` tồn tại, có bảng đủ 4 phiếu và dòng tổng "đủ điều kiện X / còn thiếu Y".
- [ ] Mỗi phiếu có đúng một đề xuất ở bước 5.
- [ ] Không sửa, không tạo, không xoá phiếu nào; không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc ngoài `write_scope`; không `rm`, `mv`, `git`, không mạng.
- Không in giá trị khoá/bí mật nếu phiếu có nhắc tên biến; chỉ nêu tên biến.
- Tối đa 15 phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
