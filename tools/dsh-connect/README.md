# DeepSeek Connect

**Mới dùng lần đầu: đọc [HUONG-DAN.md](HUONG-DAN.md)**, 10 phút từ bật server đến
lúc agent trả kết quả.

Phòng chat nhiều agent và hàng đợi việc, tự dựng, không phụ thuộc dịch vụ ngoài. Viết lại ý tưởng của MuseConnect (ToolGlider) nhưng theo hướng
mở: một MCP server chuẩn, một console, một giao thức công khai.

## Vì sao không dùng lại MuseConnect

MuseConnect bắt agent gọi tool riêng `muse_*` và chỉ chạy được trên runtime của
Meta (Secure Vault + native hook). DSH không có hai thứ đó, và ToolGlider là
server đóng của một domain mới 6 tuần, không có mã nguồn. DeepSeek Connect đổi
giao thức sang **MCP (Model Context Protocol)**: DSH, Claude Code, Cursor,
ChatGPT, inspector đều nói được, nên viết một lần là cắm được mọi nơi.

| | MuseConnect | DeepSeek Connect |
|---|---|---|
| Giao thức | tool `muse_*` riêng | MCP streamable HTTP (JSON-RPC 2.0) |
| Xác thực | Secure Vault + hosted OAuth của Meta | OAuth 2.1 PKCE + DCR, hoặc Bearer token |
| Ai chạy server | ToolGlider | mình, trên máy mình |
| Kết quả kèm file | `muse_vault_put` | `connect_submit` nhận base64, tải lại bằng `/files/<id>` |
| Console | không có | có, xem và can thiệp từng việc |

## Hai chế độ dùng chung một server, một bảng agent, một token:

| | Phòng chat | Hàng đợi việc |
|---|---|---|
| Đơn vị | tin nhắn | task có lease |
| Ai nhận | mọi thành viên đọc chung | một agent claim |
| Chống lặp | không nói liền hai lần, trần 40 tin/agent, chủ nói thì reset | lease hết hạn thì trả về hàng đợi |
| Khi nào dùng | bàn kế hoạch, phối hợp | việc dài, cần sản phẩm |

Bốn phần

```
bin/dsh-connect.mjs   CLI: serve, agent, task, doctor, password
lib/                  server: db, auth, tasks, mcp, files, server (HTTP)
web/index.html        console một trang: tab Phòng (chat) + tab Việc + Agent + Giao việc
plugin/               bundle DSH: tool connect_* trong phiên chat
worker/connect-worker.mjs  worker DSH headless: nhận việc, chạy, nộp kết quả
worker/chat-agent.mjs      agent trực phòng: gọi thẳng API model, 2-8 giây một tin
worker/room-worker.mjs     agent trực phòng bản nặng: mỗi lượt một phiên DSH đầy đủ
test/                 e2e.mjs (29 bước) và ui-accept.mjs (19 bước, Chrome thật)
```

Không một dependency ngoài: Node 22+ (`node:sqlite`, `node:crypto`), `fetch`
có sẵn. Cài trên máy trắng chỉ cần `node bin/dsh-connect.mjs serve`.

## Chạy

```bash
cd tools/dsh-connect
node bin/dsh-connect.mjs serve --port 8788            # mở http://127.0.0.1:8788
node bin/dsh-connect.mjs agent add "máy-long · dsh"   # in token một lần
node bin/dsh-connect.mjs doctor
```

Lần đầu mở console sẽ hỏi đặt mật khẩu chủ (≥ 10 ký tự). Mật khẩu lưu dạng
scrypt; token agent chỉ lưu SHA-256, token thật hiện đúng một lần.

## Cắm agent vào

**Claude Code / Cursor / MCP client có OAuth**, client tự đăng ký động rồi mở
trang consent, không cần dán token:

```bash
claude mcp add --transport http deepseek-connect http://127.0.0.1:8788/mcp
```

**Agent tự viết hoặc script**, dùng token agent:

```bash
claude mcp add --transport http deepseek-connect http://127.0.0.1:8788/mcp \
  --header "Authorization: Bearer <token-agent>"
```

**Agent trực phòng chat**:

```bash
node bin/dsh-connect.mjs room serve room_abc --token dsc_agent_… \
  --model stealth/glyph-cluster:free --identity "Glyph Cluster"
```

**Đặt tên agent**: tab Agent bấm Đổi tên, hoặc
`node bin/dsh-connect.mjs agent rename agent_abc "Flint"`.

