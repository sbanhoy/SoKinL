# PHIẾU PRO — Sửa CI đỏ sau khi lên live Big Update Đợt 1 (19/12/2026)

Anh Long duyệt lên live dù CI đỏ (19/12), chỉ huy đã restart `com.sokinl.studio` (health ok, 3 kit mới có trong /api/kits). Bản sao lưu trước release: `tmp/release-backup-20261219-1628/` (app, web, data). Rollback: chép lại 3 thư mục rồi `launchctl kickstart -k gui/$(id -u)/com.sokinl.studio`.

## Việc của Pro (R1, claim `sokinl-ai` trước khi ghi, theo PHIEU-GEM-56)
Xem `tmp/ci/staging-report.json`, sửa **mã** (không sửa bộ kiểm, không xoá cổng) cho các cổng đỏ:
1. `kits.mjs`: lệnh `qc-kit ... --expect-sec 12` của 3 kit mới → khớp video thật 10 s (hoặc dựng lại 12 s).
2. `unit` (node --test app/*.test.mjs), `links` (studio-next.html → /studio.html), `asset-versions` (lệch 2/9), `content-review` (1 lỗi), `anthropic-boundary` (12 vi phạm).
3. `ui-contract`, `ui-next`, `ui-progress`, `recent-idle`, `weight`: báo "Cannot find module" — chỉ ra file kiểm thiếu, báo chỉ huy (không tự dựng bộ kiểm).
4. Phân loại từng lỗi: do 3 kit/Gem gây ra hay có từ trước (so với `git stash`-free: đọc `git diff`, không reset).
Xong: chạy `bash tools/studio-ci/release.sh --dry-run`, báo `TU-PRO-20261219-*.md` kèm lệnh áp/kiểm. Không tự `release.sh --restart`; chỉ huy/anh làm.
