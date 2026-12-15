# Task: Kiểm báo cáo dry-run job tự dọn và liệt kê ứng viên lô C (chỉ đọc)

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
approved_at=2026-12-12T06:10+07:00
map_note=khong-doi: chỉ đọc đầu ra dry-run, không đổi script dọn
muc_tieu_cha=M1208-O40
write_scope=.agents/runs/kiem-lo-c-dryrun-1212/**
qc=test -s .agents/runs/kiem-lo-c-dryrun-1212/LO-C.md
qc=grep -Eq "dry-run|dry_run" .agents/runs/kiem-lo-c-dryrun-1212/LO-C.md
qc=grep -Eq "lo C|lô C|lo_c" .agents/runs/kiem-lo-c-dryrun-1212/LO-C.md
-->

## Mục tiêu
Mốc `M1208-O40` cần "lô C theo duyệt": biết job tự dọn đã chạy dry-run chưa, báo cáo nằm ở đâu, và
ứng viên lô C gồm những đường dẫn nào kèm dung lượng. Chỉ liệt kê, không xoá gì.

## Vũ khí bắt buộc (Power Bundle)
- Không áp dụng (việc đo đĩa, không dựng hình).

## Input
- `.agents/state/disk-clean/`, `tools/disk-clean/`, `tools/don-rac/` (đọc cấu hình/báo cáo; không chạy lệnh xoá).
- Log dọn cũ: `.agents/state/CLEANUP-2026-11-03.md`, `.agents/state/cleanup-20261105.log` (chỉ đọc).
- `NOW.md` mục 4 (đĩa trống 31.8 GB).

## Việc phải làm
1. Xác định job tự dọn đã có dry-run chưa: tìm file báo cáo, ghi đường dẫn + thời điểm + chế độ (dry-run thật hay mô phỏng).
2. Nếu chưa có báo cáo dry-run: ghi rõ "chưa có", KHÔNG tự chạy job.
3. Liệt kê ứng viên lô C từ dữ liệu đã có: đường dẫn + dung lượng (đo bằng `du -sh` chỉ đọc) + vì sao là lô C.
4. Ghi `.agents/runs/kiem-lo-c-dryrun-1212/LO-C.md`, cuối file một bảng tổng dung lượng thu hồi được.
5. Không xoá, không di chuyển, không sửa script dọn.

## Acceptance (đo được)
- [ ] `LO-C.md` nêu rõ trạng thái dry-run (có/không) kèm đường dẫn bằng chứng.
- [ ] Bảng ứng viên lô C có cột đường dẫn và dung lượng, tổng cộng ở cuối.
- [ ] Tất cả `qc=` pass; không có lệnh xoá nào được chạy.

## Ràng buộc
- Chỉ đọc ngoài `write_scope`; không `rm`, không `git push`, không gọi mạng, không `launchctl`, không `gflow`.
- Thời gian tối đa: `timeout_min` phút.

## Gợi ý kỹ thuật
- `du -sh <dir>` và `find <dir> -maxdepth 1 -type d -exec du -sh {} +` là đủ; đừng quét toàn ổ.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
