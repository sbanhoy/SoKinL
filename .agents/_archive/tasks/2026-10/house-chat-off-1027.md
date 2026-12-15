# Task: Tắt gemma4/agy khỏi chat house + tắt auto-draft + Telegram polling bền

<!-- meta
mode=accept-edits
effort=high
timeout_min=35
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-27T08:40+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/server/chat.mjs
write_scope=sokinl-house/server/telegram.mjs
write_scope=sokinl-house/scripts/test-chat-off-1027.mjs
write_scope=.agents/reports/house-chat-off-1027.md
qc=cd sokinl-house && node --check server/chat.mjs
qc=cd sokinl-house && node --check server/telegram.mjs
qc=cd sokinl-house && HOUSE_CHAT_MODE=off node scripts/test-chat-off-1027.mjs
qc=grep -q "HOUSE_CHAT_MODE" sokinl-house/server/chat.mjs
qc=curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:7787/login | grep -q 200
-->

## Bối cảnh (anh Long báo)
Chat web + Telegram của SOKINL HOUSE đang được trả lời bởi **gemma4 local** (`HOUSE_LOCAL_MODEL=gemma4:e4b-it-qat`) và fallback `agy`/facts, không có DSH. Mỗi câu trả lời sinh `plan` → tạo draft task rác + tự "điều phối" lặp lại. Anh Long yêu cầu: **gỡ gemma4/agy khỏi chat, không giả làm DSH, không tự sinh task**.

## Việc phải làm
1. `server/chat.mjs`: thêm `getChatMode()` đọc `process.env.HOUSE_CHAT_MODE || 'off'`. Đầu `handleChatRequest` (sau validate text + rate-limit, TRƯỚC fact-intent/provider): nếu mode !== `'on'` → trả ngay response tĩnh `{status:200, data:{reply: getChatOffReply(), clarify:null, plan:null, provider:'off', fallback:false, latency_ms, attachments: validAttachments, report:null, facts:null}}`; log qua `logChatMessage` provider `off`. Không gọi `isLocalAvailable`, `chatLocal`, `buildFactReply`, `spawnAgyProcess`.
   - Reply mặc định (cho env `HOUSE_CHAT_OFF_REPLY` override): "⛔ Chat CEO AI (gemma4) đã tắt theo chỉ đạo anh Long. Tin nhắn đã được ghi nhận. Việc điều phối do DSH — anh làm việc trực tiếp với DSH."
2. `server/telegram.mjs`: khi `getChatMode() !== 'on'`:
   - Bỏ qua nhánh free-text fact intent (mục 6.5) — vẫn giữ nguyên slash commands (`/status`, `/duyet`, `/viec`, `/baocao`, `/suckhoe`, `/site`, `/xem`, `/lichsu`, `/kenh`, `/start`, `/help`).
   - Không gọi `createDraft` cho chat/facts; bọc mọi `createDraft(...)` trong gate `autoDraftEnabled()` với `autoDraftEnabled = process.env.HOUSE_AUTO_DRAFT === '1'` (mặc định false). Khi bỏ qua draft: không thêm dòng "👉 Duyệt", chỉ gửi reply.
3. `startLongPolling`: tăng độ bền — khi `fetch failed`/HTTP 5xx/timeout: backoff tăng dần (1s→30s, có jitter), reset về 1s khi thành công, throttle log lỗi tối đa 1 dòng/60s, không bao giờ throw làm chết loop. (Hiện log spam và offset đứng từ 23:44 hôm qua.)
4. Test `scripts/test-chat-off-1027.mjs` (không mạng): set `HOUSE_CHAT_MODE=off`, import `handleChatRequest`, gọi với text bất kỳ → assert `provider==='off'`, `plan===null`, reply khớp default có chữ "gemma4"; assert thời gian < 300ms; assert `getChatMode()` mặc định `'off'`. In PASS/FAIL, exit 0/1.
5. Restart: `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`; chờ 2s. Verify chat thật bằng curl có đăng nhập (đọc mật khẩu `.agents/state/web-password`, KHÔNG in):
   - `POST /api/chat {"text":"xin chào"}` → `provider:"off"`, `plan:null`.
   - Đếm số file `sokinl-house/data/tasks/*.json` trước/sau lệnh chat → **bằng nhau** (không sinh draft).
   - `/api/telegram/status` (sau login) → polling/connected không lỗi; hoặc `telegram-offset.json` mtime cập nhật trong 90s.
6. Ghi `.agents/reports/house-chat-off-1027.md`: thay đổi, output test/curl, số task trước/sau, trạng thái Telegram, rủi ro.

## Acceptance
- [ ] `node --check` pass cả 2 file; test script PASS; `grep HOUSE_CHAT_MODE` có.
- [ ] Chat (web) trả provider `off`, `plan:null`, không tạo task; Telegram free-text không trả lời bằng gemma4/facts và không tạo draft.
- [ ] Telegram polling tự phục hồi sau lỗi mạng (bằng chứng log/status); service running; không sửa file ngoài write_scope.

## Ràng buộc
- Không sửa `server/index.mjs`, `auth.mjs`, `src/`, `dist/` (task khác đang sở hữu).
- Không xoá dữ liệu tasks; không đổi schema API response hiện có (chỉ thêm provider `off`).
- Không lộ token/mật khẩu trong log/report.

## Báo cáo cần có
Thay đổi theo file; output test + curl; số task trước/sau; Telegram status; rủi ro; next.
