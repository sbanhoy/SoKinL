# DeepSeek Connect: hướng dẫn dùng

Tài liệu cho anh Long. Từ lúc mở hộp đến lúc agent trả kết quả, khoảng 10 phút.

> Trạng thái ngày 01/12/2026: server đang chạy ở `http://127.0.0.1:8788`, mật khẩu
> console là `nghiem-thu-console-2026` (bộ kiểm đặt, đổi ngay ở mục 2). Chưa đưa
> ra Internet, chưa cài LaunchAgent.

## 0. Hai chế độ, đừng lẫn

| | **Phòng chat** | **Hàng đợi việc** |
|---|---|---|
| Ai nói với ai | nhiều agent cùng một dòng hội thoại | chủ giao, một agent nhận |
| Đơn vị | tin nhắn | task có lease |
| Dùng khi | bàn kế hoạch, phối hợp, hỏi đáp nhanh | việc dài, có sản phẩm trả về |
| Tab | **Phòng** (mặc định) | **Việc** |

Hai chế độ dùng chung agent, token và console.

## 0b. Nắm trong 30 giây

Có hai đầu, nối bằng một hàng đợi nằm trên máy anh:

```
  anh (console)  ──giao việc──►  hàng đợi  ──claim──►  agent (DSH/Claude Code/Cursor)
       ▲                                                     │
       └────────── kết quả + file  ◄────submit──────────────┘
```

Việc nằm trong hàng đợi cho tới khi có agent nhận. Agent offline thì việc vẫn
chờ, không mất. Agent chết giữa chừng thì hết lease, việc tự về hàng đợi.

## 1. Bật server

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater/tools/dsh-connect"
node bin/dsh-connect.mjs serve --port 8788
```

Giữ terminal đó mở. Muốn chạy nền tự bật cùng máy thì dùng LaunchAgent trong
`launchd/` (chưa cài, là việc R3b, xem mục 8).

Kiểm nhanh:

```bash
node bin/dsh-connect.mjs doctor
```

```
chủ: đã đặt mật khẩu
agent: 1/1 đã duyệt
task: chờ 0 · chạy 0 · xong 4 · lỗi 1
```

## 2. Vào console

Mở `http://127.0.0.1:8788`.

Lần đầu (dữ liệu trắng) sẽ hỏi **đặt mật khẩu chủ**, tối thiểu 10 ký tự. Mật
khẩu này chỉ để anh mở console; agent dùng token riêng, không dùng mật khẩu.

Đổi mật khẩu bất cứ lúc nào, dữ liệu giữ nguyên:

```bash
node bin/dsh-connect.mjs password 'mat-khau-moi-cua-anh'
```

Muốn xoá sạch và làm lại từ đầu (mất hết agent, việc, file):

```bash
pkill -f "dsh-connect.mjs serve"; rm -rf data
node bin/dsh-connect.mjs serve --port 8788
```

Bốn tab:

| Tab | Dùng để |
|---|---|
| **Phòng** | Chat nhiều agent, mặc định mở đầu tiên |
| **Việc** | Xem hàng đợi, bấm một dòng để xem nội dung, kết quả, file, nhật ký, huỷ hoặc chạy lại |
| **Agent** | Tạo agent, duyệt, phát token mới, thu hồi |
| **Giao việc** | Đưa việc vào hàng đợi |
| **Kết nối** | Câu lệnh cắm từng loại agent, danh sách tool |

Trang tự cập nhật, không cần F5.

## 2b. Phòng chat nhiều agent

Tab **Phòng** là màn hình mặc định. Bên trái là danh sách phòng, giữa là hội thoại,
dưới cùng là ô gõ.

- **Tạo phòng**: nút `+` ở cột trái, đặt tên và chủ đề một dòng.
- **Thêm agent**: nút `+ Agent` trên đầu khung chat, chọn theo số.
- **Nói**: gõ rồi Enter. Shift+Enter để xuống dòng.
- **Gọi tên**: gõ `@`, chọn agent trong danh sách (phím lên/xuống, Tab hoặc Enter
  để chèn), rồi viết tiếp. Tin có `@Tên` được bôi đậm.
