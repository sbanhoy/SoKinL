# Task: backup-to-drive.sh không phụ thuộc PATH của launchd (node: command not found)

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
approved_at=2026-12-08T23:00+07:00
map_note=khong-doi: vá lỗi PATH trong một script sao lưu, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=tools/backup-to-drive.sh
qc=bash tools/night/checks/check-p04-backup-restore-2711.sh
qc=bash tools/night/checks/check-p04b-drive-api-2711.sh
qc=bash -c '! env -i HOME="$HOME" PATH=/usr/bin:/bin bash tools/backup-to-drive.sh --restore-test 2>&1 | grep -q "command not found"'
qc=grep -q "/opt/homebrew/bin" tools/backup-to-drive.sh
-->

## Mục tiêu
Chạy dưới launchd (PATH tối thiểu) thì `tools/backup-to-drive.sh` vẫn gọi được `node`. Log `.agents/state/backup.log` có 11 lần `line 102: node: command not found` (lần cuối 08/12 03:30), `last-backup.epoch` dừng ở 27/11.

## Input
- `tools/backup-to-drive.sh` (gọi `node "$SELF/gdrive/backup-client.mjs"` ở dòng ~102; không tự đặt PATH).
- Node thật ở `/opt/homebrew/bin/node`.

## Việc phải làm
1. Sau dòng `set -uo pipefail` thêm một dòng: `export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"` kèm 1 dòng chú thích lý do (launchd PATH tối thiểu). Không đổi gì khác trong script.
2. Chạy từng `qc=`; ghi nguyên văn output vào RESULT.

## Acceptance (đo được)
- [ ] Mọi `qc=` xanh, chạy lại độc lập.
- [ ] Diff chỉ 2 dòng thêm trong `tools/backup-to-drive.sh`.
- [ ] KHÔNG chạy `--apply`, KHÔNG upload thật; `--restore-test` chỉ đọc (được phép).
- [ ] Không đụng file ngoài `write_scope`. Báo cáo: JSON đúng schema.

## Ràng buộc
- Không sửa plist, `~/Library`, `~/claude-bridge` (việc của quản lý).
- Không in giá trị khoá/token.
- Không commit, không push.
