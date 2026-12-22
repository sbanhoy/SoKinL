# Task: Lập danh sách dọn ổ dạng dry-run trình anh duyệt (chỉ đọc, shadow)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-20T08:11:36.332Z
map_note=khong-doi: task chỉ đọc và lập báo cáo dry-run, không đổi hệ thống
muc_tieu_cha=M1208-O40
write_scope=.agents/runs/don-o-dryrun-1220/**
qc=test -s .agents/runs/don-o-dryrun-1220/DRY-RUN.md
qc=grep -q "^## Ứng viên" .agents/runs/don-o-dryrun-1220/DRY-RUN.md
qc=test -s .agents/runs/don-o-dryrun-1220/RESULT.md
qc=test -s .agents/runs/don-o-dryrun-1220/RESULT.json
-->

## Mục tiêu
Đo lại dung lượng ổ hiện tại và lập danh sách ứng viên dọn ổ dạng dry-run (đường dẫn, dung lượng, rủi ro, ghi chú) để trình anh duyệt trước khi xoá. Chỉ đọc, không xoá, không đổi tên, không đụng file thật.

## Input
- `NOW.md` mục 4 (đĩa) và kế hoạch ngày `.agents/state/team/ke-hoach-2026-12-20.json` mục dọn ổ.
- `df -h .` và `du -sh` các thư mục lớn chỉ đọc (vd `out/`, `tmp/`, `assets/`, `work/`, `.agents/backup/`).
- Các run/báo cáo dọn ổ trước có sẵn trong `.agents/runs/` (nếu có) để không đề xuất trùng.

## Việc phải làm
1. Chạy `df -h .` ghi số trống hiện tại; nêu rõ lệch với số trong kế hoạch ngày nếu có.
2. Quét ứng viên dọn an toàn bằng lệnh chỉ đọc; KHÔNG chạy lệnh xoá/đổi tên.
3. Ghi `.agents/runs/don-o-dryrun-1220/DRY-RUN.md` gồm các mục: `## Số đo trống`, `## Ứng viên` (bảng: đường dẫn · dung lượng · bậc rủi ro · ghi chú), `## Rủi ro`, `## Đề xuất` (chờ anh duyệt, chưa làm gì).
4. Ghi `RESULT.md` (≤40 dòng) và `RESULT.json` đúng hợp đồng: `status`, `files`, `qc`, `lech_spec`.

## Acceptance (đo được)
- [ ] `.agents/runs/don-o-dryrun-1220/DRY-RUN.md` tồn tại, có mục `## Ứng viên` và số đo `df` thật.
- [ ] `.agents/runs/don-o-dryrun-1220/RESULT.md` và `RESULT.json` tồn tại, `RESULT.json` đúng khung.
- [ ] Không đụng file ngoài `write_scope`; không xoá/đổi tên file nào.

## Ràng buộc
- Chỉ đọc và ghi trong `write_scope`; không xoá, không di chuyển file, không gọi mạng, không restart dịch vụ.
- Thời gian tối đa `timeout_min` phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
