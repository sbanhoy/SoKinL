# Task: Chữ hiển thị không bao giờ bị cắt giữa một từ (hàm clipWords dùng chung)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026)
approved_at=2026-11-14T18:05+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/text-clip.mjs
write_scope=sokinl-ai/app/tools/text-clip.test.mjs
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/auto-rescue.mjs
write_scope=.agents/runs/c18-clip-words/**
qc=node --check sokinl-ai/app/tools/text-clip.mjs && node --check sokinl-ai/app/tools/simple-draft.mjs && node --check sokinl-ai/app/auto-rescue.mjs
qc=node tools/studio-ci/checks/check-clip-words.mjs
qc=node --test sokinl-ai/app/tools/text-clip.test.mjs sokinl-ai/app/tools/simple-draft-pronounce.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs
qc=node tools/studio-ci/checks/check-length.mjs && node tools/studio-ci/checks/check-draft.mjs
qc=cd sokinl-ai && node --test app/*.test.mjs
-->

## Bối cảnh (Claude dựng thật 14/11 17:53)
Tên phương án option-compare "MIỄN PHÍ, DỄ LÀM QUEN" (21 ký tự) bị `simple-draft.mjs:1100` `.toUpperCase().slice(0, 20)` thành "MIỄN PHÍ, DỄ LÀM QUE" → bộ duyệt trước dựng chặn (đúng). Cùng kiểu cắt cứng còn ở `simple-draft.mjs:1765` (`title.slice(0, 24)`), `auto-rescue.mjs:328` (`.slice(0, 36)`), `auto-rescue.mjs:351` (`.slice(0, 26)`).

## Việc phải làm
1. `sokinl-ai/app/tools/text-clip.mjs`: `export function clipWords(text, max)` — NFC, gộp khoảng trắng; vừa thì giữ nguyên; dài thì bỏ bớt TỪ cuối cho tới khi ≤ `max`, không bao giờ cắt giữa từ; bỏ dấu `, ; :` thừa ở cuối; nếu riêng từ đầu đã > `max` thì trả nguyên từ đầu (không cắt). Không thêm "…".
2. Thay 4 chỗ trên bằng `clipWords` (giữ nguyên giới hạn số ký tự, giữ `toUpperCase()` trước khi cắt ở chỗ 1100). Import đúng: `simple-draft.mjs` → `./text-clip.mjs`, `auto-rescue.mjs` → `./tools/text-clip.mjs`.
3. `text-clip.test.mjs`. Rà thêm trong 2 file: chỗ nào khác cắt chữ HIỂN THỊ bằng `.slice(0, n)` thì thay luôn, liệt kê trong RESULT.

## Cấm
- Chỉ ghi trong `write_scope`; không tái cấu trúc. `simple-draft.mjs` chạy cho job thật: bản tạm → `node --check` → thay MỘT lần. Không restart. Gọi LLM thật ≤ 10 lần.

## Acceptance
- [ ] 5 lệnh `qc=` pass. RESULT.md ≤ 20 dòng.
