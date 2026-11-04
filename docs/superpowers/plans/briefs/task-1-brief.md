# Task 1: Luật merge dùng chung (`shared/`)

**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

Đây là luật đồng bộ duy nhất, dùng chung cho web và worker. Sai chỗ này là mất dữ liệu, nên type và
tên hàm phải đúng y như dưới đây — các task sau import trực tiếp.

**Files:**
- Create: `shared/types.ts`, `shared/merge.ts`, `shared/merge.test.ts`
- Modify: `tsconfig.json` (thêm `"shared"` vào `include`) nếu `npm run build` báo thiếu file

**Interfaces (exact):**

```ts
export type DueDate = string | null; // 'YYYY-MM-DD'

export interface Task {
  id: string;
  title: string;
  note: string;
  dueDate: DueDate;
  priority: 0 | 1;
  done: boolean;
  doneAt: number | null;
  deleted: boolean;
  createdAt: number;
  updatedAt: number;
  updatedBy: string;
  fieldTs: Record<string, number>;
}

export type TaskPatch = Partial<
  Pick<Task, "title" | "note" | "dueDate" | "priority" | "done" | "doneAt" | "deleted">
>;

export interface Op {
  opId: string;
  taskId: string;
  patch: TaskPatch;
  ts: number;
  deviceId: string;
}

export function emptyTask(id: string, title: string, at: number, deviceId: string): Task;

/** Áp một op lên trạng thái hiện tại (null = task chưa tồn tại). Trả Task MỚI, không mutate. */
export function applyOp(current: Task | null, op: Op, at: number): Task;
```

Luật của `applyOp`:
1. Nếu `current === null` → `base = emptyTask(op.taskId, "", at, op.deviceId)`, `createdAt = at`.
2. Với mỗi key có trong `op.patch` (chỉ các key của `TaskPatch`): ghi khi `at >= (base.fieldTs[key] ?? 0)`,
   rồi `fieldTs[key] = at`, và đó là dấu duy nhất cho biết field đã được sửa lúc nào.
3. `updatedAt = Math.max(base.updatedAt, at)`, `updatedBy = op.deviceId`.
4. Không copy nguyên object đầu vào: `fieldTs` mới phải là object mới (không share reference).

**Tests (`shared/merge.test.ts`):**

```ts
import { describe, expect, it } from "vitest";
import { applyOp, emptyTask, type Op } from "./merge";

const op = (patch: Op["patch"], ts: number, deviceId = "mac"): Op => ({
  opId: `op-${ts}-${deviceId}`, taskId: "a", patch, ts, deviceId,
});

describe("applyOp", () => {
  it("hai thiết bị sửa hai field khác nhau thì cả hai cùng sống", () => {
    let t = emptyTask("a", "Mua cà phê", 1, "mac");
    t = applyOp(t, op({ title: "Mua cà phê hạt" }, 10), 10);
    t = applyOp(t, op({ done: true, doneAt: 99 }, 11, "iphone"), 11);
    expect(t.title).toBe("Mua cà phê hạt");
    expect(t.done).toBe(true);
    expect(t.doneAt).toBe(99);
  });

  it("field sửa sau thắng field sửa trước", () => {
    let t = applyOp(emptyTask("a", "x", 1, "mac"), op({ title: "A" }, 10), 10);
    t = applyOp(t, op({ title: "B" }, 9, "iphone"), 9);
    expect(t.title).toBe("A");
  });

  it("patch cũ hơn không ghi đè", () => {
    let t = applyOp(emptyTask("a", "x", 1, "mac"), op({ title: "mới" }, 10), 10);
    t = applyOp(t, op({ title: "cũ" }, 5, "iphone"), 5);
    expect(t.title).toBe("mới");
  });

  it("tombstone thắng sửa tiêu đề đến trước", () => {
    let t = applyOp(emptyTask("a", "x", 1, "mac"), op({ title: "sửa" }, 10), 10);
    t = applyOp(t, op({ deleted: true }, 11, "iphone"), 11);
    expect(t.deleted).toBe(true);
    expect(t.title).toBe("sửa");
  });

  it("khôi phục sau khi xoá", () => {
    let t = applyOp(emptyTask("a", "x", 1, "mac"), op({ deleted: true }, 10), 10);
    t = applyOp(t, op({ deleted: false }, 12, "iphone"), 12);
    expect(t.deleted).toBe(false);
  });

  it("op trên task chưa tồn tại tạo task mới với đúng id", () => {
    const t = applyOp(null, op({ title: "Mới" }, 7), 7);
    expect(t.id).toBe("a");
    expect(t.title).toBe("Mới");
    expect(t.createdAt).toBe(7);
  });

  it("không mutate object đầu vào và không share fieldTs", () => {
    const before = emptyTask("a", "x", 1, "mac");
    const after = applyOp(before, op({ title: "y" }, 5), 5);
    expect(before.title).toBe("x");
    expect(before.fieldTs).toEqual({});
    expect(after.fieldTs).not.toBe(before.fieldTs);
  });
});
```

**Steps:** viết test trước, chạy `npm test shared/merge.test.ts` thấy fail vì thiếu module, implement
`shared/types.ts` + `shared/merge.ts`, chạy lại tới khi 7/7 pass, chạy `npm test` toàn bộ, chạy
`npm run build` để chắc typecheck vẫn xanh, rồi commit `feat(shared): field-level LWW merge`.

**Báo cáo:** ghi đầy đủ vào `docs/superpowers/plans/briefs/task-1-report.md` (lệnh, output test, hash commit).
Trả lời cuối: status, commit hash, 1 dòng test summary, lo ngại.
