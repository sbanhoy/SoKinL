# Task: Duyệt nội dung trước dựng chỉ áp cho kit có kịch bản do LLM viết (DRAFT_KITS)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=10
risk=normal
approved_by=Claude (R1, phát hiện khi nghiệm thu c15-prereview; trong phạm vi Đợt 1 anh đã duyệt)
approved_at=2026-11-14T09:50+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/server.mjs
write_scope=sokinl-ai/app/tools/content-review.test.mjs
write_scope=.agents/runs/c15-prereview-fix/**
qc=node --check sokinl-ai/app/server.mjs
qc=node -e "const s=require('fs').readFileSync('sokinl-ai/app/server.mjs','utf8');const i=s.indexOf('registerCustom(\"content-review\"');const b=s.slice(i,i+700);process.exit(i>0&&/if \(!DRAFT_KITS\.has\(kitId\)\)/.test(b)&&!/DRAFT_VALIDATE_KITS/.test(b)?0:1)"
qc=node tools/studio-ci/checks/check-content-review.mjs
qc=bash tools/studio-ci/server-smoke.sh
-->

## Bối cảnh
Custom `content-review` trong `server.mjs` (khoảng dòng 775) đang chạy cho mọi kit trong `DRAFT_VALIDATE_KITS`, gồm cả `english-learning`. Kit đó không thuộc `DRAFT_KITS` nên không có đường viết lại: chấm `fail` một lần là dừng job → ca tự động/người dùng chọn kit đó có thể hỏng oan (kịch bản của nó dựng từ khuôn kit, không phải LLM tự viết).

## Việc phải làm
- Trong handler `content-review`: đổi điều kiện bỏ qua thành `if (!DRAFT_KITS.has(kitId))` (log "bỏ qua duyệt nội dung trước dựng: kit … không do LLM viết kịch bản"). Bỏ nhánh "kit không viết lại được → dừng" vì không còn xảy ra. Không đổi gì khác.
- Thêm/sửa test nếu có test khẳng định hành vi cũ.

## Cấm
- Chỉ sửa đúng handler đó trong `server.mjs`. KHÔNG restart dịch vụ. Không gọi LLM thật.

## Acceptance
- [ ] 4 lệnh `qc=` pass. RESULT.md ≤ 15 dòng.
