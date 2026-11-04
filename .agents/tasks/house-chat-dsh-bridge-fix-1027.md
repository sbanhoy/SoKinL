# Task: Fix chat CEO / Telegram — fallback "kết nối tới Giám đốc AI (DSH) gián đoạn"

<!-- meta
mode=accept-edits
effort=high
qoder_model=DeepSeek-Flash
qoder_max_turns=160
timeout_min=40
risk=high
approved_by=anh
approved_at=2026-10-27T11:30+07:00
resource=normal
subagents=no
write_scope=sokinl-house/**
write_scope=.agents/bin/dsh-chat
write_scope=.agents/config/**
qc=node --check sokinl-house/server/chat.mjs
qc=node --check sokinl-house/server/telegram.mjs
qc=node --check .agents/bin/dsh-chat
qc=node .agents/bin/dsh-chat --self-check
qc=curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:7787/ | grep -qE '200|302|401'
-->

## Hiện tượng (anh Long báo)

Chat CEO (web + Telegram) trả đúng câu fallback: *"Dạ em rất tiếc, kết nối tới Giám đốc AI (DSH) đang gặp gián đoạn tạm thời…"* — tức nhánh `catch` của `handleChatRequest` mode `dsh` tại `sokinl-house/server/chat.mjs:876-902` (hàm `callDshChatBridge` → `.agents/bin/dsh-chat` lỗi/timeout).

## Hệ thống liên quan

- House server đang chạy nền: `node server/index.mjs` (pid hiện tại: xem `lsof -iTCP:7787`), app `sokinl-house/`, public qua cloudflared tunnel `sokinl-house` (config `~/.cloudflared/house.yml`).
- Bridge: `.agents/bin/dsh-chat` (Node) spawn DSH headless: `DSH_BIN` mặc định `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh`, config `.agents/config/dsh-headless-account.yml`, state `.agents/state/dsh-chat-sessions.json`, timeout `DSH_TIMEOUT_MS=180000`, lock tới 180s.
- Telegram inbound: `sokinl-house/server/telegram.mjs` → `chat.mjs` (source telegram) → bridge.
- Bí mật: `.agents/state/telegram.env`, token bot — **không đọc/in ra log/báo cáo**; dùng biến môi trường nếu cần.

## Việc phải làm

1. Tái hiện lỗi thật (không đoán): chạy bridge trực tiếp với 1 prompt ngắn, ví dụ `node .agents/bin/dsh-chat --key web:test --message "ping"` (đọc script để dùng đúng interface/stdio), đo thời gian + stderr + exit code. Kiểm tra: file `DSH_BIN` còn tồn tại/đúng path không? config `.agents/config/dsh-headless-account.yml` có hợp lệ/không lỗi auth/model không? state session có rác/lock cũ không? `dsh --version`/headless chạy được không?
2. Sửa root cause (config/binary path/env/timeout/args/session); nếu bridge cần đổi cách gọi DSH (vd thêm `--non-interactive`, model, workspace) thì sửa trong `.agents/bin/dsh-chat`.
3. Thêm chế độ tự kiểm: `node .agents/bin/dsh-chat --self-check` → gọi DSH 1 lần với prompt ngắn ("ping"), in `PASS` + reply thật ngắn hoặc `FAIL` + lý do, exit 0/1 (không in secret).
4. Ghi lỗi bridge rõ ràng vào log house (vd `sokinl-house/data/errors.log`) thay vì chỉ nuốt exception, để lần sau chẩn đoán nhanh.
5. Test đường chat: giả lập request như Telegram inbound (gọi hàm/route nội bộ hoặc POST tới API chat của house với `source:"telegram"`) → xác nhận reply thật, KHÔNG phải câu fallback, provider = `dsh`. Ghi evidence.
6. Restart house server theo đúng hướng dẫn vận hành (đọc `sokinl-house/README-V3.3-OPERATIONS.md` / script start có sẵn; giữ cloudflared house tunnel chạy). Sau restart: server 7787 sống, trang public (xem URL trong `house.yml`/README) trả 200/302; chat gửi 1 tin test qua API trả reply thật.
7. Không sửa `sokinl-ai/**`, `sokinl-ai-flow/**`, `~/.claude/skills/**`; không render; không gửi tin nhắn Telegram thật tới người khác.

## Acceptance

- [ ] `dsh-chat --self-check` PASS với reply thật (ghi log ngắn).
- [ ] Chat house (mode dsh) trả reply thật, không còn câu fallback; provider `dsh`; có test giả lập telegram.
- [ ] House server restart xong, public endpoint 200/302; tunnel còn chạy.
- [ ] Không lộ token/cookie; báo cáo JSON đúng schema; ghi rõ phần nào cần anh Long gửi tin Telegram thật để verify cuối.
