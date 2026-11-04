# Task 1 report — Luật merge dùng chung (`shared/`)

**Status:** DONE
**Commit:** `450008a0b7b562058d90a35b230914243dc6fa8d` (`450008a feat(shared): field-level LWW merge`, branch `main`)
**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

## Files

| File | Việc |
|---|---|
| `shared/types.ts` | Create — `DueDate`, `Task`, `TaskPatch`, `Op` đúng nguyên văn brief |
| `shared/merge.ts` | Create — `emptyTask`, `applyOp`, re-export types |
| `shared/merge.test.ts` | Create — 7 test bodies copy nguyên văn từ brief |
| `tsconfig.json` | Modify — `include: ["src", "vite.config.ts"]` → `["src", "shared", "vite.config.ts"]` |

Không thêm dependency nào. Không đổi file nào khác.

## Trình tự (TDD: đỏ trước, xanh sau)

1. Viết `shared/merge.test.ts` trước, chạy:

```
$ npm test -- shared/merge.test.ts
 FAIL  shared/merge.test.ts [ shared/merge.test.ts ]
Error: Failed to load url ./merge (resolved id: ./merge) ...
 Test Files  1 failed (1)   Tests  no tests
```

Đỏ đúng vì thiếu module, không phải fail logic.

2. Implement `shared/types.ts` + `shared/merge.ts`, chạy lại:

```
$ npm test -- shared/merge.test.ts
 ✓ shared/merge.test.ts (7 tests) 1ms
 Test Files  1 passed (1)      Tests  7 passed (7)
```

3. Thêm `"shared"` vào `tsconfig.include`, typecheck + build:

```
$ npx tsc --noEmit
tsc exit=0

$ npm run build
> tsc --noEmit && vite build
✓ 33 modules transformed.
dist/assets/index-BCB-iFVh.js   154.85 kB │ gzip: 50.15 kB
✓ built in 217ms
```

4. Toàn bộ suite:

```
$ npm test
 ✓ shared/merge.test.ts (7 tests) 2ms
 ✓ src/lib/id.test.ts (1 test) 5ms
 Test Files  2 passed (2)      Tests  8 passed (8)
```

Lần chạy tsc đầu tiên sau khi thêm `shared` báo `TS6196: 'MissingPatchKey' is declared but never used`
(tôi thử một type-assert exhaustiveness kiểu alias). Đã thay bằng mapped-type const, xem dưới. Đây là
lỗi duy nhất trong quá trình làm, không liên quan logic merge.

## Cách implement (bám đúng 4 luật của brief)

```ts
export function applyOp(current: Task | null, op: Op, at: number): Task {
  const base = current ?? emptyTask(op.taskId, "", at, op.deviceId);
  const fieldTs: Record<string, number> = { ...base.fieldTs };   // luật 4: object mới
  const next: Task = { ...base, fieldTs };

  for (const key of PATCH_KEYS) writeField(next, op.patch, fieldTs, key, at);

  next.updatedAt = Math.max(base.updatedAt, at);                  // luật 3
  next.updatedBy = op.deviceId;
  return next;
}

function writeField(next, patch, fieldTs, key, at): void {
  const value = patch[key];
  if (value === undefined) return;              // patch không chứa key → bỏ qua
  if (at < (fieldTs[key] ?? 0)) return;         // luật 2: chỉ ghi khi at >= stamp cũ
  next[key] = value;
  fieldTs[key] = at;
}
```

- Luật 1: `current === null` → `base = emptyTask(op.taskId, "", at, op.deviceId)` nên `createdAt = at`.
- Luật 2: dùng `fieldTs` của chính field, `?? 0` cho lần sửa đầu. `at` (thời điểm merge) là stamp, đúng
  như brief, không phải `op.ts`.
- Luật 3: `updatedAt = Math.max(base.updatedAt, at)` — nên op cũ đến muộn không kéo lùi `updatedAt`.
- Luật 4: `fieldTs` là spread mới; test `after.fieldTs).not.toBe(before.fieldTs)` xác nhận.
- `value === undefined` được skip, `null` thì ghi thật (cần cho `dueDate: null`, `doneAt: null`).

**Chống mất field về sau:** `PATCH_KEYS` không hard-code mảng, mà dựng từ

```ts
const PATCH_KEY_NAMES: { readonly [K in keyof TaskPatch]: K } = { title: "title", ... };
const PATCH_KEYS: readonly (keyof TaskPatch)[] = Object.values(PATCH_KEY_NAMES);
```

Mapped type bắt buộc đủ mọi key của `TaskPatch`: task sau thêm field vào `TaskPatch` mà quên merge sẽ
lỗi typecheck ngay, thay vì âm thầm bỏ field.

`shared/merge.ts` có `export * from "./types"` để task sau import một chỗ (`import { applyOp, type Op }
from "../shared/merge"`) vẫn chạy, đúng như test brief đang làm.

## Verify lại từ máy sạch

```
$ cd react-todo && git status --short
(trống)
$ git rev-parse HEAD
450008a0b7b562058d90a35b230914243dc6fa8d
```

## Lo ngại

1. Brief nói commit trên `master`, nhưng repo đang ở branch `main` (Task 0 tạo vậy). Tôi commit trên
   branch hiện tại là `main`, không tạo branch mới, không push. Nếu plan sau hard-code `master` thì cần
   sửa plan hoặc đổi tên branch.
2. Đã sửa `tsconfig.json` dù `npm run build` không hề báo thiếu file: nếu không thêm `shared`, `tsc
   --noEmit` **không** typecheck `shared/` (chỉ `include` mới được check), tức là code merge sẽ không
   được kiểm tra type trong CI. Đây là thay đổi có chủ ý, không phải chữa cháy.
3. `applyOp` tin `at` do caller truyền. Nếu task sau truyền `Date.now()` của client lệch giờ thì LWW
   vẫn sai thứ tự; brief không quy định chỗ này nên tôi không tự thêm logic (server time / HLC).
