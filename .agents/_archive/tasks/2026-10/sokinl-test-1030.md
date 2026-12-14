# Task: sokinl-ai `npm test` xanh với 9 kit

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T23:40+07:00
write_scope=sokinl-ai/app/tools/**
write_scope=.agents/reports/SOKINL-TEST-1030.md
qc=cd sokinl-ai && npm test
-->

## Mục tiêu
`cd sokinl-ai && npm test` exit 0. Test phải kiểm tra đúng sự thật mới (9 kit trong registry), không được nới lỏng hay xoá assertion để "cho xanh".

## Input
- `sokinl-ai/package.json` → `test` chạy `app/tools/self-test-kits.mjs` rồi `app/tools/test-pipeline-upgrade.mjs`.
- Lỗi hiện tại: `KITS registry phải có 8 kit, hiện có 9` (self-test-kits.mjs:23).

## Việc phải làm
1. Đọc `sokinl-ai/app/kits.mjs`, lấy danh sách 9 kit thật (gồm `big-canvas` nếu có trong KITS).
2. Sửa `app/tools/self-test-kits.mjs`: `EXPECTED_KITS` = 9 id thật; assertion `KIT_LIST.length === 9`; sửa comment "8 kit" thành "9 kit".
3. Chạy `npm test`; nếu `test-pipeline-upgrade.mjs` fail tiếp thì sửa **nguyên nhân gốc**. Nếu fail vì lý do ngoài scope (cần server/network/quyền) thì báo rõ trong report, **không** skip/xoá test.
4. Không đổi hành vi router/kits ngoài mức cần thiết.

## Acceptance (đo được)
- [ ] `cd sokinl-ai && npm test` exit 0, in ra pass cho cả 9 kit.
- [ ] `git diff --stat` chỉ có file trong `sokinl-ai/app/tools/**`.
- [ ] Báo cáo `.agents/reports/SOKINL-TEST-1030.md` có output `npm test` + diffstat + lý do sửa.

## Ràng buộc
- Không sửa `app/kits.mjs`, `app/router.mjs`, không đụng `~/.claude/skills/**`, không render.
- Không cài dependency mới.
- Thời gian tối đa: 25 phút.

## Báo cáo cần có
Tóm tắt; file đã sửa; output test; rủi ro; việc tiếp theo.
