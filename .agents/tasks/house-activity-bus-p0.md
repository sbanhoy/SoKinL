# Task: P0 — Activity Bus thật cho SOKINL HOUSE (editor + DSH + gem-task)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=lead
approved_at=2026-10-27T16:05+07:00
write_scope=sokinl-house/server/activity-bus.mjs
write_scope=sokinl-house/server/agents-state.mjs
write_scope=sokinl-house/scripts/test-activity-bus.mjs
write_scope=sokinl-house/data/activity-schema.md
write_scope=sokinl-ai/app/house-activity.mjs
write_scope=sokinl-ai/app/jobs.mjs
write_scope=sokinl-ai/app/server.mjs
write_scope=tools/house-pulse.sh
subagents=no
qc=node --check sokinl-house/server/activity-bus.mjs
qc=node --check sokinl-house/server/agents-state.mjs
qc=node --check sokinl-ai/app/house-activity.mjs
qc=node --check sokinl-ai/app/jobs.mjs
qc=bash -n tools/house-pulse.sh
qc=HOUSE_ACTIVITY_FILE=/tmp/house-activity-test.jsonl node sokinl-house/scripts/test-activity-bus.mjs
qc=HOUSE_ACTIVITY_FILE=/tmp/house-editor-test.jsonl node sokinl-ai/scripts/test-house-activity.mjs
-->

## Mục tiêu

Nối **hoạt động thật** từ Editor (sokinl-ai) và từ phiên DSH vào SOKINL HOUSE, qua một **activity bus dạng file JSONL**. House chỉ đang đọc `.agents/` (gem-task) nên editor/DSH làm gì house cũng không biết. P0 phải làm `/api/state?v=3` phản ánh đúng activity thật: phòng sáng khi có người thật làm việc, nhân viên có task + phase, feed hoạt động.

**KHÔNG sửa UI, KHÔNG build lại dist, KHÔNG restart service, KHÔNG bật HOUSE_MOCK_ACTIVITY.** Hoàn toàn dùng node builtins, không cài thêm package.

## Kiến trúc bắt buộc (file-based, không HTTP)

Một file duy nhất: `<workspace>/sokinl-house/data/activity.jsonl` (mỗi dòng 1 JSON, append-only).
Env override `HOUSE_ACTIVITY_FILE` (dùng cho test) phải được cả 3 phía tôn trọng.

Schema dòng (viết vào `sokinl-house/data/activity-schema.md`):
```json
{"ts":"2026-10-27T09:05:12.345Z","source":"editor|dsh","dept":"p1","employee":"Mai Anh",
 "task":"Dựng video Từ vượn đến người v2","phase":"render chương 3/8","progress":42,
 "state":"working|done|failed|idle","project":"human-evolution-10min","artifact":"projects/.../out.mp4",
 "event_id":"uuid"}
```
Ghi atomic bằng `fs.appendFileSync` với dòng ≤ 4KB.

## Việc phải làm

1. **`sokinl-house/server/activity-bus.mjs` (mới, ~120 dòng)**
   - `getActivityFilePath()` (tôn trọng `HOUSE_ACTIVITY_FILE`, mặc định `sokinl-house/data/activity.jsonl`).
   - `readActivityEvents({limit=500})`: đọc file an toàn (file thiếu/hỏng dòng → bỏ qua, không throw), parse JSON, sort theo ts.
   - `summarizeActivity({now=Date.now(), liveWindowMs=120000, staleMs=900000})`: trả
     `{live:[...], feed:[last 50], byDept:{p1:[...],...}}`.
     - `live`: event `state==='working'` và `now-ts <= liveWindowMs`; thêm `age_seconds`, `stale` (age>staleMs).
     - Event `done/failed/idle` không nằm trong live nhưng nằm trong feed.
     - Nếu 2 event cùng source+project: lấy event mới nhất (mỗi nguồn 1 task live).
   - `emitActivity(event)`: append 1 dòng (tự thêm ts/event_id nếu thiếu), chịu lỗi im lặng.

2. **`sokinl-house/server/agents-state.mjs` (sửa, tối thiểu)**
   - Trong `getAgentsStateV3()`: đọc activity qua activity-bus, merge vào state V3:
     - Thêm top-level `activity`: `{generator:'sokinl-activity-v1', updated_at, live, feed}`.
     - Với mỗi department `p1..p4`: thêm `activity_live` (mảng live của phòng), `activity_last` (event mới nhất phòng), `activity_count_15m`.
     - **Room/status**: nếu phòng có `activity_live` và hiện tại room đang `idle` (không có .agents run thật) thì set room status `'working'` + task object đúng shape house UI đang dùng:
       `{id, description, started_at, duration_seconds, progress, logs}` — description lấy `task` + `phase`, logs lấy 3 dòng gần nhất từ feed của phòng. **Không ghi đè run thật của `.agents`** (ưu tiên .agents nếu có).
     - **Employee**: gán event live vào 1 employee cố định của phòng (hash `project+source` → chọn trong `roster.departments[i].employees`, bỏ `head` nếu không cần) → `employee.activity = {task, phase, progress, state, project, updated_at}`. Không đổi tên/role/thứ tự.
     - Cache: phải invalidate khi mtime/kích thước `activity.jsonl` đổi (so sánh mtime+size). KHÔNG làm chậm state quá 100ms.
   - Nếu activity rỗng: giữ nguyên hành vi cũ (idle thật).

