# Task: điền thân 6 hàm trong hedge.mjs (giữ "từ giới hạn" của nguồn)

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
write_scope=sokinl-ai/app/tools/hedge.mjs
write_scope=.agents/runs/h1-hedge-util/**
qc=node tools/studio-ci/checks/check-hedge.mjs --only=unit
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy lệnh qc, đọc các dòng `FAIL`. Nghĩ ngắn. Mỗi Edit thay đúng 1 hàm.

## Bối cảnh (1 dòng)
Duyệt nội dung chặn kịch bản vì lời đọc bỏ "khoảng / lên đến / tối đa" của nguồn. Module này soát việc đó bằng máy, không gọi LLM.

## Việc phải làm
File `sokinl-ai/app/tools/hedge.mjs` đã có khung do Claude viết: hằng số `HEDGES`, `FACT_HEDGES`, `HEDGE_SYMBOLS`, `UNIT_SKIP` và 6 hàm đang `throw new Error("chưa làm: …")`. Comment trên mỗi hàm là ĐẶC TẢ, làm đúng theo đó:
1. `normNum(raw)`
2. `numbersIn(text)`
3. `hasHedge(str, list = HEDGES)`
4. `hedgedNumbers(factText)`
5. `textUnits(script, storyboard = null)`
6. `hedgeProblems(facts, units)`

Làm theo thứ tự 1→6, chạy qc sau mỗi 2 hàm. Được thêm hàm phụ nội bộ (không export) nếu cần. Không đổi tên/chữ ký hàm, không sửa hằng số, không sửa comment đặc tả.

## Cấm
Chỉ ghi trong `write_scope`. Không import thư viện ngoài (chỉ JS thuần). Không sửa bộ kiểm, `simple-draft.mjs`, `server.mjs`, `~/.claude/skills/**`. Không restart, không render.

## Acceptance
- [ ] `qc=` pass (dòng cuối `check-hedge: PASS`). RESULT.md ≤ 4 dòng.
