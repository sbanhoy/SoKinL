# DSH File Bridge (MCP) — 2026-10-30

Mục đích: cho chat Gemini (kể cả chat mới tạo từ điện thoại) đọc/ghi file + chạy lệnh trong
workspace, **không bị sandbox theo-chat của app chặn**.

## Thành phần
- `server.py` — MCP stdio server (Python 3 stdlib, không cần cài gì). Tools:
  `fs_read`, `fs_list`, `fs_write`, `run_command`. Chỉ cho phép đường dẫn trong workspace +
  `~/dsh-bus`. Log: `.agents/state/mcp-dsh-bridge.log`.
- `~/.dsh-mcp/server.py` — shim không dấu cách (app Gemini tách command theo space).
- `register.py` — đăng ký/gỡ server trong CoreData store của app
  (`custom-local-mcp-servers.store`). Tạo backup vào `.agents/state/mcp-backup-<ts>/`.

## Lệnh
```bash
# test tay (không cần app)
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | /usr/bin/python3 ~/.dsh-mcp/server.py

# đăng ký (TẮT app Gemini trước)
osascript -e 'quit app "Gemini"'; sleep 4
/usr/bin/python3 .agents/mcp/dsh-bridge/register.py
open -a Gemini

# gỡ
osascript -e 'quit app "Gemini"'; sleep 4
/usr/bin/python3 .agents/mcp/dsh-bridge/register.py --unregister
```

## Trạng thái
- 2026-10-30 11:29 — đã đăng ký row `dsh-file-bridge-1030`, bật default
  `user1_mcpTool_dsh-file-bridge-1030_enabled=1`. App **chưa spawn** server khi chưa có chat
  dùng MCP (nghi spawn lazy) → cần test trong 1 chat thật.
- Nếu một chat gọi được `fs_read` thì server chạy ngoài sandbox chat; đọc file workspace OK.

## DỪNG nhánh này — 2026-10-30 11:45 (lệnh anh Long)
- Kết luận: app Gemini chạy **MCP server trong chính sandbox theo-chat** (`/usr/bin/sandbox-exec`
  + profile dựng từ danh sách thư mục đã gắn của chat). Chat không gắn thư mục → profile rỗng →
  `binary: nil` → không spawn. Vậy MCP **không** là đường vòng qua sandbox.
- Đã **gỡ row** `dsh-file-bridge-1030` khỏi CoreData + xoá flag `user1_mcpTool_…_enabled`,
  xoá `~/.dsh-mcp/server.py` (shim) và `~/dsh-bus`. Code ở đây giữ làm tài liệu, **không kích hoạt**.
- Muốn thử lại sau: `osascript -e 'quit app "Gemini"'` → `register.py` → `open -a Gemini`
  (nhớ tạo lại shim `~/.dsh-mcp/server.py`).
- Cách làm việc chốt: **1 chat cố định** = làn file (phải bấm `+` gắn `Content Creater` trên Mac 1 lần/chat).