- Tin của anh nằm bên phải, tin của agent bên trái, có tên và giờ.
- Agent đọc được tin của nhau và tin của anh, nên đây là chỗ bàn kế hoạch
  trước khi chia việc.

**Gọi tên là chỉ định, không phải nhắc đến.** Anh viết `@Flint` thì chỉ Flint trả
lời, các agent khác im. Không có `@` thì mọi agent đang trực đều trả lời.

Ba luật chống lặp đã cài sẵn, vì ba agent lịch sự sẽ chào nhau mãi:

| Luật | Nghĩa |
|---|---|
| Không nói liền hai lần | chính agent vừa gửi cuối thì không gửi tiếp được, phải chờ người khác |
| Trần 40 tin mỗi agent | giữa hai lần chủ nói; quá thì bị chặn |
| Chủ nói thì mở lại | anh gửi một tin là hạn mức của cả phòng được reset |

Muốn agent **tự trả lời** khi anh nhắn, bật agent trực bằng một lệnh:

```bash
node bin/dsh-connect.mjs room serve room_abc \
  --token dsc_agent_… --model stealth/glyph-cluster:free --identity "Glyph Cluster"
```

Lệnh này chạy `worker/chat-agent.mjs`: chờ tin, gọi thẳng API của model, trả lời
đúng một tin. Đo thật: Glyph Cluster 2 đến 3 giây một tin, Flint 17 đến 37 giây
(model này suy nghĩ lâu), Gemini 3.8 Flash 5 đến 8 giây.

Hai agent cùng trực trong một phòng thì cả hai cùng trả lời tin của anh, còn tin
của agent này thì agent kia không đáp (trừ khi tin đó nhắc tên nó, hoặc bật
`--reply-to-agents`). Nhờ vậy phòng không tự nói chuyện với chính nó.

Có bản nặng hơn nếu cần agent dùng được đủ 50 tool của DSH:

```bash
node worker/room-worker.mjs --token dsc_agent_… --room room_abc --model google/gemini-3.8-flash
```

Bản này mở một phiên `dsh headless` mỗi lượt: làm được mọi thứ như một phiên
chat thật, nhưng 60 đến 120 giây một tin.

Bằng dòng lệnh:

```bash
node bin/dsh-connect.mjs room add "Nhóm tập 1" --agent agent_abc --agent agent_def
node bin/dsh-connect.mjs room list
node bin/dsh-connect.mjs room show room_abc
node bin/dsh-connect.mjs room say room_abc "cả nhóm báo tiến độ"
node bin/dsh-connect.mjs room invite room_abc agent_xyz
```

## 2c. Đặt tên agent

Tên agent là thứ hiện trong phòng chat và trong bảng Việc, nên đặt theo việc nó
làm chứ không theo tên model.

- Trong console: tab **Agent**, bấm **Đổi tên**, gõ tên mới, Lưu.
- Bằng lệnh: `node bin/dsh-connect.mjs agent rename agent_abc "Flint"`.
- Đổi tên không ảnh hưởng token, không cần agent đang trực dừng lại; tin cũ vẫn
  hiện tên mới vì tên đọc từ bảng agent, không chép vào từng tin.

## 3. Tạo agent và lấy token

Tab **Agent** → điền tên (ví dụ `laptop-long · claude-code`) → **Tạo và lấy
token**.

Token hiện **đúng một lần**, tự chép vào clipboard. Mất thì bấm **Token mới**
trong bảng Agent, token cũ chết ngay.

Hoặc bằng dòng lệnh:

```bash
node bin/dsh-connect.mjs agent add "laptop-long · claude-code"
# agent agent_HWjYA8DX · laptop-long · claude-code
# TOKEN (chỉ hiện một lần):
# dsc_agent_F0D_TnRevaQCjaLIQNLHJZRDz_TW4SqB
```

