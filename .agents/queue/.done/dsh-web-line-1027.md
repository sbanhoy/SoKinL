# Task: Dựng "line DSH web" — dsh web công khai tại dsh.kimminso.com (web trước)

<!-- meta
mode=accept-edits
effort=high
timeout_min=30
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-27T08:40+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/bin/dsh-line-url
write_scope=.agents/logs/dsh-web.log
write_scope=.agents/reports/dsh-web-line-1027.md
write_scope=.agents/state/dsh-web-url
qc=bash .agents/bin/dsh-line-url | grep -q "token="
qc=test -s .agents/state/dsh-web-url
qc=launchctl list | grep -q com.sokinl.dsh-web
qc=curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3080/ | grep -qE "401|303"
qc=curl -s -o /dev/null -w "%{http_code}" https://dsh.kimminso.com/ | grep -qE "401|303"
qc=grep -q "dsh.kimminso.com" /Users/luongthanhvanlong/.cloudflared/house.yml
-->

## Mục tiêu
Anh Long muốn 1 "line chat riêng" nói chuyện trực tiếp với **DSH thật** (không phải gemma4) trên web, ưu tiên web trước. DSH đã xác minh: CLI `dsh web` boot được Web UI DSH trên cổng riêng + in URL kèm token, và DNS `dsh.kimminso.com` đã trỏ CNAME vào tunnel house (`f21efb97-73d3-429f-8027-26f5918ba066`). Việc cần làm: chạy DSH Web UI như service always-on, mở qua tunnel house, gửi URL token cho anh Long qua Telegram.

## Việc phải làm
1. Tạo LaunchAgent `~/Library/LaunchAgents/com.sokinl.dsh-web.plist` (KeepAlive=true, RunAtLoad=true), nội dung:
   - ProgramArguments: `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh` `web` `--port` `3080` `--no-open` `--public-url` `https://dsh.kimminso.com/` `--trusted-host` `dsh.kimminso.com`
   - WorkingDirectory: `/Users/luongthanhvanlong/Documents/VScode/Content Creater`
   - EnvironmentVariables: `PATH=/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin`, `HOME=/Users/luongthanhvanlong`
   - StandardOutPath + StandardErrorPath: `<workspace>/.agents/logs/dsh-web.log`
   - Quyền file 600. Load: `launchctl bootstrap gui/$(id -u) ...` (hoặc `launchctl load`), rồi `launchctl kickstart -k gui/$(id -u)/com.sokinl.dsh-web`.
2. Thêm ingress vào `/Users/luongthanhvanlong/.cloudflared/house.yml` (trước dòng `- service: http_status:404`):
   ```
   - hostname: dsh.kimminso.com
     service: http://127.0.0.1:3080
   ```
   Backup file trước (`house.yml.bak-1027`). Restart tunnel: `launchctl kickstart -k gui/$(id -u)/com.sokinl.house-tunnel`; chờ 8s.
3. Viết `.agents/bin/dsh-line-url` (bash, chmod +x): đọc dòng `dsh web: http...token=...` mới nhất trong `.agents/logs/dsh-web.log`, đổi host thành `https://dsh.kimminso.com/` và in ra URL đầy đủ + `token=...`; exit 1 nếu không thấy.
4. Chờ tới 60s để service in token. Ghi URL + token vào `.agents/state/dsh-web-url` (chmod 600). **KHÔNG** đưa token/URL vào report, log chat, hay bất kỳ file khác ngoài `.agents/state/dsh-web-url`.
5. Gửi URL cho anh Long qua Telegram (sendMessage, không dùng getUpdates): đọc `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` từ `.agents/state/telegram.env` (KHÔNG in token), gửi tin ngắn: `🔗 Line DSH web đã mở: <URL> — chat trực tiếp với DSH, không qua gemma4.` In ra `message_id`.
6. Verify (ghi output vào report, không kèm token):
   - `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3080/` → 401 hoặc 303.
   - `curl -s -o /dev/null -w "%{http_code}" https://dsh.kimminso.com/` → 401 hoặc 303 (tunnel thông; DNS có thể mất 1–2 phút, retry loop ≤120s).
   - Với URL token: `curl -s -c /tmp/dsh-line.cookies -o /dev/null -w "%{http_code}" "<URL>"` → 303; sau đó `curl -s -b /tmp/dsh-line.cookies https://dsh.kimminso.com/` → 200 và HTML chứa `assets/index-` hoặc `__DSH_BOOT__` (Web UI DSH thật).
   - `launchctl list | grep com.sokinl.dsh-web`; `tail -5 .agents/logs/dsh-web.log` (che token).
   - Xác nhận app DSH desktop đang chạy vẫn sống: `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:49177/` → 401.
7. Ghi `.agents/reports/dsh-web-line-1027.md`: kiến trúc (launchd → 3080 → tunnel → dsh.kimminso.com), cách rotate token (`launchctl kickstart -k ...` rồi chạy lại `dsh-line-url`), bảo mật (URL token = chìa khoá, không chia sẻ), output verify (đã che token), rủi ro, next.

## Acceptance
- [ ] LaunchAgent `com.sokinl.dsh-web` loaded, service sống, log có dòng token URL.
- [ ] `https://dsh.kimminso.com/` trả 401/303 (tunnel hoạt động); URL token trả 303 rồi UI 200.
- [ ] Đã gửi URL cho anh Long qua Telegram (có message_id); token chỉ nằm trong `.agents/state/dsh-web-url` (600).
- [ ] Không sửa file ngoài phạm vi cho phép; JSON result đúng schema.

## Ràng buộc
- Không đổi tunnel DNS/hostname hiện có (`house.kimminso.com` vẫn phải 200/303 bình thường sau restart).
- Không expose `/api` DSH qua hostname khác; không tắt app DSH desktop.
- Nếu DNS chưa propagate: retry ≤120s rồi ghi rõ trạng thái, không fail toàn bộ nếu local 3080 OK (đánh dấu partial).
- Không in token/mật khẩu ra stdout, report hay Telegram ngoài tin cho anh Long.

## Báo cáo cần có
File đã tạo/sửa; output verify (che token); message_id; cách rotate; rủi ro; next.
