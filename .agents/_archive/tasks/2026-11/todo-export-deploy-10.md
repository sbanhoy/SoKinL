# Task: react-todo export API + deploy config + README sync (Task 10 cuối)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=todo-pwa-9
subagents=no
approved_at=2026-11-02T17:06+07:00
write_scope=react-todo/**
qc=cd react-todo/worker && npx vitest run --silent
qc=cd react-todo && npm test --silent
qc=cd react-todo && npm run build
qc=cd react-todo && grep -q "custom_domain" worker/wrangler.toml && grep -q "run_worker_first" worker/wrangler.toml
qc=cd react-todo && grep -q "handleExport" worker/src/export.ts && grep -q "Xuất JSON" src/App.tsx
qc=cd react-todo && test -f README-sync.md
-->

## Mục tiêu

Có đường lấy dữ liệu ra (`GET /api/export` + nút "Xuất JSON"), cấu hình deploy `viec.kimminso.com`, README vận hành. **KHÔNG deploy** — wrangler chưa login, anh Long sẽ chạy sau.

Repo: `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`. Đọc brief gốc `docs/superpowers/plans/briefs/task-10-brief.md` trước khi code.

## Việc phải làm

1. **Test trước** `worker/test/export.test.ts` (fail rồi mới code):
   - không cookie → 401.
   - có cookie hợp lệ, DB có 2 task (1 `deleted=1`) → 200, `{ tasks: Task[] }`, `tasks.length === 2`, mỗi phần tử đủ 12 field của `Task` trong `shared/types.ts` (`id,title,note,dueDate,priority,done,doneAt,deleted,createdAt,updatedAt,updatedBy,fieldTs`), tombstone vẫn có mặt với `deleted === true`.
2. `worker/src/export.ts`: `handleExport(req, env)` — `await requireAuth(req, env)` sai → 401 `{error:"unauthorized"}`; đọc toàn bộ `tasks` (KHÔNG lọc deleted) bằng `rowToTask` từ `worker/src/sync.ts`; trả `json({ tasks })` với `Cache-Control: no-store`.
3. `worker/src/index.ts`: `route("GET", "/api/export", handleExport)` ; `wrangler.toml` thêm `routes = [{ pattern = "viec.kimminso.com", custom_domain = true }]` và block `[assets]` (`directory = "../dist"`, `not_found_handling = "single-page-application"`, `run_worker_first = ["/api/*"]`). Giữ nguyên `compatibility_date` và `[[d1_databases]]`.
4. `package.json` (root): script `"deploy": "npm run build && wrangler deploy --config worker/wrangler.toml"`; thêm devDependency `wrangler` nếu chưa có (cài bằng `npm i -D wrangler --cache ./.npm-cache`). KHÔNG chạy deploy.
5. `src/App.tsx`: nút "Xuất JSON" trong vùng header/actions hoặc menu — bấm thì `fetch("/api/export")`, nếu 401 hiện thông báo "Đăng nhập lại để xuất dữ liệu", nếu 200 tải file `viec-YYYY-MM-DD.json` bằng Blob + `URL.createObjectURL` (revoke sau). Nút phải ≥44×44 vùng chạm, giữ phong cách UI hiện có, không phá `scripts/verify_ui.py`.
6. `README-sync.md` đúng các mục trong brief gốc: kiến trúc + sơ đồ ASCII, cài đặt lần đầu (login, `d1 create`, dán `database_id`, migrate remote, 2 secret `SETUP_TOKEN`/`SESSION_KEY`, `npm run deploy`), đặt mật khẩu lần đầu, đổi/quên mật khẩu (xoá `meta`), sao lưu (`d1 export` + Time Travel 30 ngày), xuất JSON (nút hoặc curl kèm cookie). Lệnh phải copy-paste chạy được, ghi rõ `--config worker/wrangler.toml` ở mọi lệnh wrangler chạy từ root.

## Acceptance

- [ ] `cd worker && npx vitest run` xanh (40 test cũ + 2 test mới).
- [ ] `npm test` xanh, `npm run build` xanh.
- [ ] Endpoint có thật trong route table; 401 khi không cookie (test chứng minh).
- [ ] `README-sync.md` đủ 6 mục, không bịa domain/ID.
- [ ] Không deploy, không tạo tài nguyên Cloudflare.

## Báo cáo

`docs/superpowers/plans/briefs/task-10-report.md` + commit `feat: deploy config, export endpoint, docs`.
Trả lời cuối: status, commit hash, 1 dòng test summary, việc còn lại cần anh Long làm.
