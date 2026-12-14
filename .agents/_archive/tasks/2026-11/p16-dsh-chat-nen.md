# Task: P16 — dsh-chat: việc lâu chạy nền rồi báo qua Telegram, dùng profile Command Code

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=anh Long (P16 "Còn dùng, sửa cho ổn"; P23 "Bỏ FOSTA, chuyển về gateway"; P25 "Giữ, sửa hiển thị thật" — 24/11/2026)
approved_at=2026-11-24T22:25+07:00
resource=light
subagents=no
write_scope=.agents/bin/dsh-chat
write_scope=tools/tg.sh
write_scope=.agents/runs/p16-dsh-chat-nen/**
qc=bash tools/night/checks/check-p16-dsh-chat.sh
qc=bash -n tools/tg.sh
-->

## Bối cảnh
Anh Long chat với DSH qua Telegram → House → `.agents/bin/dsh-chat ask <key> [msg]` (House chờ tối đa 150 giây). Hiện dsh-chat chạy DSH đồng bộ, quá 120 giây thì giết DSH và xoá session (vì phiên bị giết giữa chừng sẽ làm tiếp việc cũ) → anh mất ngữ cảnh (lỗi P16). Profile đang là `dsh-headless-account.yml` (tiền DeepSeek, trái lệnh anh 30/10). Đọc toàn bộ `.agents/bin/dsh-chat` trước (443 dòng).

## Việc (sửa tối thiểu, giữ nguyên `reset`, `sid`, `--self-check`, KEY_REGEX, sanitizeLog)
1. `CONFIG_FILE` → `.agents/config/dsh-headless-cc.yml` (không đọc/in nội dung file này).
2. Biến môi trường cho test: `DSH_BIN` (đã có), `DSH_CHAT_TG_CMD` (mặc định `<workspace>/tools/tg.sh`), `DSH_CHAT_QUICK_MS` (mặc định 100000), `DSH_CHAT_STATE_DIR` (mặc định `<workspace>/.agents/state`; file session là `<STATE_DIR>/dsh-chat-sessions.json`, thư mục việc là `<STATE_DIR>/dsh-chat-jobs/`).
3. `ask`: tạo một việc (job) và chạy DSH trong một tiến trình con TÁCH RỜI (detached, `unref`, tự sống khi dsh-chat thoát), ví dụ `dsh-chat _run <key> <jobId>`. Tiến trình này chạy DSH tới khi xong (trần cứng 30 phút), lưu session id như cũ, ghi kết quả vào file job (ghi tạm rồi rename).
   - Tiến trình `ask` chờ file kết quả tối đa `DSH_CHAT_QUICK_MS`. Có kết quả kịp → in câu trả lời như cũ, đánh dấu job "đã giao" (để tiến trình nền KHÔNG gửi Telegram), exit 0.
   - Quá hạn → in một câu ngắn có chữ "đang làm" và "Telegram" (vd "⏳ Việc này hơi lâu, em vẫn đang làm — xong em báo anh qua Telegram."), exit 0. Khi xong, tiến trình nền gửi câu trả lời bằng `<DSH_CHAT_TG_CMD> notify "<câu trả lời>"` (cắt còn ≤ 3500 ký tự, qua sanitizeLog).
   - Dùng cờ nguyên tử (vd `fs.openSync(path,'wx')`) để đúng một bên giao kết quả: hoặc stdout, hoặc Telegram, không cả hai, không mất.
4. Một key chỉ một việc chạy cùng lúc: đang có job chưa xong cho key đó → không chạy DSH mới, in "Em vẫn đang làm việc trước của anh, xong em báo qua Telegram rồi anh nhắn lại tin này nhé.", exit 0. Job quá 35 phút coi như chết, được thay.
5. Không giết DSH khi quá 100 giây, không xoá session khi quá hạn ngắn. Chỉ khi chạm trần 30 phút mới giết và xoá session (giữ lý do cũ trong comment).
6. `tools/tg.sh`: nhánh gửi file `curl -s -m 180` → `curl -s -m 600`.
7. Không chạy DSH thật, không gửi Telegram thật trong lúc làm: thử bằng bộ kiểm (dùng DSH giả + Telegram giả).

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. KHÔNG đọc/sửa `tools/night/checks/**`. Không in khoá/token. RESULT.md có mục `Lệch spec`. RESULT.json ĐÚNG MẪU: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
