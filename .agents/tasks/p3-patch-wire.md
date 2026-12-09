# Task: nối viết lại khoanh vùng vào simple-draft + server (--patch)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Làm luôn" — viết lại khoanh vùng sau duyệt chặn, 15/11/2026)
approved_at=2026-11-15T12:05+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/server.mjs
write_scope=.agents/runs/p3-patch-wire/**
qc=node tools/studio-ci/checks/check-draft-patch.mjs
qc=node tools/studio-ci/checks/check-hedge.mjs
qc=node tools/studio-ci/checks/check-review-avail.mjs
qc=node --test sokinl-ai/app/tools/simple-draft-board.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-pronounce.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Hai file đích rất lớn: `grep -n` rồi đọc ±20 dòng. Không cần đọc thân `draft-patch.mjs`: chỉ dùng `patchDraft({ prev, feedback, factsBlock, generate })` → `{ parsed, changed }` hoặc `null`. Nghĩ ngắn. Đúng 6 Edit.

## Việc phải làm
**simple-draft.mjs**
1. Import: `import { patchDraft } from "./draft-patch.mjs";` cạnh import `./hedge.mjs`.
2. `export async function draftProject({ … reviewFeedback = "" })` → thêm tham số `patch = false`.
3. Ngay TRƯỚC vòng `for (let attempt = 0; attempt < DRAFT_MAX_LLM_CALLS; attempt++) {` (≈ dòng 1684), chèn:
```
if (patch) {
  const prevParsed = readJson(path.join(dir, "data/draft-parsed.json"), null);
  if (prevParsed && Array.isArray(prevParsed.scenes) && prevParsed.scenes.length >= 3) {
    const fixed = await patchDraft({ prev: prevParsed, feedback: String(reviewFeedback || ""), factsBlock, generate });
    if (fixed) {
      llmEngine = "gateway:deepseek-v4.1-flash";
      const checked = evaluateDraftAttempt(fixed.parsed, { <đúng các tham số như lời gọi evaluateDraftAttempt trong vòng for> });
      attempts.push({ parsed: checked.scenes.length ? { ...fixed.parsed, scenes: checked.scenes } : fixed.parsed, ...checked });
      console.warn(`[simple-draft] Sửa khoanh vùng (không viết lại toàn bộ): ${fixed.changed.join(", ")}`);
    }
  }
}
```
   và đổi điều kiện vòng for thành `attempt < DRAFT_MAX_LLM_CALLS && !attempts.length` (đã sửa khoanh vùng thì không viết lại toàn bộ; không có bản trước / sửa hỏng thì chạy như cũ). Dùng đúng tên biến sẵn có (`readJson`, `factsBlock`, `generate`, `llmEngine`); nếu `llmEngine` là `const` hoặc tên khác thì theo mã thật.
4. Ngay SAU dòng `const best = pickBestDraftAttempt(attempts);`: `if (best?.parsed) { try { writeFileSync(path.join(dir, "data/draft-parsed.json"), JSON.stringify(best.parsed, null, 1)); } catch {} }`
5. `runCli()`: `const patch = args.includes("--patch");` và truyền `patch` vào `draftProject({ … })`.

**server.mjs**
6. Bước `registerCustom("content-review"`: trong mảng tham số gọi lại `simple-draft.mjs` (đang có `"--feedback"`, `"--runtime"`), thêm `"--patch"`. KHÔNG thêm vào nhánh `validate-draft` (sai khuôn cần viết lại toàn bộ).

## Cấm
Chỉ ghi trong `write_scope`. Không đổi gì khác. Không sửa bộ kiểm, `draft-patch.mjs`, `hedge.mjs`. **Không restart studio**, không render.

## Acceptance
- [ ] 4 lệnh `qc=` pass. RESULT.md ≤ 4 dòng.