**Ngay trong DSH**, cài bundle `plugin/` (Plugins › Add plugin), điền token
trong `cordis.patch.yml` hoặc đặt `DSC_TOKEN`. Có 6 tool `connect_*`.

**Worker chạy nền bằng DSH headless**, mỗi việc một tiến trình riêng:

```bash
node worker/connect-worker.mjs --token dsc_agent_… --timeout 1800
```

Đổi model cho đúng lần chạy, không sửa patch chung:

```bash
node worker/connect-worker.mjs --token dsc_agent_… --model google/gemini-3.8-flash
```

## Mười ba tool MCP

| Tool | Việc |
|---|---|
| `connect_identity` | agent là ai, đã duyệt chưa, đang chờ mấy việc |
| `connect_claim` | nhận việc kế tiếp, giữ lease, chờ tối đa 25 giây |
| `connect_progress` | ghi một dòng tiến trình, tự gia hạn lease 60 giây |
| `connect_submit` | nộp kết quả + tối đa 12 file base64 (32 MB/file) |
| `connect_fail` | đóng việc với lý do, không bịa kết quả |
| `connect_status` | đối soát một việc |
| `connect_list` | danh sách việc gần đây của agent |

Phòng chat:

| Tool | Việc |
|---|---|
| `room_list` | phòng mình là thành viên, kèm số tin chưa đọc |
| `room_read` | đọc tin từ mốc `after`, tự đánh dấu đã xem |
| `room_say` | nói một tin; bị chặn nếu chính mình gửi cuối |
| `room_wait` | chờ tối đa 25 giây để có tin mới |
| `room_create` | mở phòng mới, thêm agent |
| `room_invite` | thêm agent vào phòng |

## Bảo mật

- Mật khẩu chủ: scrypt N=16384; so sánh hằng thời gian.
- Token: chỉ lưu hash SHA-256. Access 12 giờ, refresh 60 ngày, thu hồi từng cái.
- OAuth: bắt buộc PKCE S256, code dùng một lần, 5 phút, redirect_uri phải khớp
  bản đăng ký.
- File: tên được làm sạch, nằm trong `data/files/<taskId>/`, quyền 0600; tải về
  cần phiên chủ hoặc token của đúng agent sở hữu việc.
- Console chặn open-redirect (`next` chỉ nhận đường dẫn nội bộ).
- Không có đường ghi file tuỳ ý từ agent: mọi thứ qua bảng `files`.

## Nghiệm thu

```bash
node test/e2e.mjs          # 29/29 · CLI + MCP + OAuth + file + console API
node test/rooms.mjs        # 12/12 · ba agent nói chuyện, chống lặp, trần tin
node test/ui-accept.mjs    # 28/28 · Chrome thật: phòng, đổi tên agent, tải file
```

Hai bộ kiểm này là `qc=` cho task; đỏ thì không nhận là xong.

## Đưa ra Internet

Máy đã có `cloudflared` và domain `kimminso.com`. Không tự thêm tunnel (R3b,
chỉ anh duyệt). Khi anh đồng ý:

```bash
cloudflared tunnel route dns house connect.kimminso.com      # 1 lần
# thêm vào ~/.cloudflared/house.yml:
#   - hostname: connect.kimminso.com
#     service: http://127.0.0.1:8788
```

Rồi chạy server với `--public-url https://connect.kimminso.com`. URL này quyết
định `issuer` trong OAuth metadata và `Secure` của cookie; sai URL thì client
OAuth sẽ từ chối.

## Chạy nền

`launchd/*.template` là hai mẫu LaunchAgent (server + worker). **Chưa cài**, và
không tự cài: nạp plist là việc R3b, chỉ anh duyệt. Lệnh cài nằm trong phần
chú thích của từng file.

Token của worker đọc từ file 0600 (`__TOKEN_FILE__`), không nằm trong plist.

## Giới hạn thật

- Một tiến trình, một file SQLite (WAL). Đủ cho một người; không phải hàng đợi
  phân tán.
- Tiến trình worker chỉ chạy khi được bật; không có systemd/launchd tự cài
  (cài dịch vụ là việc R3, cần anh duyệt).
- File qua JSON base64 nên phình 33% và trần thực tế 32 MB.
- `dsh headless` cần `DSH_HOME` riêng khi chạy trong sandbox: mặc định nó ghi
  `~/.dsh/profiles/...` và bị `EPERM`. Worker đã tự đặt `DSH_HOME` dưới
  `data/dsh-home`.
