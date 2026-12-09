# Task: House có cờ TELEGRAM_POLL riêng — chỉ tắt getUpdates, mọi đường gửi giữ nguyên (P2.4b plan sokinl-tu-chay)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=R2
approved_by=anh
resource=normal
depends_on=p24-tg-listener-2711
subagents=no
constitution=
approved_at=2026-11-27T08:00+07:00
muc_tieu_cha=M2412-NIGHT10
map_note=map/he-thong/house.md
write_scope=sokinl-house/server/telegram.mjs
write_scope=sokinl-house/test/telegram-poll.test.mjs
write_scope=map/he-thong/house.md
write_scope=.agents/runs/p24b-house-poll-off-2711/**
qc=node tools/night/checks/check-p24b-house-poll-off-2711.mjs
qc=D=$(mktemp -d) && cd sokinl-house && env -u TELEGRAM_BOT_TOKEN -u TELEGRAM_CHAT_ID -u TELEGRAM_POLL SOKINL_TELEGRAM_ENV_FILE="$D/khong-co.env" SOKINL_DATA_DIR="$D" SOKINL_RUNTIME_DIR="$D" TELEGRAM_API_BASE=http://127.0.0.1:9 node --test test/
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Từ P2.4 chỉ listener `tools/tg/listener.mjs` được `getUpdates` (hai nơi cùng poll thì Telegram trả 409). House cần một cờ **riêng** `TELEGRAM_POLL` chỉ tắt vòng `startLongPolling`. Mọi đường **gửi** giữ nguyên: báo run xong (`checkRunCompletions`, `telegram.mjs:1634`), tin tổng hợp ngày, `sendTelegramMessage`/`sendTelegramReport`, gương chat web. **Mặc định giữ hành vi cũ (poll bật)**, nên sửa code xong chưa đổi gì trên máy. Quản lý chỉ bật cờ ở bước "Chạy thật" (R3, ngoài task này).

## Cấm (đọc trước)
- `sokinl-house` là repo git riêng: **không commit, không push**, không `npm install`, không sửa file ngoài `write_scope` (kể cả `data/**`, `server/index.mjs`, `package.json`).
- **Không đọc** `.agents/state/telegram.env` thật, `sokinl-house/.env`, `~/.config/sokinl/secrets.env`, `.agents/config/*.yml`. Test dùng file env giả qua `SOKINL_TELEGRAM_ENV_FILE` + Telegram giả `127.0.0.1`.
- **Không gọi Telegram thật** (mọi test đặt `TELEGRAM_API_BASE` về máy chủ giả hoặc cổng chết). Không gọi `initTelegram()` khi chưa trỏ `TELEGRAM_API_BASE` về máy giả.
- Không restart House, không sửa plist, không `launchctl` (House đang chạy từ chính thư mục này; file sửa xong phải luôn hợp lệ, `node --check` xanh).
- Không sửa `tools/night/checks/**`.

## Hợp đồng sửa `sokinl-house/server/telegram.mjs` (sửa tối thiểu, đúng kiểu House đang đọc cấu hình)
1. Đường dẫn file env: `const TELEGRAM_ENV_FILE = process.env.SOKINL_TELEGRAM_ENV_FILE ? path.resolve(process.env.SOKINL_TELEGRAM_ENV_FILE) : path.join(AGENTS_DIR, 'state', 'telegram.env');` (để test không phải đọc file khoá thật).
2. Trong `loadTelegramConfig()`, đọc cờ giống hệt `TELEGRAM_DAILY_SUMMARY`: `process.env.TELEGRAM_POLL` nếu có (kể cả chuỗi rỗng), không thì khoá `TELEGRAM_POLL` trong file env. `isPollEnabled = giá trị !== '0' && giá trị !== 'false'` (không đặt → `true`). Trả thêm `isPollEnabled` trong object config. **Env thắng file.**
3. `initTelegram()`: giữ nguyên mọi thứ (`isRunning = true`, `seedExistingRuns`, `checkBotConnection`, `eventTimer`, `dailyTimer`). Chỉ bọc lời gọi `startLongPolling()`: `isPollEnabled` thì gọi như cũ; không thì `telegramState.polling = false` và in **một dòng** `[Telegram] TELEGRAM_POLL=0: chỉ gửi, không getUpdates (tin đến do tools/tg/listener.mjs nhận)`. Không đụng `isRunning`, vì hàng đợi gửi (`triggerOutboundProcessor`) cần `isRunning === true`.
4. `getTelegramStatus()`: thêm `poll_enabled: Boolean(config.isPollEnabled)`. Không đổi trường cũ.
5. Không đổi gì khác (không đổi `TELEGRAM_ENABLED`; cờ đó vẫn tắt toàn bộ bridge như cũ).

## Test `sokinl-house/test/telegram-poll.test.mjs` (`node:test`)
- Đầu file, **trước** `await import('../server/telegram.mjs')`: đặt `process.env.SOKINL_TELEGRAM_ENV_FILE` = file env giả trong `os.tmpdir()` (token giả, chat_id giả, `TELEGRAM_DAILY_SUMMARY=0`), `SOKINL_DATA_DIR`/`SOKINL_RUNTIME_DIR` = thư mục tạm, `TELEGRAM_API_BASE` = máy chủ HTTP giả `127.0.0.1:0` dựng trong test. Xoá `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `TELEGRAM_POLL` khỏi env trước khi import.
- Ma trận `reloadTelegramConfig().isPollEnabled`: env `0` → false; env `false` → false; env `1` → true; không đặt → true; file `TELEGRAM_POLL=0` → false; file `0` + env `1` → true.
- `initTelegram()` với env `TELEGRAM_POLL=0`: chờ ~1,5 giây, máy giả **không** nhận `getUpdates`, `getTelegramStatus().poll_enabled === false`; `sendTelegramReport('...')` vẫn tới máy giả (`sendMessage`). Dọn bằng `stopTelegramService()`.
- Không in token giả ra output.

## Việc khác
- `map/he-thong/house.md` mục "Bot Telegram": thêm 2–3 dòng: cờ `TELEGRAM_POLL=0` (env trong plist House, hoặc khoá trong `telegram.env`) chỉ tắt `getUpdates`, House vẫn gửi báo run/tin ngày; `SOKINL_TELEGRAM_ENV_FILE` để test; **khi bật cờ, các lệnh Telegram của House (`/duyet`, `/baocao`, `/viec`, `/status`, chat tự do, gửi file) không còn nhận** cho tới khi listener chuyển tiếp. Sửa `cap_nhat`.

## Acceptance (đo được)
- [ ] `node tools/night/checks/check-p24b-house-poll-off-2711.mjs` → `KẾT LUẬN: PASS`
- [ ] Bộ test House (`node --test test/` như dòng `qc=`) xanh, kể cả test mới
- [ ] `python3 tools/map-lint.py map` xanh
- [ ] Không commit trong `sokinl-house`; không đụng file ngoài `write_scope`; không gọi Telegram thật
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ mục nào, vì sao; không sửa bộ kiểm.
- Muốn đạt mà phải sửa file ngoài `write_scope` (vd `server/index.mjs`) → dừng, blocked, nêu lý do.

## Chạy thật (quản lý làm SAU khi verify xanh; R3 plist/restart, anh duyệt listener 27/11; DSH KHÔNG làm mục này)
**Cảnh báo cho anh trước khi bật:** khi House thôi poll, các lệnh Telegram của House (`/duyet` duyệt nháp, `/baocao`, `/viec`, `/status`, `/suckhoe`, `/site`, `/thitruong`, chat tự do, gửi file) **ngừng hoạt động**. Chỉ còn `/dung`, `/chay`, `/huy` của listener. Báo run xong và tin ngày vẫn tới. Muốn giữ các lệnh cũ thì cần task sau: listener chuyển tiếp tin lạ sang House.

Thứ tự bắt buộc: tắt poll House trước, nạp listener sau (làm ngược lại sẽ gây 409 giữa hai bên).
1. Sao lưu và đặt cờ trong plist House. Plist chỉ có `HOST, PATH, PORT, SOKINL_DATA_DIR, SOKINL_RUNTIME_DIR`, không chứa khoá.
   ```bash
   P=~/Library/LaunchAgents/com.sokinl.house.plist
   cp "$P" "$P.bak-$(date +%Y%m%d-%H%M%S)"
   /usr/libexec/PlistBuddy -c "Add :EnvironmentVariables:TELEGRAM_POLL string 0" "$P" 2>/dev/null \
     || /usr/libexec/PlistBuddy -c "Set :EnvironmentVariables:TELEGRAM_POLL 0" "$P"
   plutil -lint "$P"
   ```
2. Nạp lại House (env trong plist chỉ có hiệu lực khi bootout/bootstrap, `kickstart -k` không đọc lại plist):
   `launchctl bootout gui/$(id -u)/com.sokinl.house; sleep 2; launchctl bootstrap gui/$(id -u) "$P"`
3. Kiểm House: `curl -s http://127.0.0.1:7787/api/telegram/status` phải có `"enabled":true,"polling":false,"poll_enabled":false`; `grep 'TELEGRAM_POLL=0' "$HOME/Library/Application Support/sokinl-house/data/server.log" | tail -1`.
4. Kiểm tên khoá của listener (chỉ in tên + độ dài): `node tools/lib/secrets.mjs --check-names --require TELEGRAM_BOT_TOKEN,TELEGRAM_CHAT_ID`. File chính thiếu thì listener dùng tạm `.agents/state/telegram.env` tới 24/12; anh cần thêm hai tên vào `~/.config/sokinl/secrets.env` trước 24/12 (R3b).
5. Tạo `~/Library/LaunchAgents/com.sokinl.tg-listener.plist` rồi `plutil -lint` + `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.sokinl.tg-listener.plist`:
   ```xml
   <?xml version="1.0" encoding="UTF-8"?>
   <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
   <plist version="1.0"><dict>
     <key>Label</key><string>com.sokinl.tg-listener</string>
     <key>ProgramArguments</key><array>
       <string>/opt/homebrew/bin/node</string><string>tools/tg/listener.mjs</string></array>
     <key>WorkingDirectory</key><string>/Users/luongthanhvanlong/VScode/Content Creater</string>
     <key>EnvironmentVariables</key><dict>
       <key>PATH</key><string>/opt/homebrew/bin:/usr/bin:/bin</string></dict>
     <key>RunAtLoad</key><true/>
     <key>KeepAlive</key><true/>
     <key>ThrottleInterval</key><integer>30</integer>
     <key>StandardOutPath</key><string>/Users/luongthanhvanlong/VScode/Content Creater/.agents/logs/tg-listener.log</string>
     <key>StandardErrorPath</key><string>/Users/luongthanhvanlong/VScode/Content Creater/.agents/logs/tg-listener.log</string>
   </dict></plist>
   ```
   (`ThrottleInterval 30`: listener thoát 3 khi bị 409 thì launchd chỉ dựng lại sau ≥30 giây, không quay vòng.)
6. Kiểm listener sống:
   - `launchctl print gui/$(id -u)/com.sokinl.tg-listener | grep -E 'state|pid'`
   - Nhịp tim còn mới (<2 phút): `node -e 'const j=require("./.agents/state/tg-listener.json");console.log(Math.round((Date.now()-Date.parse(j.last_ok_at))/1000)+"s", "offset", j.offset)'`
   - Không có file báo động mới `.agents/state/tg-listener-alarm.json`; `tail -5 .agents/logs/tg-listener.log` không có `CẢNH BÁO`.
   - Thử thật: anh gửi `/chay` (vô hại khi không có STOP), bot phải trả lời.
   - Canh gác sre-daemon (báo khi nhịp tim quá 30 phút hoặc có file báo động) **chưa có**: cần task tiếp theo sửa `tools/itops/sre-daemon.mjs`. Trước khi có, kiểm tay nhịp tim mỗi lần mở chat.
7. Lùi (một lệnh mỗi bên): `launchctl bootout gui/$(id -u)/com.sokinl.tg-listener`; `/usr/libexec/PlistBuddy -c "Delete :EnvironmentVariables:TELEGRAM_POLL" "$P"`, rồi bootout/bootstrap House như bước 2.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
