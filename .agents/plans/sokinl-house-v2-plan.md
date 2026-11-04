# PLAN — SOKINL HOUSE 3D: V1 → V2 (digital twin thật)

**Trạng thái:** V1 done (QC 9/9) · V1.1 visual fix đang chạy · V1.5 spec sẵn sàng → dispatch sau khi verify V1.1 · V2 theo lộ trình dưới.
**Quyết định anh chốt 2026-10-23:** planner = **Gemini qua agy + fallback keyword**; duyệt = **bấm Duyệt trong web + whitelist**; roster = **động + GLB nhân vật đẹp hơn**; tunnel = chưa cần (risk=high khi bật).
**Nguyên tắc:** mỗi bản giao qua `.agents/` (Gemini worker); DSH viết spec + verify bằng script/ảnh; không golive public.

## 1. Giới hạn V1

### Chức năng
1. Lệnh chỉ ghi stub `data/inbox/*.json`; **chưa dispatch thật** `gem-task run`.
2. Chat **một chiều**: không lịch sử hội thoại, không xem RESULT.md/artifact/token.
3. **Không điều khiển** run: không stop/requeue; `.agents/STOP` chỉ hiển thị blocked.
4. Chưa có **task board** (queue + history 24h).

### Bridge / dữ liệu
5. Mapping cứng **slot1→Alpha, slot2→Beta**; không hiển thị "chờ slot".
6. **Subagent thật không ánh xạ**: luôn vẽ 2 sub giả định, không đọc subagent worker spawn.
7. Trạng thái **thô**: run đang chạy ⇒ head+sub cùng working; không % thật; không phát hiện run treo; log panel có thể rỗng.
8. **Mock fallback 25s** khi `.agents/` trống dễ gây hiểu nhầm.
9. Phụ thuộc format `meta.txt`/`RESULT.json`; chưa có `schema_version`.

### Kỹ thuật / UX
10. Roster **hardcode 5 người, 3 phòng**.
11. Primitive low-poly: lerp/waypoint, không pathfinding, animation thô.
12. **Chưa responsive mobile**; chưa lazy-split three (bundle 1MB/278KB gzip).
13. Server **không auth**, chỉ localhost; dispatch thật cần gate.
14. Chưa có **E2E/visual regression** (smoke chỉ test API; ảnh do DSH chụp tay).
15. Chưa deploy/ra ngoài máy; không âm thanh, không i18n, không theme sáng.

## 2. V1.5 — LIVE BRIDGE (spec: `.agents/tasks/sokinl-house-v1-5-live-bridge.md`)
1. Chatbox → **task spec nháp** từ template (mục tiêu = lệnh; scope trung tính `sokinl-house/data/jobs/<id>/**`; qc `test -f .../JOB.md`; risk=normal) → panel Preview + nút **Duyệt & giao**.
2. POST `/api/dispatch`: header `X-SOKINL-APPROVE` (token `.agents/state/web-token`), whitelist scope, rate-limit 1 lệnh/30s, chặn khi `.agents/STOP`; chạy `$GEM_TASK_BIN run <spec>` (mặc định `bash .agents/bin/gem-task run`).
3. **Queue thật**: hết slot → `gem-task enqueue`; nhân vật "chờ slot" (hourglass); đọc slot thật từ `.agents/.locks/slots` + `MAX_PARALLEL` trong `.agents/config.env`.
4. **Live run**: RESULT.md ≤40 dòng sau xong, tail ≤20 dòng log, token; nút **Dừng** (STOP + confirm 2 bước), **Requeue** khi fail.
5. `/api/state` v2: `{version, server_time, slots[], queue[], runs[], history[], employees[]}` — tương thích V1.
6. History `data/history.jsonl` + panel lịch sử lệnh; `README-V1.5.md`.
7. Acceptance: build + `node --check` 4 file server + smoke mở rộng (≥11 check: draft, token thiếu→403, STOP→423, rate-limit→429, dispatch stub qua `GEM_TASK_BIN`, history, state v2) + DSH chụp ảnh xác nhận UI.

## 3. V2 — DIGITAL TWIN
1. **Planner Gemini**: `agy -p` headless, timeout 25s → JSON `{title, dept, write_scope, qc[], effort, timeout_min}` → preview; fallback keyword V1 khi lỗi/timeout. Worker Gemini miễn phí; không gọi model trả tiền (token anh trả chỉ cho DSH).
2. **Roster động + GLB**: `sokinl-house/roster.json` (phòng, người, ghế, màu, slot map) sinh cảnh; nhân vật GLB **CC0** (ưu tiên Kenney/Quaternius) lưu `public/models/*.glb` ≤5MB, `public/models/LICENSE.md` ghi nguồn + license; **fallback procedural** nếu thiếu file; `useGLTF` + `SkeletonUtils.clone`; animation idle/walk/typing/celebrate.
3. **Subagent thật**: mở rộng `.agents/result.schema.json` thêm `subagents:[{id,name,role,status,task}]` (optional, tương thích bản cũ) → mỗi subagent = 1 nhân viên 3D.
4. **Nhân bản phòng** = số slot thật (`MAX_PARALLEL`); task tăng → nhân vật sang phòng trống.
5. **Điều khiển nâng**: camera follow, chế độ an ninh từng phòng, timeline 24h, ngày/đêm theo giờ VN.
6. **Mobile + performance**: responsive/touch orbit; lazy dynamic import three; first-load <300KB gzip.
7. **Deploy** (risk=high, chờ anh): Tailscale/Cloudflare Tunnel + basic auth; mặc định localhost.
8. **Test**: `scripts/visual-qc.mjs` (Playwright: 0 console error, chatbox→duyệt→chạy, 2 ảnh) + `api-test.mjs` trong `qc=` mọi task; baseline ảnh `out/baseline-<ver>.png`.

## 4. Dữ liệu & an toàn (prep)
- `data/history.jsonl`: `{id, text, draft, approved_at, run_id, status, created_at}`.
- Token duyệt: `.agents/state/web-token` (random 32 hex, sinh lần đầu, mode 0600); server so sánh constant-time.
- Whitelist scope: V1.5 chỉ `sokinl-house/**`; V2 mở `content-*/**` khi khai báo; cấm `.agents/**`, `~/.claude/**`, `sokinl-ai/**`, `AGENTS.md`.
- Planner không tự đặt `risk=high`; golive/xoá/tiền luôn blocked chờ anh.
- Test không chạy task thật: smoke dùng `GEM_TASK_BIN=/tmp/stub-gem-task.sh`.
- Asset GLB: chỉ CC0, tải 1 lần vào `public/models/`, không CDN runtime; ghi license + nguồn; nếu tải fail giữ procedural.

## 5. Thứ tự thực hiện
V1.1 (đang chạy) → DSH verify ảnh+smoke → dispatch V1.5 → verify (smoke mở rộng + ảnh) → V2 task planner/roster/GLB song song (slot cho phép) → V2 còn lại → báo cáo anh từng bản.
