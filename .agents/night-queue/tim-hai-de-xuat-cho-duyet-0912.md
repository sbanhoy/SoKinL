# Task: Tìm và chốt trạng thái 2 đề xuất đang chờ anh duyệt (chỉ đọc)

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
approved_at=2026-12-09T17:04+07:00
map_note=khong-doi: chỉ ghi trong .agents/runs/, không sửa map/
muc_tieu_cha=M-NEN
write_scope=.agents/runs/tim-de-xuat-cho-duyet-0912/**
qc=test -s .agents/runs/tim-de-xuat-cho-duyet-0912/BANG-DE-XUAT.md
qc=grep -c "^- " .agents/runs/tim-de-xuat-cho-duyet-0912/BANG-DE-XUAT.md
-->

## Mục tiêu
`NOW.md` mục 7 ghi 2 đề xuất đang chờ anh duyệt (`2026-12-01-ba-viec-claude-team.md`, `AGENTS-md-v3.md`) nhưng `.agents/decisions/pending/` trống và không ai biết file gốc nằm đâu. Tìm ra đường dẫn thật, trạng thái thật, và ai có quyền quyết, để lần nhắc sau trỏ đúng chỗ thay vì nhắc mò.

## Input (chỉ đọc)
- `NOW.md` mục 7; `.agents/decisions/schema.json` (bảng `quyen`).
- `.agents/decisions/{pending,done,rejected,shadow,shadow-truc-ca}/`
- `.agents/inbox/` (chỉ liệt kê tên), `map/`, `docs/`.
- Không đọc `.agents/config/*.yml`, `.env*`, `**/secrets*`.

## Việc phải làm
1. Tìm 2 file theo tên (`find`/`grep -rl` trong workspace, trừ thư mục khoá).
2. Với mỗi đề xuất ghi một dòng `- <tên> · <đường dẫn thật hoặc "không tìm thấy"> · <đã duyệt/chờ/không rõ> · <cấp quyết theo schema.quyen>`.
3. Nếu không tìm thấy file, ghi rõ đã tìm những thư mục nào và kết luận: NOW.md đang nhắc một thứ không tồn tại, cần sửa NOW ở ca sau.
4. Không tự duyệt, không tự chuyển file, không sửa `NOW.md`.

## Acceptance (đo được)
- [ ] `BANG-DE-XUAT.md` tồn tại, có ít nhất 2 dòng bắt đầu bằng `- `.
- [ ] Mỗi dòng có đường dẫn hoặc chữ `không tìm thấy`, không bỏ trống.
- [ ] Không ghi ngoài `.agents/runs/tim-de-xuat-cho-duyet-0912/`.

## Ràng buộc
- Chỉ đọc hệ thống. Không mạng, không xoá, không push, không launchctl.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
