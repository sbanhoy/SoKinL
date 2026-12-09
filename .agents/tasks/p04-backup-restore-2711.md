# Task: sao lưu Drive có restore-test thật, retention 3 điều kiện, quét RM trên Drive (P0.4 plan sokinl-tu-chay)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=75
risk=R2
approved_by=anh
resource=normal
depends_on=secrets-loader-2711
subagents=no
constitution=
approved_at=2026-11-26T23:30+07:00
map_note=map/du-lieu/sao-luu.md
muc_tieu_cha=M1208-DRIVE
write_scope=tools/backup-to-drive.sh
write_scope=tools/gdrive/backup-client.mjs
write_scope=tools/gdrive/backup-client.test.mjs
write_scope=tools/gdrive/drive.mjs
write_scope=tools/itops/retention.sh
write_scope=map/du-lieu/sao-luu.md
write_scope=.agents/runs/p04-backup-restore-2711/**
qc=bash tools/night/checks/check-p04-backup-restore-2711.sh
qc=node --test tools/gdrive/backup-client.test.mjs
qc=bash tools/night/checks/check-secrets-loader-2711.sh
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
1. `bash tools/backup-to-drive.sh --restore-test` **tải bản backup mới nhất từ Drive qua Drive API**, giải nén vào `tmp/restore-test/`, so sha256 với bản local, ghi kết quả máy đọc được.
2. `bash tools/itops/retention.sh [--dry-run|--apply]` (mặc định dry-run) xoá bản sao lưu LOCAL cũ hơn 3 ngày **chỉ khi đủ cả 3 điều kiện**: Drive có bản trùng sha256, bản đó đã trên Drive ≥24 giờ, restore-test xanh.
3. `node tools/gdrive/backup-client.mjs rm-scan` liệt kê archive trên Drive còn đường dẫn RM không. **Chỉ báo cáo, không xoá.**
4. `backup-to-drive.sh --apply` loại RM khỏi archive, giữ 1 bản local + dòng index để có cái mà so.

## Cấm (đọc trước)
- **KHÔNG đọc/cat/grep/source file khoá**: `~/.config/sokinl/secrets.env`, `.secrets/**`, `.agents/config/*.yml`, `*.bak-*`, `.env*`, `.agents/state/oauth-desktop.json`.
- **KHÔNG gọi mạng, KHÔNG gọi Drive thật**, kể cả "thử 1 lần". Mọi test dùng client Drive GIẢ (biến `SOKINL_DRIVE_CLIENT`) hoặc `fetchImpl` giả, dữ liệu trong `mktemp -d` / `os.tmpdir()`.
- **KHÔNG chạy `backup-to-drive.sh --apply`, `--restore-test`, `retention.sh --apply` trên workspace thật.** Không đụng `.agents/backups/**` thật (bản nội bộ chứa RM: không mở, không chép, không liệt kê nội dung).
- Không nạp/sửa plist, không `launchctl`. Không sửa `tools/night/checks/**` (bộ kiểm có khoá). Không sửa `tools/itops/backup.sh`, `tools/lib/**`.
- Không xoá gì trên Drive. Code mới không gọi `remove`/`rm` của Drive.

## Bối cảnh (đã kiểm 26/11)
- Có hai loại sao lưu: (a) `tools/itops/backup.sh` → `.agents/backups/<YYYY-MM-DD-HHMM>/backup-*.tar.gz` (~2,5 GB, **có RM, chỉ ở máy**, giữ 2 bản); (b) `tools/backup-to-drive.sh --apply` → tar nhỏ (~1,4 MB, `data/` + brief…) chép vào `~/Library/CloudStorage/GoogleDrive-*/My Drive/SoKinL-backup/studio-<YYYYmmdd-HHMM>.tgz`.
- Liệt kê thư mục CloudStorage có thể TREO >120 giây → restore-test và retention **phải đọc Drive qua API**, không `ls` CloudStorage.
- `tools/gdrive/drive.mjs` đã có `getToken`, `explainError`, `listFolder`, `download`… Token đọc từ `.secrets/gdrive.env` (không được mở file này).
- Bộ kiểm chạy code của bạn trên **bản chép** trong thư mục tạm có dấu cách, `HOME` giả, `fetch` toàn cục bị chặn. Nó chép `tools/backup-to-drive.sh`, `tools/itops/retention.sh`, `tools/gdrive/*.mjs`, `tools/lib/*.{mjs,sh}`. Vì vậy: **chỉ import node built-in, `./drive.mjs`, `../lib/*`**; mọi đường dẫn tính từ vị trí file (không viết cứng `/Users/...`).
- `/var` là symlink của `/private/var`: node chạy file chính theo **realpath**. Guard CLI phải so realpath, ví dụ `import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href`; guard kiểu cũ của `drive.mjs` sẽ làm CLI im lặng không chạy trong bộ kiểm.

## Hợp đồng

### 1. `tools/gdrive/drive.mjs` (sửa 1 dòng)
- `ENV_FILE = process.env.SOKINL_GDRIVE_ENV || <như cũ>`. Không đổi gì khác.

### 2. `tools/gdrive/backup-client.mjs` (mới, ESM)
- `export const BACKUP_NAME_RE = /^(studio-.+\.tgz|backup-.+\.tar\.gz)$/`
- `export const RM_RE` khớp đoạn đường dẫn `rm-bridge`, `rm-snapshot`, `data/company`, `labs/vay-*` ở bất kỳ độ sâu nào (theo ranh giới `/`).
- `export async function createDriveClient({ token, fetchImpl = fetch, folderId = process.env.SOKINL_BACKUP_FOLDER_ID, folderName = 'SoKinL-backup' })` → client:
  - Thiếu `folderId`: tìm thư mục bằng `GET https://www.googleapis.com/drive/v3/files?q=<name='SoKinL-backup' and mimeType='application/vnd.google-apps.folder' and trashed=false>` (đúng chuỗi q này, encode bằng `encodeURIComponent`), lấy `files[0].id`; không có → lỗi rõ "không thấy thư mục … trên Drive của token này".
  - `listBackups()`: `GET .../files?q=<'<folderId>' in parents and trashed=false>&fields=nextPageToken,files(id,name,size,sha256Checksum,createdTime,mimeType)&pageSize=1000`, theo `pageToken` tới hết trang. Trả mảng `{ id, name, size: Number, sha256: sha256Checksum|null, createdTime }`, **chỉ tên khớp `BACKUP_NAME_RE`**, sắp **mới nhất trước theo `createdTime`**.
  - `download(id, outPath)`: `GET .../files/<id>?alt=media`, **stream** ra file (`Readable.fromWeb` + `pipeline`, ghi `.part` rồi rename; bản `backup-*.tar.gz` có thể ~3 GB, không đọc cả file vào RAM), tạo thư mục cha nếu thiếu.
  - Mọi request gửi header `authorization: Bearer <token>`; lỗi HTTP → `explainError` của `drive.mjs`.
- `export async function loadClient()`: nếu có `SOKINL_DRIVE_CLIENT=<đường dẫn .mjs>` thì `import()` file đó và trả `await mod.createClient()` (client giả cùng giao diện `listBackups()`/`download()`); không có thì `createDriveClient({ token: await getToken() })`.
- **Bên dùng client (restore-test, rm-scan, ls-archive, retention) vẫn tự lọc `BACKUP_NAME_RE` và tự sắp theo `createdTime`** (client giả trả mọi file, không theo thứ tự).
- CLI (ROOT = `../..` từ file): 
  - `list [--json]` · `latest` (in JSON bản mới nhất; không có → exit 3) · `get <id> <out>`
  - `restore-test` (xem mục 3)
  - `ls-archive <tên|id|latest>`: tải vào `tmp/drive-ls/`, in từng mục `tar -tzf`; mục thuộc vùng RM **không in tên**, thay bằng dòng `[RM ẩn] <gốc-RM> (<n> mục)` (gốc-RM = đường dẫn tới hết đoạn RM, ví dụ `p9/data/company`, `rm-bridge`). Xoá file tải tạm sau khi liệt kê.
  - `rm-scan [<tên|id>]` (mặc định quét mọi bản): mỗi archive in 1 dòng `RM <tên>: <n> mục RM [<gốc-RM>, …]` hoặc `OK <tên>: 0 mục RM`; dòng cuối `RM-SCAN: <số bản có RM>/<số bản quét> bản có RM (chỉ báo cáo, không xoá)`; ghi `.agents/state/drive-rm-scan.json` = `{ at, scanned, with_rm, archives: [{ name, id, entries, rm_count, rm_roots: [...] }] }`. **Không in và không ghi tên file nằm dưới vùng RM** (chỉ gốc-RM + số đếm). Exit 0 khi quét xong (kể cả có RM).

### 3. `--restore-test` (trong `backup-to-drive.sh`, gọi `node "$SELF/gdrive/backup-client.mjs" restore-test`)
- Lấy bản mới nhất theo `createdTime` trong các tên khớp `BACKUP_NAME_RE`.
- Xoá rồi tạo lại `<ROOT>/tmp/restore-test/` (chỉ thư mục này), tải về `tmp/restore-test/<tên>`.
- FAIL khi: Drive không có bản; `sha256` Drive báo (khác null) ≠ sha256 file tải về; **không có bản local để so**; bản local ≠ file tải về; giải nén lỗi.
  - "Bản local" = dòng có đúng tên trong `.agents/backups/drive/index.tsv` và/hoặc file `.agents/backups/drive/<tên>`; có cả hai thì cả hai phải khớp.
- Giải nén thật vào `tmp/restore-test/extract/` bằng `tar -xzf`.
- Ghi `.agents/state/restore-test.json` **cả khi PASS lẫn FAIL**: `{ ok, at (ISO), epoch (giây), name, drive_id, sha256, files, reason }`.
- In `RESTORE-TEST: PASS <tên> sha256 <16 ký tự>… <n> mục` (exit 0) hoặc `RESTORE-TEST: FAIL <lý do>` (exit 1). Không đổi file nào ngoài `tmp/restore-test/` và `.agents/state/restore-test.json`.

### 4. `backup-to-drive.sh --apply` (giữ mọi hành vi cũ, thêm)
- `SOKINL_BACKUP_DEST=<thư mục>`: có thì dùng làm đích, **không dò CloudStorage**. Không có thì như cũ.
- Thêm vào `tar`: `--exclude='rm-bridge' --exclude='rm-snapshot' --exclude='data/company' --exclude='labs/vay-*' --exclude='vay-*'`. Giữ nguyên các exclude khoá đã có (bộ kiểm P0.1 vẫn phải xanh).
- Sau khi đẩy và khớp sha256: chép archive vào `<ROOT>/.agents/backups/drive/studio-<STAMP>.tgz`, nối 1 dòng vào `.agents/backups/drive/index.tsv`: `<tên>\t<sha256>\t<bytes>\t<epoch>` (TAB).
- Chạy không cờ: vẫn chỉ in kế hoạch, không ghi gì vào đích.

### 5. `tools/itops/retention.sh` (mới, bash 3.2, theo tinh thần `~/claude-bridge/don-o-2511.sh`: đường dẫn tuyệt đối, kiểm trước khi xoá, có sổ)
- `--dry-run` mặc định; `--apply` mới xoá. ROOT tính từ vị trí script.
- Ứng viên: file thường (không symlink, thư mục cha không symlink) `.agents/backups/drive/studio-*.tgz|backup-*.tar.gz` và `.agents/backups/<YYYY-MM-DD-HHMM>/backup-*.tar.gz`. Không bao giờ đụng đường ngoài `.agents/backups/`.
- Không có ứng viên cũ hơn 3 ngày → in `RETENTION: 0 DU / …`, exit 0, **không gọi Drive**.
- Có ứng viên: lấy danh sách Drive một lần qua `backup-client.mjs` (lỗi → in lỗi, exit 1, không xoá gì). Với từng bản local cũ hơn 3 ngày (mtime), tính sha256 mới, đủ điều kiện khi: Drive có bản cùng sha256 · `createdTime` của bản đó cách hiện tại ≥24 giờ · `.agents/state/restore-test.json` có `ok:true` và `epoch` trong 7 ngày gần nhất.
- Mỗi bản in đúng một dòng: `DU <đường-tương-đối> <bytes> drive=<tên> <giờ>h` hoặc `GIU <đường-tương-đối> <lý-do>` (lý do ASCII: `moi`, `symlink`, `khong-co-tren-drive`, `drive-chua-24h`, `restore-test-chua-xanh`). Dòng cuối: `RETENTION: <k> DU / <n> ban local · <bytes> byte · che-do=dry-run|apply`.
- `--apply`: xoá bản `DU`. Bản trong thư mục `<YYYY-MM-DD-HHMM>/` mà thư mục chỉ có `backup-*.tar.gz`, `manifest.txt`, `sha256.txt` thì xoá cả thư mục; có file khác thì chỉ xoá `.tar.gz`. Mỗi bản xoá nối 1 dòng vào `.agents/state/retention-ledger.tsv`: `<ISO>\t<đường-tương-đối>\t<bytes>\t<sha256>\t<drive_id>`.

### 6. `tools/gdrive/backup-client.test.mjs` (`node:test`)
- `fetchImpl` giả: tìm thư mục theo tên, phân trang `nextPageToken`, lọc tên, sắp `createdTime`, đọc `sha256Checksum`, header Bearer, download ra file. Client giả cho restore-test PASS/FAIL (lệch sha local, lệch sha Drive, thiếu bản local, archive hỏng) và rm-scan không lộ tên file RM. Chỉ ghi trong `os.tmpdir()`, không gọi mạng.

### 7. `map/du-lieu/sao-luu.md`
- Mục backup-to-drive: đã loại RM; bản local `.agents/backups/drive/` + `index.tsv`; lệnh `--restore-test`, `retention.sh`, `backup-client.mjs rm-scan`; file trạng thái `.agents/state/restore-test.json`, `drive-rm-scan.json`, `retention-ledger.tsv`. Ghi rõ "chưa chạy với Drive thật". Cập nhật `cap_nhat:`.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-p04-backup-restore-2711.sh` → `KẾT LUẬN: PASS`
- [ ] `node --test tools/gdrive/backup-client.test.mjs` xanh
- [ ] `bash tools/night/checks/check-secrets-loader-2711.sh` vẫn `KẾT LUẬN: PASS`
- [ ] `python3 tools/map-lint.py map` xanh
- [ ] Không đụng file ngoài `write_scope`; không đọc khoá; không gọi mạng; không chạy lệnh thật trên workspace thật
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Lệnh chạy thật: QUẢN LÝ tự chạy sau khi task xanh (worker KHÔNG chạy)
1. Xác định tài khoản: mount Drive là `long.luongthanhvan@…`, còn token `drive.mjs` ghi là `longkin93@…`. Hoặc chia sẻ thư mục `SoKinL-backup` cho tài khoản token, hoặc cấp token riêng (`GDRIVE_LOGIN_HINT=<tk> node tools/gdrive/auth.mjs` → lưu file riêng, dùng `SOKINL_GDRIVE_ENV=<file>`), hoặc đặt `SOKINL_BACKUP_FOLDER_ID`.
2. `bash tools/backup-to-drive.sh --apply` (tạo bản đầu có index) → `bash tools/backup-to-drive.sh --restore-test`.
3. `node tools/gdrive/backup-client.mjs rm-scan` → bản cũ trên Drive có RM thì sinh phiếu R3a (xoá trên Drive), không tự xoá.
4. `bash tools/itops/retention.sh --dry-run`. Bật lại plist `com.sokinl.backup-drive` chỉ sau khi 2-3 xanh (R3).

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai (không phải vì code) → dừng, `status=blocked`, ghi rõ mục nào và vì sao; không sửa bộ kiểm.
- Cần đọc khoá thật hoặc gọi mạng mới làm được → dừng, blocked.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
