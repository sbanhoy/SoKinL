# Task 2 report — Worker skeleton, D1 schema, health

**Status:** DONE_WITH_CONCERNS
**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`
**Branch:** `main` (không tạo branch, không push)
**Commit:** `aa06e1c60c2a42444f4426bdd7417320248fa8df` — `feat(worker): skeleton, schema, health`

## 1. Version thật đã cài (worker/package.json)

| Package | Brief yêu cầu | Đã cài | Ghi chú |
|---|---|---|---|
| `@cloudflare/vitest-pool-workers` | `^0.5` | **0.12.0** | 0.5.41 hỏng vì đường dẫn có dấu cách, xem §3 |
| `vitest` | `^2` | **3.2.7** | pool 0.12 peer `2.0.x - 3.2.x`; root vẫn vitest 2.1.9, không đụng |
| `wrangler` | `^3` | **4.57.0** | pin đúng bản pool 0.12 bundle, để `wrangler deploy/types` khớp runtime test |
| `typescript` | `^5.6` | **5.9.3** | |
| `@cloudflare/workers-types` | `^4` | **4.20260702.1** | wrangler 4.156 đòi workers-types ^5 nên phải pin wrangler 4.57 |
| transitive | — | workerd `1.20260103.0`, miniflare `4.20260103.0` | do pool 0.12 kéo vào |

Node: `v26.13.0` · npm: `11.20.0` · cài bằng `npm i -D ... --cache ./.npm-cache` **trong `worker/`** (cache riêng `worker/.npm-cache`, đã bị `.gitignore` bắt bởi pattern `.npm-cache`).

## 2. File đã tạo

```
worker/package.json              worker/tsconfig.json
worker/package-lock.json         worker/vitest.config.ts
worker/wrangler.toml             worker/migrations/0001_init.sql
worker/src/index.ts              worker/src/db.ts
worker/test/apply-migrations.ts  worker/test/health.test.ts
worker/test/env.d.ts             (thêm ngoài brief, xem §4)
vitest.config.ts                 (root, thêm ngoài brief, xem §4)
```

`wrangler.toml`, migration SQL, `vitest.config.ts` của worker, `apply-migrations.ts`, `health.test.ts` **giữ nguyên văn bản brief**. Schema đúng từng dòng (tasks, events, ops_seen, login_fails, meta, counter + index + INSERT counter=0).

## 3. Vì sao lệch version (bắt buộc, không phải chọn cho mới)

Cài đúng cặp brief (`wrangler@^3 vitest@^2 @cloudflare/vitest-pool-workers@^0.5`) rồi chạy thật:

1. **Chặn cứng #1 — pool 0.5 đòi `nodejs_compat`:**
   `Error: In project vitest.config.ts's configuration file wrangler.toml, compatibility_flags must contain one of "nodejs_compat"/"nodejs_compat_v2".`
   Brief không có flag này trong `wrangler.toml`, và thêm flag sẽ làm sai file cấu hình "verbatim".
2. **Chặn cứng #2 — pool 0.5 hỏng với đường dẫn có dấu cách** (workspace này là `Content Creater`):
   ```
   Error: No such module "Users/luongthanhvanlong/VScode/Content Creater/react-todo/worker/node_modules/vitest/dist/file:/...threads.js"
   ```
   Đây là bug percent-encode specifier của pool cũ, không workaround được nếu không symlink ra path khác (không chấp nhận được cho repo thật).

Đã thử tăng dần. **0.12.0 là bản cuối còn export `./config`** (`defineWorkersConfig`, `readD1Migrations`) nên 4 file cấu hình brief vẫn dùng được nguyên văn. Từ 0.13.0 trở đi chỉ còn export `.` + `./types`, API config đổi sang kiểu vitest 4 (`defineWorkersProject`) → phải sửa file config, lệch nhiều hơn. Vì vậy chọn 0.12.0 + vitest 3.2.7 + wrangler 4.57.0.

