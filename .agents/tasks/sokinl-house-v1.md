# Task: SOKINL HOUSE 3D — V1 văn phòng ảo của DSH + 2 phòng Gemini

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
approved_at=2026-10-23T14:40+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/**
qc=test -f sokinl-house/package.json
qc=test -f sokinl-house/server/index.mjs
qc=test -f sokinl-house/scripts/smoke.sh
qc=cd sokinl-house && npm install --no-audit --no-fund --loglevel=error
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/index.html
qc=node --check sokinl-house/server/index.mjs
qc=node --check sokinl-house/server/agents-state.mjs
qc=bash sokinl-house/scripts/smoke.sh
-->

## Mục tiêu
Xây web app 3D "SOKINL HOUSE" V1 trong `sokinl-house/`: văn phòng isometric 5 nhân vật; click Giám đốc (DSH) → bong bóng chat dạng mây → nhập lệnh → phân tích, giao cho 1 trong 2 phòng Gemini; nhân vật 3D diễn hoạt đi giao việc; click nhân vật → biết đang làm gì / đang rảnh. Trạng thái lấy thật từ `.agents/` (chỉ đọc) + fallback simulation.

## Input
- Workspace hiện tại. Nguồn sự thật trạng thái (CHỈ ĐỌC): `.agents/runs/*/meta.txt`, `.agents/runs/*/RESULT.json`, `.agents/queue/**`, `.agents/STOP`, `.agents/WORKER.md`.

## Luật bất biến
- Đây là giao diện phản chiếu của chính workspace này: 2 trưởng phòng = 2 cổng Gemini (slot 1/2 của `.agents`), subagent = nhân viên trong phòng. Tên tiếng Việt đúng dấu.
- Brand: nền `#0B1020`; teal `#00E5C0`; amber `#FFB020`; violet `#7C5CFF`; chữ `#F5F7FA`; font system stack — KHÔNG tải font/ảnh/CDN ngoài.
- Nhân vật/props dựng bằng primitive (capsule/box/sphere), low-poly, không tải GLB/asset từ mạng.
- Chỉ ghi trong `sokinl-house/**`. Cấm ghi `.agents/**`, sửa `AGENTS.md`, `sokinl-ai/**`, `~/.claude/**`; cấm golive public; cấm cài package global.

## Việc phải làm
1. **Khung**: Vite + React 18 + `three` + `@react-three/fiber` + `@react-three/drei` (npm local). Scripts `dev`, `build`, `start` (= `node server/index.mjs`, serve `dist/` + API, PORT mặc định 7787, HOST 127.0.0.1), `smoke`.
2. **Scene** (`src/scene/**`): sàn 22×16 + grid mờ; 3 phòng: "PHÒNG GIÁM ĐỐC" (cuối, vách kính, bàn lớn, biển tên), "PHÒNG GEMINI ALPHA" (trái), "PHÒNG GEMINI BETA" (phải), mỗi phòng 2 bàn PC + màn hình phát sáng; góc nghỉ có máy cà phê + cây. Camera isometric (12,10,14) nhìn (0,0,0); OrbitControls giới hạn polar ≤85°, zoom clamp; ambient + directional, bóng mềm; resize responsive.
3. **5 nhân vật**: `director` (GIÁM ĐỐC, phòng riêng), `head-alpha` (TRƯỞNG PHÒNG · GEMINI ALPHA), `head-beta` (TRƯỞNG PHÒNG · GEMINI BETA), `sub-alpha-1` (SUBAGENT · ALPHA), `sub-beta-1` (SUBAGENT · BETA). Nameplate + chấm trạng thái. Animation: `idle` (thở/nhìn quanh; sub thỉnh thoảng đi lấy cà phê rồi về), `working` (ngồi gõ máy, màn hình sáng), `blocked` (khoanh tay), `done` (giơ tay, nhún ≤60s). Đi lại: waypoint + lerp + xoay hướng + chân tay đơn giản.
4. **Tương tác**: hover → nổi nhẹ + outline + tooltip tên. Click nhân vật → panel phải (glass, ~300px): tên, chức, trạng thái, task đang làm (id + mô tả), thời gian đã chạy, progress, ≤5 dòng log gần nhất, nút Đóng. Click `director` → **bong bóng chat dạng mây** bung lên (3–4 cục mây, spring scale 0.6→1 + fade) neo trên đầu director, có ô nhập + nút Gửi; Enter = gửi, Shift+Enter xuống dòng.
5. **Luồng lệnh**: POST `/api/command` {text} → server phân loại keyword (video/render/edit/âm thanh → alpha; code/web/debug/file → beta; không khớp → round-robin) → trả `{task_id, assigned_dept, task_path}`; ghi stub `sokinl-house/data/inbox/<task_id>.json` (`text`, `assigned_dept`, `created_at`, `status:"queued"`, `dispatch:false`). Mặc định KHÔNG gọi `gem-task` (V1). Nếu env `SOKINL_DISPATCH=1` mới được phép chạy `bash .agents/bin/gem-task run <stub.md>`; ghi rõ trong README.
6. **Diễn hoạt giao việc (~6s)**: director đứng → đi tới phòng đích → thẻ task nhỏ (Html) bay sang đầu trưởng phòng → trưởng phòng đứng giơ tay nhận → đi tới bàn sub → sub chuyển working; xong quay về trạng thái suy ra từ dữ liệu thật.
7. **State thật** (`server/agents-state.mjs`, zero-dep, cache 1s): map slot1→alpha, slot2→beta: meta.txt có run + chưa có RESULT.json → head + sub working; RESULT `status=done` ≤60s → done; `failed/stopped/timeout` hoặc `.agents/STOP` → blocked; còn lại idle. Director idle, trừ 8s sau lệnh = working "đang giao việc". Không đọc được `.agents/` → mock chu kỳ 25s để app luôn sống.
8. **Server** (`server/index.mjs`, zero-dep Node): GET `/api/state`, GET `/api/stream` (SSE mỗi 1s, event `employees`), POST `/api/command`; serve tĩnh `dist/` + fallback index.html; chặn path traversal; body ≤64KB; lỗi JSON dạng `{error}`.
9. **`scripts/smoke.sh`**: chọn PORT trống (env override), chạy server nền, chờ `/api/state` ≤20s; assert: JSON parse được, `employees.length ≥ 5`, mỗi phần tử có `id/name/role/state`; POST command trả `assigned_dept` + `task_id` và file inbox tồn tại; SSE nhận ≥1 event trong 4s; GET `/` trả HTML có `id="root"`; trap kill server; in `PASS/FAIL` từng mục; exit 0 chỉ khi tất cả pass.
10. **`README-V1.md`**: cách chạy, thứ tự click để xem demo, bảng map trạng thái thật/mock, biến môi trường, giới hạn V1.

## Acceptance (đo được)
- [ ] `sokinl-house/dist/index.html` tồn tại sau `npm run build`.
- [ ] `node --check` pass cho `server/index.mjs` và `server/agents-state.mjs`.
- [ ] `bash sokinl-house/scripts/smoke.sh` exit 0, in ≥6 dòng PASS.
- [ ] Không file ngoài `sokinl-house/**` bị sửa (nếu workspace là git: `git status --porcelain` chỉ có `sokinl-house/`).
- [ ] Mở `http://127.0.0.1:7787`: thấy phòng ốc + 5 nhân vật; click director → bong bóng chat; gửi lệnh → nhân vật diễn hoạt giao việc; click nhân vật → panel đúng trạng thái.

## Báo cáo
- JSON đúng `.agents/result.schema.json`; nêu files đã ghi, lệnh QC + kết quả từng mục, rủi ro, assumptions, việc tiếp theo.
- Không được báo "done" khi smoke chưa pass; không mở rộng scope ngoài task.
