# Task: Đặc tả nhãn AI trong upload (chỉ viết spec, không sửa code)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T17:45+07:00
map_note=khong-doi: chỉ viết đặc tả, chưa đổi UI/luồng
muc_tieu_cha=M1208-NHANAI
write_scope=docs/nhan-ai-upload/**
qc=test -s docs/nhan-ai-upload/SPEC.md
qc=grep -c "nhãn AI" docs/nhan-ai-upload/SPEC.md
-->

## Mục tiêu
Mốc `M1208-NHANAI` ("nhãn AI trong upload") chưa có task và không được sửa `sokinl-ai` trong ca này. Viết đặc tả đủ để người có quyền sửa code thi công: nhãn hiện ở đâu, dữ liệu nào cần thêm, ai thấy nhãn, và cách kiểm.

## Input
- `sokinl-ai/app/` — chỉ đọc, tìm luồng upload và chỗ hiển thị metadata.
- `map/kenh/lo-trinh.md` mục `M1208-NHANAI`; `map/` ghi chú nào nói về nhãn AI (grep `nhãn AI`).
- `NOW.md` mục 7 (việc chờ duyệt) để tránh đặc tả trùng đề xuất đang chờ.

## Việc phải làm
1. Chỉ ra chính xác file/dòng của luồng upload và chỗ render thông tin file (đường dẫn + số dòng).
2. Đặc tả: trường dữ liệu nhãn AI (tên, kiểu, giá trị mặc định, ai ghi), vị trí hiển thị, hành vi với file cũ chưa có nhãn.
3. Danh sách thay đổi dự kiến, mỗi thay đổi 1 dòng: file · việc · rủi ro. Không viết code.
4. Mục "Cách kiểm": 2–3 bước người dùng thật bấm thử, theo luật nghiệm thu trình duyệt.

## Acceptance (đo được)
- [ ] `docs/nhan-ai-upload/SPEC.md` tồn tại, có đủ 4 mục trên.
- [ ] Mọi đường dẫn file nêu trong spec đều tồn tại thật (tự kiểm bằng `test -f`, ghi kết quả).
- [ ] Không sửa file nào trong `sokinl-ai/`, không chạy render.

## Ràng buộc
- Chỉ ghi trong `docs/nhan-ai-upload/`. Chỉ đọc `sokinl-ai/`.
- Không chạy dev server, không restart dịch vụ, không gọi mạng.
- Thời gian tối đa: 30 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
