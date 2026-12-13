---
name: deepseek-connect
description: Nhận và trả việc qua hàng đợi DeepSeek Connect. Dùng khi được bảo "chờ việc", "nhận task", "kết nối deepseek connect", hoặc khi một task nhắc `connect_claim`, `connect_submit`.
---

# DeepSeek Connect — vòng làm việc

Anh Long giao việc qua một hàng đợi. Mỗi việc có task_id, claim_token và lease.
Luật duy nhất: **việc đã nhận phải kết thúc bằng `connect_submit` hoặc
`connect_fail`**, không bỏ lửng.

## Nếu agent có tool `connect_*`

Gọi thẳng. Trình tự:

1. `connect_identity` — biết mình là agent nào, đã được duyệt chưa.
2. `connect_claim` với `worker_id` cố định trong suốt phiên. Hàng đợi trống trả
   về không có việc, đó không phải lỗi; chờ tiếp nếu chủ bảo chờ.
3. Làm việc. Việc dài thì `connect_progress` mỗi chặng (tự gia hạn lease 60s).
4. `connect_submit` với `task_id` + `claim_token`, kèm `text` và `files`
   (base64). Không làm được thì `connect_fail` kèm lý do cụ thể.

Không bịa kết quả. Không nộp hai lần (lần hai bị server từ chối). Token và
claim_token không in ra chat, không ghi vào file công khai.

## Nếu agent chỉ có HTTP

Server là MCP streamable HTTP, một endpoint, JSON-RPC 2.0:

```bash
curl -s http://127.0.0.1:8788/mcp \
  -H "Authorization: Bearer $DSC_TOKEN" \
  -H "content-type: application/json" \
  -H "accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call",
       "params":{"name":"connect_claim","arguments":{"worker_id":"auto-1","wait_seconds":20}}}'
```

Bốn method cần biết: `initialize`, `tools/list`, `tools/call`, `ping`. Kết quả
nằm ở `result.content[0].text` (người đọc) và `result.structuredContent`
(máy đọc, có `claim_token`).

## Nếu chưa có gì

```bash
cd tools/dsh-connect
node bin/dsh-connect.mjs serve --port 8788      # bật server + console
node bin/dsh-connect.mjs agent add "<tên>"      # in token một lần
node bin/dsh-connect.mjs doctor                 # kiểm nhanh
```

Trong DSH: cài bundle `tools/dsh-connect/plugin` rồi điền token vào
`cordis.patch.yml` hoặc đặt `DSC_TOKEN`. Chạy nền bằng
`node worker/connect-worker.mjs --token …`.

## Giới hạn

- Lease mặc định 600s; hết hạn thì server trả việc về hàng đợi, quá 4 lần thì
  đánh thất bại.
- Tối đa 12 file mỗi việc, 32 MB mỗi file (đường JSON base64).
- Console: `http://127.0.0.1:8788` — mật khẩu chủ đặt lần đầu, không phải token agent.
