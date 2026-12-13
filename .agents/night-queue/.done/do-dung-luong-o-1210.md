# Task: Đo dung lượng ổ, chỉ ra chỗ lấy lại ≥15 GB (chỉ đọc, không xoá)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T05:14+07:00
map_note=khong-doi: chỉ ghi trong .agents/runs/, không sửa map/
muc_tieu_cha=M-NEN
write_scope=.agents/runs/do-dung-luong-o-1210/**
qc=test -s .agents/runs/do-dung-luong-o-1210/BAO-CAO-O-DIA.md
qc=grep -c "^- " .agents/runs/do-dung-luong-o-1210/BAO-CAO-O-DIA.md
-->

## Mục tiêu
`NOW.md` mục 4 ghi ổ chỉ còn **24.9 GB trống**, trong khi mốc `M1208-O40` đòi ~40 GB và lô A+B đã dọn xong. Ca này chỉ **đo** để biết 15 GB còn thiếu nằm ở đâu và phần nào xoá được mà không mất thứ không tái tạo được. Không xoá gì trong task này.

## Input (chỉ đọc)
- `df -h` (ổ `/System/Volumes/Data`), `NOW.md` mục 4-5.
- Trong workspace: `du -sh *` cấp 1, rồi khoan vào `out/`, `tmp/`, `work/`, `.agents/backup/`, `.agents/runs/`, `node_modules/` nếu có.
- Không đọc `.agents/config/*.yml`, `.env*`, `**/secrets*`, `~/.config/sokinl/secrets.env`.

## Việc phải làm
1. Ghi số `df -h` hiện tại (dùng, trống, %).
2. Bảng top 15 thư mục ngốn chỗ nhất trong workspace: `| GB | đường dẫn | loại (render cũ / log / backup / cache / node_modules / khác) | tái tạo được? |`.
3. Mỗi ứng viên lấy lại chỗ, một dòng `- <GB> · <đường dẫn> · <tái tạo được: có/không/không rõ> · <rủi ro nếu xoá: thấp/vừa/cao>`.
4. Cộng tổng ứng viên rủi ro thấp. Nếu < 15 GB thì ghi rõ thiếu bao nhiêu GB và phần nào phải chờ anh duyệt.
5. Ghi rõ mục nào **không được xoá** (bản ghi gốc, bản render đã giao, backup chưa kiểm) và vì sao.

## Acceptance (đo được)
- [ ] `.agents/runs/do-dung-luong-o-1210/BAO-CAO-O-DIA.md` tồn tại, có ≥5 dòng bắt đầu bằng `- `.
- [ ] Có bảng top 15 và tổng GB ứng viên rủi ro thấp, cộng lại khớp với các dòng `- `.
- [ ] Không xoá/di chuyển file nào; không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc. Không xoá, không `rm`, không `mv`, không mạng, không push, không launchctl, không restart dịch vụ.
- Đo trong workspace; ra ngoài workspace thì chỉ đọc và ghi rõ đường dẫn, không ghi file ở đó.
- Thời gian tối đa: 25 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
