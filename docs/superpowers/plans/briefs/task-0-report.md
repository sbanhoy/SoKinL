# Task 0 report: Git baseline + test runner

**Status:** DONE_WITH_CONCERNS (1 deviation, xem mục 6)
**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`
**Ngày:** 2026-11-02

## 1. Lệnh đã chạy

```bash
cd react-todo
git init -q
git config user.email "dsh@local"
git config user.name "DSH"
# viết .gitignore
git add -A
git commit -m "chore: baseline todo app before sync work"
npm i -D vitest@^2 --no-audit --no-fund --cache ./.npm-cache
# thêm scripts test / test:watch vào package.json
# tạo src/lib/id.test.ts
npm test
npm run build
git add -A
git commit -m "test: vitest baseline"
```

Ghi chú môi trường: `npm i` lần đầu fail `EPERM` vì cache toàn cục
`~/.npm/_cacache` có file root-owned. Không chạy `sudo chown`, chỉ thêm
`--cache ./.npm-cache` (thư mục đã có sẵn trong repo và đã gitignore). Cài thành công.

## 2. Output `npm test` (rút gọn)

```
 RUN  v2.1.9 /Users/luongthanhvanlong/VScode/Content Creater/react-todo

 ✓ src/lib/id.test.ts (1 test) 5ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Duration  205ms
   environment 0ms
```

Exit code 0. Không cần `vitest.config.ts`, không cần `jsdom`:
Node 26 có `crypto.randomUUID` toàn cục, và `createId()` chỉ đụng tới `crypto`,
không đụng `localStorage`, nên môi trường `node` mặc định của Vitest là đủ.
`createId` giữ nguyên, không sửa.

## 3. `npm run build` (kiểm tra không phá hành vi cũ)

```
> tsc --noEmit && vite build
vite v6.4.5 building for production...
✓ 33 modules transformed.
dist/assets/index-IbM2huCf.css   12.63 kB │ gzip:  3.59 kB
dist/assets/index-BCB-iFVh.js   154.85 kB │ gzip: 50.15 kB
✓ built in 220ms
```

Exit code 0.

## 4. Commit

| Hash | Message | Nội dung |
|---|---|---|
| `af7409d` | `chore: baseline todo app before sync work` | 21 file app nguyên trạng (README, index.html, package.json, package-lock.json, scripts/*.py, src/**, tsconfig.json, vite.config.ts, .gitignore) |
| `7fb79ca` | `test: vitest baseline` | package.json (+2 scripts, +vitest devDep), package-lock.json (+1385 dòng, chỉ thêm), src/lib/id.test.ts (mới) |

Baseline `af7409d` là bản lùi được: checkout hash này là có app y nguyên trước khi thêm test.

## 5. File đã tạo / sửa

- Tạo: `.git/`, `src/lib/id.test.ts`
- Sửa: `package.json` (thêm `"test": "vitest run"`, `"test:watch": "vitest"`, `vitest ^2.1.9` vào devDependencies)
- Sửa: `.gitignore` (thêm `.npm-cache`, `screenshots`; giữ `node_modules`, `dist`, `.DS_Store`, `*.local`)
- `package-lock.json` chỉ thêm entry, không đổi version dependency cũ (diff chỉ có 1 dòng bị xoá là dấu phẩy cuối)
- Không tạo `vitest.config.ts` (xem mục 6)
- Không sửa file nào khác trong `src/`

Kiểm tra ignore: `git check-ignore` xác nhận `node_modules`, `dist`, `.npm-cache`, `screenshots` đều bị bỏ qua.

## 6. Deviation và lo ngại

**Deviation (bắt buộc phải sửa):** file test y nguyên trong brief không build được.
Brief import `describe` nhưng chỉ dùng `it`, mà `tsconfig.json` bật `noUnusedLocals: true`,
nên `npm run build` fail:

```
src/lib/id.test.ts(1,10): error TS6133: 'describe' is declared but its value is never read.
```

Cách xử lý: bỏ `describe` khỏi câu import, giữ nguyên 100% phần thân test và tên test.
Không sửa `tsconfig.json`, không thêm exclude, vì cả hai đều nằm ngoài danh sách file brief cho phép.
Nội dung cuối của `src/lib/id.test.ts`:

```ts
import { expect, it } from "vitest";
import { createId } from "./storage";
it("createId không trùng trong 10.000 lần", () => {
  const ids = new Set(Array.from({ length: 10_000 }, () => createId()));
  expect(ids.size).toBe(10_000);
});
```

Hệ quả: `npm test` xanh và `npm run build` xanh cùng lúc.

**Lo ngại khác:**
- `npm i` in cảnh báo 4 package có install script chưa được duyệt (esbuild x3, fsevents).
  Vitest vẫn chạy được vì binary esbuild lấy từ optional package nền tảng. Nếu sau này
  CI cài sạch mà esbuild thiếu binary thì cần `npm install-scripts approve esbuild` hoặc bỏ chặn script.
- Đã chạy `npm run build` nên `dist/` bị ghi lại (đã gitignore, không vào commit).
- Git identity đặt local trong repo (`dsh@local` / `DSH`), không đụng config toàn cục.

## 7. Việc task sau cần biết

- `npm test` chạy `vitest run` (một lần), `npm run test:watch` chạy watch mode.
- Chưa có `vitest.config.ts`. Khi task sau cần test component React hoặc `localStorage`
  thì mới phải thêm config với `environment: "jsdom"` + `npm i -D jsdom`.
- Vitest chỉ pick up file `*.test.ts(x)`. Nếu thêm test cho `App.tsx` nhớ đặt trong `src/`.
