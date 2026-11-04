# Task 10: Deploy + README + xuất dữ liệu

**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

Task cuối: làm cho app chạy thật ở `viec.kimminso.com`, có đường lấy dữ liệu ra khi cần.
Bước deploy cần anh Long chạy `wrangler login` một lần; nếu chưa đăng nhập, em làm hết phần code,
viết README, và dừng ở bước deploy để anh chạy.

**Files:**
- Create: `worker/src/export.ts`, `worker/test/export.test.ts`, `README-sync.md`
- Modify: `worker/src/index.ts`, `worker/wrangler.toml`, `package.json`, `src/App.tsx` (nút "Xuất JSON")

**Interfaces:**

```ts
// GET /api/export → 200 { tasks: Task[] } (cookie bắt buộc; 401 nếu không)
export async function handleExport(req: Request, env: Env): Promise<Response>;
```

- `wrangler.toml`: thêm `routes = [{ pattern = "viec.kimminso.com", custom_domain = true }]` và
  `[assets] directory = "../dist"`, `not_found_handling = "single-page-application"`,
  `run_worker_first = ["/api/*"]` (để API không bị SPA fallback nuốt).
- `package.json` (root): `"deploy": "npm run build && wrangler deploy --config worker/wrangler.toml"`.

**Tests (`worker/test/export.test.ts`):**
1. không cookie → 401.
2. có cookie, 2 task trong DB (1 đã xoá) → 200, `tasks.length === 2` (export gồm cả tombstone, để khôi phục được),
   và mỗi phần tử có đủ field của `Task`.

**README-sync.md phải có đúng các mục:**
- Kiến trúc một đoạn + sơ đồ ASCII.
- Cài đặt lần đầu: `wrangler login`, `wrangler d1 create todo`, dán `database_id` thật vào `worker/wrangler.toml`,
  `wrangler d1 execute todo --remote --file worker/migrations/0001_init.sql`,
  `wrangler secret put SETUP_TOKEN --config worker/wrangler.toml`,
  `wrangler secret put SESSION_KEY --config worker/wrangler.toml`, `npm run deploy`.
- Đặt mật khẩu lần đầu: mở `https://viec.kimminso.com`, nhập passphrase + setup token.
- Đổi/quên mật khẩu: xoá `meta` bằng `wrangler d1 execute todo --remote --command "DELETE FROM meta"`,
  rồi vào lại trang setup.
- Sao lưu: `wrangler d1 export todo --remote --output backup-YYYYMMDD.sql` (Time Travel 30 ngày).
  Xuất dữ liệu: nút "Xuất JSON" trong app hoặc `curl` kèm cookie.

**Steps:** test trước (fail) → implement export + route → `cd worker && npm test` xanh → README →
`npm run build` → commit `feat: deploy config, export endpoint, docs`.
Sau đó **dừng**: báo anh chạy `wrangler login` nếu chưa, rồi chạy `npm run deploy` (hoặc để em chạy nếu
anh đã đăng nhập). Không tự deploy khi chưa xác nhận.

**Báo cáo:** ghi vào `docs/superpowers/plans/briefs/task-10-report.md`. Trả lời cuối: status, commit hash,
1 dòng test summary, việc còn lại cần anh làm.
