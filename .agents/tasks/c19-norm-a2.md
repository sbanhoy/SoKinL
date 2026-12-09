# Task: board-contract.mjs PHẦN A — điền thân hàm vào KHUNG có sẵn (lần thử cuối)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=35
risk=normal
approved_by=anh Long ("làm đợt 2C nhé" — 14/11/2026)
approved_at=2026-11-14T20:34+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-contract.mjs
write_scope=sokinl-ai/app/tools/board-contract.test.mjs
write_scope=.agents/runs/c19-norm-a2/**
qc=node --check sokinl-ai/app/tools/board-contract.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs --only=prompt,count,tech
qc=node --test sokinl-ai/app/tools/board-contract.test.mjs
-->

## Vì sao làm khác
Hai phiên trước (`c19-board-norm`, `c19-norm-a`) chết vì MỘT lượt suy nghĩ quá dài (18–58 KB) chạm trần token trước khi kịp ghi file. Lần này Claude đã dựng sẵn khung `sokinl-ai/app/tools/board-contract.mjs` (chữ ký hàm + `// TODO(DSH)`). Bạn chỉ điền thân hàm.

## LUẬT LÀM VIỆC (bắt buộc)
- Mỗi lượt: suy nghĩ ≤ 10 dòng rồi gọi công cụ ngay. Không lập kế hoạch dài, không tự chạy thử ca kiểm trong đầu.
- Mỗi lần Edit thay ĐÚNG MỘT hàm `// TODO(DSH)`. Không viết lại cả file, không đổi chữ ký hàm, không xoá export.
- Thứ tự: `spokenTokens` → `isGenericText` → `polishText` → `fixCountWords` → `boardPromptSpec` → chạy `node tools/studio-ci/checks/check-board-contract.mjs --only=prompt,count` → `polishDisplay` → `cleanAnchors` → `techMidValid` → `techFallback` → `techTitle` → `techOutro` → `normalizeTechBoard` → chạy `--only=prompt,count,tech`, sửa từng dòng FAIL (mỗi lần 1 hàm).
- Cuối cùng viết `board-contract.test.mjs` (≥ 8 ca, không mạng) rồi chạy 3 lệnh qc.

## Nội dung từng hàm
Đọc `.agents/tasks/c19-norm-a.md` mục "Quyết định đã chốt" (giữ nguyên, không bàn lại) và `.agents/tasks/c19-board-norm.md` mục 1, 2, 4. Tách từ giống runtime kit: hàm phân giải neo trong `~/.claude/skills/agentvid-motion-tech-brief-9x16/template/runtime/` (chỉ đọc lướt hàm chuẩn hoá từ, ghi tên vào RESULT).

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa bộ kiểm (thấy bộ kiểm sai → ghi RESULT). Không gọi LLM. Không restart. Không đụng `normalizeOptionCompareBoard` (phần B).

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 15 dòng: tên hàm tách từ của runtime kit + 1 ví dụ trước/sau ca "tech hỏng".
