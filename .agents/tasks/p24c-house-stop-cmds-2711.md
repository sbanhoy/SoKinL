# Task: House nhận /dung, /chay, /huy <id> qua Telegram — chỉ chat của anh, lệnh cũ giữ nguyên (P2.4c plan sokinl-tu-chay)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=R2
approved_by=anh
resource=normal
depends_on=p24b-house-poll-off-2711
subagents=no
constitution=
approved_at=2026-11-27T09:00+07:00
muc_tieu_cha=M2412-NIGHT10
map_note=map/he-thong/house.md
write_scope=sokinl-house/server/telegram.mjs
write_scope=sokinl-house/server/stop-cmds.mjs
write_scope=sokinl-house/test/telegram-stop-cmds.test.mjs
write_scope=map/he-thong/house.md
write_scope=.agents/runs/p24c-house-stop-cmds-2711/**
qc=node tools/night/checks/check-p24c-house-stop-cmds-2711.mjs
qc=node tools/night/checks/check-p24b-house-poll-off-2711.mjs
qc=D=$(mktemp -d) && cd sokinl-house && env -u TELEGRAM_BOT_TOKEN -u TELEGRAM_CHAT_ID -u TELEGRAM_POLL SOKINL_TELEGRAM_ENV_FILE="$D/khong-co.env" SOKINL_DATA_DIR="$D" SOKINL_RUNTIME_DIR="$D" TELEGRAM_API_BASE=http://127.0.0.1:9 node --test test/
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Anh chọn "gắn vào House" (27/11): **không** chạy listener riêng, **không** bật `TELEGRAM_POLL=0`. Bộ xử lý lệnh hiện có của House (`handleInboundMessage` trong `sokinl-house/server/telegram.mjs`) nhận thêm ba lệnh, chỉ từ chat của anh mà House đang tin (`config.chatId`, chat riêng, không phải bot):
- `/dung` → tạo `<WS>/.agents/STOP`
- `/chay` → gỡ STOP
- `/huy <id>` → ghi `<WS>/.agents/state/publish-cancel/<id>.json` (giống `tools/tg/listener.mjs`)

Mỗi lệnh có trả lời xác nhận ngắn. Mọi lệnh cũ giữ nguyên hành vi.

## Cấm (đọc trước)
- `sokinl-house` là repo git riêng: **không commit/push**, không `npm install`, không sửa file ngoài `write_scope` (kể cả `data/**`, `server/index.mjs`).
- **Không đọc** `.agents/state/telegram.env` thật, `sokinl-house/.env`, `~/.config/sokinl/secrets.env`. **Không gọi Telegram thật.** **Không tạo/xoá `$WS/.agents/STOP` thật** (test dùng thư mục tạm làm `workspaceRoot`).
- Không restart House, không plist, không `launchctl`. File sửa xong phải luôn hợp lệ (`node --check`), vì House đang chạy từ chính thư mục này.
- Không sửa `tools/night/checks/**`, không sửa `tools/tg/listener.mjs`.

## ⚠ Xung đột `/huy` (đã chốt, phải làm đúng)
House **đã có** `/huy` (`text.startsWith('/huy')`): **xoá bản nháp mới nhất** (`data/tasks/<id>.md`, `.json`, `inbox`), bỏ qua mọi tham số. Nếu giữ nguyên, `/huy <video-id>` sẽ xoá nhầm bản nháp (bộ kiểm đã thấy đúng chuyện này trên mã hiện tại). Luật mới:
- `/huy` **không tham số** (kể cả `/huy@bot`) → để nhánh cũ xử lý như trước (huỷ bản nháp mới nhất).
- `/huy <tham số>` → **chỉ** nhánh mới: tham số khớp `^[A-Za-z0-9_-]{1,64}$` thì ghi phiếu huỷ đăng; sai dạng (`../x`, `..`, `a/b`...) thì trả lời "mã không hợp lệ", không ghi gì. **Không bao giờ rơi xuống nhánh xoá nháp.**

## Hợp đồng
**Module mới `sokinl-house/server/stop-cmds.mjs`** (chỉ `node:*`). Chép tối thiểu, không import `tools/tg/listener.mjs`: file đó không export hàm, import khoá ở top-level, và House là repo riêng.
- `export function parseStopCmd(text)`: `trim()` rồi khớp `^/(dung|chay|huy)(@[A-Za-z0-9_]+)?(\s+([\s\S]*))?$`. Kết quả `{cmd, arg}` (arg đã `trim()`), hoặc `null`. `huy` mà arg rỗng → `null`. Lệnh nằm giữa câu → `null`.
- `export function applyStopCmd({cmd, arg}, { workspaceRoot, now = new Date() })` → chuỗi trả lời (tiếng Việt, ngắn):
  - `dung`: ghi `<workspaceRoot>/.agents/STOP` = `{"by":"tg","nguon":"house","at":ISO}`.
  - `chay`: xoá STOP nếu có, trả lời phân biệt "đã gỡ" / "không có STOP".
  - `huy`: id hợp lệ → ghi `<workspaceRoot>/.agents/state/publish-cancel/<id>.json` = `{"id","by":"tg","nguon":"house","at"}`; sai dạng → câu "mã không hợp lệ", không ghi.
  - Ghi file kiểu ghi tạm rồi `rename`; tự tạo thư mục cha.

**Sửa `sokinl-house/server/telegram.mjs`:**
1. `import { parseStopCmd, applyStopCmd } from './stop-cmds.mjs';`
2. Trong `handleInboundMessage`, ngay **trước** khối `// 1. /start hoặc /help`, sau kiểm chủ/loại chat/mirror và sau nhánh tệp đính kèm: nếu **không có tệp đính kèm** và `parseStopCmd(text)` khác `null` thì `applyStopCmd(cmd, { workspaceRoot: WORKSPACE_ROOT })` (bọc try/catch, lỗi thì trả lời ngắn đã `sanitizeText`), `await sendTelegramMessage(reply)`, `lastOutboundSentAt = Date.now()`, `return`.
3. Bảng `/help`: thêm một dòng `/dung: dừng máy (STOP) · /chay: chạy lại · /huy <id>: huỷ lịch đăng`; dòng `/huy: Huỷ bản nháp gần nhất` giữ nguyên.
4. Không đổi kiểm chủ (`senderChatId !== config.chatId` → bỏ qua im lặng), không đổi `TELEGRAM_POLL`/`TELEGRAM_ENABLED`, không đổi lệnh nào khác.

**Test `sokinl-house/test/telegram-stop-cmds.test.mjs`** (`node:test`): kiểm `parseStopCmd`/`applyStopCmd` trên `workspaceRoot` tạm (không import `telegram.mjs`, nên không đụng env Telegram). Các trường hợp:
- `/dung`, `/dung@DSH_KimMinSo_bot`, `/chay` (có và không có STOP);
- `/huy abc_123`;
- `/huy` trơn → `null`;
- `/huy ../x`, `/huy ..`, `/huy a/b` → không ghi file nào;
- `"anh bảo /dung đi"` → `null`;
- `/duyet`, `/huyabc` → `null`.

## Việc khác
- `map/he-thong/house.md` mục "Bot Telegram":
  - thêm dòng: lệnh `/dung` `/chay` `/huy <id>` nằm trong House (anh chọn 27/11); `/huy` trơn vẫn huỷ bản nháp.
  - **sửa** dòng listener thành: `tools/tg/listener.mjs` để dự phòng, **không nạp plist**, House vẫn là nơi duy nhất `getUpdates`, `TELEGRAM_POLL` giữ mặc định (poll bật).
  - bỏ câu "House phải tắt phần poll"; sửa `cap_nhat`.

## Acceptance (đo được)
- [ ] `node tools/night/checks/check-p24c-house-stop-cmds-2711.mjs` → `KẾT LUẬN: PASS`
- [ ] `node tools/night/checks/check-p24b-house-poll-off-2711.mjs` vẫn PASS (cờ poll không hỏng)
- [ ] Bộ test House (`node --test test/` như dòng `qc=`) xanh, kể cả test mới
- [ ] `python3 tools/map-lint.py map` xanh
- [ ] Không commit trong `sokinl-house`; không đụng STOP thật; không đụng file ngoài `write_scope`
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ mục nào, vì sao; không sửa bộ kiểm.
- Phải sửa file ngoài `write_scope` mới đạt → dừng, blocked, nêu lý do.

## Chạy thật (quản lý làm SAU khi verify xanh; restart = R3, theo lệnh anh; DSH KHÔNG làm mục này)
1. Code mới chỉ có hiệu lực khi House khởi động lại. Plist không đổi; dùng bootout/bootstrap (hoặc một lệnh `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`):
   ```bash
   P=~/Library/LaunchAgents/com.sokinl.house.plist
   launchctl bootout gui/$(id -u)/com.sokinl.house; sleep 2; launchctl bootstrap gui/$(id -u) "$P"
   ```
2. Kiểm: `curl -s http://127.0.0.1:7787/api/telegram/status` phải có `"enabled":true`, `"polling":true`, `"poll_enabled":true`, `"connected":true`, `last_error` rỗng. `tail -20 "$HOME/Library/Application Support/sokinl-house/data/server.log"` không có `Polling Fatal`.
3. Thử thật: anh gửi `/help` (thấy dòng `/dung`), rồi `/chay` (vô hại khi không có STOP, bot trả "không có STOP"). `/dung` tạo STOP thật, ca đêm sẽ dừng; chỉ thử khi anh muốn, xong gửi `/chay`.
4. **Không** nạp plist `com.sokinl.tg-listener`, **không** đặt `TELEGRAM_POLL`. `tools/tg/listener.mjs` để dự phòng.
5. Lùi: trong `sokinl-house`, khôi phục `server/telegram.mjs` về bản trước, xoá `server/stop-cmds.mjs` (hoặc `git revert` nếu quản lý đã commit), rồi restart như bước 1.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
