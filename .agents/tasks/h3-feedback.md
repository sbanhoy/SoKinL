# Task: viết lại kịch bản sau khi bị duyệt chặn — truyền lỗi qua --feedback và giữ đúng thời lượng

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Sửa khâu viết" — 15/11/2026)
approved_at=2026-11-15T09:30+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/server.mjs
write_scope=.agents/runs/h3-feedback/**
qc=node tools/studio-ci/checks/check-hedge.mjs --only=cli,server
qc=node --test sokinl-ai/app/tools/simple-draft-board.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-pronounce.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Hai file đích rất lớn: dùng `grep -n` tìm đúng dòng rồi chỉ đọc ±30 dòng quanh đó, KHÔNG đọc cả file. Nghĩ ngắn, mỗi Edit 1 chỗ.

## Lỗi (Claude đọc mã 15/11)
`sokinl-ai/app/server.mjs` có 2 chỗ gọi lại `tools/simple-draft.mjs` để viết lại nháp (tìm bằng `grep -n "rewritePrompt" sokinl-ai/app/server.mjs`):
- bước `content-review` (khoảng dòng 818–826): nhét lỗi duyệt vào `--prompt` ("… — Viết lại, sửa các lỗi: …") và **không truyền `--runtime`** → bản viết lại rơi về mặc định 30 s (video tech lẽ ra ~80 s), chữ lỗi lọt vào đề bài/tiêu đề.
- nhánh "nháp sai khuôn" (khoảng dòng 745–757): nhét lỗi vào `--prompt` và `--runtime "30"` cứng.

## Việc phải làm (5 Edit)
**simple-draft.mjs**
1. `export async function draftProject({ … llm = null })` → thêm tham số `reviewFeedback = ""`.
2. Trong vòng viết (dòng `let feedback = "";` gần `for (let attempt = 0; attempt < DRAFT_MAX_LLM_CALLS`): khởi tạo `feedback` = `String(reviewFeedback || "").trim().slice(0, 1500)`; ở chỗ gán lại khi có lỗi cứng (`feedback = checked.hard.join("; ");`) đổi thành nối cả hai: `[phản hồi duyệt, checked.hard.join("; ")]` bỏ phần rỗng, nối bằng `"; "`.
3. `async function runCli()`: đọc `const reviewFeedback = val("--feedback", "").trim();` và truyền vào `draftProject({ …, reviewFeedback })`.

**server.mjs**
4. Thêm 1 hàm nhỏ (đặt gần đầu file hoặc ngay trên bước content-review): `function draftRuntimeArg(dir)` đọc `data/quality.json` của project (dùng `readJsonSafe` đã có), trả `String(Number(q?.runtime) || 30)`.
5. Hai chỗ gọi lại simple-draft: `--prompt` = đề gốc (bước content-review: `prompt || detail.title || kitId`; nhánh sai khuôn: `basePrompt || detail.title || kitId`), thêm `"--feedback", <chuỗi lỗi>` (content-review: `` `Bản trước bị duyệt nội dung chặn: ${review.blocking.join("; ")}` ``; sai khuôn: `` `Viết lại nháp cho ĐÚNG khuôn kit ${kitId}. Lỗi cần sửa: ${check.errors.join("; ")}` ``), cắt `.slice(0, 1500)`, và `"--runtime", draftRuntimeArg(dir)`. Xoá hẳn biến `rewritePrompt` ở cả 2 chỗ. Giữ nguyên dòng `ctx.log(...)`.

## Cấm
Chỉ ghi trong `write_scope`. Không đổi logic khác của 2 file, không đổi tên hàm/biến khác. Không sửa bộ kiểm, `hedge.mjs`, `~/.claude/skills/**`. **Không restart studio**, không render (Claude restart sau khi kiểm).

## Acceptance
- [ ] 2 lệnh `qc=` pass. RESULT.md ≤ 4 dòng.
