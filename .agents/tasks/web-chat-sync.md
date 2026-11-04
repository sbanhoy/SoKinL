# Task: Đồng bộ chat Web ↔ Telegram 100% (một luồng, nguyên văn)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
approved_at=2026-10-26T14:46+07:00
resource=normal
depends_on=web-chat-attach
subagents=no
write_scope=sokinl-house/server/**
write_scope=sokinl-house/src/**
write_scope=sokinl-house/dist/**
write_scope=sokinl-house/scripts/test-chat-sync.mjs
qc=node --check sokinl-house/server/index.mjs
qc=node --check sokinl-house/server/chat.mjs
qc=node --check sokinl-house/server/telegram.mjs
qc=cd sokinl-house && node scripts/test-chat-sync.mjs
qc=cd sokinl-house && node scripts/test-telegram-full.mjs
qc=cd sokinl-house && node scripts/test-telegram-v3.mjs
qc=cd sokinl-house && node scripts/test-root-v3.mjs
-->

## Mục tiêu
Nội dung chat giữa web Control Tower và Telegram đồng bộ **một luồng, nguyên văn (không cắt "đơn gọn")**: 
- Web → Telegram: gửi **đầy đủ 100%** câu hỏi + câu trả lời của AI (không còn snippet 100/200 ký tự), tự tách tin >4000 ký tự; kèm tên file nếu có đính kèm.
- Telegram → Web: mọi lượt chat do anh nhắn qua bot phải hiện trong lịch sử chat web (đủ nội dung, có nhãn kênh).
- Lịch sử chat chung, không nhân đôi lượt, không lặp tin.

## Input
- `sokinl-house/server/telegram.mjs`: `sendTelegramMessage(text, target, {withContinuation})`, `mirrorWebChat({text,reply})` (~dòng 330 — ĐANG cắt `slice(0,100)` / `slice(0,200)` → phải thay), `processUpdateSafely`, `splitMessage`.
- `sokinl-house/server/index.mjs`: `POST /api/chat` (sau khi có result gọi `mirrorWebChat`), `GET /api/chat` (filter theo `session_id`), route file upload `/api/chat/upload` do task `web-chat-attach` thêm.
- `sokinl-house/server/chat.mjs`: `logChatMessage` (ghi `chat.jsonl`), `getChatHistory(limit, sessionId)`, `buildSessionHistoryBlock`.
- Telegram bot: `@DSH_KimMinSo_bot`, whitelist chat `7892492185`; bật/tắt bằng env mock trong test (`mockSentMessages`).
- UI V3: lịch sử chat ở `src/v3-entry.jsx`/`src/components/`, đang gọi `GET /api/chat` + poll; build `cd sokinl-house && npm run build`.
- Test mẫu: `scripts/test-telegram-full.mjs`, `scripts/test-telegram-v3.mjs` (offline mock, in `TEST-... PASS`).

## Việc phải làm
1. **Sửa `mirrorWebChat`**: gửi nguyên văn `Anh: <full text>` + `DSH: <full reply>` (giữ format đẹp, tiếng Việt) qua `sendTelegramMessage(..., { withContinuation: true })`; không slice; nếu có attachments thì thêm dòng `📎 Kèm: <tên file...>`. Giữ nhịp chống spam (queue 2s) và chống lặp.
2. **Lưu log thống nhất**: mỗi lượt chat đúng **1 entry** trong `chat.jsonl` với `channel: 'web' | 'telegram'` (entry cũ thiếu `channel` thì suy ra từ `source`), giữ `session_id`, `attachments` nếu có; không log 2 lần cho cùng lượt.
3. **Telegram → Web**: `GET /api/chat` thêm param `scope=all` (mặc định giữ hành vi cũ theo `session_id`): trả mọi lượt của cả 2 kênh, sort theo `timestamp`, tối đa 50; UI V3 poll `scope=all` (≤5s) và render đủ mọi lượt, mỗi lượt có badge kênh `🌐 Web` / `✈️ Telegram`; không nhân đôi lượt khi merge/poll.
4. **Chống lặp**: tin do bot tự gửi không xử lý lại; mirror không kích hoạt handler Telegram; không tạo vòng lặp web↔telegram.
5. **Test mới `scripts/test-chat-sync.mjs`** (offline, dùng mock + thư mục runtime tạm để KHÔNG bẩn `chat.jsonl` thật; in `TEST-CHAT-SYNC PASS`):
   - T1: reply 5000 ký tự + text 300 ký tự → `mockSentMessages` ghép lại chứa **100%** text & reply (không `...`, không mất ký tự).
   - T2: `processUpdateSafely` với 1 tin text giả → `chat.jsonl` tạm có entry `channel='telegram'`; `getChatHistory(50, null, scope=all)` trả về entry đó.
   - T3: 1 lượt web → số entry tăng đúng 1; 1 lượt telegram → tăng đúng 1 (không double-log).
   - T4: `sendTelegramMessage` 9000 ký tự → mọi phần ≤4000, ghép lại khớp 100% nguyên bản.
   - T5: `formatReport` và `processUpdateSafely` (fact intent) vẫn pass như cũ.
6. **Build + restart**: `npm run build` thành công, restart `com.sokinl.house`, `node scripts/test-root-v3.mjs` pass.

## Acceptance (đo được)
- [ ] `node --check` 3 file server pass.
- [ ] `node scripts/test-chat-sync.mjs` in `TEST-CHAT-SYNC PASS` (5 test trên).
- [ ] `node scripts/test-telegram-full.mjs` in `TEST-TELEGRAM-FULL PASS`; `node scripts/test-telegram-v3.mjs` in `TEST-TELEGRAM-V3 PASS`.
- [ ] `node scripts/test-root-v3.mjs` pass sau restart.
- [ ] `grep -q 'scope=all' sokinl-house/dist/assets/*.js` → UI gọi lịch sử chung.
- [ ] Không còn chuỗi `slice(0, 100)` / `slice(0, 200)` trong `mirrorWebChat` (kiểm bằng grep).
- [ ] Không sửa file ngoài `write_scope`; không thêm npm dependency.

## Ràng buộc
- Không đổi format báo cáo Telegram (`formatReport`), `/duyet` flow, auth, và shape response cũ của `/api/chat` (chỉ thêm field/bổ sung param).
- Giữ `sendTelegramMessage` split 4000 + `(tiếp)` như hiện tại; chỉ dùng `withContinuation`.
- Test không được để lại rác: luôn dọn thư mục runtime tạm; không ghi vào `chat.jsonl` thật.
- Tiếng Việt đúng dấu. Nếu build fail: dừng, báo lỗi cụ thể.
- Task `web-chat-attach` chạy trước: có thể dùng attachments từ đó, không sửa lại phần upload.

## Gợi ý kỹ thuật
- `resolveRuntimeDir()` trong `runtime-paths.mjs` — kiểm tra nó có tôn trọng env (vd `SOKINL_RUNTIME_DIR`) để test trỏ thư mục tạm; nếu chưa, thêm shim đọc env (không đổi hành vi mặc định).
- Dedupe ở UI: key = `timestamp + text` (hoặc id nếu có).
- Log entry nên giữ `source` cũ để tương thích ngược; `channel` là field mới.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả thật); rủi ro; việc tiếp theo.
