# Task: cổng Fable — chỉ 4 mã việc, cộng mức chi xấu nhất trước khi gọi, refusal thì chuyển anh (P2.3b plan sokinl-tu-chay)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=R1
approved_by=anh
resource=normal
depends_on=p20-fable-so-chi-2711
subagents=no
constitution=
approved_at=2026-11-26T23:00+07:00
muc_tieu_cha=M2412-NIGHT10
map_note=map/phong-ban/chi-huy.md
write_scope=tools/llm/fable-gate.mjs
write_scope=tools/llm/fable-gate.test.mjs
write_scope=tools/brain/package.json
write_scope=map/phong-ban/chi-huy.md
write_scope=.agents/runs/p23b-fable-gate-2711/**
qc=node tools/studio-ci/checks/check-fable-gate.mjs
qc=env -u ANTHROPIC_API_KEY SOKINL_SECRETS_FILE=/tmp/khong-co-khoa-p23b.env ANTHROPIC_BASE_URL=http://127.0.0.1:9 node --test tools/llm/fable-gate.test.mjs
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
`tools/llm/fable-gate.mjs` là **cửa duy nhất** được gọi `claude-fable-5-2` (ngoại lệ luật một model, plan §3 đã được anh duyệt). Cổng chỉ nhận 4 mã việc, cộng mức chi xấu nhất qua `canSpend` trước khi gọi, không tự thử lại, trả lời bằng structured output; `refusal` hoặc `max_tokens` thì trả "chuyển anh".

## Cấm (đọc trước)
- **Không gọi API thật, không đọc khoá thật** (`~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`). Mọi test dùng **client giả** và **sổ chi giả** truyền vào. Không chạy `npm install` (sandbox có thể chặn; code phải chạy được khi chưa cài SDK).
- Không sửa `tools/studio-ci/checks/**`, `tools/night/checks/**` (bộ kiểm có khoá).
- Không ghi `.agents/state/fable-spend.jsonl` thật, không tạo/sửa `tools/brain/fable-budget.mjs` (của task `p20-fable-so-chi-2711`).

## Tham số API (đã tra skill `claude-api`, bản cache 03/11/2026)
- Model `claude-fable-5-2`, giá 8$/MTok vào, 40$/MTok ra, đọc cache 0,20$/MTok, ghi cache (5 phút) 1,25 × giá vào = 10$/MTok.
- Fable luôn bật thinking: **không gửi `thinking`** (gửi `disabled` hay `budget_tokens` là 400). Không gửi `temperature`/`top_p`/`top_k` (400). Không prefill.
- Độ sâu: `output_config: { effort: "low"|"medium"|... }`. Structured output: `output_config: { format: { type: "json_schema", schema } }` (schema mọi object phải có `additionalProperties: false`; không hỗ trợ `minimum`/`maxLength`...).
- `stop_reason: "refusal"` → có `stop_details.category`; `max_tokens` → JSON có thể cụt. Luôn xét `stop_reason` trước khi đọc `content`. Khối `thinking` (rỗng) có thể đứng trước khối `text`.
- **Không bật `fallbacks`** (server-side fallback sang model khác): plan bắt `refusal → chuyển anh`, model cố định, và giá model dự phòng làm sai phép tính trần.
- Không tự thử lại: client tạo bằng `new Anthropic({ apiKey, maxRetries: 0 })` (SDK mặc định thử lại 2 lần).
- Gọi `client.messages.create(...)` (không stream; max 16k token vẫn dưới ngưỡng timeout 10 phút của SDK).

## Hợp đồng `tools/llm/fable-gate.mjs` (ESM)
- Import tĩnh chỉ `node:*` và `../lib/secrets.mjs`. **SDK và `tools/brain/fable-budget.mjs` chỉ import lười** (bên trong hàm, khi không được inject). SDK resolve từ `tools/brain` bằng `createRequire(<WS>/tools/brain/package.json).resolve('@anthropic-ai/sdk')` rồi `import(pathToFileURL(...))`, lấy `mod.default ?? mod.Anthropic`.
- `export const MODEL = 'claude-fable-5-2'` — ghi cứng, **không** đọc từ biến môi trường hay file.
- `export const VIEC` (đóng băng, `Object.freeze`): `duyet-dang` {max_tokens 10000, effort medium} · `ke-hoach-tuan` {12000, medium} · `leo-thang` {5000, low} · `kiem-toan-thang` {16000, medium}.
- `export const GIA` = `{input: 8, output: 40, cache_read: 0.2, cache_write: 10}` (USD/MTok). Nếu `tools/brain/fable.json` (task p20, khoá `gia.input`, `gia.output`) có giá cao hơn thì dùng giá cao hơn (lấy max, không bao giờ thấp hơn hằng số); file thiếu/hỏng thì dùng hằng số.
- `export function mucXauNhat({ viec, system, prompt, schema })` = `(byte_vào × GIA.input + max_tokens(viec) × GIA.output) / 1e6`, với `byte_vào = Buffer.byteLength(system) + Buffer.byteLength(prompt) + Buffer.byteLength(JSON.stringify(schema))` (1 token ≤ 1 byte, nên đây là cận trên chặt).
- `export async function goiFable({ viec, quy = 'van_hanh', duPhong = false, system = '', prompt, schema, client, budget })` → **không bao giờ ném lỗi**, luôn trả object `trang_thai` ∈ `ok | chan | chuyen-anh | loi`. Thứ tự kiểm bắt buộc:
  1. `viec` không phải chuỗi hoặc `!Object.hasOwn(VIEC, viec)` → `{trang_thai:'chan', ly_do:'viec-khong-hop-le'}` (không đụng client, không đụng sổ).
  2. `quy` ∉ `van_hanh|du_phong` → `chan` `quy-khong-hop-le`. `quy === 'du_phong'` mà `duPhong !== true` → `chan` `du-phong-can-co`.
  3. `schema` không phải object → `chan` `thieu-schema`.
  4. `budget` không truyền → import lười `tools/brain/fable-budget.mjs` (task p20: có `canSpend(usd, {quy, viec})` trả `{ok, ly_do, …}` và `appendSpend(entry, {ledgerFile})`). Hàm ghi sổ = `budget.recordSpend` nếu có, không thì `budget.appendSpend` (gọi kèm `{ ledgerFile: <WS>/.agents/state/fable-spend.jsonl }`). Không có module / không có `canSpend` → `chan` `khong-co-so-chi`; không có hàm ghi sổ nào → `chan` `khong-ghi-duoc-so` (không ghi được sổ thì không gọi).
  5. `xau = mucXauNhat(...)`; `await budget.canSpend(xau, { quy, viec })`; kết quả không phải `true` hoặc `{ok:true}` (hoặc ném lỗi) → `chan` `vuot-tran` kèm `xau_nhat_usd`. Trần ngày 1,5$, ngưỡng 80%, trần leo thang 10 lần/tháng nằm trong `canSpend` (task p20), cổng chỉ truyền `viec` + `quy`.
  6. `client` không truyền → import lười SDK (không có → `loi` `thieu-sdk`), đọc `getSecret('ANTHROPIC_API_KEY')` (không có/không đọc được → `loi` `thieu-khoa`, không in gì về khoá), tạo client `maxRetries: 0`. **Có `client` thì không đọc khoá.**
  7. Gọi đúng **một lần**: `client.messages.create({ model: MODEL, max_tokens, system, output_config: { effort, format: { type: 'json_schema', schema } }, messages: [{ role: 'user', content: prompt }] })`. Không thêm khoá nào khác (`thinking`, `temperature`, `fallbacks`, `betas`, `stream`...). Ném lỗi → `{trang_thai:'loi', ly_do:'api-loi', ma: e.status ?? null}` (không kèm message thô), không thử lại.
  8. Có phản hồi → tính `usd` từ `usage` (input, output, cache_read, cache_creation theo `GIA`), **luôn** `await` hàm ghi sổ với `{ at, viec, quy, model: MODEL, usd, input_tokens, output_tokens, stop_reason }` (kể cả refusal/max_tokens, vì đã tính tiền). Ghi sổ ném lỗi → vẫn trả kết quả, thêm `canh_bao: 'khong-ghi-duoc-so-sau-goi'` và in 1 dòng stderr.
  9. `stop_reason === 'refusal'` → `chuyen-anh` `refusal` (+ `category`); `max_tokens` → `chuyen-anh` `max-tokens`; khác `end_turn` → `chuyen-anh` `stop-<x>`; `end_turn` → `JSON.parse` khối `text` đầu tiên → `{trang_thai:'ok', ket_qua, usd}`; parse hỏng → `chuyen-anh` `json-hong`.
- Cache: chưa gắn `cache_control` (plan: chỉ gắn khi một cửa sổ có ≥2 lần gọi; để bước sau).
- **CLI** `node tools/llm/fable-gate.mjs --viec <mã> [--quy van_hanh|du_phong] [--du-phong] --prompt-file <f> --schema-file <f> [--system-file <f>]` → in **một dòng JSON** kết quả; exit `ok`=0, `chuyen-anh`=3, `chan`=4, `loi`=1. Không in stack trace, không in khoá.

## `tools/brain/package.json`
`{"name":"sokinl-brain","private":true,"type":"module","dependencies":{"@anthropic-ai/sdk":"1.14.0"}}` — version chính xác, không `^`/`~`. Không chạy `npm install`, không tạo `package-lock.json`.

## Việc khác
1. `tools/llm/fable-gate.test.mjs` (`node:test`): đủ các nhánh 1–9 bằng client giả + budget giả (ghi lại lời gọi); **case gọi mã không hợp lệ → bị chặn, client không được gọi**; case vượt trần → client không được gọi; case refusal → `chuyen-anh`; case lỗi API → gọi đúng 1 lần. Test không bao giờ gọi `goiFable` thiếu `client` trên cây thật (case `thieu-sdk` thì chép file sang thư mục tạm không có `node_modules`).
2. `map/phong-ban/chi-huy.md`: thêm 2–4 dòng: Fable chỉ qua `tools/llm/fable-gate.mjs`, 4 mã việc, trần trước khi gọi, refusal/max_tokens → anh; sửa `cap_nhat`.

## Acceptance (đo được)
- [ ] `node tools/studio-ci/checks/check-fable-gate.mjs` → `KẾT LUẬN: PASS`
- [ ] `node --test tools/llm/fable-gate.test.mjs` xanh (chạy với khoá giả/cổng chết như dòng `qc=`)
- [ ] `python3 tools/map-lint.py map` xanh
- [ ] Không đụng file ngoài `write_scope`; không gọi mạng; không đọc khoá thật
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ mục nào, vì sao; không sửa bộ kiểm.
- Cần khoá thật hoặc mạng mới làm được → dừng, blocked.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
