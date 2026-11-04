# Task: Test tự động cho API backend + tầng dữ liệu studio SoKinL AI

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=40
risk=normal
approved_by=dsh
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T15:05+07:00
write_scope=sokinl-ai/tests/**
qc=test -d sokinl-ai/tests
qc=cd sokinl-ai && node --test tests/ 2>&1 | tail -12 | grep -qE '^# (pass|fail)'
qc=cd sokinl-ai && node --test tests/ >/dev/null 2>&1
-->

## Mục tiêu
Viết bộ test `node:test` (không thêm dependency) cho API backend `sokinl-ai/app/server.mjs` và tầng "DB" file-based (`app/projects.mjs`, `app/jobs.mjs`). Test phải chạy được 2 lần liên tiếp, không phụ thuộc dữ liệu thật của studio.

## Bối cảnh
- Backend: Node HTTP server thuần, chạy `node app/server.mjs`, `PORT`/`HOST` đọc từ env (mặc định 4317/127.0.0.1).
- "DB" ở đây = filesystem: mỗi project là 1 thư mục có `project-data.js`, marker kit, `facts.json`… Không có SQL.
- Endpoint chính (đủ để test): `GET /api/health`, `GET /api/kits`, `GET /api/projects`, `POST /api/route`, `POST /api/projects`, `GET /api/projects/:id`, `GET /api/projects/:id/plan`, `PUT /api/projects/:id/facts`, `GET /api/jobs/:id`, `POST /api/jobs/:id/cancel`, `GET /api/projects/:id/file`, `GET /api/projects/:id/current-job`.
- Đọc trước: `sokinl-ai/app/server.mjs`, `sokinl-ai/app/projects.mjs`, `sokinl-ai/app/jobs.mjs`, `sokinl-ai/app/router.mjs`.

## Việc phải làm
1. Tạo `sokinl-ai/tests/` gồm các file `*.test.mjs`:
   - `api.health.test.mjs` — spawn server với `PORT=<cổng trống>` + `HOST=127.0.0.1`, chờ `/api/health` 200 `{ok:true, version}`; tắt server trong `after()`.
   - `api.projects.test.mjs` — `/api/projects` trả mảng; `GET /api/projects/khong-ton-tai` → 404; id sai định dạng (`../../etc`) → 400/404, không đọc file ngoài workspace.
   - `api.route.test.mjs` — `POST /api/route` với body hợp lệ trả `route` có `kit`/`mode`; body thiếu/sai kiểu → 400; thử 3–4 câu input đại diện (video 9:16, ảnh sản phẩm, so sánh A/B).
   - `store.projects.test.mjs` — tầng dữ liệu với **workspace tạm** (`mkdtemp`): tạo project giả, `listProjects`/đọc project, JSON hỏng → không crash (trả lỗi/giá trị rỗng theo code hiện tại), chặn path traversal.
   - `store.jobs.test.mjs` — vòng đời job (tạo → running → done/failed → cancel) với thư mục tạm và process giả (`node -e "setTimeout(()=>{},500)"`).
2. Mọi test dùng `node:test` + `node:assert/strict`; helper `tests/helpers.mjs` cho spawn server (chờ health, timeout 10s) và tạo workspace tạm (`mkdtemp` + cleanup).
3. Test tuyệt đối **không** ghi vào project thật, không gọi mạng ngoài localhost, không đọc token/`.agents/accounts`.
4. Chạy `cd sokinl-ai && node --test tests/` tới khi xanh; chạy lần 2 để chắc không flaky. Ghi số test pass/fail vào `.agents`-free log: `sokinl-ai/tests/README.md` (mục đích, cách chạy, coverage endpoint).

## Acceptance (đo được)
- [ ] `sokinl-ai/tests/` có ≥ 5 file, tổng ≥ 20 test case, tất cả pass.
- [ ] `cd sokinl-ai && node --test tests/` exit 0, chạy 2 lần liên tiếp đều pass.
- [ ] Có test chứng minh chặn path traversal (`../`) ở ít nhất 2 endpoint/tầng dữ liệu.
- [ ] Có test cho 4 endpoint: health, projects list, project detail 404, route.
- [ ] Không sửa file ngoài `write_scope` (đặc biệt `app/**`, `package.json`).
- [ ] Báo cáo JSON đúng schema.

## Ràng buộc
- Không thêm npm dependency; chỉ Node 20+ builtin (`node:test`, `node:fs`, `node:child_process`, `node:net`).
- Nếu code hiện tại **không thể test** mà không sửa `app/**`: KHÔNG sửa; ghi rõ blocker + đề xuất patch tối thiểu vào RESULT.
- Test không được để lại process treo: mọi server/job phải kill trong `after()`/`afterEach()`, có timeout cứng.
- Chạy ≤ 60s toàn bộ suite.

## Gợi ý kỹ thuật
- Lấy cổng trống: `net.createServer().listen(0)` → đọc `address().port` → close → dùng port đó (chấp nhận race nhỏ, retry 1 lần).
- Chờ server: poll `fetch(http://127.0.0.1:PORT/api/health)` mỗi 100ms, tối đa 10s.
- Test "DB": copy project mẫu tối thiểu do test tự tạo vào `mkdtemp()`; đặt env `SOKINL_WORKSPACE` nếu code hỗ trợ, nếu không thì `cwd` trỏ vào tmp workspace khi spawn server.

## Báo cáo cần có
- Số test/file; output `node --test` lần 1 + lần 2 (tối đa 10 dòng); endpoint/tầng đã cover; blocker nếu có; việc tiếp theo.
