# Task: loader khoá một cửa, không bao giờ in giá trị (P0.1 plan sokinl-tu-chay)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=R1
approved_by=anh
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-26T22:50+07:00
map_note=map/du-lieu/cau-truc-ws.md
write_scope=tools/lib/secrets.mjs
write_scope=tools/lib/secrets.sh
write_scope=tools/lib/secrets.test.mjs
write_scope=.agents/secrets.env.example
write_scope=tools/backup-to-drive.sh
write_scope=map/du-lieu/cau-truc-ws.md
write_scope=.agents/runs/secrets-loader-2711/**
qc=bash tools/night/checks/check-secrets-loader-2711.sh
qc=node --test tools/lib/secrets.test.mjs
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Một chỗ duy nhất để đọc khoá: `tools/lib/secrets.mjs` (Node) và `tools/lib/secrets.sh` (bash) đọc file `~/.config/sokinl/secrets.env`. Chịu được khoá trơn, BOM, CRLF. **Không bao giờ in giá trị khoá** ra stdout, stderr, log hay lỗi.

## Cấm (đọc trước)
- **KHÔNG mở, cat, đọc, grep, source file khoá thật** `~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `*.bak-*`, `.env*`. Mọi test chỉ dùng **khoá giả** trong thư mục tạm (`mktemp -d` / `os.tmpdir()`).
- Không sửa `tools/night/checks/**` (bộ kiểm có khoá, `verify-task.sh` từ chối nếu bị sửa).
- Không đổi các chỗ gọi khoá hiện có trong `tools/` (để bước sau). Chỉ tạo loader, file mẫu, sửa exclude của backup, ghi chú bản đồ.

## Hợp đồng `tools/lib/secrets.mjs` (ESM, không thư viện ngoài)
- `export const DEFAULT_FILE` = `process.env.SOKINL_SECRETS_FILE` nếu có, ngược lại `~/.config/sokinl/secrets.env`.
- `export const LEGACY_UNTIL = new Date('2026-12-24T00:00:00+07:00')`.
- `export function parseSecrets(text)` → `{ values: {TÊN: giá_trị}, warnings: ['dòng N: <lý do>'] }`:
  - Bỏ BOM UTF-8 đầu file; bỏ `\r`; bỏ dòng trống và dòng bắt đầu `#`.
  - Nhận `TÊN=giá_trị` và `export TÊN=giá_trị`; TÊN khớp `^[A-Z][A-Z0-9_]*$`; bỏ một cặp ngoặc kép hoặc ngoặc đơn bao ngoài giá trị; cắt khoảng trắng hai đầu.
  - Dòng không có `=` mà bắt đầu `sk-ant-` → hiểu là `ANTHROPIC_API_KEY` (khoá trơn kiểu cũ).
  - Dòng khác không hợp lệ → bỏ qua, thêm cảnh báo `dòng N: không hợp lệ` (**không** kèm nội dung dòng).
- `export function loadSecrets({ file = DEFAULT_FILE, legacyFiles = [], now = new Date() } = {})` → `Object.freeze`d object:
  - File chính thiếu → ném `Error` có message `thiếu file khoá: <đường dẫn>` (không kèm nội dung).
  - Tên nào file chính không có mà `now < LEGACY_UNTIL` → lấy từ `legacyFiles` theo thứ tự (cùng parser), ghi stderr 1 dòng `secrets: dùng file cũ <đường dẫn> cho <TÊN> (bỏ từ 24/12)`. Từ `LEGACY_UNTIL` trở đi bỏ qua `legacyFiles`. File chính luôn thắng.
  - Không đọc `process.env`, không ghi `process.env`.
- `export function getSecret(name, opts)` → giá trị hoặc `undefined`.
- CLI: `node tools/lib/secrets.mjs --check-names [--file <path>] [--require A,B]`
  - In mỗi tên tìm thấy một dòng: `TÊN: có (<độ dài> ký tự)`. In cảnh báo `dòng N` ra stderr. **Không in giá trị, không in tiền tố giá trị.**
  - `--require` mặc định `ANTHROPIC_API_KEY`. Thiếu tên bắt buộc → in `thiếu: TÊN` và exit 1. Thiếu file → in 1 dòng lỗi, exit 2, **không** in stack trace.

## Hợp đồng `tools/lib/secrets.sh` (bash, `source` được)
- Hàm `sokinl_load_secrets [file]` (mặc định như `DEFAULT_FILE`): cùng luật parse như trên (BOM, CRLF, comment, `export`, ngoặc, khoá trơn `sk-ant-` → `ANTHROPIC_API_KEY`), `export` từng biến.
- **Tắt xtrace bên trong hàm và khôi phục trạng thái cũ khi ra** (khi người gọi đang `set -x` thì giá trị vẫn không lộ). Không dùng `eval`, không `source` file khoá.
- Thiếu file → in 1 dòng lỗi ra stderr, `return 1`.

## Việc khác
1. `.agents/secrets.env.example`: chỉ tên biến, giá trị rỗng (`TÊN=`), mỗi biến một dòng có comment ngắn công dụng. Bắt buộc có `ANTHROPIC_API_KEY=`. Lấy danh sách tên từ các `process.env.X` / `$X` liên quan khoá trong `tools/` (grep tên biến, **không** mở file khoá).
2. `tools/backup-to-drive.sh`: thêm vào lệnh `tar` các `--exclude` cho file khoá: `'*.env'`, `'.env*'`, `'secrets*'`, `'*.bak-*'`, `'*.pem'`, `'*.key'`, `'*credentials*'`, `'*token*.json'`. Không đổi hành vi khác.
3. `tools/lib/secrets.test.mjs` (`node:test`): khoá trơn, BOM, CRLF, `export`, ngoặc, comment, dòng hỏng (cảnh báo có số dòng, không có nội dung), thiếu file, fallback trước/sau 24/12, file chính thắng, CLI không in giá trị (chạy CLI bằng `child_process` rồi khẳng định output không chứa chuỗi khoá giả).
4. `map/du-lieu/cau-truc-ws.md` mục "File chứa khoá": thêm 2-4 dòng — file khoá một cửa `~/.config/sokinl/secrets.env` (600), loader `tools/lib/secrets.{mjs,sh}`, mẫu `.agents/secrets.env.example`, fallback file cũ hết hạn 24/12. Chỉ đường dẫn, không giá trị.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-secrets-loader-2711.sh` → `KẾT LUẬN: PASS`
- [ ] `node --test tools/lib/secrets.test.mjs` xanh
- [ ] `python3 tools/map-lint.py map` xanh
- [ ] Không đụng file ngoài `write_scope`; không đọc file khoá thật
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm có khoá báo FAIL vì chính bộ kiểm sai (không phải vì code) → **dừng, status=blocked**, ghi rõ mục nào và vì sao; không sửa bộ kiểm.
- Cần đọc file khoá thật mới làm được → dừng, blocked.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
