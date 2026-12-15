# Task: đo ổ đĩa + danh sách dọn (CHỈ dry-run), ổ còn 9,5 GB

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=anh-long
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-08T23:50+07:00
map_note=khong-doi: chỉ đo và lập danh sách, không xoá
muc_tieu_cha=M-NEN
write_scope=.agents/runs/disk-dryrun-0812/**
qc=bash tools/night/checks/check-disk-clean-dryrun.sh
qc=test -s .agents/runs/disk-dryrun-0812/de-xuat.md
-->

## Mục tiêu
Ổ `/` còn 9,5 GB (mốc P0.5 cần ≥ 40 GB; 27/11 là 53 GB). Tìm cái gì ăn ~43 GB từ 27/11 và lập danh sách đề xuất dọn. KHÔNG xoá gì.

## Việc phải làm
1. `df -h /` ghi số.
2. Chạy `bash tools/disk-clean/disk-clean.sh` ở chế độ mặc định (dry-run, KHÔNG `--apply`), chép output.
3. Đo (`du -sh`, chỉ đọc) 15 thư mục lớn nhất trong `$WS` (gồm `tmp/`, `out/`, `.agents/backups/`, `.agents/runs/`, `node_modules` các gói), và `~/Library/Caches`, `~/Library/Developer`, `~/.npm`, `~/Movies`, `~/Downloads`, thùng rác. Ghi file nào/thư mục nào tạo sau 27/11.
4. Viết `.agents/runs/disk-dryrun-0812/de-xuat.md` ≤ 40 dòng: bảng (đường dẫn · dung lượng · tái tạo được? · rủi ro · đề xuất giữ/dọn), tổng có thể lấy lại, nêu rõ cái gì đang được render/task khác dùng (kiểm `tools/core/render-lock.sh status`, `ps`).

## Acceptance (đo được)
- [ ] Mọi `qc=` xanh, chạy lại độc lập.
- [ ] 0 file bị xoá/di chuyển (không `rm`, `mv`, `--apply`, không đổ thùng rác).
- [ ] Không đụng vùng RM, không đọc nội dung file khoá. Báo cáo: JSON đúng schema.

## Ràng buộc
- Chỉ đọc ngoài `write_scope`. Không commit, không push.
