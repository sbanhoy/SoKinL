# Task: ci-llm-direct-chat-agent — chat-agent gọi LLM qua tools/llm/gateway.mjs

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=anh-long
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-09T10:30+07:00
map_note=khong-doi: chuyển 1 file sang cổng LLM sẵn có
muc_tieu_cha=M-NEN
write_scope=tools/llm/gateway.mjs
write_scope=tools/llm/gateway.test.mjs
write_scope=tools/dsh-connect/worker/chat-agent.mjs

qc=node --check tools/dsh-connect/worker/chat-agent.mjs
qc=node --test tools/llm/gateway.test.mjs
qc=bash -c 'node tools/studio-ci/checks/check-llm-direct.mjs --stage c | grep -q "check-llm-direct (stage c): PASS"'
qc=bash -c '! grep -nE "chat/completions|api\.commandcode\.ai|fetch\(\`\$\{config\.apiBase\}" tools/dsh-connect/worker/chat-agent.mjs'
-->

## Mục tiêu
`tools/dsh-connect/worker/chat-agent.mjs` hết gọi thẳng `${apiBase}/chat/completions` (AGENTS §0.1: mã gọi LLM chỉ qua `tools/llm/gateway.mjs`). Cổng CI `llm-direct` PASS.

## Việc
1. Đọc `tools/llm/gateway.mjs` (`export async function chat`). Thêm tham số tuỳ chọn `tools` (mảng tool OpenAI) — có thì gửi `tools` + `tool_choice:"auto"` và trả thêm `toolCalls` từ `choices[0].message.tool_calls`; không có thì hành vi **y nguyên** cho mọi người gọi cũ. Viết test trong `tools/llm/gateway.test.mjs` bằng fetch giả (không gọi mạng): có tools / không tools.
2. Trong `chat-agent.mjs`, thay `streamModel` gọi `fetch` bằng `chat({ caller: "dsh-connect-chat", messages, tools, maxTokens: 4000, temperature: 0.6 })`. Bỏ stream: gọi `onChunk` một lần với toàn bộ nội dung khi xong (giữ chữ ký hàm để chỗ gọi không đổi). Xoá `config.apiBase`, `config.key`, `config.model` nếu không còn dùng; KHÔNG đọc/in khoá.
3. Không đụng file nào khác. Không sửa `tools/studio-ci/**`.

## Báo cáo
`RESULT.md` ≤ 30 dòng: diff tóm tắt, output 4 lệnh qc, ghi rõ "mất stream chữ hiện dần".
