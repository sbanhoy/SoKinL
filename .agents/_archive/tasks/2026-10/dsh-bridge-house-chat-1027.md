# Task: Bridge DSH cho house chat + Telegram (tích hợp thẳng vào "Chat với CEO")

<!-- meta
mode=accept-edits
effort=high
timeout_min=45
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-27T09:12+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/bin/dsh-chat
write_scope=.agents/state/dsh-chat-sessions.json
write_scope=.agents/.locks
write_scope=sokinl-house/server/chat.mjs
write_scope=sokinl-house/server/telegram.mjs
write_scope=sokinl-house/scripts/test-dsh-bridge-1027.mjs
write_scope=.agents/reports/dsh-bridge-house-chat-1027.md
qc=test -x .agents/bin/dsh-chat
qc=cd sokinl-house && node --check server/chat.mjs
qc=cd sokinl-house && node --check server/telegram.mjs
qc=grep -q "dsh-chat" sokinl-house/server/chat.mjs
qc=test -f .agents/config/dsh-headless-account.yml
qc=curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:7787/login | grep -q 200
-->

## Mục tiêu
Anh Long muốn: **house chat "Chat với CEO" và Telegram chat trả lời bằng DSH thật** (không phải gemma4, không phải câu tĩnh), còn trang DSH riêng `https://dsh.kimminso.com` giữ nguyên. DSH đã test thành công đường bridge sau (dùng được ngay):
- Patch `.agents/config/dsh-headless-account.yml` (đã có, do DSH tạo) bật `credentials`, `authorization`, `deepseek-account` + default model `deepseek-account/deepseek-flash` cho profile `headless`.
- Lệnh: `printf '%s' "<text>" | "<DSH_BIN>" headless --patch .agents/config/dsh-headless-account.yml [--session-id <sid>] --json -`
- Output JSON-lines: dòng đầu `{"type":"session","sessionId":"session-..."}`, dòng cuối `{"type":"final","text":"..."}`. Lần đầu ~11s, resume `--session-id` ~1–3s, nhớ ngữ cảnh tốt (đã test: tên Long nhớ qua turn 2).
- `DSH_BIN` = `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh`.

## Việc phải làm
### 1. Tạo `.agents/bin/dsh-chat` (bash hoặc node, chmod +x)
CLI:
- `dsh-chat ask <key> [message]` — message lấy từ argv hoặc stdin; in **chỉ reply text** (final.text) ra stdout; log lỗi ra stderr; exit 0/1.
- `dsh-chat reset <key>` — xoá session của key.
- `dsh-chat sid <key>` — in session id (nếu có).
Cơ chế:
- Map key→sessionId lưu ở `.agents/state/dsh-chat-sessions.json` (nếu chưa có thì tạo, chmod 600; cập nhật atomic).
- Gọi DSH như lệnh trên (có `--session-id` nếu đã có map; không có nếu lần đầu). Parse JSON-lines: lấy `sessionId` đầu tiên, lưu map; lấy `final.text` cuối cùng.
- Timeout 180s (kill process); nếu không có final → stderr 5 dòng output cuối (không chứa secret) + exit 1.
- Khoá serialize theo key: `mkdir .agents/.locks/dsh-chat-<hash>` (spin ≤180s, tự dọn lock chết theo pid). Tránh 2 tin nhắn cùng key chạy song song.
- Không bao giờ in token/mật khẩu; key được sanitize `[A-Za-z0-9:_-]`.
### 2. Tích hợp house chat (`sokinl-house/server/chat.mjs`)
- `getChatMode()`: mặc định `'dsh'` (env `HOUSE_CHAT_MODE` override; giữ nhánh `off` cũ).
- Khi mode `'dsh'`: KHÔNG gọi gemma4/agy/facts; gọi bridge: key = `web:<sessionId>` (sessionId của web chat), text đã sanitize; timeout ~150s; reply = stdout bridge; `plan:null`, `provider:'dsh'`; ghi `logChatMessage` provider `dsh`; nếu bridge lỗi → reply tĩnh xin lỗi + provider `'dsh_error'` (không sinh plan, không tạo task).
### 3. Tích hợp Telegram (`sokinl-house/server/telegram.mjs`)
- Khi `getChatMode() === 'dsh'`: **bỏ qua nhánh fact-intent free-text** (mục 6.5) — free text đi thẳng pipeline chat; các slash command giữ nguyên.
- Free text: gọi bridge key = `tg:<senderChatId>` (nhớ ngữ cảnh từng chat); reply gửi đầy đủ (dùng `sendTelegramMessage`). Trước khi xử lý, gửi `sendChatAction` typing nếu có helper.
- `createDraft` vẫn gate theo `HOUSE_AUTO_DRAFT` (mặc định tắt) — chat DSH không tự sinh task.
### 4. Test `sokinl-house/scripts/test-dsh-bridge-1027.mjs` (không cần mạng ngoài)
- Test 1: gọi `dsh-chat ask bench-key "Tên tôi là Long"` → exit 0, reply không rỗng; gọi tiếp `dsh-chat ask bench-key "Tên tôi là gì? Trả lời 1 dòng"` → reply chứa "Long" (chứng minh nhớ session).
- Test 2: sanitize key xấu bị từ chối; test 3: `reset` xoá map; in PASS/FAIL, tổng thời gian.
### 5. Deploy + verify
- `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`; chờ 2s.
- Verify web chat thật: login (mật khẩu `.agents/state/web-password`, KHÔNG in), POST `/api/chat {"text":"Trả lời đúng 1 chữ: PING"}` → JSON `provider:"dsh"`, reply chứa PING; `plan:null`; đếm `data/tasks/*.json` trước/sau không tăng.
- Verify Telegram: `/api/telegram/status` (sau login) `polling:true`, `connected:true`; không gửi tin test vào chat anh Long trừ khi có sẵn chat id test (tránh spam).
- Restart tổng cộng nhanh; `/login` 200; server.log khởi động mới, không lỗi 500.
- Ghi `.agents/reports/dsh-bridge-house-chat-1027.md`: kiến trúc bridge, thay đổi, output test bắt buộc, latency đo được, rủi ro, rollback (đặt `HOUSE_CHAT_MODE=off` là quay lại tĩnh).

## Acceptance
- [ ] `.agents/bin/dsh-chat` chạy được; test script PASS (2 turn nhớ tên Long).
- [ ] Web chat trả `provider:"dsh"` với reply DSH thật; Telegram free-text đi bridge (không gọi gemma4/facts); không sinh draft task.
- [ ] Slash command Telegram giữ nguyên; mode `off` vẫn hoạt động khi set env.
- [ ] Không sửa file ngoài write_scope; không in token/mật khẩu; JSON result đúng schema.

## Ràng buộc
- Không đụng line web `dsh.kimminso.com` (service khác), không đụng `.agents/config/dsh-web-default-model.yml`.
- Lệnh DSH headless chạy bằng binary thật; không tự chế credential khác. Patch headless đã có sẵn — chỉ dùng, không sửa.
- Nếu bridge chậm >60s/tin: vẫn chấp nhận cho bản này nhưng ghi rõ latency trong report.

## Báo cáo cần có
Kiến trúc; file sửa; output test; latency; rủi ro; rollback; next.
