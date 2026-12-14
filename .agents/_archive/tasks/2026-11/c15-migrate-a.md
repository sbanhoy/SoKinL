# Task: Chuyển 5 nơi gọi LLM của studio sang cổng chung; bỏ FOSTA và dự phòng Gemini (Đợt 1.1, phần B)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=35
risk=normal
approved_by=anh Long ("Duyệt, làm Đợt 1" 14/11/2026 + lệnh 13/11 "chỉ dùng đúng DS 4.1 flash"; FOSTA: anh không phản đối mặc định tắt)
approved_at=2026-11-14T01:10+07:00
resource=light
subagents=no
depends_on=c15-gateway
write_scope=sokinl-ai/app/route-llm.mjs
write_scope=sokinl-ai/app/route-llm.test.mjs
write_scope=sokinl-ai/app/reviewer.mjs
write_scope=sokinl-ai/app/reviewer.test.mjs
write_scope=sokinl-ai/app/preflight.mjs
write_scope=sokinl-ai/app/preflight.test.mjs
write_scope=sokinl-ai/app/auto-rescue.mjs
write_scope=tools/review-llm.mjs
write_scope=.agents/runs/c15-migrate-a/**
qc=node --check sokinl-ai/app/route-llm.mjs && node --check sokinl-ai/app/reviewer.mjs && node --check sokinl-ai/app/preflight.mjs && node --check sokinl-ai/app/auto-rescue.mjs && node --check tools/review-llm.mjs
qc=node tools/studio-ci/checks/check-llm-direct.mjs --stage a
qc=node tools/studio-ci/checks/check-ds-only.mjs --live tools/studio-ci/checks/fixtures/review-live/review/ai-review-A.md
qc=node tools/studio-ci/checks/check-route-lab.mjs && node --test sokinl-ai/app/route-llm.test.mjs
qc=node tools/studio-ci/evals/route-eval.mjs --min 20 --max-null 1
qc=bash tools/studio-ci/server-smoke.sh
qc=cd sokinl-ai && node --test app/*.test.mjs
-->

## Bối cảnh
Cổng chung `tools/llm/gateway.mjs` đã có (đọc `tools/llm/README.md`). Năm file dưới đây còn tự gọi model. Luật: mọi lời gọi LLM qua cổng, chỉ `deepseek/deepseek-v4.1-flash`.

## Việc phải làm (sửa tối thiểu, không tái cấu trúc)
1. `route-llm.mjs`: `callRouteModel`/`defaultRouteLlm` gọi `chat({caller:"route-llm", messages, json:true, maxTokens: ROUTE_MAX_TOKENS, timeoutMs, attempts:2})` của cổng. Giữ nguyên API xuất ra (`routeWithLlm`, `ROUTE_TIMEOUT_MS`, `ROUTE_EXCLUDE`…), giữ hạn giờ tổng 20 s. Bỏ `cloudConfig()` nếu không còn ai dùng.
2. `tools/review-llm.mjs`: gọi cổng (`caller:"review-llm"`, `maxTokens` 8000, `timeoutMs` 240000, `attempts` 3, ảnh vẫn gửi dạng `image_url` trong `messages`). Giữ dòng log: `[review-llm] → deepseek/deepseek-v4.1-flash (lần 1)` trước khi gọi, `✓ deepseek/deepseek-v4.1-flash` hoặc `✕ deepseek/deepseek-v4.1-flash [mã] lý do` sau (ghi thêm `attempts`). Giữ stdout/exit như cũ.
3. `auto-rescue.mjs`: lời gọi `fetch(...chat/completions...)` → cổng (`caller:"auto-rescue"`, `maxTokens` 8000, `timeoutMs` 60000). Giữ hành vi khi lỗi (`usedAi:false`).
4. `reviewer.mjs` `resolveBackends`: chỉ giữ (a) `REVIEW_CMD` nếu có và (b) backend DeepSeek qua `tools/review-llm.mjs`. **Xoá** backend proxy 9788 (`review-proxy.mjs`), `agy`/`review-gemini.py`, `dsh` (DEEPSEEK_API_KEY), Gemini API (`GEMINI_API_KEY`) và hàm `reviewWithGemini`/hằng chỉ chúng dùng. Không xoá file `tools/review-proxy.mjs`, `tools/review-gemini.py`.
5. `preflight.mjs`: bỏ nhánh FOSTA (`fosta.env`, `cx/gpt-6.1-sol`, `codex.fosta.app`) trong `envFor` và trong mục kiểm tra preflight; khi có khoá CMD thì `CLOUD_LLM_*` trỏ Command Code + DS như nhánh cũ; bỏ `REVIEW_VISION_MODEL`. **Không xoá file** `.agents/state/fosta.env`.
6. Sửa/thêm test trong `write_scope` cho đúng hành vi mới; test cũ còn lại phải pass.

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa `tools/llm/**`, `tools/studio-ci/**`, `server.mjs`, `simple-draft.mjs`. KHÔNG restart dịch vụ live. Không in/ghi khoá; không `cat` file `.env`/`.yml`.
- Gọi LLM thật ≤ 60 lần (lệnh route-eval dùng 24).
- Task khác có thể đang chạy `server-smoke.sh` cùng lúc: nếu báo "cổng 4399 đang có tiến trình khác" thì chờ 60 s rồi chạy lại, không tính là lỗi của mình, không sửa script.

## Acceptance
- [ ] 7 lệnh `qc=` pass. RESULT.md ≤ 40 dòng: trước → sau từng file, backend reviewer còn lại.
