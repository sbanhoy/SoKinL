# Task 0: Git baseline + test runner

**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

**Files:**
- Create: `.git` (qua `git init`), `vitest.config.ts`, `src/lib/id.test.ts`
- Modify: `package.json` (scripts + devDependencies), `.gitignore`

**Deliverable:** `npm test` chạy Vitest xanh; lịch sử git có một commit baseline chứa app nguyên trạng để lùi được.

**Constraints:**
- Dùng `npm`, KHÔNG đổi sang pnpm, KHÔNG xoá `package-lock.json`.
- Không sửa `src/` ngoài việc thêm `src/lib/id.test.ts` mới.
- `.gitignore` phải chứa: `node_modules`, `dist`, `.npm-cache`, `screenshots`.

**Steps:**
1. `git init -q`, viết `.gitignore`, `git add -A && git commit -m "chore: baseline todo app before sync work"`.
2. `npm i -D vitest@^2 --no-audit --no-fund`; thêm `"test": "vitest run"` và `"test:watch": "vitest"` vào scripts.
3. Viết `src/lib/id.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createId } from "./storage";
it("createId không trùng trong 10.000 lần", () => {
  const ids = new Set(Array.from({ length: 10_000 }, () => createId()));
  expect(ids.size).toBe(10_000);
});
```

4. `npm test` → phải PASS. Nếu fail vì `crypto` không có trong môi trường node, tạo `vitest.config.ts` với `test: { environment: "jsdom" }` và `npm i -D jsdom`. Không được đổi `createId` sang cách khác.
5. Commit: `git add -A && git commit -m "test: vitest baseline"`.

**Báo cáo:** ghi ra file `docs/superpowers/plans/briefs/task-0-report.md`: lệnh đã chạy, output rút gọn của `npm test` (số test pass), hash commit, file đã tạo/sửa. Trả lời ngắn gọn trong message cuối: status, commit hash, 1 dòng test summary, lo ngại (nếu có).
