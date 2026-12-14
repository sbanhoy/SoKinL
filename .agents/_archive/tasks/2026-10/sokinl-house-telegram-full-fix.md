# Task: FIX Telegram cắt tin — CEO trả lời đầy đủ, không truncate

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=20
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-26T14:01+07:00
write_scope=sokinl-house/server/telegram.mjs
write_scope=sokinl-house/scripts/test-telegram-full.mjs
write_scope=.agents/reports/telegram-full-fix.md
qc=cd sokinl-house && node --check server/telegram.mjs
qc=cd sokinl-house && node scripts/test-telegram-full.mjs
qc=cd sokinl-house && node scripts/test-telegram-v3.mjs
-->

## Vấn đề (anh Long báo)
Trong Telegram (chat riêng CEO ↔ anh), tin nhắn trả lời của CEO **bị cắt, không hiển thị đầy đủ**. Mục tiêu: mọi câu trả lời gửi Telegram phải **đầy đủ 100%**, dài thì chia nhiều tin liên tiếp, không cắt nội dung.

## Nguyên nhân đã khảo sát (trong `server/telegram.mjs`)
1. Nhánh chat thường có `data.plan`: reply bị cắt còn **2 dòng đầu** (`intro = ...slice(0,2)`) rồi ghép plan + cắt **tối đa 8 dòng** (`allLines.slice(0,8)`) ⇒ mất phần lớn câu trả lời (dòng ~1009–1022).
2. `/xem <task>`: tóm tắt bị cắt còn **250 ký tự** + "..." (dòng ~959).
3. `formatReport()`: nếu report >4000 ký tự thì **cắt cứng** `slice(0,4000)` (dòng ~413) — báo cáo task kênh báo cáo cũng bị cụt.
4. Một số snippet khác cắt 100–250 ký tự dùng cho log/list là chấp nhận được — chỉ sửa các chỗ là **nội dung gửi cho anh**.
Lưu ý: `sendTelegramMessage()` tự chia tin theo 4000 ký tự bằng `splitMessage()` — dùng nó thay cho mọi `slice` cắt nội dung.

## Việc phải làm
1. Tách helper `composeChatReply(data, planLines)` (export để test): trả **toàn bộ** `data.reply` + nếu có plan thì thêm block kế hoạch (title/phòng/steps/`👉 Duyệt: /duyet <id>`). KHÔNG giới hạn số dòng. Gửi full qua `sendTelegramMessage` (tự chia tin). Với reply rất dài: gửi từng phần liên tiếp, phần 2+ thêm tiền tố `(tiếp)` cho dễ đọc.
2. `/xem`: bỏ cắt 250 ký tự, hiển thị tóm tắt đầy đủ (nếu >4000 thì để `sendTelegramMessage` chia tin).
3. `formatReport()`: bỏ `slice(0,4000)` — trả full text (sender chia tin). Giữ nguyên format/emoji/QC/Người kiểm.
4. Rà các chỗ gửi Telegram khác có `slice` cắt nội dung (daily summary, /baocao, thông báo task xong) — đảm bảo dùng send full/split; không cắt giữa câu.
5. Test mới `scripts/test-telegram-full.mjs` (TELEGRAM_MOCK=1, không mạng):
   - `sendTelegramMessage(longText 9000 ký tự có newline)` → join các message mock lại **khớp 100%** nội dung gốc (không mất ký tự).
   - `formatReport` với summary 6000 ký tự → text trả về chứa **toàn bộ** summary (không cụt).
   - `composeChatReply` với reply 5000 ký tự + plan → chứa 100% reply + block plan + `/duyet`.
   - Test nhánh fact thật: import `processUpdateSafely`, đưa update giả `{message:{chat:{id: CHAT_ID, type:'private'}, text:'báo cáo tình hình trang editor.kimminso.com...'}}` với mock → các tin mock gửi đi phải chứa đủ mục "4. Đề xuất phân công" và toàn bộ text (không cut), in PASS/FAIL.
   - Giữ `test-telegram-v3.mjs` pass (cập nhật assert nếu cũ assert hành vi cắt).
6. Restart `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`; verify `/api/telegram/status` polling true.
7. **Bằng chứng thật (bắt buộc)**: viết script gửi tới chat riêng anh (chat id trong `.agents/state/telegram.env` `TELEGRAM_CHAT_ID`) 1 tin nhãn `[TEST hiển thị đầy đủ — bỏ qua]` gồm ≥2 phần (>4000 ký tự tổng, có dòng "PHẦN 1/2", "PHẦN 2/2" + câu kết "=== HẾT — nếu anh thấy dòng này là không bị cắt ==="), in ra `message_id` từng phần. Nếu lỗi quyền/network thì ghi rõ lỗi, không fail cả task.
8. Ghi `.agents/reports/telegram-full-fix.md`: nguyên nhân, file/dòng sửa, output test, message_id tin test.

## Acceptance (đo được)
- [ ] `node --check server/telegram.mjs` pass; `test-telegram-full.mjs` PASS; `test-telegram-v3.mjs` PASS.
- [ ] Không còn `slice` cắt nội dung trả lời cho anh ở 4 điểm nêu trên (grep chứng minh).
- [ ] Tin test tới chat riêng anh: ≥2 message_id, phần cuối chứa dòng "HẾT" (in bằng chứng).
- [ ] Service restart OK, telegram polling true; không sửa file ngoài write_scope; JSON result đúng schema.

## Báo cáo cần có
Nguyên nhân gốc; file sửa; output 3 test; message_id tin test; curl status; next.
