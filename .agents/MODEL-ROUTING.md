# MODEL-ROUTING — một model, một cầu giao việc

> Đối chiếu 26/11/2026. Mâu thuẫn thì `AGENTS.md` §0.1–0.2 thắng file này.
> Tóm tắt hiện hành về DSH thợ: `map/phong-ban/dsh-tho.md`.

## 1. Hiện hành

- Một model duy nhất: `deepseek/deepseek-v4.1-flash` qua Command Code. Không model khác, không chuỗi dự phòng.
- Mã gọi LLM đi qua `tools/llm/gateway.mjs`; cổng ghi sổ `.agents/state/llm-usage.jsonl` (token, không ghi khoá, không ghi nội dung tin nhắn).
- DSH headless chạy patch `.agents/config/dsh-headless-cc.yml`.
- Cầu giao việc duy nhất: `~/claude-bridge/run-task.sh <id>` (detached), rồi `~/claude-bridge/verify-task.sh <id>` kiểm lại độc lập.
- Việc chỉ gồm lệnh máy (render, ffmpeg, nối file, QC, verify) chạy script detached local, không đẩy qua LLM nào.

## 2. Vì sao model này

Số lấy từ `.agents/config/cc-routing.json`, không suy diễn thêm.

| Thuộc tính | Giá trị |
|---|---|
| Điểm Intelligence | 39.5 |
| Context | 1.000.000 token |
| Giá in / out ($/1M) | 0.15 / 0.60 |
| Cache read ($/1M) | 0.003 |
| Giá giờ cao điểm in/out/cache | 0.30 / 1.20 / 0.006 |
| Đầu vào | text + image (có vision) |

Cache read rẻ nhất trong bảng model, nên hợp việc đọc file dài, log dài, tóm tắt, audit.
Đánh đổi đã biết: điểm 39.5 thấp hơn các model đắt, nên task phải nhỏ và `qc=` phải đo được.

## 3. Bảng vai trò (role → model)

Mọi role trong `cc-routing.json` trỏ cùng một model. Sửa tuyến thì sửa file đó, không sửa tay profile DSH.

| role | Model | Dùng cho |
|---|---|---|
| `plan` | deepseek-v4.1-flash | bóc spec, kiến trúc, plan |
| `code` | deepseek-v4.1-flash | viết/sửa code, build |
| `code_hard` | deepseek-v4.1-flash | code khó, nhiều bước |
| `code_fast` | deepseek-v4.1-flash | sửa nhỏ, script một phát |
| `debug` | deepseek-v4.1-flash | lỗi khó, đọc log dài |
| `content` | deepseek-v4.1-flash | nháp tiếng Việt |
| `content_final` | deepseek-v4.1-flash | bản cuối |
| `review` | deepseek-v4.1-flash | QC độc lập |
| `summarize` | deepseek-v4.1-flash | tóm tắt file/log dài |
| `vision` | deepseek-v4.1-flash | đọc ảnh, screenshot, OCR, soi frame |
| `free` | deepseek-v4.1-flash | không còn đường 0đ, chạy chung model nền |

## 4. Ngân sách

- Gói GOAT $10/tháng, trần credit tới $100.
- Cap trong `cc-routing.json`: 5 giờ ≤ $20, tuần ≤ $50.
- Đo tiền thật bằng sổ `.agents/state/llm-usage.jsonl`; thấy chi phí leo nhanh thì báo quản lý, không tự đổi model.

## 5. Đã chết / không dùng (đối chiếu 26/11/2026)

- `.agents/bin/cc-task` — đã chết: không còn là cầu giao việc, thay bằng `run-task.sh`.
- `reflection/beam:free` — đã chết: Command Code chặn 403 từ 09/11, không còn đường 0đ.
- Gemini `gem-task` — đã gỡ 09/11 (403 ToS).
- Gemma / Ollama (worker local) — đã gỡ 31/10, máy không còn worker local.
- Google Flow `4318` / `gflow` — đã chết; chỉ gọi khi task cho phép rõ và qua cổng ngân sách.
- qoder — đã xoá 27/10, không dùng lại.

## 6. Nguồn sự thật cấu hình

- `.agents/config/cc-routing.json`: model, role, giá, cap, danh sách model DSH.
- Sửa xong chạy `bash .agents/bin/cc-dsh-sync` để đẩy model vào profile DSH.
- Thư mục `.agents/config/` chứa khoá: chỉ ghi đường dẫn, không đọc/in nội dung, không chép vào log hay RESULT.
- Kết quả một run: `.agents/runs/<id>/RESULT.md` (≤ 40 dòng) + `RESULT.json` theo `.agents/result.schema.json`.
