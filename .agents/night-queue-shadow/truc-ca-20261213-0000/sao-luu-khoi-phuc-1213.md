# Task: Diễn tập khôi phục từ bản sao lưu (shadow, chưa giao)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-13T00:00+07:00
map_note=khong-doi: chỉ đo và diễn tập trên `.agents/backup`, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/runs/sao-luu-khoi-phuc-1213/**
qc=test -s .agents/runs/sao-luu-khoi-phuc-1213/REPORT.md
-->

## Mục tiêu
Chứng minh một bộ trong `.agents/backup/` (18 mục, ~20 MB) còn khôi phục được, và ghi
bảng tuổi/dung lượng từng bộ. Đây là phép thử "sao lưu" của M-NEN: bản sao lưu chưa thử
khôi phục thì chưa tính là sao lưu.

## Input (chỉ đọc)
- `.agents/backup/` — 18 mục.
- `.agents/runs/do-dia-out-tmp-1212/` nếu cần đối chiếu dung lượng.

## Việc phải làm
1. Liệt kê `.agents/backup/`: tên, ngày sửa, dung lượng từng mục, tổng.
2. Chọn 1 bộ mới nhất (thư mục, ưu tiên bộ có nhiều file) làm mẫu diễn tập.
3. Chép bộ đó vào `.agents/runs/sao-luu-khoi-phuc-1213/restore/` rồi so checksum với bản gốc
   (`shasum -a 256` hai bên, so danh sách). Không chép ngược, không ghi đè bản gốc.
4. Ghi `REPORT.md`: bảng 18 dòng (tên · ngày · dung lượng), bộ chọn, số file đã khôi phục,
   số file khớp checksum, kết luận `khôi phục được` / `khôi phục hỏng`, 3 việc đề xuất.

## Acceptance (đo được)
- [ ] `.agents/runs/sao-luu-khoi-phuc-1213/REPORT.md` tồn tại, có bảng đủ 18 mục và một dòng kết luận.
- [ ] Có thư mục `restore/` với ít nhất 1 file đã khôi phục, kèm số checksum khớp.
- [ ] Không xoá, không sửa file nào trong `.agents/backup/`; không đụng file ngoài `write_scope`.
- [ ] Mọi `qc=` pass.

## Ràng buộc
- Không xoá file, không nén/giải nén ra ngoài `write_scope`.
- Không gọi mạng, không `launchctl`, không `git push`, không đọc file khoá (`.env*`, `secrets*`, `.agents/config/*`).
- Gặp bộ sao lưu hỏng: ghi rõ tên bộ + lỗi, vẫn hoàn thành REPORT, `status=done` vì đó là kết quả đo.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
