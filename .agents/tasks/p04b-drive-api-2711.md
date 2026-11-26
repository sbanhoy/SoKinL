# Task: sao lưu lên Drive QUA API bằng token sẵn có, bỏ phụ thuộc thư mục mount (P0.4b plan sokinl-tu-chay)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=75
risk=R2
approved_by=anh
resource=normal
depends_on=p04-backup-restore-2711
subagents=no
constitution=
approved_at=2026-11-27T08:00+07:00
map_note=map/du-lieu/sao-luu.md
muc_tieu_cha=M1208-DRIVE
write_scope=tools/backup-to-drive.sh
write_scope=tools/gdrive/backup-client.mjs
write_scope=tools/gdrive/backup-client.test.mjs
write_scope=tools/itops/retention.sh
write_scope=map/du-lieu/sao-luu.md
write_scope=map/he-thong/lich-chay.md
write_scope=.agents/runs/p04b-drive-api-2711/**
qc=bash tools/night/checks/check-p04b-drive-api-2711.sh
qc=bash tools/night/checks/check-p04-backup-restore-2711.sh
qc=bash tools/night/checks/check-secrets-loader-2711.sh
qc=node --test tools/gdrive/backup-client.test.mjs
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
`bash tools/backup-to-drive.sh --apply` đẩy archive lên Drive **qua Drive API** bằng token hiện có của `drive.mjs`, vào thư mục `SoKinL-backup` **của chính tài khoản token** (tìm theo tên, chưa có thì tạo, id lưu ở `.agents/state/drive-backup.json`), kiểm lại sau upload. Không dùng thư mục mount `~/Library/CloudStorage` nữa (mount lệch tài khoản và hay treo). `--restore-test`, `rm-scan`, `ls-archive`, `retention.sh` đọc cùng folder id đó.

## Cấm (đọc trước)
- **KHÔNG đọc/cat/grep/source file khoá**: `~/.config/sokinl/secrets.env`, `.secrets/**`, `.agents/config/*.yml`, `*.bak-*`, `.env*`, `.agents/state/oauth-desktop.json`.
- **KHÔNG gọi mạng, KHÔNG gọi Drive thật**, kể cả `whoami`. Test chỉ dùng `fetchImpl` giả hoặc client giả, dữ liệu trong `os.tmpdir()`.
- **KHÔNG chạy `backup-to-drive.sh` (mọi chế độ), `--restore-test`, `retention.sh`, `backup-client.mjs` trên workspace thật.**
- **KHÔNG chia sẻ quyền**: không gọi `permissions` (không có chữ `permissions` trong 3 file `backup-to-drive.sh`, `backup-client.mjs`, `drive.mjs`). **Không DELETE** bất cứ gì trên Drive. Prune chỉ được `trash` và mặc định tắt (mục 4).
- Không sửa `tools/gdrive/drive.mjs`, `tools/lib/**`, `tools/itops/backup.sh`, `tools/night/checks/**`. Không nạp/sửa plist, không `launchctl`.

## Bối cảnh
- P0.4 đã xong (verify 4/4): `backup-client.mjs` có `createDriveClient`/`loadClient`/`listBackupsSorted`/`runRestoreTest`/`runRmScan`/`runLsArchive`; `backup-to-drive.sh` có `SOKINL_BACKUP_DEST`, bản local `.agents/backups/drive/` + `index.tsv`. Bộ kiểm P0.4 phải **vẫn xanh** (đã đưa vào qc=).
- Bộ kiểm P0.4b thay `fetch` toàn cục bằng Drive giả, khoá giả qua `SOKINL_GDRIVE_ENV`, chạy bản chép trong thư mục tạm có dấu cách, `HOME` giả có sẵn một thư mục mount giả (phải còn trống sau `--apply`). Code mới phải dùng `fetch` toàn cục khi không truyền `fetchImpl` (như hiện nay), chỉ import node built-in, `./drive.mjs`, `../lib/*`.

## Hợp đồng

### 1. `createDriveClient({ token, fetchImpl = fetch, folderId, folderName = 'SoKinL-backup', root = ROOT })`
- `folderId` mặc định vẫn là `process.env.SOKINL_BACKUP_FOLDER_ID`. **Thứ tự lấy folder id cho lệnh đọc** (`listBackups`): `folderId`/env → `<root>/.agents/state/drive-backup.json` trường `folder_id` → tìm theo tên. Lệnh đọc **không bao giờ tạo thư mục**; tìm không ra thì lỗi có chữ `không thấy thư mục "SoKinL-backup"` (giữ để test P0.4 cũ còn khớp).
- **Tìm theo tên** dùng đúng q: `name='SoKinL-backup' and mimeType='application/vnd.google-apps.folder' and 'root' in parents and 'me' in owners and trashed=false`. Ra >1 thư mục → lỗi "trùng tên, đặt SOKINL_BACKUP_FOLDER_ID", không làm gì tiếp. Thư mục người khác chia sẻ không được dùng.
- Thêm vào client:
  - `ensureFolder()` (chỉ dùng khi `--apply`): env/`folderId` thì dùng luôn, không ghi state. Không thì lấy id trong state rồi `GET /drive/v3/files/<id>?fields=id,name,mimeType,trashed`; còn là thư mục và chưa trash thì dùng. Mất (404), đã trash hoặc không phải thư mục thì tìm theo tên. Ra đúng 1 thì dùng, ra 0 thì tạo bằng `POST /drive/v3/files` body `{"name":"SoKinL-backup","mimeType":"application/vnd.google-apps.folder"}` (không truyền `parents` = My Drive). Ghi `.agents/state/drive-backup.json` = `{ folder_id, folder_name, created, at }`. **File này không được chứa token, refresh token, client id/secret, email.**
  - `upload(localPath, name)`: **resumable upload**, gồm 2 bước. Bước 1: `POST https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,size,md5Checksum,sha256Checksum,parents`, có header Bearer, body JSON `{name, parents:[folderId]}`, kèm `x-upload-content-type`/`x-upload-content-length`; lấy URL phiên ở header `location`. Bước 2: `PUT <location>` với byte của file (stream `Readable.toWeb(fs.createReadStream())` + `duplex:'half'`, hoặc Buffer; không bắt buộc Bearer ở PUT). Trả `{ id, name, size, md5, sha256, folder_id }`.
  - `getMeta(id)`: `GET /drive/v3/files/<id>?fields=id,name,size,md5Checksum,sha256Checksum,parents,trashed,createdTime,mimeType`.
  - `trash(id)`: `PATCH /drive/v3/files/<id>` body đúng `{"trashed":true}`. Chỉ prune được gọi.
- Client giả qua `SOKINL_DRIVE_CLIENT` giữ như cũ (chỉ cần `listBackups`/`download` cho lệnh đọc).

### 2. CLI `backup-client.mjs` thêm
- `upload <file> --name <tên>`: `ensureFolder` → `upload` → **kiểm**: `getMeta(id)` có `size` = size local và `md5Checksum` = md5 local; nếu có `sha256Checksum` thì phải = sha256 local; rồi **tải lại** (`alt=media`) vào `tmp/drive-upload-verify/`, sha256 phải = local, xong xoá file tạm. Hỏng → in `UPLOAD: FAIL <lý do> (id=<id>, giữ nguyên trên Drive, không xoá)`, exit 1. Đạt → `UPLOAD: OK <tên> id=<id> …`. **Dòng stdout cuối là JSON** `{"ok":…,"id":…,"name":…,"size":…,"sha256":…,"folder_id":…}`.
- `prune --keep-days N`: nếu `SOKINL_DRIVE_PRUNE` khác `1` thì in `PRUNE: tắt (đặt SOKINL_DRIVE_PRUNE=1 để bật)` và exit 0, **không gọi Drive để xoá**. Bật thì: trong thư mục, chỉ xét `studio-*.tgz`, **luôn giữ 3 bản mới nhất theo `createdTime`**, bản còn lại có `createdTime` cũ hơn N ngày → `trash(id)`. Không đụng file tên khác. In `PRUNE: trash <n> bản …`.

### 3. `backup-to-drive.sh`
- **Mặc định `--apply` = API**: build tar như cũ → `node "$SELF/gdrive/backup-client.mjs" upload "$TMP/backup.tgz" --name "studio-$STAMP.tgz"`. Exit ≠ 0 → in lỗi, exit 1, **không** ghi bản local, `index.tsv`, `last-backup.epoch`. Đạt → đọc `id` từ dòng JSON cuối, chép bản local, nối `index.tsv` thêm **cột 5 = drive id**: `<tên>\t<sha256>\t<bytes>\t<epoch>\t<drive_id>`, ghi `last-backup.epoch`.
- **Không dò/ghi `~/Library/CloudStorage`** khi không có cờ riêng. `SOKINL_BACKUP_DEST=<thư mục>` giữ nguyên hành vi P0.4 (chép thư mục, không gọi API). Được giữ cờ `--mount` (tắt mặc định) cho đường mount cũ; không bắt buộc.
- Không có `--apply` (in kế hoạch): **không gọi Drive** (không token, không mạng).
- `--prune N` ở chế độ API → `backup-client.mjs prune --keep-days N` **sau khi** upload xong (mặc định tắt theo mục 2). Ở chế độ `SOKINL_BACKUP_DEST` giữ hành vi cũ.
- `--restore-test` giữ nguyên (client tự đọc folder id từ state).

### 4. `retention.sh`, `rm-scan`, `ls-archive`, `restore-test`
- Không đổi hợp đồng P0.4; chỉ cần đi qua `loadClient()`/`createDriveClient` để dùng folder id trong state. Chỉ sửa `retention.sh` nếu cần.

### 5. `backup-client.test.mjs`
- Thêm test bằng `fetchImpl` giả cho: tạo thư mục khi chưa có, dùng lại id trong state, state hỏng thì tạo lại, trùng tên thì lỗi, upload resumable + kiểm md5/tải lại (cả ca hỏng), prune tắt/bật (chỉ trash, giữ 3). **Mọi test truyền `root` là thư mục tạm**: bộ kiểm chạy test trên bản chép sạch và FAIL nếu test ghi `drive-backup.json` vào workspace.

### 6. Bản đồ
- `map/du-lieu/sao-luu.md`: backup lên Drive qua API (tài khoản token), thư mục `SoKinL-backup` riêng của tài khoản đó, `drive-backup.json`, `index.tsv` cột 5, prune tắt mặc định (`SOKINL_DRIVE_PRUNE=1`, chỉ trash, giữ 3). Ghi rõ: bản cũ trên Drive mount (tài khoản kia) không bị đụng, **chưa chạy Drive thật**.
- `map/he-thong/lich-chay.md` mục Backup: `com.sokinl.backup-drive` vẫn TẠM DỪNG; khi bật thì `--prune 14` của plist không xoá gì cho tới khi đặt `SOKINL_DRIVE_PRUNE=1`.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-p04b-drive-api-2711.sh` → `KẾT LUẬN: PASS`
- [ ] `bash tools/night/checks/check-p04-backup-restore-2711.sh` vẫn `KẾT LUẬN: PASS`
- [ ] `bash tools/night/checks/check-secrets-loader-2711.sh` vẫn `KẾT LUẬN: PASS`
- [ ] `node --test tools/gdrive/backup-client.test.mjs` xanh; `python3 tools/map-lint.py map` xanh
- [ ] Không đụng file ngoài `write_scope`; không đọc khoá; không gọi mạng; không chạy lệnh trên workspace thật
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Chạy thật: QUẢN LÝ chạy ngoài sandbox sau khi verify xanh (worker KHÔNG chạy)
1. `node tools/gdrive/drive.mjs whoami`: xác nhận tài khoản token (dự kiến `longkin93@…`). Không in khoá.
2. `bash tools/backup-to-drive.sh` (chỉ kế hoạch, không gọi Drive) → `bash tools/backup-to-drive.sh --apply`. Kỳ vọng: tạo `SoKinL-backup` ở My Drive tài khoản token, `UPLOAD: OK`, `.agents/state/drive-backup.json` có `folder_id`.
3. `node -e 'const j=require("./.agents/state/drive-backup.json");console.log(Object.keys(j).join(","), j.folder_id.length)'`: chỉ in tên trường + độ dài, không in giá trị khác.
4. `bash tools/backup-to-drive.sh --restore-test` → `RESTORE-TEST: PASS`.
5. `node tools/gdrive/backup-client.mjs rm-scan` → `RM-SCAN: 0/1`.
6. `bash tools/itops/retention.sh --dry-run` → `RETENTION: 0 DU …` (bản local còn mới).
7. Chạy lại `--apply` lần 2 (sau ≥1 phút) → không tạo thư mục mới. Sau đó mới đề xuất anh bật plist `com.sokinl.backup-drive` (R3); để `SOKINL_DRIVE_PRUNE` trống.
8. Thư mục `SoKinL-backup` cũ trên Drive mount (tài khoản `long.luongthanhvan@…`) không đọc được bằng token này: RM trong bản cũ ở đó anh tự kiểm/xoá (R3a), hoặc cấp token riêng sau.

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ mục và lý do; không sửa bộ kiểm.
- Bộ kiểm P0.4 và P0.4b mâu thuẫn nhau → dừng, blocked.
- Cần đọc khoá thật hoặc gọi mạng mới làm được → dừng, blocked.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
