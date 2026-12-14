# Task: Bộ viết kịch bản đi qua cổng LLM chung + dùng sự thật có nguồn (Đợt 1.1 phần C + 1.3 phần B)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=anh Long ("Duyệt, làm Đợt 1" 14/11/2026; lệnh 13/11 "chỉ dùng đúng DS 4.1 flash")
approved_at=2026-11-14T01:30+07:00
resource=light
subagents=no
depends_on=c15-migrate-a,c15-research
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/tools/simple-draft*.test.mjs
write_scope=sokinl-ai/app/tools/test-pipeline-upgrade.mjs
write_scope=sokinl-ai/app/preflight.mjs
write_scope=sokinl-ai/app/preflight.test.mjs
write_scope=.agents/runs/c15-draft/**
qc=node --check sokinl-ai/app/tools/simple-draft.mjs && node --check sokinl-ai/app/tools/test-pipeline-upgrade.mjs
qc=node tools/studio-ci/checks/check-draft.mjs
qc=node tools/studio-ci/checks/check-llm-direct.mjs --stage c
qc=node --test sokinl-ai/app/tools/simple-draft-comic.test.mjs
qc=cd sokinl-ai && node --test app/*.test.mjs
qc=node tools/studio-ci/checks/check-draft.mjs --live
-->

## Bối cảnh (Claude đã đo)
- `draftProject` trong `simple-draft.mjs` gọi model theo chuỗi: `callCloudLlm` (đang trỏ FOSTA `cx/gpt-6.1-sol`) → `callAgyLlm` (Gemini, tài khoản bị khoá ToS) → `callGemmaChat` (proxy 9788 Gemini → agy → command-code). Luật mới: chỉ DS 4.1 Flash qua `tools/llm/gateway.mjs`.
- `callGemmaChat` còn được `server.mjs`, `tools/framejam-bridge.mjs`, `tools/viral-kits-engine.mjs`, `tools/test-pipeline-upgrade.mjs` import → giữ TÊN và CÁCH GỌI, đổi ruột.
- `draftProject` ghi đè `data/facts.md` (dòng ~1895) → sẽ xoá mất phần "Tìm hiểu tự động" mà bước tìm hiểu (`tools/research.mjs`, đã có) nối vào. Video hesman 13/11 bịa nội dung vì không có sự thật nào để dựa.

## Việc phải làm (không tái cấu trúc phần khác của file)
1. `callGemmaChat(messages, opts)`: gọi `chat({caller: opts.caller || "simple-draft", messages, json: opts.json ?? true, maxTokens: 8000, timeoutMs: opts.timeoutMs ?? 180000, attempts: 2})` của cổng; trả về đúng kiểu cũ (chuỗi nội dung, lỗi thì `null`/rỗng như cũ — đọc nơi gọi để giữ tương thích).
2. `draftProject`: chuỗi engine chỉ còn 1 lời gọi `callGemmaChat` (caller `simple-draft`); `llmEngine = "gateway:deepseek-v4.1-flash"`. Giữ vòng thử lại có feedback hiện có và đường `fallback-regex`.
3. **Xoá** `callAgyLlm`, `callProxyLlm`, `callCloudLlm`, `callCloudEndpoint`, `cloudLlmConfigured`, `callCommandCodeLlm` cùng hằng/hàm chỉ chúng dùng (AGY_*, proxy 9788, gemini-provider.env, CLOUD_BASES, FOSTA…). Sửa `test-pipeline-upgrade.mjs` cho khớp (dùng `callGemmaChat`).
4. **Sự thật có nguồn:** nếu có `<dir>/data/research.json` (định dạng của `research.mjs`): đưa danh sách `facts` (kèm tên nguồn) vào user prompt, với luật: số liệu, năm, tên riêng, khẳng định cụ thể CHỈ được lấy từ danh sách này hoặc từ câu người dùng; `unknown: true` hoặc không có fact thì viết theo lối kể chuyện/cảm xúc, KHÔNG nêu số liệu hay chi tiết không chắc.
5. **Tiêu đề cảnh:** thêm vào system prompt: mỗi cảnh có `on_screen_text` riêng, cụ thể theo nội dung; cấm chữ chung chung "Chi tiết", "Tổng quan", "Nội dung", "Phần N", "Giới thiệu".
7. **`preflight.mjs`:** khi `simple-draft` đã đi qua cổng thì không còn ai cần biến `CLOUD_LLM_*`/`COMMAND_CODE_MODEL`/`REVIEW_VISION_MODEL`: xoá hẳn khối phát các biến đó trong `envFor` (kể cả địa chỉ Command Code đang bị **tách thành 2 mảnh chuỗi** để né bộ kiểm — Claude đã thấy ở `c15-migrate-a`; KHÔNG được lách cổng kiểm kiểu này). Mục kiểm tra "Cloud" trong preflight (nếu có) đổi sang kiểm có khoá `cmdcode.env`, không ghi địa chỉ. Sửa `preflight.test.mjs` cho khớp. Bộ kiểm `check-llm-direct.mjs --stage c` kiểm điểm này.
6. **facts.md:** sau khi ghi phần đầu như cũ, nếu có `research.json` có fact thì nối thêm `factsMarkdown(research)` (import từ `./research.mjs`) để không mất nguồn.

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa `server.mjs`, `framejam-bridge.mjs`, `viral-kits-engine.mjs`, `tools/llm/**`, `tools/studio-ci/**`. KHÔNG restart dịch vụ. Không in/ghi khoá.
- Lưu ý: `simple-draft.mjs` được studio chạy như tiến trình con cho từng job → sửa là có hiệu lực ngay; viết bản hoàn chỉnh ra file tạm, `node --check` đạt rồi mới thay file thật một lần.
- Gọi LLM thật ≤ 20 lần.

## Acceptance
- [ ] 6 lệnh `qc=` pass. RESULT.md ≤ 40 dòng, dán 4 `on_screen_text` đầu của lần chạy thật.
