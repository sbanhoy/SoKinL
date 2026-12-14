# Task: House P0F — Tắt mock activity giả (Alpha/Beta) mặc định

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=20
risk=normal
approved_by=lead
approved_at=2026-10-26T10:08+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/server/**
write_scope=sokinl-house/scripts/**
qc=cd sokinl-house && node --check server/agents-state.mjs
qc=node sokinl-house/scripts/test-p0f.mjs
-->

## Lỗi (bằng chứng)
`server/agents-state.mjs` dòng ~627–700 có khối **mock simulation**: khi `!hasRealActivity`, cứ mỗi 25 giây nó gán Alpha "Dựng video TikTok 9:16 SoKinL AI (15s)" / Beta "Tối ưu hoá API streaming SSE…" với id `sim-video-promo` / `sim-api-refactor`, kèm logs/progress giả. Vì vậy UI luôn thấy Alpha/Beta "đang làm" dù không có worker thật — trái nguyên tắc trung thực của house (Gamma/Delta offline thật, còn Alpha/Beta lại giả).

## Việc phải làm
1. Trong `server/agents-state.mjs`: bọc toàn bộ khối mock simulation trong điều kiện env `HOUSE_MOCK_ACTIVITY === '1'` (mặc định TẮT). Khi tắt và không có real activity:
   - `roomResolvedStates['alpha'|'beta']` = `{ state: 'idle', task: null }`;
   - `roomStatuses` tương ứng = `'idle'`;
   - Không còn id/task nào bắt đầu bằng `sim-`.
2. Khi `HOUSE_MOCK_ACTIVITY=1` thì giữ nguyên hành vi mock cũ (chỉ để demo/present).
3. Giữ nguyên toàn bộ logic thật: run/slot/STOP/Gamma-Delta offline, director command.
4. Thêm `scripts/test-p0f.mjs` (Node ESM, không deps):
   - Import `getAgentsState` từ `../server/agents-state.mjs`; đảm bảo `HOUSE_MOCK_ACTIVITY` không set.
   - Gọi state, tìm employees `head-alpha`, `head-beta`, `sub-alpha-1`, `sub-beta-1`; assert KHÔNG có `current_task.id`/description kiểu sim (`sim-`, "Dựng video TikTok 9:16", "Tối ưu hoá API streaming SSE").
   - In `TEST-P0F PASS`, exit 0.
5. Không sửa frontend/dist/roster.

## Acceptance
- [ ] Mặc định không còn mock; env `HOUSE_MOCK_ACTIVITY=1` vẫn bật được mock.
- [ ] `node sokinl-house/scripts/test-p0f.mjs` in `TEST-P0F PASS`.
- [ ] Không file ngoài scope.
