# Task: server — duyệt nội dung không chạy được thì DỪNG trước dựng (không "vẫn đi tiếp")

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=12
risk=normal
approved_by=anh Long ("Sửa luôn" — duyệt nội dung hết giờ không được cho qua, 15/11/2026)
approved_at=2026-11-15T10:45+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/server.mjs
write_scope=.agents/runs/r2-review-stop/**
qc=node tools/studio-ci/checks/check-review-avail.mjs --only=server
qc=node tools/studio-ci/checks/check-hedge.mjs --only=server
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. `server.mjs` rất lớn: `grep -n 'registerCustom("content-review"' sokinl-ai/app/server.mjs` rồi chỉ đọc khối đó (~90 dòng). Nghĩ ngắn. Đúng 2 Edit.

## Lỗi
Trong bước `content-review` có 2 nhánh `if (review.verdict === "skip") { ctx.log(\`⚠ … — vẫn đi tiếp\`, "warn"); return; }` (trước và sau khi viết lại) → kịch bản chưa duyệt vẫn đi dựng. Từ nay `reviewDraft` đã tự thử lại; còn "skip" nghĩa là không duyệt được.

## Việc phải làm
Thay CẢ 2 nhánh skip bằng: ghi `ctx.log(\`✖ duyệt nội dung trước dựng không chạy được: ${review.reason || "LLM lỗi"}\`, "error")` rồi
```
throw Object.assign(
  new Error(`Duyệt nội dung trước dựng không chạy được (${review.reason || "LLM lỗi"}). Studio dừng trước khi dựng để không giao video chưa duyệt. Thử lại sau ít phút.`),
  { code: "content_review_unavailable" },
);
```
(nhánh sau viết lại: thêm chữ "sau khi viết lại" vào log). Giữ nguyên: `record(...)`, nhánh pass, nhánh kit không do LLM viết, cờ `preReview` tắt, đường viết lại (`--feedback`, `--runtime`), lỗi `content_review_fail`.

## Cấm
Chỉ ghi trong `write_scope`. Không đổi gì khác trong `server.mjs`. Không sửa bộ kiểm. **Không restart studio** (Claude restart sau khi kiểm), không render.

## Acceptance
- [ ] 2 lệnh `qc=` pass. RESULT.md ≤ 3 dòng.
