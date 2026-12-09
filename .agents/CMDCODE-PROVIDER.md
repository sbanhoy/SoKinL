# CMDCODE-PROVIDER — Command Code Provider API → provider cho DSH

Trạng thái: ✅ **HOẠT ĐỘNG** (2026-10-30, đã mua **GOAT $10/mo** = up to $100 credit).
- Verify live: `cmd` CLI 1.88.2 đăng nhập `longkin939fex`; API trả 200 cho cả `beam:free` (0 credit)
  và model trả tiền; provider đã set **mặc định cho DSH** = `commandcode / deepseek/deepseek-v4.1-flash`
  (cả profile desktop + web, YAML đã validate).
- Trước 30/10: key đã nạp nhưng account 0 credit → mọi request 400 `insufficient credits`
  (chặn ở tầng billing, kể cả model free). Nay đã hết.

**Bộ công cụ (dùng cái này, đừng tự sửa profile tay):**

| Lệnh | Việc |
|---|---|
| `.agents/bin/cc-dsh-sync` | đẩy model trong `.agents/config/cc-routing.json` vào 2 profile DSH + set default (idempotent, có backup) |
| `.agents/bin/cc-task run <task.md>` | giao task cho worker `cmd` headless, route model theo `role=`/`model=`, tự chạy `qc=`, log tiền |
| `.agents/bin/cc-task models / status / cost` | bảng model · run gần nhất + tiền hôm nay · tiền theo ngày |
| `.agents/bin/cmdcode on <model>` / `off` | đổi nhanh model mặc định DSH |
| `.agents/MODEL-ROUTING.md` | **bảng giao việc: role → model** (đọc trước khi giao việc) |

- Tiền: `.agents/state/cc-usage.csv`; cap GOAT 5h $20 / tuần $50 / tháng $100.
- Peak DeepSeek (T2–T6 08–11h & 13–17h VN) ×2 giá → việc lớn đẩy ra ngoài khung.
- Closed model (claude/gpt) có allowance riêng rất nhỏ → chỉ dùng cho plan/review/ca khó.

## 1. Plan nào dùng được API

| Plan | Giá | Usage kèm theo | Có API? |
|---|---|---|---|
| Go | $1/mo | $10 | ❌ (không API) |
| GOAT | $10/mo | up to $100 | ✅ open models + vài closed |
| Pro | $20/mo | up to $110 | ✅ open + premium |
| Provider | $15/mo + $1.01 | pay-as-you-go, at cost | ✅ (tier cho API traffic) |
| Max 10×/20× | $100/$200 | $150/$300 | ✅ |

- Rate = **at cost**, không markup; mọi deal áp tự động (deepseek-v4.1-flash, glm-5.3-flash boost usage; minimax-m3 ×2).
- **3 model free**: `reflection/beam:free` (không giới hạn request, 0 credit), `poolside/laguna-s-2.1-free` (0 credit), `stealth/glyph-cluster:free` (100 req/ngày) — "while capacity lasts".
- Credit roll over, không hết hạn. Rolling window 5h/tuần chỉ chặn credit *included* của plan, không chặn credit top-up.
- Cùng 1 key chạy cả `cmd` (CLI Command Code) lẫn API này.

## 2. Kiến trúc

```
DSH (plugin llm-pi-ai)
 ├─ provider commandcode        api=openai-completions  baseURL=https://api.commandcode.ai/provider/v1
 └─ provider commandcode-claude api=anthropic-messages   baseURL=…/provider/v1  (Claude chỉ trả lời /messages)
        │  Authorization: Bearer <CMD_API_KEY>
        ▼
   api.commandcode.ai/provider/v1/{chat/completions|responses|messages|models}
```

- 2 route ghi trong `~/.dsh/profiles/desktop/cordis.patch.yml` **và** `~/.dsh/profiles/web/cordis.patch.yml`.
- Model khai báo: deepseek-v4.1-flash, deepseek-v4-flash, glm-5.3-flash, Kimi-K3, MiniMax-M3, gemini-3.8-flash, Qwen3.8-Flash, beam:free, laguna-s-2.1-free, glyph-cluster:free + (claude) sonnet-5-5, haiku-5-5.
- `maxTokens: 65536` (nâng 25/11/2026, P07: Command Code nhận max_tokens 65536 và 131072 khi thử; trước là 16384 làm DSH chết giữa chừng).
- Danh sách 94 model live: `curl -s https://api.commandcode.ai/provider/v1/models` (public, không cần key) hoặc `cmdcode models <filter>`.

## 3. Cài (1 lần, sau khi mua plan + lấy key)

```bash
cd "/Users/luongthanhvanlong/Documents/VScode/Content Creater"
.agents/bin/cmdcode set-key <CMD_API_KEY>   # ghi .agents/state/cmdcode.env (600) + thay vào 2 profile
.agents/bin/cmdcode test                    # gọi thật 1 request qua beam:free, in HTTP code
.agents/bin/cmdcode on deepseek/deepseek-v4.1-flash   # đặt DSH mặc định = CC
# mở lại DSH 1 lần để provider hiện trong model picker
```

## 4. Xoay tua (DSH không có auto-failover)

`agent-default-model` chỉ có `provider/model/reasoningEffort` — không có fallback/rotation tự động.
Cách đổi:

```bash
.agents/bin/cmdcode on <model-id>     # đổi model mặc định (vd: reflection/beam:free = 0 credit)
.agents/bin/cmdcode off               # về deepseek-account/deepseek-flash
.agents/bin/cmdcode status            # đang mặc định model nào, key đã có chưa
```

- Trong 1 phiên chat: dùng **model picker** của DSH, không cần restart.
- Đổi default trong patch → **mở lại DSH**.
- Muốn giảm tiền hơn nữa: việc nặng vẫn giao worker free (`.agents/bin/gem-task`, `command-code -p -m reflection/beam:free`) theo `AGENTS.md §0`; CC chỉ thay model của chính DSH.

## 5. Lưu ý

- `headers.Authorization` là pattern đang dùng, giống route `gemini-free` trong cùng file → key nằm plaintext trong profile (đã 600). Muốn bảo mật hơn thì chuyển sang `apiKeyEnv` + credential store của DSH.
- Free model "while capacity lasts" — có thể biến mất; đừng để workflow phụ thuộc.
- 401 = key sai/chưa mua plan có API · 404 = model id sai · 429 = chạm rolling window (chờ cửa sổ hoặc top-up).
- Số tiền đang đốt & cách cắt: xem `.agents/state/DSH-COST-1027.md` (nguyên nhân chính là DSH đọc log/polling, không phải worker).
