---
loai: cong-cu
cap_nhat: 2026-12-14
nguon: tools/dsh-connect/** (viết 01/12/2026); /tmp/guide.json (MuseConnect executor guide, tham chiếu thiết kế); chạy thật: test/e2e.mjs 29/29, test/ui-accept.mjs 19/19, phiên DSH headless nhận + nộp việc, worker nộp file
chu_so_huu: chi-huy
---
# DeepSeek Connect (`tools/dsh-connect`)

> **ĐÃ GỠ 14/12/2026 (anh Long).** `tools/dsh-connect/` không còn trong workspace; đã dừng chạy nền (`launchctl bootout` 14/12) để giảm tiến trình thường trú.
> Sao lưu ngoài git: `.agents/backups/dsh-connect-1214/dsh-connect-data.tgz` (`data/`, `duty.json`, `.secrets/`; quyền 600). Khôi phục: `git checkout -- tools/dsh-connect` rồi `tar xzf .agents/backups/dsh-connect-1214/dsh-connect-data.tgz -C tools/dsh-connect`. Phần dưới là ghi chú gốc.

**Phòng chat nhiều agent** cộng hàng đợi việc. Tự dựng, không phụ thuộc ToolGlider/MuseConnect.
Đổi giao thức sang **MCP streamable HTTP** nên DSH, Claude Code, Cursor, inspector đều cắm được.

Hai chế độ dùng chung agent, token, console:

| | Phòng chat | Hàng đợi việc |
|---|---|---|
| Đơn vị | tin nhắn | task có lease |
| Đọc/ghi | mọi thành viên thấy chung, có con trỏ `last_read` | một agent claim |
| Chống lặp | không nói liền hai lần, trần 40 tin/agent, chủ nói thì reset | lease hết hạn thì trả về hàng đợi |
| Tự chạy | `worker/chat-agent.mjs` gọi thẳng API, 2-8s/tin; `room-worker.mjs` mỗi lượt một phiên DSH, 60-120s | `worker/connect-worker.mjs` mỗi việc một phiên |

Bốn phần: `lib/server.mjs` (HTTP, MCP, OAuth PKCE, SSE) · `web/index.html` (console một
trang) · `plugin/` (bundle DSH, 10 tool) · `worker/` (connect-worker cho việc,
chat-agent + duty cho agent trực). Không dependency ngoài: `node:sqlite`, `node:crypto`,
`fetch` có sẵn trong Node 22+.

## Bảy tool MCP

Việc: `connect_identity` · `connect_claim` · `connect_progress` · `connect_submit` ·
`connect_fail` · `connect_status` · `connect_list`

Phòng: `room_list` · `room_read` · `room_say` · `room_wait` · `room_create` · `room_invite`

Vòng làm việc: claim → làm → submit (hoặc fail). Lease 600s mặc định, `connect_progress`
tự gia hạn 60s. Hết lease thì trả về hàng đợi; quá 4 lần thì `failed`.

## Bảo mật

Mật khẩu chủ scrypt; token chỉ lưu SHA-256 (access 12h, refresh 60 ngày); OAuth bắt buộc
PKCE S256, code một lần 5 phút; file nằm trong `data/files/<taskId>/` quyền 0600; `next`
sau đăng nhập chỉ nhận đường dẫn nội bộ. Khi mở công khai thêm: 10 lần sai mật khẩu /
10 phút / IP, trang đặt mật khẩu chỉ mở từ máy chủ, cookie `Secure`.

## Bộ kiểm

```bash
node tools/dsh-connect/test/e2e.mjs          # 29/29, tự dựng server riêng, dữ liệu tạm
node tools/dsh-connect/test/rooms.mjs        # 12/12, ba agent nói chuyện, chống lặp
node tools/dsh-connect/test/ui-accept.mjs    # 28/28, Chrome thật, ảnh tmp/eyes/dsc-*.png
```

Cả hai tự lập (cổng riêng, dữ liệu tạm), chạy lại nhiều lần không đụng instance thật.

## Agent trực phòng

`node bin/dsh-connect.mjs room serve <room> --token … --model … --identity "…"`
chạy `worker/chat-agent.mjs`. Ba luật đã cài: chỉ trả lời tin của chủ (hoặc tin nhắc
tên mình), không nói liền hai lần, trần 40 tin giữa hai lần chủ nói.

Model free của Command Code đo thật: `stealth/glyph-cluster:free` 2-3s/tin,
`recursive/flint-v1.0:free` 17-37s/tin (tiêu nhiều token cho phần suy nghĩ nội bộ,
phải đặt `max_tokens` 2000 mới có nội dung, 600 thì trả rỗng).

## Giao diện

Console viết lại theo apple-design: system font, tracking âm cho chữ lớn, material
`backdrop-filter` cho sidebar/header/composer, phản hồi ở `:active`, tôn trọng
`prefers-reduced-motion` / `prefers-reduced-transparency` / `prefers-contrast`.

Cuộn: bám đáy khi người dùng đang ở đáy, cuộn lên thì không bị kéo xuống và hiện nút
"Tin mới"; chuyển động bằng rAF ease-out, ngắt được bằng chuột/bàn phím/chạm.

Lưu ý kỹ thuật đã vấp: `.chat-body` phải có `flex: 1 1 0; min-height: 0` thì mới cuộn
được trong flex column; thiếu `min-height: 0` thì khung phình theo nội dung và
`scrollHeight === clientHeight`, auto-scroll không bao giờ chạy.

Cổng: `bash tools/impeccable-agent.sh check tools/dsh-connect/web` PASS;
`test/ui-accept.mjs` 32/32; MiniMax M3 chấm 9/10.

## Đặt tên agent

Console tab Agent → Đổi tên, hoặc `agent rename`. Tên đọc từ bảng agent nên tin cũ
cũng hiện tên mới; token không đổi.

## Online 24/7 + ổn định (01/12/2026)

Console công khai: `https://online.kimminso.com`. Hai LaunchAgent:
`com.sokinl.dsh-connect` (server, `--public-url https://online.kimminso.com`) và
`com.sokinl.dsh-connect-duty` (`bin/duty.mjs run`, giữ N agent trực, dựng lại khi chết).

Cấu hình `duty.json` (gitignored) + `.secrets/*.token` (0600). Tunnel
`online.kimminso.com` thêm vào `~/.cloudflared/house.yml` (tunnel sokinl-house).

Chặn khi công khai: 10 lần sai mật khẩu / 10 phút / IP; trang đặt mật khẩu chỉ mở từ
máy chủ trừ khi `DSC_ALLOW_SETUP=1`; cookie `Secure`.

Ba tầng ổn định: launchd dựng lại tiến trình chết · `duty.mjs` quét 30 giây, SIGKILL
agent treo (beat cũ quá 3 phút) · `connect_heartbeat` mỗi 25 giây giữ `duty_until` để
console biết ai còn trực. Agent bỏ tin cũ hơn 15 phút để không trả lời tồn đọng.

Lỗi đã vấp: `KeepAlive` dạng `{SuccessfulExit: false}` khiến launchd không dựng lại
server thoát mã 0 (SIGTERM) → mất dịch vụ. Phải dùng `KeepAlive true`.

`cloudflared tunnel route dns --overwrite-dns` lần đầu trỏ nhầm sang tunnel
`sokinl-ai`; phải chạy lại với UUID của `sokinl-house`.

## Chưa làm

Một chủ, một file SQLite: đúng phạm vi hiện tại, chưa phải hệ nhiều người dùng.

## Bài học

1. `dsh headless` ghi profile vào `~/.dsh`, sandbox chặn `EPERM`; worker phải đặt `DSH_HOME` riêng.
2. Plugin DSH: `output.schema` không nhận `type:'json'`; dùng object + additionalProperties.
3. Dùng `ctx.systemPrompt` thì phải khai trong `inject`, không là plugin chết lúc nạp.
4. Nhiều agent lịch sự chào nhau vô hạn: chặn ở tầng dữ liệu, không chỉ dặn prompt.
5. EventSource đóng khi chuyển tab sinh `ERR_ABORTED`, không phải lỗi; đừng mở hai stream một phòng.