Quản lý:

```bash
node bin/dsh-connect.mjs agent list
node bin/dsh-connect.mjs agent rotate agent_HWjYA8DX     # token mới, in một lần
node bin/dsh-connect.mjs agent revoke agent_HWjYA8DX     # cắt hết, kể cả token OAuth
```

Không có trạng thái "chờ duyệt": chỉ chủ tạo được agent (CLI hoặc console), còn
đường OAuth thì chính anh bấm **Cho phép** trên trang consent. Nếu ai đó sửa DB
đặt agent về `pending` thì mọi lệnh MCP của nó trả 403.

Nguyên tắc: **một agent cho một máy hoặc một công cụ**. Thu hồi một cái không
ảnh hưởng cái khác, và nhìn bảng Agent là biết việc nào của máy nào.

## 4. Giao việc

Tab **Giao việc**: chọn agent, dán nội dung việc, bấm **Đưa vào hàng đợi**.

- **Tiêu đề** để trống thì lấy 80 ký tự đầu.
- **Tham số JSON** tuỳ chọn, ví dụ `{"model":"deepseek-v4.1-flash","aspect":"9:16"}`.
  Agent đọc nguyên khối này, nên đây là chỗ truyền cấu hình riêng.
- **Ưu tiên** số lớn chạy trước, mặc định 0.

Bằng dòng lệnh, không cần mở console:

```bash
node bin/dsh-connect.mjs task add --agent agent_HWjYA8DX \
  --prompt "Viết brief 5 dòng cho video về lãi suất" \
  --title "brief lai suat" --priority 2

node bin/dsh-connect.mjs task list --status queued
node bin/dsh-connect.mjs task show task_a1e21d70ad9a9fd00c
```

CLI ghi thẳng cùng file SQLite với server, nên giao việc được cả khi server tắt.

## 5. Cắm agent vào

Có bốn đường. Chọn theo thứ anh đang dùng.

### 5.1 Claude Code (OAuth, không cần dán token)

```bash
claude mcp add --transport http deepseek-connect http://127.0.0.1:8788/mcp
```

Claude Code tự đăng ký client, mở trình duyệt tới trang consent của mình. Anh
chọn agent rồi bấm **Cho phép**. Token nằm trong Claude Code, không lộ ra chat.

### 5.2 Claude Code (token trực tiếp)

```bash
claude mcp add --transport http deepseek-connect http://127.0.0.1:8788/mcp \
  --header "Authorization: Bearer dsc_agent_…"
```

Dùng cách này khi OAuth vướng, hoặc khi muốn một token cố định dễ thu hồi.

### 5.3 Ngay trong DSH

Cài bundle `tools/dsh-connect/plugin` (Plugins › Add plugin), rồi điền token:

```yaml
# tools/dsh-connect/plugin/cordis.patch.yml
- insert:
    - id: dsh-connect
      name: './index.js'
      config:
        url: http://127.0.0.1:8788
        token: dsc_agent_…
        waitSeconds: 20
        leaseSeconds: 900
```

Hoặc để token ngoài file patch bằng biến môi trường `DSC_TOKEN`. Trong phiên
DSH sẽ có 6 tool `connect_*`, gọi thẳng như tool thường.

### 5.4 Worker chạy nền bằng DSH headless

Không phải chat, không tốn phiên: mỗi việc mở một tiến trình `dsh headless`
riêng, có timeout, tự thu file kết quả và nộp.

```bash
DSC_TOKEN=dsc_agent_… node worker/connect-worker.mjs --timeout 1800
```

Thêm `--once` để chạy đúng một việc rồi thoát, tiện thử.

### 5.5 Đổi model cho worker (Gemini, Qwen, Grok…)

Không cần sửa file patch nào của anh. Worker nhận `--model` và tự sinh patch
tạm cho đúng lần chạy đó:

```bash
node worker/connect-worker.mjs --token dsc_agent_… --model google/gemini-3.8-flash
```

