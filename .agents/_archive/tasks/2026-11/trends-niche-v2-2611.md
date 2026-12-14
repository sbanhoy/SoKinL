# Task: trends v2 — tìm YouTube theo relevance, lọc ngách không khớp nhầm "ai"

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=25
risk=R1
approved_by=anh
approved_at=2026-11-26T17:40+07:00
resource=normal
depends_on=
subagents=no
constitution=
write_scope=tools/trends/**
write_scope=.agents/runs/trends-niche-v2-2611/**
qc=bash tools/night/checks/check-trends-niche-v2.sh
-->

## Mục tiêu
Lượt chạy thật 26/11 trả top YouTube toàn MrBeast, phim xuyên không. Nguyên nhân: (1) `youtube-api.mjs` tìm `order: 'viewCount'`; (2) `nicheHits` khớp chữ "ai" tiếng Việt ("Ai ngờ", "không ai") như AI; (3) item YouTube không có hit ngách vẫn không bị loại.

## Việc phải làm
1. `youtube-api.mjs`: `order: 'relevance'`.
2. `nicheHits` (export từ `keywords.mjs`, build.mjs đang import): từ khoá "AI" chỉ khớp khi viết HOA đúng "AI" là một từ riêng (ranh giới từ, phân biệt hoa thường); các từ khoá khác giữ không phân biệt hoa thường nhưng phải khớp theo ranh giới từ.
3. `build.mjs`: item `source==="youtube"` có `niche_hits` rỗng → `excluded: true`, `exclude_reason: "ngoai-ngach"`.
4. Cập nhật unit test trong `tools/trends/` cho 3 điểm trên. Không gọi mạng, không chạy với token thật.

## Acceptance
- [ ] `qc=` pass (gồm cả 2 bộ kiểm trends cũ + `node --test tools/trends/`).
- [ ] Chỉ ghi trong `write_scope`. RESULT.md có mục **Lệch spec**.
