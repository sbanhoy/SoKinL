# Task: Chặn nộp trùng ở máy chủ + sổ ghi chọn kiểu (Đợt 1.2)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=normal
approved_by=anh Long ("Duyệt, làm Đợt 1" — 14/11/2026; IMPLEMENTATION_PLAN 1.2)
approved_at=2026-11-14T00:50+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/submit-dedupe.mjs
write_scope=sokinl-ai/app/submit-dedupe.test.mjs
write_scope=sokinl-ai/app/server.mjs
write_scope=.agents/runs/c15-dedupe/**
qc=node --check sokinl-ai/app/submit-dedupe.mjs && node --check sokinl-ai/app/server.mjs
qc=node tools/studio-ci/checks/check-dedupe.mjs
qc=node --test sokinl-ai/app/submit-dedupe.test.mjs sokinl-ai/app/route-llm.test.mjs
qc=bash tools/studio-ci/server-smoke.sh
qc=node tools/studio-ci/checks/check-route-lab.mjs
-->

## Bối cảnh (Claude đã đo)
13/11 15:58 một người dùng (cùng `clientId`) gửi "làm video về hesman" 2 lần cách 9 giây → 2 project (`lam-video-ve-hesman`, `-2`) + 2 lần dựng giống hệt, tốn 2 suất render. Nút trên trang đã khoá khi gửi, nên chặn ở MÁY CHỦ (2 tab / bấm lại sau lỗi vẫn bị chặn). Không sửa giao diện.
Ngoài ra trang Vận hành cần biết mỗi lần chọn kiểu đi bằng LLM hay bộ từ khoá, nên `/api/route` phải ghi sổ.

## Việc phải làm
1. `sokinl-ai/app/submit-dedupe.mjs` (bộ kiểm `check-dedupe.mjs` kiểm đúng API này):
   - `normalizePrompt(s)`: NFC, trim, gộp mọi khoảng trắng thành 1 dấu cách, chữ thường.
   - `dedupeKey({clientId, prompt, kit, style, hasFiles})`: `null` khi thiếu `clientId`, `hasFiles` đúng, hoặc câu rỗng sau chuẩn hoá; ngược lại trả chuỗi băm (sha256) của `clientId|kit|style|câu chuẩn hoá` — không chứa nguyên văn câu.
   - `createSubmitDedupe({ttlMs = 120000, max = 500, now = () => Date.now()})` → `{get(key), remember(key, value), size()}`; hết hạn sau `ttlMs`; vượt `max` thì bỏ mục cũ nhất.
2. `server.mjs`, route `POST /api/quickstart`: tính key (kit = kit cuối cùng được chọn, style = style cuối cùng, `hasFiles` = có file hoặc link Drive). Trùng trong 120 s → trả **200** với đúng thân phản hồi đã trả lần đầu kèm `deduped: true` và **không tạo project mới, không tạo job mới**. Chỉ `remember` sau khi đã trả 201 thành công (có job).
3. `server.mjs`, route `POST /api/projects/:id/auto-build`: nếu đang có job `auto-build` của cùng project ở trạng thái chờ/đang chạy → trả **200** `{ job, steps, deduped: true }` của job đó, không tạo job mới. (Tìm API liệt kê job của `runner`/`jobs.mjs`; không sửa `jobs.mjs`.)
4. `server.mjs`, route `POST /api/route` (nhánh có `prompt`): sau khi có kết quả (cả `llm` lẫn `rules`) ghi thêm 1 dòng vào `<WORKSPACE>/.studio/route-log.jsonl` (bất đồng bộ, lỗi thì bỏ qua): `{at, clientId, prompt (≤ 300 ký tự), kit, source, confidence, ms}`.
5. `submit-dedupe.test.mjs` (node --test).

## Cấm
- Chỉ ghi trong `write_scope`; trong `server.mjs` chỉ chèn/sửa đúng 3 route trên + 1 dòng import. Không tái cấu trúc. Không sửa `web/**`, `jobs.mjs`, `tools/studio-ci/**`.
- KHÔNG restart dịch vụ live (Claude restart sau nghiệm thu). Không tạo project/job thật trên cổng 4317.

## Acceptance
- [ ] 5 lệnh `qc=` pass. RESULT.md ≤ 40 dòng: diff tóm tắt từng route, cách tìm job đang chạy.
