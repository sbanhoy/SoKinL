# Task: Fix model mặc định line DSH web (DeepSeek Account) + restart + cập nhật URL

<!-- meta
mode=accept-edits
effort=medium
timeout_min=15
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-27T09:03+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/config/dsh-web-default-model.yml
write_scope=.agents/state/dsh-web-url
write_scope=.agents/reports/dsh-web-default-model-1027.md
qc=test -f .agents/config/dsh-web-default-model.yml
qc=grep -q "dsh-web-default-model.yml" /Users/luongthanhvanlong/Library/LaunchAgents/com.sokinl.dsh-web.plist
qc=launchctl print gui/$(id -u)/com.sokinl.dsh-web | grep -q "state = running"
qc=curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3080/ | grep -qE "401|303"
qc=bash .agents/bin/dsh-line-url | grep -q token=
-->

## Vấn đề (DSH đã test thực tế)
Line DSH web đã chạy tại https://dsh.kimminso.com (LaunchAgent `com.sokinl.dsh-web`, cổng 3080). NHƯNG model mặc định của profile web là `provider: deepseek-official / model: deepseek-flash` (route API key) → khi chat lần đầu, agent báo lỗi:
`llm-deepseek: no API key for provider route "deepseek-official" ... MISSING_CREDENTIAL`.
DSH đã test: khi chọn model trong menu **"DeepSeek Account → DeepSeek-V4.1-Flash"** thì chat chạy hoàn hảo (đọc được AGENTS.md workspace, trả lời 3s). Cần đặt model mặc định sang route `deepseek-account` để anh Long mở lên chat được ngay, không phải chọn tay.

## Việc phải làm
1. Tạo `.agents/config/dsh-web-default-model.yml` (patch overlay) nội dung:
   ```yaml
   - id: agent-default-model
     config:
       provider: deepseek-account
       model: deepseek-flash
   ```
   (DSH đã verify format này compose đúng bằng `--dump-config`.)
2. Sửa `~/Library/LaunchAgents/com.sokinl.dsh-web.plist` (backup thành `.plist.bak-1027`):
   - `ProgramArguments`: chèn ngay sau phần tử `web`: `--patch`, `/Users/luongthanhvanlong/Documents/VScode/Content Creater/.agents/config/dsh-web-default-model.yml` (launcher flag phải đứng TRƯỚC các app-args `--port/--no-open/--public-url`, tức `web --patch <file> --port 3080 ...`).
   - Giữ nguyên phần còn lại của plist.
3. Restart: `launchctl kickstart -k gui/$(id -u)/com.sokinl.dsh-web`; chờ 20s tới khi log `.agents/logs/dsh-web.log` có dòng `dsh web: https://dsh.kimminso.com/?token=` mới và cổng 3080 trả 401/303.
4. Cập nhật `.agents/state/dsh-web-url` (chmod 600) bằng output `bash .agents/bin/dsh-line-url`.
5. Gửi Telegram cho anh Long (sendMessage, KHÔNG dùng getUpdates; token lấy từ `.agents/state/telegram.env`, không in ra): tin ngắn thông báo URL line mới + `Model mặc định: DeepSeek Account · V4.1-Flash`, in message_id.
6. Verify (ghi output, che token):
   - `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3080/` → 401/303; `https://dsh.kimminso.com/` → 401/303.
   - Token URL: `curl -s -c /tmp/x.cookies -o /dev/null -w "%{http_code}" "<URL>"` → 303; `curl -s -b /tmp/x.cookies https://dsh.kimminso.com/` → 200 + HTML có `assets/index-`.
   - `launchctl print gui/$(id -u)/com.sokinl.dsh-web` state running, không crash-loop (runs tăng 1, pid giữ ổn ≥15s).
   - Log **không** còn `MISSING_CREDENTIAL` mới sau restart (grep 20 dòng cuối log).
7. Ghi `.agents/reports/dsh-web-default-model-1027.md`: patch, plist thay đổi, output verify (che token), message_id, rollback (khôi phục plist.bak-1027 + kickstart), cách rotate token.

## Acceptance
- [ ] Patch file tồn tại đúng nội dung; plist trỏ tới patch; service running; local+public 401/303; token URL 303 → page 200.
- [ ] `.agents/state/dsh-web-url` cập nhật URL mới (600); Telegram đã gửi URL mới (message_id).
- [ ] Không sửa gì khác; không in token vào report/log/worker output; JSON result đúng schema.

## Ràng buộc
- Không đổi port/public-url/trusted-host, không đổi ingress tunnel (đã chạy đúng).
- Không tắt app DSH desktop (49177) — line mới chạy song song.
- Nếu service restart lỗi: rollback plist ngay và báo blocked kèm log 10 dòng (che token).

## Báo cáo cần có
File sửa; output verify; message_id; rollback; next.
