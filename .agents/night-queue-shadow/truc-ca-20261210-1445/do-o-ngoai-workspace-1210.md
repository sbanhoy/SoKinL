# Task: Đo dung lượng ngoài workspace — 15 GB còn thiếu của mốc O40 nằm ở đâu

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
approved_at=2026-12-10T14:45+07:00
map_note=khong-doi: chỉ ghi trong .agents/runs/, không sửa map/
muc_tieu_cha=M1208-O40
write_scope=.agents/runs/do-o-ngoai-workspace-1210/**
qc=test -s .agents/runs/do-o-ngoai-workspace-1210/BAO-CAO.md
qc=grep -c "^| " .agents/runs/do-o-ngoai-workspace-1210/BAO-CAO.md
qc=test -s .agents/runs/do-o-ngoai-workspace-1210/ung-vien-xoa.txt
-->

## Mục tiêu
`NOW.md` ghi ổ còn 23.0 GB trống, mốc `M1208-O40` cần ~40 GB; task `do-dung-luong-o-1210` đã đo **trong** workspace và ca shadow 11:14 xác nhận `.agents/backup/` chỉ ~20 MB. Vậy 15 GB thiếu nằm **ngoài** workspace. Task này chỉ đo và xếp hạng ứng viên, tuyệt đối không xoá gì và không sửa file ngoài workspace.

## Input (chỉ đọc)
- `df -h /System/Volumes/Data`.
- `du -sh` từng mục cấp 1 của: `~/Downloads`, `~/Movies`, `~/Library/Caches`, `~/Library/Containers`, `~/VScode` (chỉ đo tổng, không vào project khác), `~/Desktop`.
- Nếu có Docker: `docker system df` (chỉ đọc); nếu lệnh không có thì bỏ qua và ghi rõ.
- Trong workspace: `du -sh out/ tmp/ work/ node_modules/ 2>/dev/null` (chỉ để đối chiếu, không thay task `do-dung-luong-o-1210`).
- Không đọc `.agents/config/*.yml`, `.env*`, `**/secrets*`, `~/.config/sokinl/secrets.env`.

## Việc phải làm
1. Bảng trong `BAO-CAO.md`: `đường dẫn | dung lượng | loại (tái tạo được / dữ liệu thật / không rõ) | ghi chú`. Chỉ giữ mục ≥500 MB, xếp giảm dần.
2. `ung-vien-xoa.txt`: mỗi dòng `<đường dẫn>\t<GB>\t<vì sao tái tạo được hoặc cần bản sao>` — chỉ liệt kê, không xoá, không `rm`.
3. Kết luận: tổng GB thu hồi được nếu xoá nhóm tái tạo được; nhóm nào cần anh duyệt trước khi xoá.

## Acceptance (đo được)
- [ ] `BAO-CAO.md` có bảng ≥5 dòng ≥500 MB và một đoạn kết luận nêu tổng GB thu hồi được.
- [ ] `ung-vien-xoa.txt` tồn tại, mỗi dòng có lý do; đường dẫn trong danh sách phải đo được trong task này (không bịa).
- [ ] Không xoá/di chuyển file nào; không chạy `rm`; không ghi ra ngoài `.agents/runs/do-o-ngoai-workspace-1210/`.
- [ ] Mọi `qc=` pass.

## Ràng buộc
- Chỉ đọc ngoài workspace; mọi ghi nằm trong `write_scope`.
- Cấm mạng, cấm `git push`, cấm `launchctl`, cấm xoá. `du` chậm thì giới hạn độ sâu (`-d 1`) và ghi rõ mục nào bỏ đo vì quá lâu.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
