# tools/llm/gateway.mjs — cổng LLM duy nhất

Mọi chỗ trong workspace gọi LLM qua đây, qua Command Code. Chỉ một model:
`deepseek/deepseek-v4.1-flash`. Không model khác, không đọc model từ biến môi trường.
## Dùng trong mã
```js
import { chat } from "./tools/llm/gateway.mjs";

const r = await chat({
  caller: "ten-noi-goi",           // bắt buộc, ghi vào sổ
  messages: [{ role: "user", content: "..." }],
  json: true,                      // response_format json_object
  maxTokens: 8000,                 // gửi đi luôn >= 6000
  timeoutMs: 60000,                // deadline TỔNG cho mọi lần thử
});
// r = { ok, text, status, ms, attempts, usage, error }
```

## Dùng từ shell / Python
```bash
node tools/llm/gateway.mjs --caller job-x --system "..." --user "câu hỏi" --json
echo "câu hỏi" | node tools/llm/gateway.mjs --caller job-x --user -
```
Thành công: in đúng text ra stdout, exit 0. Thất bại: lỗi ra stderr, exit 1.
Cờ khác: `--timeout-ms N`, `--max-tokens N`.

## Luật
- `timeoutMs` là ngân sách tổng, không phải mỗi lần thử; hết giờ thì dừng.
- Thử lại cùng model tối đa `attempts` (mặc định 3) khi content rỗng, lỗi mạng, hết giờ,
  HTTP 429, HTTP >= 500. HTTP 4xx khác dừng ngay.
- `model` truyền vào mà khác model chuẩn thì ném lỗi trước khi gọi mạng.
- Khoá: `CMD_API_KEY`, thiếu thì đọc dòng `CMD_API_KEY=` trong `.agents/state/cmdcode.env`.
  Không in, không ghi khoá ở bất kỳ đâu.
- Base URL: `CMD_BASE_URL` hoặc `https://api.commandcode.ai/provider/v1`.

## Sổ ghi
Mỗi lần `chat()` có gọi mạng ghi đúng 1 dòng JSON vào `LLM_USAGE_LOG` hoặc
`.agents/state/llm-usage.jsonl`: `at, caller, model, ok, status, ms, attempts, empty,
prompt_tokens, completion_tokens, reasoning_tokens, error`. Không ghi nội dung tin nhắn
hay câu trả lời. Ghi lỗi thì bỏ qua. Kiểm: `node --test tools/llm/gateway.test.mjs`.