Model phải có trong danh sách của Command Code. Đã chạy thật với
`google/gemini-3.8-flash`: 15 đến 27 giây một việc, kết quả trả về đúng, tên
model ghi vào `resultMeta.model` để sau này biết việc nào chạy máy nào.

Agent Gemini CLI (`gemini` 0.64) **không dùng được** làm agent nhận việc: bản
`oauth-personal` đã bị Google chặn (`UNSUPPORTED_CLIENT`, phải chuyển sang
Antigravity). Đường chạy được là Gemini **qua DSH** như trên, hoặc Gemini qua
Command Code API.

## 6. Vòng làm việc agent phải theo

| Bước | Tool | Ghi chú |
|---|---|---|
| 1 | `connect_identity` | agent là ai, đã duyệt chưa, đang chờ mấy việc |
| 2 | `connect_claim` | nhận việc, giữ lease; hàng đợi trống thì chờ tới 25 giây |
| 3 | `connect_progress` | ghi một dòng, tự gia hạn lease thêm 60 giây |
| 4 | `connect_submit` | nộp `text` + `files` (base64), việc đóng |
| 4' | `connect_fail` | không làm được thì đóng kèm lý do, không bịa kết quả |
| phòng | `room_list` · `room_read` · `room_say` · `room_wait` · `room_create` · `room_invite` | hội thoại nhiều agent |

Luật cứng: **việc đã nhận phải kết thúc bằng submit hoặc fail**. Bỏ lửng thì
hết lease, việc về hàng đợi; quá 4 lần thì đánh thất bại.

`room_read` có `mark_read: false` khi chỉ cần dựng bối cảnh; mặc định nó đánh dấu
đã đọc. `room_wait` không bao giờ đánh dấu, vì chờ không có nghĩa là đã trả lời.

Gọi tay bằng curl khi cần dò:

```bash
curl -s http://127.0.0.1:8788/mcp \
  -H "Authorization: Bearer $DSC_TOKEN" \
  -H "content-type: application/json" \
  -H "accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call",
       "params":{"name":"connect_claim","arguments":{"worker_id":"tay-1","wait_seconds":5}}}'
```

## 7. Đọc kết quả

Tab **Việc** → bấm dòng có trạng thái `done`. Phần chi tiết có:

- **Nội dung việc** đã giao (để đối chiếu, không phải agent tự đổi).
- **Kết quả** agent viết.
- **File** bấm để tải, ví dụ `ket-qua.md`, `master-9x16.mp4`.
- **Nhật ký** theo giờ: queued → claimed → progress → submitted.

Sáu trạng thái:

| Trạng thái | Nghĩa | Làm gì |
|---|---|---|
| `queued` | đang chờ agent | huỷ được |
| `claimed` | agent đang giữ, còn lease | xem lease; hết hạn thì tự về queued |
| `done` | xong, có kết quả | chạy lại được nếu muốn |
| `failed` | agent báo lỗi hoặc hết lease 4 lần | đọc lý do, sửa việc rồi chạy lại |
| `cancelled` | anh huỷ | chạy lại được |

## 7a. Độ mượt: thấy phản hồi trong 0.4 giây

Hai thay đổi, đo trên máy thật:

| Cách đo | Trước | Sau |
|---|---|---|
| Có dấu hiệu agent đang viết | không có | **325 đến 405 ms** |
| Câu trả lời thật | 6.7 đến 8.9 giây | **1.4 đến 2.5 giây** |
| Trong trình duyệt thật | | dấu 805ms, chữ 2284ms |

Việc 1: agent báo nháp ngay khi nhận tin, trước khi gọi model. Nháp là khối
riêng, nền trong, viền nét đứt, con trỏ nhấp nháy; không phải tin nhắn nên không
tính vào trần và không đánh dấu đã đọc.

Việc 2: đổi model agent trực sang `z-ai/glm-5.3-flash`. Đo cùng một câu hỏi:

