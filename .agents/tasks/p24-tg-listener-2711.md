# Task: listener Telegram duy nhất — /dung, /chay, /huy, chỉ nhận chat của anh, 409 thì báo động (P2.4 plan sokinl-tu-chay)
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
approved_at=2026-11-26T23:00+07:00
muc_tieu_cha=M2412-NIGHT10
map_note=map/he-thong/house.md
write_scope=tools/tg/listener.mjs
write_scope=.agents/secrets.env.example
write_scope=map/he-thong/house.md
write_scope=.agents/runs/p24-tg-listener-2711/**
qc=node tools/night/checks/check-p24-tg-listener-2711.mjs
qc=node tools/tg/listener.mjs --selftest
qc=bash tools/night/checks/check-secrets-loader-2711.sh
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
`tools/tg/listener.mjs`: tiến trình **duy nhất** đọc tin Telegram (long-poll `getUpdates`). Chỉ nhận lệnh từ chat_id của anh (lấy từ file khoá). Lệnh: `/dung` tạo `.agents/STOP`, `/chay` gỡ STOP, `/huy <id>` huỷ lịch đăng. Có `--selftest` chạy với Telegram giả. Task này **chỉ code + selftest**: chưa chạy thật, chưa có plist.

## Cấm (đọc trước)
- **Không gọi Telegram thật** (`api.telegram.org`), không đọc file khoá thật (`~/.config/sokinl/secrets.env`, `.agents/state/telegram.env`, `.agents/config/*.yml`, `.env*`). Test/selftest chỉ dùng máy chủ HTTP giả `127.0.0.1` + file khoá giả trong `os.tmpdir()`.
- Không viết/nạp plist, không `launchctl`. Không sửa `sokinl-house/**` (House đang tự `getUpdates`; quản lý sẽ xử lý sau). Không sửa `tools/tg.sh`.
- Không đụng `$WS/.agents/STOP` thật. Không sửa `tools/night/checks/**`.
- **Không bao giờ gửi tin cho chat khác chat của anh** (nhắn người ngoài là R3b). Tin từ chat lạ: bỏ qua im lặng.

## Hợp đồng `tools/tg/listener.mjs` (ESM, chỉ `node:*` + `../lib/secrets.mjs`)
- Cờ: `--once` (một vòng `getUpdates` rồi thoát), `--root <dir>` (mặc định `$WS`), `--api-base <url>` (mặc định `https://api.telegram.org`), `--secrets-file <path>` (mặc định của loader), `--poll-timeout <giây>` (mặc định 25), `--selftest`. Không có `--once` thì chạy vòng lặp mãi.
- Khoá: `loadSecrets({ file: <--secrets-file hoặc mặc định>, legacyFiles: [<root>/.agents/state/telegram.env] })` → `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. **Không đọc `process.env` cho hai tên này.** Thiếu file / thiếu tên → in 1 dòng lỗi (không giá trị), exit 2, không stack trace.
- Gọi `<api-base>/bot<token>/getUpdates` với `offset`, `timeout=<poll-timeout>`, `allowed_updates=["message"]` (GET query hoặc POST JSON đều được). Mỗi update: `offset = max(offset, update_id + 1)` — kể cả tin bị bỏ qua.
- Chỉ xử lý `message` có `String(message.chat.id) === String(TELEGRAM_CHAT_ID)`. Chat khác: tăng đếm `bo_qua`, không trả lời, không ghi nội dung.
- Lệnh = toàn bộ text sau `trim()` khớp `^/(dung|chay|huy)(@[A-Za-z0-9_]+)?(\s+(.*))?$` (lệnh nằm giữa câu thì bỏ qua):
  - `/dung` → ghi `<root>/.agents/STOP` nội dung `{"by":"tg","at":ISO}`; trả lời anh.
  - `/chay` → xoá `<root>/.agents/STOP` nếu có; trả lời anh.
  - `/huy <id>`: `id` khớp `^[A-Za-z0-9_-]{1,64}$` → ghi `<root>/.agents/state/publish-cancel/<id>.json` = `{"id","by":"tg","at"}` (bước đăng bài sau này phải đọc thư mục này); sai dạng → trả lời "mã không hợp lệ", không ghi gì.
  - Trả lời bằng `sendMessage` với `chat_id` = chat của anh, ngắn, tiếng Việt.
- Nhịp tim `<root>/.agents/state/tg-listener.json` sau mỗi vòng thành công: `{pid, last_poll_at, last_ok_at, offset, bo_qua}` (offset lưu ở đây, lần chạy sau đọc lại). Ghi file theo kiểu ghi tạm rồi `rename`.
- **Báo động:**
  - HTTP 409 (Conflict: có tiến trình khác đang `getUpdates`) → in stderr dòng bắt đầu `CẢNH BÁO 409:` + mô tả; ghi `<root>/.agents/state/tg-listener-alarm.json` = `{ma: 409, at, mo_ta}`; `--once` exit 3. Vòng lặp: chờ 60 giây, 3 lần 409 liên tiếp thì exit 3.
  - HTTP 401/404 → `CẢNH BÁO 401:` (hoặc 404), ghi file báo động cùng dạng, exit 4.
  - Lỗi mạng/5xx: vòng lặp lùi dần 1→60 giây; `--once` exit 5.
- **Không bao giờ in token** (URL có token không được log; thông điệp lỗi phải lọc). Không ghi token vào file nào.
- `--selftest`: tự dựng Telegram giả trên `127.0.0.1:0`, root tạm, file khoá giả; chạy chính file này với `--once` qua `child_process` cho các kịch bản: `/dung` của anh → có STOP; `/chay` → mất STOP; chat lạ `/dung` → không STOP, không `sendMessage` tới chat lạ; `/huy abc_1` → có file; `/huy ../x` → không có file; 409 → exit ≠ 0 + dòng `CẢNH BÁO 409`; output không chứa token giả. In `PASS/FAIL <tên>` mỗi kịch bản, dòng cuối `KẾT LUẬN: PASS|FAIL`, exit 0/1. Dọn thư mục tạm khi xong. Không đụng `$WS`.

## Việc khác
1. `.agents/secrets.env.example`: thêm `TELEGRAM_CHAT_ID=` (giá trị rỗng, comment "chat_id của anh, listener chỉ nhận lệnh từ chat này") ngay dưới `TELEGRAM_BOT_TOKEN=`. Không đổi dòng khác.
2. `map/he-thong/house.md` mục "Bot Telegram": thêm 2–4 dòng: listener mới `tools/tg/listener.mjs` (chưa chạy, chưa có plist); sau này chỉ listener được `getUpdates`, House sẽ tắt phần poll; lệnh `/dung` `/chay` `/huy`; 409 = có hai nơi cùng poll. Sửa `cap_nhat`.

## Acceptance (đo được)
- [ ] `node tools/night/checks/check-p24-tg-listener-2711.mjs` → `KẾT LUẬN: PASS`
- [ ] `node tools/tg/listener.mjs --selftest` exit 0
- [ ] `bash tools/night/checks/check-secrets-loader-2711.sh` vẫn PASS (file mẫu vẫn rỗng giá trị)
- [ ] `python3 tools/map-lint.py map` xanh
- [ ] Không gọi Telegram thật; không đụng file ngoài `write_scope`
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ mục nào, vì sao; không sửa bộ kiểm.
- Cần token thật hoặc Telegram thật mới làm được → dừng, blocked.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
