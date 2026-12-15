# Task: P25 + P23 phần House — House hiển thị trạng thái thật, bỏ beam:free

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=normal
approved_by=anh Long (P16 "Còn dùng, sửa cho ổn"; P23 "Bỏ FOSTA, chuyển về gateway"; P25 "Giữ, sửa hiển thị thật" — 24/11/2026)
approved_at=2026-11-24T22:25+07:00
resource=light
subagents=no
write_scope=sokinl-house/server/telegram.mjs
write_scope=sokinl-house/server/agents-state.mjs
write_scope=sokinl-house/server/workflow.mjs
write_scope=sokinl-house/server/local-llm.mjs
write_scope=sokinl-house/server/planner-runners.mjs
write_scope=sokinl-house/test/**
write_scope=.agents/runs/p25-house-hien-thi/**
qc=bash tools/night/checks/check-p23-p25.sh p25
-->

## Bối cảnh
House (`sokinl-house`) hiển thị trạng thái giả (lỗi P25) và còn gọi model `reflection/beam:free` đã bị Command Code chặn 403 (lỗi P23). Model đúng của xưởng: `deepseek/deepseek-v4.1-flash` qua Command Code. Quản lý sẽ khởi động lại House sau khi nghiệm thu (KHÔNG phải việc của task này).

## Việc
1. `telegram.mjs` lệnh /status: dòng `• Cổng: ${state.accounts?.available || 2}/4 sẵn sàng` là số giả. Đọc số thật nếu `state.accounts` có `available` và `total` là số; không có thì BỎ dòng đó (không in số mặc định).
2. `agents-state.mjs` nhãn `'Gemma 4 · Local'` → `'DeepSeek v4.1 Flash · Command Code'`; `model: 'reflection/beam:free'` → `'deepseek/deepseek-v4.1-flash'`.
3. `workflow.mjs` `engine: 'Gemini pool + Gemma 4 local'` → `'DSH + Command Code (deepseek-v4.1-flash)'`.
4. `local-llm.mjs` `DEFAULT_LOCAL_MODEL` → `'deepseek/deepseek-v4.1-flash'`; `planner-runners.mjs` mọi `reflection/beam:free` (args mặc định + comment) → `deepseek/deepseek-v4.1-flash`.
5. Sửa test trong `sokinl-house/test/` nếu đang kiểm chuỗi cũ. `node --test sokinl-house/test/` xanh, số test không giảm (hiện 185).
6. Không chạy/khởi động lại House, không gửi Telegram, không đụng launchd/tunnel.

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. KHÔNG đọc/sửa `tools/night/checks/**`. Không in khoá/token. RESULT.md có mục `Lệch spec`. RESULT.json ĐÚNG MẪU: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
