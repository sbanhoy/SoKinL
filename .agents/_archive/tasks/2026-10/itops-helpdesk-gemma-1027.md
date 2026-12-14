# Task: Bật IT Helpdesk local bằng Gemma 4 E4B (Ollama) cho it-ops agent

<!-- meta
mode=accept-edits
model=gemini-3.8-flash-high
effort=high
timeout_min=35
risk=normal
approved_by=lead
approved_at=2026-10-27T12:02+07:00
resource=normal
subagents=no
depends_on=
write_scope=tools/itops/**
write_scope=.agents/roles/it-ops/**
write_scope=.agents/state/itops-*
write_scope=.agents/tasks/itops-*.md
qc=test -f tools/itops/ask.sh
qc=bash -n tools/itops/ask.sh
qc=grep -q "11434" tools/itops/ask.sh
qc=grep -q "gemma4:e4b-it-qat" tools/itops/ask.sh
qc=bash tools/itops/ask.sh --dry-run | grep -qi "IT Helpdesk"
-->

## Mục tiêu
Role `it-ops` đã có spec (`.agents/roles/it-ops/ROLE.md`) và script health/audit/backup, nhưng **chưa có cửa vào IT Helpdesk** và **chưa dùng model local Gemma 4 E4B đã cài** (`ollama list` có `gemma4:e4b-it-qat` 6.1GB; service Ollama đang chạy ở `127.0.0.1:11434`; chưa có code nào gọi). Task này tạo CLI helpdesk gọi model local để trả lời câu hỏi IT bằng tiếng Việt, có audit trail.

## Input
- `.agents/roles/it-ops/ROLE.md` — mục "1. IT Helpdesk" (vai trò, điều cấm) và `.agents/roles/it-ops/source-IThelpdesk.md`.
- `tools/itops/health.mjs`, `audit.mjs` (hash-chain log `.agents/state/itops-audit.log`), `test-itops.sh`.
- Ollama: `gemma4:e4b-it-qat`, API `POST http://127.0.0.1:11434/api/chat`.

## Việc phải làm
1. Tạo `tools/itops/ask.sh` (bash, có thể gọi node script phụ nếu cần):
   - Cú pháp: `bash tools/itops/ask.sh "<câu hỏi>"`; cũng nhận câu hỏi từ stdin nếu thiếu argv.
   - `--dry-run`: chỉ in system prompt + câu hỏi đã gom, KHÔNG gọi model, exit 0.
   - Gom context gọn: chạy `node tools/itops/health.mjs` (nếu >3s thì timeout bỏ qua) lấy ~10 dòng trạng thái quan trọng; KHÔNG đọc log thô, KHÔNG in secret/token.
   - Gọi Ollama `/api/chat` model `gemma4:e4b-it-qat`, `stream:false`, `options:{num_ctx:8192}`, `keep_alive:"30s"`, timeout 120s (curl `--max-time`).
   - System prompt lấy từ mục IT Helpdesk của ROLE.md: tiếng Việt, ngắn ≤15 dòng, không bịa số liệu, không lộ secret, không đề xuất tự tạo task; nếu không biết → nói rõ và chỉ lệnh kiểm tra (`node tools/itops/health.mjs`).
   - In câu trả lời ra stdout; nếu Ollama lỗi → in cảnh báo ngắn + exit 1.
   - Ghi audit: dùng `node tools/itops/audit.mjs <action> <result> <evidence>` nếu có CLI phù hợp (xem cách audit.mjs được gọi trong test-itops.sh); action `ASK_HELPDESK`, evidence = câu hỏi rút gọn ≤80 ký tự + thời gian; KHÔNG ghi nội dung trả lời đầy đủ.
2. Cập nhật `.agents/roles/it-ops/ROLE.md` mục IT Helpdesk: thêm 3 dòng "Cách gọi: `bash tools/itops/ask.sh "<câu hỏi>"`" + model local + lưu ý không bật lại chat CEO.
3. Test thật (không chỉ dry-run): `bash tools/itops/ask.sh "Studio có đang chạy không?"` phải trả lời tiếng Việt có nhắc trạng thái cổng 4317/4318 lấy từ health; đo thời gian; sau ~40s chạy `ollama ps` xác nhận model đã unload.
4. KHÔNG sửa: chat house/DSH bridge (`sokinl-house/server/**`), không bật lại gemma4 cho web/Telegram chat, không tự sinh draft task.

## Acceptance
- 5 qc trong meta PASS.
- `ask.sh` chạy thật trả lời ≤15 dòng tiếng Việt, có dữ liệu từ health.mjs, không lộ token.
- Sau 40s `ollama ps` không còn model loaded (máy không nóng khi idle).
- RESULT ≤40 dòng: file tạo, lệnh test + output tóm tắt, thời gian 1 lần hỏi, audit index mới.
