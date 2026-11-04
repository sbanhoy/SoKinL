# Task 2: Worker skeleton, D1 schema, health

**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

Worker này là backend duy nhất. Task này chỉ dựng khung + schema + 1 route để các task sau có chỗ gắn.
Chưa có auth, chưa có sync.

**Files:**
- Create: `worker/package.json`, `worker/wrangler.toml`, `worker/tsconfig.json`, `worker/vitest.config.ts`,
  `worker/test/apply-migrations.ts`, `worker/migrations/0001_init.sql`, `worker/src/index.ts`,
  `worker/src/db.ts`, `worker/test/health.test.ts`

**Interfaces (exact, các task sau dùng):**

```ts
export interface Env {
  DB: D1Database;
  SETUP_TOKEN: string;   // Task 3 dùng
  SESSION_KEY: string;   // Task 3 dùng
}
export type Handler = (req: Request, env: Env) => Promise<Response>;
export function route(method: string, path: string, handler: Handler): void; // đăng ký vào bảng nội bộ
export default { fetch(req: Request, env: Env): Promise<Response> };
```

`GET /api/health` → 200 `{"ok":true,"db":true}` (phải thật sự `await env.DB.prepare("SELECT 1").first()`
để `db` có nghĩa). Route không tồn tại → 404 `{"error":"not_found"}`. Handler ném lỗi → 500 `{"error":"internal"}`,
không lộ stack.

**Migrations `worker/migrations/0001_init.sql`:**

```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  due_date TEXT,
  priority INTEGER NOT NULL DEFAULT 0,
  done INTEGER NOT NULL DEFAULT 0,
  done_at INTEGER,
  deleted INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  updated_by TEXT NOT NULL DEFAULT '',
  field_ts TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX idx_tasks_deleted ON tasks(deleted);
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id TEXT NOT NULL,
  patch TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE TABLE ops_seen (op_id TEXT PRIMARY KEY, at INTEGER NOT NULL);
CREATE TABLE login_fails (ip TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX idx_login_fails ON login_fails(ip, at);
CREATE TABLE meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE counter (v INTEGER NOT NULL);
INSERT INTO counter (v) VALUES (0);
```

**`worker/wrangler.toml`:**

```toml
name = "todo"
main = "src/index.ts"
compatibility_date = "2026-10-01"

[[d1_databases]]
binding = "DB"
database_name = "todo"
database_id = "local-dev"
```

**`worker/vitest.config.ts`** (recipe chính thức của Cloudflare):

```ts
import { defineWorkersConfig, readD1Migrations } from "@cloudflare/vitest-pool-workers/config";

export default defineWorkersConfig(async () => {
  const migrations = await readD1Migrations("./migrations");
  return {
    test: {
      setupFiles: ["./test/apply-migrations.ts"],
      poolOptions: {
        workers: {
          wrangler: { configPath: "./wrangler.toml" },
          miniflare: {
            bindings: { TEST_MIGRATIONS: migrations, SETUP_TOKEN: "test-token", SESSION_KEY: "test-key" },
            d1Databases: ["DB"],
          },
        },
      },
    },
  };
});
```

**`worker/test/apply-migrations.ts`:**

```ts
import { applyD1Migrations, env } from "cloudflare:test";
await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
```

**`worker/test/health.test.ts`:**

```ts
import { env, SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

describe("health", () => {
  it("GET /api/health trả 200 {ok:true, db:true}", async () => {
    const res = await SELF.fetch("https://x/api/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, db: true });
  });
  it("route lạ trả 404 not_found", async () => {
    const res = await SELF.fetch("https://x/api/nope");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "not_found" });
  });
  it("schema đã áp: bảng tasks tồn tại và counter bắt đầu từ 0", async () => {
    const row = await env.DB.prepare("SELECT v FROM counter").first<{ v: number }>();
    expect(row?.v).toBe(0);
  });
});
```

**`worker/package.json`:** name `todo-worker`, private, type module, scripts
`"test": "vitest run"`, `"deploy": "wrangler deploy"`, `"types": "wrangler types"`.
devDependencies: `wrangler@^3`, `vitest@^2`, `@cloudflare/vitest-pool-workers@^0.5`, `typescript@^5.6`,
`@cloudflare/workers-types@^4`. Cài bằng `npm i -D ...` trong `worker/` để có lock riêng.

**`worker/tsconfig.json`:** `target: ES2022`, `module: ES2022`, `moduleResolution: bundler`,
`types: ["@cloudflare/workers-types/experimental", "@cloudflare/vitest-pool-workers"]`, `strict: true`,
`include: ["src", "test", "../shared"]`.

**Steps:** viết `health.test.ts` + migrations trước, `cd worker && npm i -D ... && npm test` thấy fail
(chưa có `src/index.ts`), implement `src/index.ts` + `src/db.ts`, chạy `npm test` tới khi 3/3 pass,
rồi commit `feat(worker): skeleton, schema, health`.

**Ghi chú bắt buộc:**
- Nếu `@cloudflare/vitest-pool-workers@^0.5` không tương thích `vitest@^2` với wrangler@^3, chọn cặp
  version tương thích gần nhất và **ghi lại version thật** trong report; đừng hạ cấp vitest ở root.
- Router viết tay, KHÔNG thêm Hono hay framework nào.
- Không tạo `worker/node_modules` trong git; thêm `worker/node_modules` vào `.gitignore` nếu chưa có.

**Báo cáo:** ghi đầy đủ vào `docs/superpowers/plans/briefs/task-2-report.md` (version đã cài, lệnh, output, commit).
Trả lời cuối: status, commit hash, 1 dòng test summary, lo ngại.
