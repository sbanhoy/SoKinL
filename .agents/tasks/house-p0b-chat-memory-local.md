# Task: House P0B — Chat nhớ phiên + local LLM provider (Gemma 4 qua Ollama)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=40
risk=normal
approved_by=lead
approved_at=2026-10-26T08:35+07:00
resource=normal
depends_on=house-p0a-io-robustness
subagents=no
write_scope=sokinl-house/server/**
write_scope=sokinl-house/scripts/**
write_scope=sokinl-house/src/**
write_scope=sokinl-house/dist/**
qc=cd sokinl-house && node --check server/chat.mjs && node --check server/local-llm.mjs && node --check server/index.mjs
qc=node sokinl-house/scripts/test-p0b.mjs
qc=cd sokinl-house && npm run build
-->

## Mục tiêu
Sửa "giám đốc DSH" để **nhớ ngữ cảnh hội thoại** thay vì mỗi tin là 1 phiên mới, đồng thời thêm **provider local Gemma 4 (Ollama, OpenAI-compatible)** làm mặc định khi có sẵn, fallback Gemini `agy` khi local lỗi/chưa bật. Giữ nguyên contract JSON trả về của `/api/chat`.

Bối cảnh: hiện mỗi tin spawn `agy -p` không `--conversation`, không chèn history, và bỏ `conversation_id`. `agy` hỗ trợ `--conversation <id>` (đã kiểm tra `agy --help`).

## Việc phải làm
1. Tạo `server/local-llm.mjs`:
   - Env: `HOUSE_LOCAL_LLM_URL` (default `http://127.0.0.1:11434/v1`), `HOUSE_LOCAL_MODEL` (default `gemma4:e4b`), `HOUSE_LLM_PROVIDER` (`auto` default | `local` | `agy`).
   - `isLocalAvailable()`: `GET {url}/models` timeout 800ms → true/false (không throw).
   - `chatLocal(messages)`: `POST {url}/chat/completions` body `{model, messages, temperature:0.4, max_tokens:900, stream:false}`; trả `content` string; throw `Error` có `code='LOCAL_LLM_FAIL'` khi lỗi/timeout >45s.
   - Không cần API key; nếu `OPENAI_API_KEY`/`HOUSE_LOCAL_LLM_API_KEY` có thì gửi Bearer.
2. `server/chat.mjs`:
   - Giữ `getFallbackResponse`, `validateAndNormalizePayload`.
   - `extractChatPayload` phải giữ `conversation_id` nếu wrapper JSON của agy có (thêm vào object trả về); cập nhật mọi call site.
   - Session store: `DATA_DIR/chat-sessions.json` (dùng `safe-fs` từ P0A), map `sessionKey -> {conversation_id, updated_at}`; sessionKey do caller truyền (`telegram:<chatId>` hoặc `web:<sessionId>`); ghi tối đa 200 key, cắt key cũ nhất.
   - `handleChatRequest(rawText, options)` thêm `sessionId` (default `web:anonymous`):
     * Đọc tối đa 8 lượt gần nhất của session từ `chat.jsonl` (entries có field `session_id`; entries cũ thiếu thì bỏ qua) → tạo block `LỊCH SỬ GẦN ĐÂY` (mỗi lượt `Anh: ...` / `DSH: ...`, cắt 400 ký tự/lượt).
     * Prompt mới = persona cũ + history block + `<<< text >>>`; giữ chống injection.
     * Provider: nếu `HOUSE_LLM_PROVIDER=local` hoặc (`auto` và `isLocalAvailable()`) → gọi `chatLocal` với messages `[{role:'system',content:persona+history}, {role:'user',content:text}]`; parse JSON từ content bằng `extractChatPayload`; nếu parse lỗi/không có reply → dùng `getFallbackResponse` (fallback=true) và ghi `logError`.
     * Nếu không dùng local (hoặc local lỗi) → gọi `agy` như cũ; nếu có `conversation_id` của session thì thêm cặp args `--conversation <id>` vào trước `--model`; giữ `-p`, `--output-format json`, `--dangerously-skip-permissions`, `--print-timeout 30s`.
     * Sau khi agy trả về: nếu payload có `conversation_id` → lưu vào session store; reply vẫn như cũ.
     * `logChatMessage` thêm field `session_id`, `provider` (`local|agy|fallback`).
     * `getChatHistory(limit, sessionId?)`: nếu có sessionId thì filter theo `session_id` (entries cũ không có session_id vẫn trả khi không truyền sessionId để tương thích UI cũ).
3. `server/index.mjs`:
   - `POST /api/chat`: lấy `session_id` từ body hoặc header `x-sokinl-chat-session`; nếu thiếu thì `web:anonymous`; truyền `{source:'web', sessionId}`; mirror web chat giữ nguyên.
   - `GET /api/chat`: nhận query `session_id` (optional) → truyền vào `getChatHistory`.
4. Frontend (`src/scene/CloudChatBubble.jsx`):
   - Sinh `localStorage['sokinl_chat_session']` = UUID (dùng `crypto.randomUUID()`), gửi header `x-sokinl-chat-session` trong POST `/api/chat` và query `session_id` khi GET history.
   - Không đổi layout/logic UI khác.
5. `scripts/test-p0b.mjs` (Node ESM, no deps):
   - Temp `SOKINL_DATA_DIR` trước khi import modules.
   - Agy stub: ghi file sh script vào temp (`#!/bin/sh\nprintf '%s\\n' "$@" > args-N.txt; cat payload...`), set `AGY_BIN`; payload JSON `{"conversation_id":"conv-test-1","response":"{\"reply\":\"Chào anh\",\"clarify\":null,\"plan\":null}"}`.
     * Call `handleChatRequest('xin chào', {sessionId:'telegram:1', skipRateLimit:true, forceProvider:'agy'})` → assert reply "Chào anh"; lần 1 args KHÔNG chứa `--conversation`; session store có `conv-test-1`.
     * Call lần 2 cùng session → args CÓ `--conversation conv-test-1`; prompt chứa "xin chào" (history).
   - Local test: start `http.createServer` mock tại `127.0.0.1:0` (path `/v1/models` và `/v1/chat/completions` trả `{"choices":[{"message":{"content":"{\"reply\":\"Local xin chào\",\"clarify\":null,\"plan\":null}"}}]}`); set `HOUSE_LOCAL_LLM_URL`, `HOUSE_LLM_PROVIDER=local`; call → assert "Local xin chào", record body messages có history.
   - In `TEST-P0B PASS`, exit 0.
6. `npm run build` (QC) để cập nhật `dist/`.

## Ràng buộc
- Chỉ ghi trong `write_scope`; không đụng `sokinl-house/data/**` thật (test dùng temp dir).
- Không thêm dependency; chỉ dùng `fetch` global Node 26; không gọi mạng thật ngoài localhost (test mock).
- Không đổi shape response `/api/chat` hiện tại (được phép thêm field).
- Giữ timeout chat ≤ 45s; không chặn event loop.

## Acceptance (đo được)
- [ ] `server/local-llm.mjs` + `scripts/test-p0b.mjs` tồn tại, test in `TEST-P0B PASS`.
- [ ] Tin thứ 2 cùng session dùng `--conversation <id>`; local provider trả lời được qua mock.
- [ ] `chat-sessions.json` chỉ ghi trong `SOKINL_DATA_DIR`; `chat.jsonl` có `session_id`.
- [ ] `npm run build` pass; không file ngoài scope bị sửa.

## Báo cáo cần có
Tóm tắt; files_written; qc; rủi ro; next.
