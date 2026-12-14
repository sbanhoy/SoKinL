# Task: House V3 — đội ngũ theo phong-ban-ai.md (state/chat/dispatch) + endpoint v3

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
approved_at=2026-10-26T10:48+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/server/agents-state.mjs
write_scope=sokinl-house/server/chat.mjs
write_scope=sokinl-house/server/dispatch.mjs
write_scope=sokinl-house/server/index.mjs
write_scope=sokinl-house/scripts/test-v3-team.mjs
write_scope=sokinl-house/README-V3-TEAM.md
qc=cd sokinl-house && node --check server/agents-state.mjs && node --check server/chat.mjs && node --check server/dispatch.mjs && node --check server/index.mjs
qc=cd sokinl-house && node scripts/test-v3-team.mjs
qc=node sokinl-house/scripts/test-p0f.mjs
qc=grep -q "getAgentsStateV3" sokinl-house/server/agents-state.mjs
-->

## Mục tiêu
Nâng cấp tầng nghiệp vụ house lên **đội ngũ V3 theo `~/Downloads/phong-ban-ai.md` v1.2**: 1 CEO AI + 4 phòng ban là 4 **chức năng nghiệp vụ** (P1 Marketing, P2 Kinh doanh/CRM, P3 Sản phẩm/Vận hành, P4 Công nghệ/Tài chính/Rủi ro), dùng chung pool worker Gemini + local Gemma 4 (không phải 4 subscription). Giữ nguyên giao diện v2 đang chạy và không phá API cũ. **Không restart service** (Lead sẽ restart sau).

## Input
- Organization data: `sokinl-house/roster.v3.json` (đã có, **chỉ đọc**: director, 4 departments p1..p4 với color Red/Blue/Yellow/Green, auxRooms pantry/meeting, capacity).
- Nghiệp vụ: `~/Downloads/phong-ban-ai.md` mục 3–12, 17.3–17.4 (vai trò phòng, quy tắc giao việc, phân loại A/B/C, báo cáo ngoại lệ).
- Code hiện tại: `server/agents-state.mjs` (getAgentsState v2), `server/chat.mjs` (persona + plan alpha/beta), `server/dispatch.mjs` (classifyDepartment alpha/beta, createDraft, registry `data/tasks/<id>.json` chứa `plan.dept`), `server/index.mjs` (route `/api/state`).
- Run meta: `.agents/runs/<run>/meta.txt` có `task=<path>`; registry: `sokinl-house/data/tasks/<task_id>.json`; slots: `.agents/.locks/slots/slot-N/{run,account}`.

## Việc phải làm
1. **`agents-state.mjs`**: thêm export `getAgentsStateV3()` (async nếu cần) trả state cho UI v3:
   - `version:"3"`, `theme:"light"`, `org`: director + 4 departments từ `roster.v3.json`, `auxRooms`, `capacity`.
   - `gates`: số cổng Gemini thật (accounts count/available/masked + slot info) — tái dùng `getAccountsInfo/getSlotsInfo`, không bịa.
   - `departments[]`: mỗi phòng có `status` (`idle|working|waiting|blocked|offline`), `active_runs[]`, `current_task`, `queued` (đếm draft registry `status` chưa dispatch theo `dept`), `employees[]` (từ roster, state suy ra: working nếu có run active thuộc phòng; còn lại idle), `color`.
   - `runs[]`: run gần nhất (dùng `getRecentRuns`) + suy `dept` từ `meta.task` → registry `plan.dept`/`assigned_dept`; fallback `—`.
   - `local`: `{model: process.env.HOUSE_LOCAL_MODEL || 'gemma4:e4b-it-qat', configured:true, label:'Gemma 4 · Local'}`.
   - `director`: CEO state + last 5 task counts (done/failed/working) + `engine:'DSH'`.
   - Không mock activity; phòng không có việc thật = `idle`; nếu pool gates = 0 → `offline` (truthfulness như P0F).
2. **`chat.mjs`**: đổi persona CEO theo mục 3 phong-ban-ai.md; plan schema `dept ∈ p1|p2|p3|p4`; phân loại theo nghiệp vụ: P1 Marketing/nội dung/SEO/quảng cáo/nghiên cứu; P2 lead/CRM/CSKH/khiếu nại/bán hàng; P3 sản phẩm in 3D/giá vốn/SKU/đơn hàng/giao nhận/QC; P4 code/hệ thống/telegram/tài chính/rủi ro/bảo mật/IT. Giữ JSON output `{reply,clarify,plan:{title,dept,goal,steps,effort,risk}}`; thêm `dept_name` trong plan được phép nhưng không bắt buộc. Quy tắc: hỏi lại tối đa 1 câu khi mơ hồ; không bịa kết quả đã chạy; trả lời ≤120 từ. Fallback heuristic (khi LLM lỗi) cũng phân p1..p4.
3. **`dispatch.mjs`**: 
   - `classifyDepartment` trả `p1|p2|p3|p4` (giữ export cũ cho tương thích: thêm `normalizeDept` map legacy `alpha→p1,beta→p2`); `createDraft` chấp nhận `plan.dept` p1..p4 (và legacy), lưu registry thêm `dept`, `dept_name`, `dept_color`; task spec (`<taskId>.md`) có dòng `Phòng chủ trì: Pn — <dept_name>`.
   - Validate plan: dept lạ → fallback classifier, ghi `fallback_reason`.
   - Giữ nguyên cơ chế execute/report, whitelist, qc, slot pool (departments không phải subcription).
4. **`index.mjs`**: `GET /api/state?v=3` (sau auth) trả `getAgentsStateV3()`; `GET /api/state` không đổi. `/api/chat` nhận plan v3 (chỉ normalize, không phá alpha/beta cũ).
5. **README-V3-TEAM.md** (≤120 dòng): sơ đồ 1 CEO + 4 phòng, mapping nghiệp vụ, pool worker/capacity, API mới, cách test, khác biệt v2, ghi chú trung thực (Gemma local chỉ kênh IT P4).
6. **`scripts/test-v3-team.mjs`** (Node ESM, no deps): assert
   - `getAgentsStateV3()` có 4 departments đúng id/thứ tự, màu lần lượt `#E53935,#1E88E5,#F9A825,#43A047`; pantry center x<0, meeting center x>0; 12 employees + director; `version==='3'`.
   - classifier: 8 câu mẫu map đúng phòng (vd "viết kịch bản TikTok"→p1, "chấm điểm lead"→p2, "kiểm tra đơn in 3D"→p3, "debug server telegram"→p4).
   - plan normalize: dept p1..p4 giữ nguyên; `alpha→p1`, `beta→p2`; dept rác → classifier.
   - In `TEST-V3-TEAM PASS`.
7. Không sửa frontend/dist/roster/telegram; không tạo task/run thật; test không ghi bẩn DATA_DIR (tạo draft test thì xoá hoặc dùng hàm pure).

## Acceptance
- [ ] `node --check` 4 file pass; `test-v3-team.mjs` in PASS; `test-p0f.mjs` vẫn PASS (không hồi quy v2).
- [ ] Không restart service; API v2 không đổi hành vi.
- [ ] Không file ngoài write_scope.

## Báo cáo cần có
Tóm tắt; file sửa; output test; mẫu 8 câu phân loại (câu → phòng); việc Lead cần làm (restart + verify); rủi ro.