`@cloudflare/vitest-pool-workers@0.12.0` **không** đòi `nodejs_compat` (tự thêm flag khi chạy), nên `wrangler.toml` giữ đúng brief.

## 4. Hai file thêm ngoài danh sách brief

- **`worker/test/env.d.ts`** — khai báo `ProvidedEnv extends Env { TEST_MIGRATIONS: D1Migration[] }`. Không có file này `tsc --noEmit` báo `Property 'DB' does not exist on type 'ProvidedEnv'` ở cả 2 file test. Không sửa test nào.
- **`vitest.config.ts` ở root** — root `npm test` quét cả `worker/test/health.test.ts` và chết vì `cloudflare:test` (root chạy vitest 2, không có pool Cloudflare):
  ```
  FAIL worker/test/health.test.ts — Failed to load url cloudflare:test
  Test Files 1 failed | 2 passed (3)
  ```
  Đã thêm config riêng cho vitest root, `exclude: [...configDefaults.exclude, "worker/**"]`, kèm plugin react. **Root `package.json` không bị sửa.** `vite.config.ts` cũng giữ nguyên (xem §6).

## 5. Lệnh + output kiểm chứng

```bash
cd worker && npm test
#  ✓ test/health.test.ts (3 tests) 16ms
#  Test Files  1 passed (1)
#        Tests  3 passed (3)

cd worker && npx tsc --noEmit    # exit 0
cd .. && npm test                # Test Files 2 passed (2) / Tests 8 passed (8)
cd .. && npx tsc --noEmit        # exit 0
cd .. && npm run build           # ✓ built in 219ms
git status --short               # clean sau commit
```

`route()` + default handler đúng interface brief: `GET /api/health` → 200 `{"ok":true,"db":true}` (có `await env.DB.prepare("SELECT 1 AS ok").first()` thật), route lạ → 404 `{"error":"not_found"}`, handler throw → 500 `{"error":"internal"}` (chỉ `console.error` nội bộ, response không có stack). Router viết tay bằng `Map`, không Hono.

`Env` được khai báo trong `src/db.ts` và re-export từ `src/index.ts`, nên task 3 import `Env` từ `./db` hay `./index` đều được.

## 6. Concerns

1. **Compat date lệch runtime (chấp nhận được):** `compatibility_date = "2026-10-01"` mới hơn workerd `2026-01-03` nên mỗi lần chạy test in:
   `[mf:warn] The latest compatibility date supported by the installed Cloudflare Workers Runtime is "2026-01-03", but you've requested "2026-10-01". Falling back to "2026-01-03"...`
   Test vẫn pass, chỉ là cờ mới sau 2026-01-03 không bật. Muốn hết cảnh báo phải lên pool 0.23 + vitest 4 + đổi API config. Đề xuất: để nguyên, task 3 không dùng feature gated.
2. **`tsconfig.json` thêm `skipLibCheck: true`** ngoài các field brief. Bắt buộc: `@cloudflare/workers-types/experimental` khai báo trùng DOM lib (TS6200/TS2717…) và types của vitest cần `@types/node` mà worker không cài. Bỏ `skipLibCheck` là `tsc` đổ hàng trăm lỗi trong `node_modules`.
3. **`db` health chỉ chứng minh query chạy được**, không kiểm tra schema; test "counter = 0" mới là test schema. Đúng như brief, không thêm test.
4. **Nhánh 500 chưa có test** (brief chỉ cho 3 test, giữ nguyên). Đã đọc code, catch bao toàn bộ handler.
5. **Sandbox noise:** wrangler cố ghi log vào `~/Library/Preferences/.wrangler/logs` và bị `EPERM` khi chạy trong sandbox; không ảnh hưởng kết quả test (dùng `WRANGLER_LOG_PATH` khi cần im). Không đưa file log nào vào repo.
6. **`wrangler deploy` thật sẽ fail** vì `database_id = "local-dev"` là placeholder đúng như brief; task deploy sau này phải thay bằng ID D1 thật.
