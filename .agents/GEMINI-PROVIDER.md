# GEMINI-PROVIDER — Gemini/Antigravity free → provider cho DSH

Trạng thái: ✅ chạy được end-to-end (2026-10-27). Đã kiểm chứng bằng DSH headless:
`dsh --profile headless --patch … "Reply PONG"` → trả `PONG`, request đi qua proxy nội bộ →
`daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent`.

## 1. Kiến trúc

```
DSH (plugin llm-pi-ai, route "gemini-free", api=openai-completions)
  │  http://127.0.0.1:9788/v1/chat/completions   (Bearer ADMIN_API_KEY)
  ▼
antigravity-oauth-proxy  (npm: antigravity-oauth-proxy@1.2.1, binary Go, cài global)
  │  OAuth access token (refresh tự động trước khi hết hạn 5 phút)
  ▼
https://daily-cloudcode-pa.googleapis.com/v1internal:*   (tài khoản Antigravity free)
```

- **Proxy** giữ sống bằng LaunchAgent `sh.dsh.gemini-provider` (tự chạy khi login, KeepAlive).
- **Creds** đọc từ keychain slot của `agy` (`service=gemini`, `account=antigravity`),
  ghi ra `~/.config/antigravity-oauth-proxy/oauth_creds.json` (600). Proxy tự refresh token.
- **DSH route** nằm ở `~/.dsh/profiles/desktop/cordis.patch.yml` (và `web/…` cho instance
  `dsh web`): provider id `gemini-free`, 5 model.
- Hỗ trợ **tool calling + streaming SSE** (OpenAI format) — DSH agent dùng tools bình thường.
- Ảnh (vision) qua route này **không** bật (proxy chỉ nhận text). Reasoning dùng model id
  (`…-high/medium/low`), không dùng `reasoningEffort`.

## 2. Lệnh quản trị (`.agents/bin/gemini-provider`)

```bash
.agents/bin/gemini-provider status      # launchd + HTTP /v1/models
.agents/bin/gemini-provider test        # gọi thử 1 completion (≈4s)
.agents/bin/gemini-provider restart     # sync creds từ keychain + khởi động lại proxy
.agents/bin/gemini-provider setup       # chỉ đồng bộ creds keychain -> file creds
.agents/bin/gemini-provider setup --account longkin93@gmail.com   # dùng account file khác
.agents/bin/gemini-provider install     # cài/refresh LaunchAgent
.agents/bin/gemini-provider show        # in baseURL + API key + YAML route để dán vào DSH
.agents/bin/gemini-provider logs        # log proxy (~/Library/Logs/dsh-gemini-provider/)
```

Lưu ý TCC: LaunchAgent **không đọc được file trong `~/Documents`** (macOS chặn tiến trình nền),
nên runner + env của launchd nằm ở `~/Library/Application Support/dsh-gemini-provider/`,
log ở `~/Library/Logs/dsh-gemini-provider/`. Đừng chuyển 2 chỗ này vào Documents.

## 3. Dùng trong DSH

1. Mở DSH → model picker: provider **Gemini Free (Antigravity)**, các model:
   - `gemini-3.8-flash-high` / `medium` / `low` (mặc định nên dùng `high`)
   - `gemini-3-flash`, `gemini-2.5-pro`
2. Config đã ghi sẵn trong profile patch; nếu app chưa thấy provider → **mở lại DSH 1 lần**
   (HMR của shell desktop không phải lúc nào cũng áp lại patch).
3. **Mặc định hiện tại (2026-10-27 16:22)**: `agent-default-model` = `gemini-free` /
   `gemini-3.8-flash-high` trong `~/.dsh/profiles/desktop/cordis.patch.yml` (đã bỏ
   `reasoningEffort` vì model khai báo `reasoningEfforts: false`). Nếu proxy chết và muốn
   quay lại DeepSeek, sửa entry đó thành:
   ```yaml
   provider: deepseek-account
   model: deepseek-flash
   reasoningEffort: max
   ```
   rồi mở lại DSH. (Chat mới mới nhận mặc định; phiên đang mở giữ model cũ.)
4. Kiểm tra proxy trước khi dùng: `.agents/bin/gemini-provider status`.

## 4. Đa tài khoản (chưa bật)

Mỗi account cần 1 proxy + 1 port + 1 route riêng, ví dụ:
`PROXY_PORT=9789 .agents/bin/gemini-provider setup --account longkin93@gmail.com` rồi chạy
instance thứ hai với `PROXY_PORT=9789`, thêm route `gemini-free-2` baseURL `…:9789/v1`.
Hiện chỉ account trong keychain slot (`long.luongthanhvan@gmail.com`).

## 5. Lỗi thường gặp

| Triệu chứng | Cách xử lý |
|---|---|
| DSH báo lỗi kết nối provider | `gemini-provider status`; chết → `gemini-provider restart` |
| 401 `invalid_grant` / token bị thu hồi | Đăng nhập lại `agy` (hoặc `gemini-account add`) → `gemini-provider restart` |
| `launchctl` exit 78 | Kiểm tra log; nguyên nhân thường gặp: path log nằm trong Documents (TCC) |
| Route không hiện trong DSH | Mở lại DSH; kiểm tra YAML hợp lệ: `/usr/bin/ruby -ryaml -e 'YAML.load_file(...)'` |
| Muốn tắt hẳn | `gemini-provider uninstall` (giữ creds), hoặc bỏ block `gemini-free` khỏi patch |

## 6. Bảo mật & caveat

- `ADMIN_API_KEY` + OAuth token là secret cục bộ: file 600, không commit, không chia sẻ.
  Route DSH nhúng key trực tiếp trong patch (thay vì credential store) — chấp nhận được vì
  chỉ bind `127.0.0.1`.
- Proxy là dự án mã nguồn mở bên thứ ba (`dvcrn/antigravity-oauth-proxy`, MIT), dùng
  API nội bộ của Antigravity **không chính thức** — Google có thể đổi API/khoá bất kỳ lúc nào;
  quota free tier tính theo tài khoản Antigravity (G1 credits). Dùng cho việc cá nhân.
- Proxy chết vẫn không ảnh hưởng DeepSeek models (route chỉ lỗi khi được chọn).