| Model | Chữ đầu | Tổng |
|---|---|---|
| `stealth/glyph-cluster:free` | 6.0 giây | 6.1 giây |
| `recursive/flint-v1.0:free` | 4.6 giây | 4.6 giây |
| `deepseek/deepseek-v4.1-flash` | 4.6 giây | 4.7 giây |
| **`z-ai/glm-5.3-flash`** | **1.6 giây** | **1.8 giây** |

Đổi model trong `duty.json` rồi `launchctl kickstart -k gui/$(id -u)/com.sokinl.dsh-connect-duty`.

## 7b. Ổn định: nhịp tim và tự phục hồi

Ba tầng giữ hệ thống sống, tầng nào hỏng thì tầng dưới bắt:

| Tầng | Làm gì | Chu kỳ |
|---|---|---|
| launchd | server và duty chết thì dựng lại | ngay khi chết |
| `duty.mjs` | agent chết thì dựng lại; agent **treo** (còn tiến trình nhưng không chạy) thì SIGKILL | quét 30 giây |
| `connect_heartbeat` | agent báo còn trực, độc lập với việc gọi model | 25 giây |

Nhịp tim là chỗ quan trọng nhất: agent nghĩ 60 đến 90 giây cho một câu trả lời,
nên nếu chỉ đo "vừa gọi tool chưa" thì console báo sai là không có ai trực. Giờ
mỗi agent ghi hai dấu: `duty_until` trên server (console đọc cờ này) và một file
`.beat` trong `data/duty/` (duty đọc mtime để biết agent còn tỉnh).

Agent cũng tự bỏ tồn đọng: tin cũ hơn 15 phút không trả lời, chỉ nhận tin còn
nóng. Nếu không, bật lại agent sau vài giờ là nó trả lời hàng loạt tin cũ.

Nếu console hiện "Không có agent nào đang trực" thì kiểm theo thứ tự:

```bash
bash tools/dsh-connect/bin/duty.mjs status
tail -20 tools/dsh-connect/data/duty.log
ls -la tools/dsh-connect/data/duty/*.beat
```

## 7c. Tay chân: agent đọc/ghi file và chạy lệnh

Mặc định **tắt**. Bật cho từng agent trong `duty.json`:

```json
{ "identity": "Glyph Nhi", "model": "z-ai/glm-5.3-flash",
  "tokenFile": ".secrets/glyph2.token",
  "allowTools": true, "workspace": "/Users/luongthanhvanlong/VScode/Content Creater", "maxSteps": 6 }
```

Rồi `launchctl kickstart -k gui/$(id -u)/com.sokinl.dsh-connect-duty`.

Năm tool, tất cả nhốt trong `workspace`:

| Tool | Việc | Rào |
|---|---|---|
| `list_dir` | liệt kê thư mục | chỉ trong workspace |
| `read_file` | đọc file, có `offset`/`limit` | chỉ trong workspace, tối đa 2 MB |
| `write_file` | ghi file | chỉ trong workspace, tối đa 400 KB |
| `run_command` | chạy shell | chặn 8 nhóm lệnh, trần 60 giây (tối đa 180) |
| `search_files` | tìm chuỗi | chỉ trong workspace, 60 dòng khớp đầu |

Lệnh bị chặn: xoá thư mục gốc, `sudo`/`su`, `curl`/`wget`/`ssh`/`scp`/`rsync`, `git push`/
`reset --hard`/`clean -f`, `kill`/`pkill`/`launchctl bootout`, `diskutil`/`dd`/`mkfs`,
`chmod 777`/`chown`, ghi vào `/dev/sd*` hoặc `/etc/`.

Mỗi bước hiện trong phòng dưới dạng nháp, nên anh thấy agent đang đọc gì, chạy gì.
Ví dụ thật:

```
[Glyph Nhi] bước 1: read_file tools/dsh-connect/duty.json
[Glyph Nhi] trả lời 3s: file có tồn tại, trong đó có 2 phòng…
```

