---
loai: du-lieu
cap_nhat: 2026-11-25
nguon: tools/itops/backup.sh, tools/backup-to-drive.sh, launchctl (25/11), CLAUDE.md PC, kế hoạch v3 §7.4–7.5
chu_so_huu: claude-chi-huy
---

# Sao lưu, Drive, git

Bản sao lưu nào cũng phải loại RM khi ra khỏi máy. Xem vùng cấm ở [[cau-truc-ws]].

## backup.sh (nội bộ)
- Đường dẫn: `$WS/tools/itops/backup.sh`. Đích: `$WS/.agents/backups/<YYYY-MM-DD-HHMM>/` gồm `backup-*.tar.gz`, `manifest.txt`, `sha256.txt`.
- `sre-daemon` gọi khi bản mới nhất quá 24 giờ (~21:30 mỗi tối). Mỗi bản ~2,3 GB.
- `RETENTION=2` (dòng 173). Có `set -euo pipefail`. Bộ thử: `~/claude-bridge/checks/check-backup-retention.sh`.
- Loại trừ khoá: `*.env*`, `.access-token`, `accounts.json`, `web-*`, `dsh-*`, `*.pem`, `*.key`, `node_modules`, `.git`, `*.log`.
- Theo kế hoạch §7.2, bản nội bộ GIỮ RM (chỉ loại RM ở bản gửi lên Drive). Vì vậy bản nội bộ chứa RM: không chép ra đâu cả, không mở nội dung.
- Đã sửa, đang chờ: exclude theo `frames/` và `out/` render (không exclude cả thư mục job), glob hẹp. Cần anh duyệt diff (R2).
- Đích còn nằm cùng ổ với dữ liệu. Là điểm yếu: ổ hỏng thì mất cả hai.

## backup-to-drive (lên Google Drive)
- `$WS/tools/backup-to-drive.sh`, `archive-to-drive.sh`. Tìm mount `~/Library/CloudStorage/GoogleDrive-*/`, đích `My Drive/SoKinL-backup`.
- Loại `*.mp4`, `*.mov`, `*.wav`, `node_modules`, `renders`. **Chưa có luật loại RM.**
- Plist `com.sokinl.backup-drive` (chạy 03:30): **ĐANG TẠM DỪNG từ 25/11**. `launchctl print` báo không thấy dịch vụ.
- Bật lại chỉ sau khi sửa loại RM và anh duyệt (R3):
  `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.sokinl.backup-drive.plist`
- Mục tiêu sửa: đẩy lên `SoKinL-luu-tru/<năm-tuần>/` bằng `rsync --exclude` toàn bộ vùng RM theo danh sách ở [[vung-cam]]. Kiểm `rsync --dry-run` thấy 0 đường RM.
- Sau khi lên Drive: kiểm sha256, thử khôi phục 1 file.

## Google Drive
- Là nơi lưu dài hạn (quyết định 12). Master + footage gốc lên Drive sau khi đăng.
- Anh cài Drive for desktop trên Mac, đăng nhập, chọn chế độ stream, kiểm dung lượng gói.
- Hiện trạng: 24/11 không thấy `Google Drive.app` và không có `DriveFS`. Thư mục mount có nhưng SSH bị TCC chặn nên không đọc được. Sau 25/11: **chưa xác minh**.
- Anh tự kiểm: thư mục cũ `SoKinL-backup` trên Drive có dính RM không. Nếu có, anh xoá trên Drive (R3).
- Giám sát mount: Drive rơi thì báo đỏ (chưa làm).

## Git
- Repo: `$WS`, nhánh `feat/ds-tao-anh`. Remote `origin` (https, không đẩy được qua SSH) và `origin-ssh` (`git@github.com:sbanhoy/content-creater.git`, Private).
- Tag `pre-reorg-20261125` → `52569ee`. Tag **chưa đẩy** (`git ls-remote --tags origin-ssh` không thấy).
- Đã đẩy 25/11: nhánh tới `f2696de` (33 commit, quét khoá sạch). HEAD hiện `ce33aee` (25/11 20:38). Phần mới hơn `f2696de` chưa xác minh đã đẩy.
- Lệnh đẩy:
  `GIT_SSH_COMMAND="ssh -o BatchMode=yes" git push origin-ssh <nhánh> < /dev/null`
- Quét khoá trước MỖI lần push: danh sách file + chuỗi giống khoá. Cổng `secrets` trong `tools/studio-ci`. Chỉ đẩy text, không video, không `.env`, không config có khoá.
- Push là R3: anh duyệt từng lần. Khoá SSH `~/.ssh/id_ed25519` là khoá cấp tài khoản, vào được mọi repo của anh.
- Không `git add -A` ở gốc (~504 dòng bẩn, có 149 file D). Commit theo `write_scope`.

## Bản trên PC
- `E:\luu-tru-mac\`: `ComfyUI.tar` (đối chiếu xong, đã xoá ở Mac), `ace-step-local.tar` (24/11 mới 6,85 GB, so với ~10 GB ở Mac: chưa xác minh đủ hay thiếu), `chep.log`. Không có RM. Đây không phải sao lưu thường xuyên.
- Không kéo dữ liệu xưởng về PC. PC chỉ ra lệnh và xem.

## Chưa xác minh
- Drive for desktop đã cài lại chưa.
- Bản cũ trên Drive có RM không.
- Time Machine: không có (24/11).

Liên quan: [[o-dia-va-don-dep]], [[so-sach]].
