# Task: SOKINL HOUSE V1.9 — Telegram bridge (chat đồng bộ 2 chiều + lệnh duyệt)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
approved_at=2026-10-23T16:42+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/**
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/index.html
qc=node --check sokinl-house/server/index.mjs
qc=node --check sokinl-house/server/telegram.mjs
qc=bash sokinl-house/scripts/telegram-selftest.sh
qc=bash sokinl-house/scripts/smoke.sh
-->

## Mục tiêu
Nối bot Telegram **@DSH_KimMinSo_bot** vào SOKINL HOUSE để anh chat với Giám đốc DSH qua Telegram, **đồng bộ 2 chiều với web**: (a) tin anh nhắn bot → chạy pipeline Giám đốc AI → hiện trong thread web; (b) tin/duyệt trên web → mirror sang Telegram; (c) thông báo khi task chạy xong/fail + trạng thái. Dùng **long-polling** (KHÔNG webhook, không mở port mới). Không đổi auth/tunnel/UI khác.

## Dữ liệu cấu hình (đã có, worker CHỈ ĐỌC)
- `.agents/state/telegram.env` (0600): `TELEGRAM_BOT_TOKEN=...`, `TELEGRAM_CHAT_ID=7892492185`, `TELEGRAM_BOT_USERNAME=DSH_KimMinSo_bot`. **Tuyệt đối không in/log/response token** (mask dạng `8954…bL8`). Env process được ưu tiên hơn file nếu có.

## Việc phải làm
1. **`server/telegram.mjs`** (zero-dep, dùng `fetch` toàn cục):
   - Load config (env → file), nếu thiếu → log "telegram disabled", không crash app.
   - Long-poll `getUpdates` (`timeout=25`, offset lưu `data/telegram-offset.json`, backoff khi lỗi 5s→60s, dừng khi server shutdown).
   - **Whitelist**: chỉ xử lý `message.chat.id === TELEGRAM_CHAT_ID`; người lạ → bỏ qua (đếm, không trả lời).
   - Inbound commands (tiếng Việt, trả lời gọn ≤15 dòng):
     - free text → gọi pipeline chat Giám đốc (tái dùng `server/chat.mjs` như `/api/chat`), lưu vào `data/chat.jsonl` với `source:"telegram"`, trả reply + tóm tắt kế hoạch + hướng dẫn `/duyet <task_id>`.
     - `/start`, `/help` → hướng dẫn ngắn 5 lệnh.
     - `/duyet [task_id]` → duyệt nháp gần nhất (hoặc id chỉ định) qua logic dispatch V1.5 (đủ token/whitelist/STOP/rate-limit); trả "đã giao việc / chờ slot / lỗi ...".
     - `/huy` → huỷ nháp gần nhất. `/status` → tóm tắt 5 nhân sự + slots + run đang chạy (≤12 dòng). `/lichsu` → 5 lệnh gần nhất.
   - **Outbound mirror**: mọi tin nhắn chat/duyệt phát sinh từ **web** → gửi `sendMessage` tới chat whitelist (nguồn `web`); tin từ Telegram KHÔNG gửi ngược (chống lặp). Gộp/rate-limit 1 tin/2s.
   - **Event notify**: khi dispatch task hoặc run chuyển trạng thái kết thúc (done/failed/qc fail) → gửi 1 tin ngắn (task id, status, 1 dòng kết quả). Dedupe theo `(run_id,status)`.
   - `TELEGRAM_API_BASE` env override (mặc định `https://api.telegram.org`) để test bằng mock server; `TELEGRAM_MOCK=1` thì không gọi mạng thật.
2. **Web**: badge trên HUD "✈️ Telegram: @DSH_KimMinSo_bot (đã nối/chưa nối)" từ `GET /api/telegram/status` → `{enabled, connected, bot_username, polling, last_poll_at, last_update_at, last_error}` (KHÔNG có token). Thread web hiển thị badge nguồn (`Telegram`/`Web`) trên từng bubble; khi mở panel chat, tải lại 20 lượt cuối (đã có) để thấy tin từ Telegram.
3. **`scripts/telegram-selftest.sh`** (không cần token thật, không gọi mạng): dựng mock Telegram API (http server trong Node, ghi request nhận được ra file) rồi:
   - app khởi động với `TELEGRAM_API_BASE` mock + `AGY_BIN` stub + `GEM_TASK_BIN` stub;
   - bơm 1 update tin nhắn thường từ chat_id đúng → app gọi chat pipeline và gửi `sendMessage` tới mock (nội dung có reply);
   - bơm update từ chat_id lạ → **không** có sendMessage;
   - bơm `/status`, `/duyet <id>`, `/huy` → kiểm tra phản hồi + stub gem-task được gọi khi duyệt;
   - gọi `/api/telegram/status` → `enabled/connected/polling` đúng, JSON không chứa token;
   - mô phỏng 1 tin web (`POST /api/chat`) → mock nhận đúng 1 sendMessage mirror;
   - in PASS/FAIL từng mục, exit 0 chỉ khi tất cả pass.
4. **Smoke**: giữ 19 check cũ (nếu smoke cũ đang gọi server không token → telegram disabled, không ảnh hưởng) + thêm check `/api/telegram/status` tồn tại & không lộ token.
5. **Restart service để nạp code**: `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`; chờ ≤10s; `curl 127.0.0.1:7787/login` = 200 và `/api/telegram/status` trả `enabled:true, polling:true`, `last_poll_at` mới (bằng chứng bot đã poll Telegram thật — dùng token thật để poll, được phép). **Không** sửa `com.sokinl.house-tunnel`, không đụng tunnel `sokinl-ai`.
6. **README-V1.9.md**: cách bot hoạt động, danh sách lệnh, luồng duyệt qua Telegram, bảo mật (token 0600, whitelist, không webhook, không log token), cách tắt (`TELEGRAM_ENABLED=0`), giới hạn (long-poll 25s, tin dài chia nhỏ ≤4000 ký tự, không gửi file/ảnh).

## Acceptance (đo được)
- [ ] Build + `node --check` 2 file server pass; `telegram-selftest.sh` PASS hết; `smoke.sh` ≥20 PASS.
- [ ] Service restart: `127.0.0.1:7787/login`=200; `/api/telegram/status` `enabled=true,polling=true`, `bot_username=DSH_KimMinSo_bot`, không có chuỗi token trong response.
- [ ] `data/telegram-offset.json` được tạo; `data/chat.jsonl` ghi nhận `source:"telegram"` từ selftest.
- [ ] Không file ngoài `sokinl-house/**` bị sửa (được phép ghi `data/*` trong sokinl-house, đọc `.agents/state/telegram.env`).

## Báo cáo
JSON schema: files, QC từng mục, bằng chứng `/api/telegram/status` (đã mask token), kết quả restart service, rủi ro, next.
