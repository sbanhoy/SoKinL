# Task: Cổng LLM chung `tools/llm/gateway.mjs` (Đợt 1.1, phần A: tạo cổng, CHƯA chuyển nơi gọi)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=25
risk=normal
approved_by=anh Long ("Duyệt, làm Đợt 1" — 14/11/2026, kiến trúc .agents/proposals/2026-11-14-v2/ARCHITECTURE.md §2)
approved_at=2026-11-14T00:50+07:00
resource=light
subagents=no
write_scope=tools/llm/**
write_scope=.agents/runs/c15-gateway/**
qc=node --check tools/llm/gateway.mjs
qc=node tools/studio-ci/checks/check-gateway.mjs
qc=node --test tools/llm/gateway.test.mjs
qc=node tools/studio-ci/checks/check-gateway.mjs --live
-->

## Mục tiêu
Một module duy nhất để mọi chỗ trong hệ thống gọi LLM qua Command Code. Luật anh Long: chỉ `deepseek/deepseek-v4.1-flash`. Lỗi đã đo: DS tính phần suy nghĩ vào `max_tokens` (1200–1600 → rỗng), hạn giờ 6 s thì cắt. Đọc mẫu đã chạy đúng: `tools/review-llm.mjs`, `sokinl-ai/app/route-llm.mjs` (`callRouteModel`).

## API bắt buộc (bộ kiểm `check-gateway.mjs` của Claude kiểm đúng các điểm này)
```js
export const MODEL = "deepseek/deepseek-v4.1-flash";
export async function chat({ caller, messages, json = false, maxTokens = 8000, timeoutMs = 60000, temperature = 0.2, attempts = 3, model })
// -> { ok, text, status, ms, attempts, usage, error }
```
- `caller` (chuỗi, bắt buộc) ghi vào sổ. `model` có truyền mà khác `MODEL` → **ném lỗi trước khi gọi mạng**. Không đọc model từ biến môi trường.
- `max_tokens` gửi đi = `Math.max(6000, maxTokens)`. `json: true` → `response_format: {type:"json_object"}`.
- Base URL: `process.env.CMD_BASE_URL || "https://api.commandcode.ai/provider/v1"`, gọi `${base}/chat/completions`. Khoá: `process.env.CMD_API_KEY`, không có thì đọc dòng `CMD_API_KEY=` trong `.agents/state/cmdcode.env` (đường dẫn tính từ vị trí file, như `review-llm.mjs`). Header `Authorization: Bearer <khoá>`.
- Thử lại CÙNG model tối đa `attempts` lần khi: `content` rỗng, lỗi mạng, hết giờ, HTTP 429, HTTP ≥ 500. HTTP 4xx khác → dừng ngay. **`timeoutMs` là tổng ngân sách cho mọi lần thử** (deadline), không phải mỗi lần.
- `content` là mảng thì nối các phần `text`.
- **Sổ ghi:** mỗi lần `chat()` (sau khi đã gọi mạng) ghi đúng 1 dòng JSON vào `process.env.LLM_USAGE_LOG || <WS>/.agents/state/llm-usage.jsonl`, tạo thư mục nếu thiếu: `{at, caller, model, ok, status, ms, attempts, empty, prompt_tokens, completion_tokens, reasoning_tokens, error}` (token lấy từ `usage`, `reasoning_tokens` từ `usage.completion_tokens_details.reasoning_tokens`; thiếu thì `null`). **KHÔNG ghi khoá, KHÔNG ghi nội dung tin nhắn hay câu trả lời.** Ghi sổ lỗi thì bỏ qua, không làm hỏng lời gọi.
- **CLI** (để Python/shell dùng): `node tools/llm/gateway.mjs --caller <tên> --system "<...>" --user "<...>" [--json] [--timeout-ms N] [--max-tokens N]`; đọc `--user -` từ stdin; thành công in đúng `text` ra stdout, exit 0; thất bại in lỗi ra stderr, exit 1.
- `tools/llm/gateway.test.mjs` (node --test, máy chủ giả): ít nhất 6 ca. `tools/llm/README.md` ≤ 40 dòng: cách dùng, luật, sổ ghi.

## Cấm
- Chỉ ghi trong `write_scope`. KHÔNG sửa nơi gọi nào khác (đó là task sau). Không sửa `tools/studio-ci/**`. Không thêm thư viện. Không in/ghi khoá. Gọi LLM thật ≤ 6 lần.

## Acceptance
- [ ] 4 lệnh `qc=` pass. RESULT.md ≤ 40 dòng.