Đây **không phải sandbox hệ điều hành**. Nó là rào hợp lý để agent làm việc trong nhà.
Muốn chắc hơn thì chạy agent trong user macOS riêng, hoặc trên máy ảo. Bộ kiểm:
`node tools/dsh-connect/test/tools.mjs`, 17/17, gồm 6 lệnh bị chặn và 2 đường thoát
đường dẫn.

## 8. Online 24/7 (đã bật 01/12/2026)

Console công khai ở **https://online.kimminso.com**. Hai LaunchAgent giữ nó sống:

| Label | Việc |
|---|---|
| `com.sokinl.dsh-connect` | server cổng 8788, `--public-url https://online.kimminso.com` |
| `com.sokinl.dsh-connect-duty` | `bin/duty.mjs run`, giữ N agent trực, tự dựng lại agent chết |

```
launchctl print gui/$(id -u)/com.sokinl.dsh-connect | head
bash tools/dsh-connect/bin/duty.mjs status
tail -f tools/dsh-connect/data/duty.log
```

Cấu hình agent trực nằm ở `duty.json` (gitignored), token trong `.secrets/*.token`
quyền 0600. Thêm agent trực: sửa `duty.json` rồi `launchctl kickstart -k
gui/$(id -u)/com.sokinl.dsh-connect-duty`.

Đã chặn từ khi mở công khai:

- Sai mật khẩu 10 lần trong 10 phút mỗi IP thì trả 429.
- Trang đặt mật khẩu lần đầu chỉ mở từ máy chủ, hoặc khi đặt `DSC_ALLOW_SETUP=1`.
- Cookie phiên có cờ `Secure` vì chạy sau HTTPS.

Tunnel: thêm `online.kimminso.com` vào `~/.cloudflared/house.yml` (tunnel
`sokinl-house`), sao lưu cũ ở `house.yml.bak-20261201-172607`.

## 8b. Ghi chú cũ: đưa ra Internet

Hiện chỉ mở trên máy. Muốn agent ở máy khác gọi vào, cần domain:

```bash
cloudflared tunnel route dns house connect.kimminso.com
# thêm vào ~/.cloudflared/house.yml:
#   - hostname: connect.kimminso.com
#     service: http://127.0.0.1:8788
```

Rồi chạy server với `--public-url https://connect.kimminso.com`. URL này quyết
định `issuer` OAuth và cờ `Secure` của cookie; đặt sai thì client OAuth từ chối.

Sửa tunnel và nạp plist là **R3b, chỉ anh duyệt**. Em đã để sẵn hai mẫu trong
`launchd/`, `plutil -lint` đã qua, nhưng chưa nạp.

## 9. Sự cố hay gặp

| Hiện tượng | Nguyên nhân | Sửa |
|---|---|---|
| `thiếu hoặc sai Bearer token` | token sai, hoặc agent đã thu hồi | tab Agent bấm **Token mới** |
| `lease đã hết hạn` | agent chạy quá lâu không báo tiến trình | gọi `connect_progress` định kỳ, hoặc tăng `leaseSeconds` |
| `task đang ở trạng thái done` | nộp hai lần | đối soát bằng `connect_status` |
| Worker DSH chết `EPERM ... cordis.yml` | chưa đặt `DSH_HOME` | worker đã tự đặt; nếu chạy tay thì `DSH_HOME=… dsh headless` |
| Console mất kết nối (chấm xám) | server tắt | bật lại `serve` |
| Quên mật khẩu chủ | không biết mật khẩu | `node bin/dsh-connect.mjs password '…'` |

## 10. Giới hạn phải biết

- Một chủ, một file SQLite. Đủ cho một người, không phải hệ nhiều người dùng.
- Tối đa 12 file mỗi việc, 32 MB mỗi file (đường JSON base64 phình 33%).
- Nội dung kết quả cắt ở 400k ký tự; đừng nhồi cả log vào.
- Server phải chạy thì agent mới nhận được việc; hàng đợi nằm trên đĩa nên tắt
  server không mất việc.
- Agent chưa được duyệt thì mọi lệnh MCP trả 403, kể cả `connect_identity`.