3. **`tools/house-pulse.sh` (mới, ~40 dòng, bash + python3 inline)**
   - Dùng:
     `bash tools/house-pulse.sh working "Dựng video Từ vượn đến người v2" --dept p1 --phase "render chương 3/8" --progress 42 --project human-evolution-10min [--artifact path] [--employee "Mai Anh"]`
     `bash tools/house-pulse.sh done "Render xong master-16x9.mp4" --dept p1 --progress 100 --project ... [--artifact ...]`
     `bash tools/house-pulse.sh idle "Hết việc" --dept p1`
   - Ghi 1 dòng JSONL vào `sokinl-house/data/activity.jsonl` (tôn trọng `HOUSE_ACTIVITY_FILE`), source=`dsh`, dùng python3 `json.dump` + `fcntl.flock` để không chen dòng giữa các process. In ra dòng "pulse: <state> <dept> ..." để DSH verify.

4. **`sokinl-ai/app/house-activity.mjs` (mới, ~60 dòng)**
   - `emitHouseActivity(event)`: xác định file = `HOUSE_ACTIVITY_FILE` hoặc `path.resolve(SOKINL_AI_ROOT,'..','sokinl-house','data','activity.jsonl')`; append JSONL, source=`editor`, thêm ts/event_id; **không bao giờ throw** (house path thiếu → no-op).
   - `deptForProject/projectMeta`: đọc `project.json`/`meta.json` nếu có (`dept` field), mặc định `p1` (studio video).
   - `projectName(dir)`: lấy tên thư mục project.

5. **`sokinl-ai/app/jobs.mjs` (sửa, hook tối thiểu)**
   - Trong `JobRunner.create()`: emit `state=working`, `task = "<project> · <action>"`, `phase='khởi động'`, `progress=0`, `project=projectId/dir name`.
   - Ở nơi step tiến triển (chỗ set `job.currentStep`/push log/step start): emit `working` với `progress` ước tính theo index step/tổng steps (1 dòng ở đúng 1 chỗ).
   - Khi job done (chỗ set `state='done'`): emit `done`, `progress=100`, `artifact` = artifact chính nếu biết (outDir/out.mp4), `phase='hoàn tất'`.
   - Khi job fail/error/cancel: emit `failed`/`idle` với `phase=error.message` (cắt 120 ký tự).
   - Không emit trong vòng lặp log dày đặc (chống spam): tối đa 1 event / 3 giây / job.

6. **`sokinl-ai/app/server.mjs` (sửa, hook tối thiểu)**
   - Khi tạo project mới (route tạo project) emit `working` ngắn `task="Tạo project <name>"`, `phase='khởi tạo'`, `progress=0`, rồi `idle` ngay sau đó (2 dòng liền nhau được).
   - Không đụng auth/passcode hay route khác.

7. **Tests**
   - `sokinl-house/scripts/test-activity-bus.mjs`: dùng `HOUSE_ACTIVITY_FILE=/tmp/...`, append event `working` p1 → `summarizeActivity` có live/1 event; append `done` → live rỗng, feed 2; event ts cũ (10 phút) → không live; file thiếu → không throw; assert state merge bằng cách import `getAgentsStateV3()` với `HOUSE_ACTIVITY_FILE` trỏ temp **và** `WORKSPACE_ROOT` giữ mặc định (chấp nhận state thật của .agents) → assert department p1 có `activity_live`/room working khi không có run thật. Exit code 0/1 rõ ràng, in "PASS ..." từng mục.
   - `sokinl-ai/scripts/test-house-activity.mjs` (được tạo bởi task, thư mục `sokinl-ai/scripts/` được phép): set `HOUSE_ACTIVITY_FILE` temp → import `emitHouseActivity` → gọi 2 event → assert 2 dòng JSONL đúng schema, source=editor; path không tồn tại → no-op không throw.

## Acceptance (đo được)
- [ ] 7 lệnh `qc=` pass (chạy đúng từ workspace root).
- [ ] `activity-schema.md` mô tả đủ schema + ví dụ + cách house merge.
- [ ] Không file nào ngoài `write_scope` bị sửa (đặc biệt: không sửa `src/**`, `dist/**`, `.agents/**`, `roster*.json`).
- [ ] Không restart service, không `npm install`, không bật mock.
- [ ] `RESULT.md`: tóm tắt, file + dòng thay đổi chính, snippet JSON của `activity` trong state V3 (từ test), lệnh restart house/editor để DSH chạy, rủi ro.

## Ràng buộc
- Workspace root: `/Users/luongthanhvanlong/Documents/VScode/Content Creater`.
- House đang chạy dưới launchd `com.sokinl.house.plist` (port 7787) — **không restart**, DSH sẽ restart sau khi verify.
- Editor đang tắt — không cần bật để test (test bằng module import).
- Code ngắn gọn, thuần node builtins; comment tiếng Việt 1 dòng/khối.
- Nếu gặp chỗ code hiện tại khác mô tả: bám code thật, ghi chú lại trong RESULT.md, không mở rộng phạm vi.
