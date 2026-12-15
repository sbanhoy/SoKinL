---
loai: du-lieu
cap_nhat: 2026-12-08
nguon: tools/itops/backup.sh, tools/backup-to-drive.sh, tools/itops/retention.sh, tools/gdrive/backup-client.mjs, launchctl (25/11), kế hoạch v3 §7.4–7.5, task p04b-drive-api-2711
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
- `$WS/tools/backup-to-drive.sh`: tar phần nguồn (data/, brief, shotlist, brand, caption) rồi đẩy lên Drive **qua Drive API** bằng token của `tools/gdrive/drive.mjs`, vào thư mục `SoKinL-backup` **của chính tài khoản token**. Tìm theo tên trong My Drive (`'root' in parents` + `'me' in owners`), chưa có thì tạo; id lưu ở `.agents/state/drive-backup.json` (`folder_id`, `folder_name`, `created`, `at`; không chứa token/email). Không còn phụ thuộc thư mục mount `~/Library/CloudStorage`.
- **Đã loại vùng RM khỏi archive**: `rm-bridge`, `rm-snapshot`, `data/company`, `labs/vay-*`, `vay-*`, cùng các exclude khoá cũ (`*.env`, `secrets*`, `node_modules`, `*.pem`…). Bộ kiểm P0.1 vẫn xanh.
- Upload resumable 2 bước, kiểm ngay sau upload: `getMeta` so size/md5/sha256, rồi tải lại (`alt=media`) so sha256. Hỏng thì in `UPLOAD: FAIL … giữ nguyên trên Drive, không xoá`, exit 1, **không** ghi bản local/index/epoch.
- Bản local để đối chiếu: `.agents/backups/drive/studio-<STAMP>.tgz` + 1 dòng `.agents/backups/drive/index.tsv` (`<tên> TAB <sha256> TAB <bytes> TAB <epoch> TAB <drive_id>`; cột 5 chỉ có ở chế độ API). Đây là bản nhỏ (~1,4 MB), không phải bản nội bộ có RM.
- `SOKINL_BACKUP_DEST=<thư mục>` giữ nguyên hành vi P0.4 (chép thư mục, không gọi API, index 4 cột). Cờ `--mount` cho đường mount cũ, tắt mặc định. Không có `--apply` thì chỉ in kế hoạch, không đọc token/gọi mạng.
- `bash tools/backup-to-drive.sh --restore-test`: tải bản mới nhất trên Drive **qua Drive API** (không `ls` CloudStorage vì liệt kê có thể treo >120 giây) vào `tmp/restore-test/`, giải nén vào `tmp/restore-test/extract/`, so sha256 với bản local. Ghi `.agents/state/restore-test.json` (`ok`, `epoch`, `name`, `sha256`, `reason`) cả khi PASS lẫn FAIL; in `RESTORE-TEST: PASS|FAIL`.
- `bash tools/itops/retention.sh [--dry-run|--apply]` (mặc định dry-run): xoá bản LOCAL cũ hơn 3 ngày **chỉ khi đủ 3 điều kiện**: Drive có bản cùng sha256 · bản đó đã trên Drive ≥24 giờ · `restore-test.json` có `ok:true` trong 7 ngày gần nhất. Không có ứng viên cũ thì không gọi Drive. Mỗi bản in `DU`/`GIU`; `--apply` ghi sổ `.agents/state/retention-ledger.tsv`. Đọc Drive qua cùng folder id trong state.
- `node tools/gdrive/backup-client.mjs rm-scan [<tên|id>]`: quét archive trên Drive xem còn vùng RM; **chỉ báo cáo, không xoá gì trên Drive**. Ghi `.agents/state/drive-rm-scan.json`. `ls-archive <tên|id|latest>` in từng mục tar, mục thuộc RM chỉ in gốc + số đếm.
- `node tools/gdrive/backup-client.mjs upload <file> --name <tên>` / `prune --keep-days N`: prune **mặc định tắt**; chỉ chạy khi `SOKINL_DRIVE_PRUNE=1`, chỉ xét `studio-*.tgz`, luôn giữ 3 bản mới nhất theo `createdTime`, bản cũ hơn N ngày thì **trash** (không DELETE). Không đụng file tên khác.
- Client: `tools/gdrive/backup-client.mjs` (list/download + ensureFolder/upload/getMeta/trash), token lấy từ `tools/gdrive/drive.mjs`; `SOKINL_GDRIVE_ENV` trỏ file token khác. **Không có lệnh chia sẻ quyền.** Test tiêm client qua `SOKINL_DRIVE_CLIENT=<file .mjs>` hoặc `fetchImpl` giả, chặn `fetch` toàn cục.
- **Chưa chạy với Drive thật** (27/11): bộ kiểm P0.4b dùng Drive giả + khoá giả, chưa xác nhận tài khoản token (`longkin93@…`) và chưa tạo thư mục thật. Các lệnh chạy thật do quản lý chạy sau khi verify xanh (xem task p04b-drive-api-2711 mục "Chạy thật").
- Bản cũ trên Drive mount (tài khoản `long.luongthanhvan@…`) **không bị đụng** và token hiện tại không đọc được thư mục đó. Nếu bản cũ còn RM: anh tự kiểm/xoá (R3a), hoặc cấp token riêng sau; worker không tự xoá.
- Lưu ý: `sha256Checksum` của Drive API có thể là base64; code so như hex theo spec, nếu Drive trả base64 thì `--restore-test` FAIL (an toàn, không xoá gì).
- Plist `com.sokinl.backup-drive` (03:30) **vẫn đang tạm dừng**; chỉ bật lại sau khi `--apply` + `--restore-test` + `rm-scan` xanh và anh duyệt (R3):
  `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.sokinl.backup-drive.plist`


## Google Drive
- Là nơi lưu dài hạn (quyết định 12). Master + footage gốc lên Drive sau khi đăng.
- Anh cài Drive for desktop trên Mac, đăng nhập, chọn chế độ stream, kiểm dung lượng gói.
- Hiện trạng: 24/11 không thấy `Google Drive.app` và không có `DriveFS`. Thư mục mount có nhưng SSH bị TCC chặn nên không đọc được. Sau 25/11: **chưa xác minh**.
- Anh tự kiểm: thư mục cũ `SoKinL-backup` trên Drive có dính RM không. Nếu có, anh xoá trên Drive (R3).
- Giám sát mount: Drive rơi thì báo đỏ (chưa làm).

## Git
- Repo: `$WS`, nhánh `main` (từ 15/12/2026, bỏ `feat/ds-tao-anh`). Remote `origin` (https, không đẩy được qua SSH) và `origin-ssh` (`git@github.com:sbanhoy/content-creater.git`, Private).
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
- Bản cũ trên Drive có RM không (đã có `backup-client.mjs rm-scan`, **chưa chạy với Drive thật**).
- Time Machine: không có (24/11).

Liên quan: [[o-dia-va-don-dep]], [[so-sach]].
