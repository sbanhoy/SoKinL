# Task: Lập danh sách lô C dọn ổ (dry-run, không xoá) để anh duyệt

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-11T09:20:00.000Z
map_note=map/he-thong/dia.md
muc_tieu_cha=M1208-O40
write_scope=out/1211-lo-c-don-o/**
write_scope=.agents/runs/lo-c-don-o-1211/**
qc=test -f out/1211-lo-c-don-o/DANH-SACH-LO-C.md
qc=grep -q '^## Lô C' out/1211-lo-c-don-o/DANH-SACH-LO-C.md
qc=test "$(grep -c '^|' out/1211-lo-c-don-o/DANH-SACH-LO-C.md)" -ge 6
-->

## Mục tiêu
Có một danh sách lô C (dry-run) để anh duyệt: từng mục là đường dẫn thật trong workspace, dung lượng đo được, lý do coi là rác, và mức an toàn khi xoá. Không xoá gì, không di chuyển gì.

## Bối cảnh
Plan ngày 2026-12-11 ghi ổ chỉ còn trống dưới ngưỡng 40 GB; lô C phải được duyệt trước khi xoá. NOW.md lúc 16:19 ghi trống 29.4 GB. Task này chỉ sinh danh sách, việc xoá là phiếu riêng.

## Việc phải làm
1. Đo dung lượng các vùng nghi là rác: `tmp/`, `out/` cũ, `.agents/backup/`, `node_modules` thừa, file `.log` lớn, `_archive/` (chỉ `du -sh`, `find -maxdepth`).
2. Với mỗi mục: ghi đường dẫn tương đối, dung lượng, ngày sửa cuối, vì sao coi là rác, ai có thể đang cần, mức an toàn (an toàn / cần kiểm / không đụng).
3. Xếp lô C theo thứ tự an toàn giảm dần, tổng dung lượng thu hồi được.
4. Ghi mục "Không đưa vào lô C" kèm lý do (file khoá, backup mới nhất, thư mục đang có run chạy).

## Acceptance (đo được)
- [ ] `out/1211-lo-c-don-o/DANH-SACH-LO-C.md` tồn tại, có mục `## Lô C`, bảng ≥ 4 dòng dữ liệu.
- [ ] Mọi đường dẫn trong bảng là đường tương đối trong workspace, không có `..`.
- [ ] Không có lệnh xoá/di chuyển nào được chạy (chỉ đọc).
- [ ] RESULT.md + RESULT.json trong `.agents/runs/lo-c-don-o-1211/`.

## Ràng buộc
- Chỉ đọc ngoài `write_scope`; không xoá, không `rm`, không `mv`.
- Không đọc file khoá (`.agents/config/*.yml`, `.env*`, `secrets*`).
- Không gọi mạng, không `launchctl`, không `git push`.
- Thời gian tối đa 25 phút; quá thì ghi phần đã đo và dừng.

## Lệch spec
- Ghi mọi chỗ làm khác spec; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; tổng dung lượng thu hồi dự kiến; việc tiếp theo.
