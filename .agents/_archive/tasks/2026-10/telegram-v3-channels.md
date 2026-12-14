# Task: Telegram V3 — kênh báo cáo tác vụ + chatbot CEO (tách 2 kênh)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=35
risk=normal
approved_by=lead
approved_at=2026-10-26T10:45+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/server/telegram.mjs
write_scope=sokinl-house/scripts/test-telegram-v3.mjs
write_scope=sokinl-house/README-TELEGRAM-V3.md
write_scope=.agents/state/telegram.env
qc=cd sokinl-house && node --check server/telegram.mjs
qc=cd sokinl-house && node scripts/test-telegram-v3.mjs
qc=grep -q "TELEGRAM_REPORT_CHAT_ID" sokinl-house/README-TELEGRAM-V3.md
qc=grep -q "REPORT_CHAT_ID" .agents/state/telegram.env
-->

## Mục tiêu
Tách bot Telegram thành **2 kênh đúng vai**:
1. **Kênh báo cáo tác vụ** (Telegram channel): tự động đăng báo cáo mỗi khi worker xong/fail/blocked, báo cáo ngày 08:00, lệnh `/baocao` để đăng ngay.
2. **Chatbot CEO** (chat riêng với bot): nơi anh Long trao đổi công việc với CEO AI (giữ nguyên hành vi chat hiện tại, không bị báo cáo làm nhiễu).
Không tạo channel thật, không gửi tin thật tới Telegram của anh trong task này (dùng mock). Không restart service.

## Input
- `sokinl-house/server/telegram.mjs` (đọc kỹ: config env, mock, `sendTelegramMessage`, `queueOutboundMessage`, `checkRunCompletions`, `mirrorWebChat/Dispatch`, `processUpdateSafely`, `getTelegramStatus`).
- `.agents/state/telegram.env` (chứa token/chat hiện tại — **không in token ra log/RESULT**).
- `sokinl-house/server/runtime-paths.mjs` (RUNTIME_DIR cho state file), `server/index.mjs` route `/api/telegram/status`.

## Việc phải làm
1. **Report channel**: env mới `TELEGRAM_REPORT_CHAT_ID` (rỗng = chưa cấu hình) và `TELEGRAM_REPORT_ENABLED` (mặc định bật khi có id). Hàm `sendTelegramReport(text)` gửi tới chat id kênh; nếu chưa cấu hình → fallback chat riêng + cờ `fallback:true` trong status. Lỗi mạng không làm sập server (log ngắn, mask token).
2. **Format báo cáo chuẩn** (hàm export để test): icon theo status (done/failed/blocked/partial/qc_fail), tiêu đề task, run id, thời lượng (nếu RESULT.json có), tóm tắt ≤ 250 ký tự, QC wrapper pass/fail, dept nếu suy ra được từ `registry`/meta (fallback `—`). Message ≤ 4000 ký tự (dùng splitMessage có sẵn).
3. **Đăng báo cáo**: đổi `checkRunCompletions()` để đẩy báo cáo qua `sendTelegramReport` (hiện đang `queueOutboundMessage` → chat riêng). Giữ mirror web chat/dispatch như cũ.
4. **Báo cáo ngày 08:00** (giờ máy): `setInterval` mỗi 60s, mỗi ngày 1 lần (state file `RUNTIME_DIR/report-state.json` ghi `last_daily_date`); tổng hợp 24h từ `.agents/state/token-usage.csv` (done/failed, tổng token in/out, 5 run gần nhất) → gửi report channel. Env tắt: `TELEGRAM_DAILY_SUMMARY=0`.
5. **Lệnh chat riêng**: `/baocao` (đăng báo cáo ngày ngay vào channel + trả lời riêng "đã đăng"), `/kenh` (trạng thái kênh báo cáo: đã cấu hình chưa, daily bật/tắt, hướng dẫn setup ngắn). Không đổi hành vi `/duyet`, `/xem`, `/huy` (xem code hiện tại; lệnh nào chưa có thì không cần thêm).
6. **Chặn nhiễu**: update inbound từ channel/group không phải chat riêng của chủ → bỏ qua (không cho CEO trả lời trong kênh); ghi rõ trong code.
7. **Status**: `getTelegramStatus()` thêm `report_channel_configured` (bool), `report_channel_masked` (che id), `daily_summary_enabled`, `last_report_at`, giữ nguyên key cũ (không phá `/api/telegram/status`).
8. **Docs** `sokinl-house/README-TELEGRAM-V3.md`: kiến trúc 2 kênh; cách tạo channel (private), thêm bot làm admin/quyền đăng bài; cách lấy chat id (dùng @userinfobot hoặc getUpdates sau khi post thử); đặt env vào `.agents/state/telegram.env` (600); restart `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`; lệnh `/baocao`, `/kenh`; bảo mật (không share token, không log).
9. **telegram.env**: thêm 2 dòng comment + key rỗng `TELEGRAM_REPORT_CHAT_ID=`, `TELEGRAM_DAILY_SUMMARY=1`. Giữ nguyên token/chat id cũ.
10. **Test** `scripts/test-telegram-v3.mjs` (Node ESM, no network): set `TELEGRAM_MOCK=1`, `TELEGRAM_REPORT_CHAT_ID=-100123`, import telegram.mjs; assert (a) formatReport có icon/status/task/QC, (b) `sendTelegramReport` gọi mock đúng target id, (c) `TELEGRAM_REPORT_CHAT_ID` rỗng → fallback chat riêng, (d) hàm daily-summary tính đúng trên fixture CSV tạm (hoặc export hàm parse), (e) update từ channel bị bỏ qua. In `TEST-TELEGRAM-V3 PASS`.

## Acceptance
- [ ] `node --check server/telegram.mjs` pass; `test-telegram-v3.mjs` in PASS.
- [ ] Không gửi tin thật; không restart service; không sửa server/index.mjs.
- [ ] Token không xuất hiện trong log/RESULT/file mới.
- [ ] README đủ bước setup cho anh Long (≤ 120 dòng, tiếng Việt).

## Báo cáo cần có
Tóm tắt; file sửa; output test; cách anh Long bật kênh (3 bước); rủi ro.
