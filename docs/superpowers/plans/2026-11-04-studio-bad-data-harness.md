# Studio dưới dữ liệu xấu — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Tên file tiếng Việt đi qua được đường nhập nguyên liệu, project không còn mồ côi, và có harness chạy lại được để bắt lỗi chức năng trước người dùng.

**Architecture:** Gom luật đặt tên file về một hàm thuần trong `app/projects.mjs`, hai chỗ gọi đều dùng lại. Route `/api/quickstart` bọc vòng ghi file bằng rollback để không để lại thư mục rác và báo đúng tên file hỏng. Một script node bắn dữ liệu xấu vào instance server riêng trong `/tmp`, không đụng server thật.

**Tech Stack:** Node ESM (không thêm dependency), `node:assert/strict`, `node:child_process`, `tools/tg.sh` cho Telegram.

**Spec:** `docs/superpowers/specs/2026-11-04-studio-bad-data-harness-design.md`

## Global Constraints

- Không thêm dependency mới vào `sokinl-ai/package.json`.
- Mọi thông báo lỗi hướng người dùng viết tiếng Việt có dấu.
- Không đụng server đang chạy ở `127.0.0.1:4317` và workspace thật.
- Giới hạn tên file: **200 byte UTF-8**, chuẩn hoá **NFC**.
- Ảnh/clip test sinh tại chỗ, không tải từ mạng.

## Review Focus

Năm thứ dễ đánh úp người dùng thật, mỗi thứ có test ở task tương ứng:

1. Tên file 300 byte tiếng Việt: phải bị từ chối gọn với thông báo rõ, không để lọt xuống `ENAMETOOLONG` (Task 1, Task 2).
2. Client gửi file thiếu `name`: không được tạo project rồi bỏ đó (Task 2).
3. `../../etc/passwd` trong tên file: không ghi được ra ngoài `assets/raw` (Task 1).
4. File thứ 3 trong 6 file bị từ chối: project vừa tạo phải biến mất, project khác không bị đụng (Task 2).
5. Tên toàn emoji và dấu: đi qua và giữ nguyên dấu, không bị bỏ dấu (Task 1).

---

### Task 1: `safeRawFilename` — một luật duy nhất

**Files:**
- Modify: `sokinl-ai/app/projects.mjs:435-442`
- Create: `sokinl-ai/app/tools/test-safe-filename.mjs`
- Modify: `sokinl-ai/package.json` (script `test`)

**Interfaces:**
- Produces: `export function safeRawFilename(rawName: unknown): string` — trả về tên đã chuẩn hoá NFC và trim. Ném `Error` có `{ status: 400, code: "FILENAME_REJECTED", filename: string, reason: "empty"|"control"|"separator"|"reserved"|"traversal"|"leading-dot"|"too-long" }`.
- Produces: `export function filenameRejectText(reason: string): string` — câu tiếng Việt cho từng `reason`.

- [x] **Step 1: Viết test fail trước**

`app/tools/test-safe-filename.mjs`:

```js
import assert from "node:assert/strict";
import { safeRawFilename, filenameRejectText } from "../projects.mjs";

const ok = (input, expect) => assert.equal(safeRawFilename(input), expect, `phải nhận: ${input}`);
const bad = (input, reason) => {
  assert.throws(() => safeRawFilename(input), (e) => e.status === 400 && e.code === "FILENAME_REJECTED" && e.reason === reason, `phải từ chối (${reason}): ${input}`);
};

ok("ảnh mắm cá lóc.jpg", "ảnh mắm cá lóc.jpg");
ok("Ảnh chụp 2026-11-04.png", "Ảnh chụp 2026-11-04.png");
ok("mắm tép (lọ 500g).jpg", "mắm tép (lọ 500g).jpg");
ok("ảnh#1 & 2, bản+'cuối'.jpg", "ảnh#1 & 2, bản+'cuối'.jpg");
ok("🏺 mắm.jpg", "🏺 mắm.jpg");
ok("  đặc sản.JPG  ", "đặc sản.JPG");
ok("a".repeat(200), "a".repeat(200));

bad("", "empty");
bad(undefined, "empty");
bad("a\u0000b.jpg", "control");
bad("../etc/passwd", "traversal");
bad("a/b.jpg", "separator");
bad("a\\b.jpg", "separator");
bad(".hidden.jpg", "leading-dot");
bad("a*b?.jpg", "reserved");
bad("ắ".repeat(80) + ".jpg", "too-long");

assert.equal(filenameRejectText("too-long"), "tên file quá dài (tối đa 200 byte)");
assert.match(filenameRejectText("control"), /ký tự/);
console.log("test-safe-filename: ok");
```

- [x] **Step 2: Chạy cho fail**

Run: `node sokinl-ai/app/tools/test-safe-filename.mjs`
Expected: FAIL `SyntaxError: The requested module '../projects.mjs' does not provide an export named 'safeRawFilename'`

- [x] **Step 3: Viết hàm, thay regex cũ**

Trong `app/projects.mjs`, thay `writeRawFile` bằng:

```js
const FILENAME_MAX_BYTES = 200;

export function safeRawFilename(rawName) {
  const name = String(rawName ?? "").normalize("NFC").trim();
  const reject = (reason) => Object.assign(new Error("tên file không hợp lệ"), { status: 400, code: "FILENAME_REJECTED", filename: name, reason });
  if (!name) throw reject("empty");
  if (/[\u0000-\u001f\u007f]/.test(name)) throw reject("control");
  if (/[/\\]/.test(name)) throw reject("separator");
  if (/[<>:"|?*]/.test(name)) throw reject("reserved");
  if (name.includes("..")) throw reject("traversal");
  if (name.startsWith(".")) throw reject("leading-dot");
  if (Buffer.byteLength(name, "utf8") > FILENAME_MAX_BYTES) throw reject("too-long");
  return name;
}

export function filenameRejectText(reason) {
  switch (reason) {
    case "empty": return "tên file rỗng";
    case "too-long": return "tên file quá dài (tối đa 200 byte)";
    case "control": return "tên file có ký tự điều khiển";
    case "reserved": return "tên file có ký tự không dùng được trên mọi máy";
    case "separator": return "tên file không được chứa dấu / hoặc \\";
    case "traversal":
    case "leading-dot": return "tên file không dùng được";
    default: return "tên file không hợp lệ";
  }
}

export function writeRawFile(id, filename, buffer) {
  const dir = safeProjectDir(id);
  const safe = safeRawFilename(filename);
  const rawDir = path.join(dir, "assets", "raw");
  mkdirSync(rawDir, { recursive: true });
  writeFileSync(path.join(rawDir, safe), buffer);
  return { ok: true, file: path.join("assets", "raw", safe), rawCount: readdirSync(rawDir).length };
}
```

- [x] **Step 4: Chạy test, phải pass**

Run: `node sokinl-ai/app/tools/test-safe-filename.mjs`
Expected: `test-safe-filename: ok`

- [x] **Step 5: Nối vào npm test**

`package.json`, script `test` thành:
`node app/tools/self-test-kits.mjs && node app/tools/test-pipeline-upgrade.mjs && node app/tools/test-safe-filename.mjs`

- [x] **Step 6: Commit**

```bash
git add sokinl-ai/app/projects.mjs sokinl-ai/app/tools/test-safe-filename.mjs sokinl-ai/package.json
git commit -m "fix(studio): ten file tieng Viet di qua duoc, mot luat duy nhat"
```

---

### Task 2: Không để lại project mồ côi

**Files:**
- Modify: `sokinl-ai/app/server.mjs:763-767` (vòng ghi file trong `/api/quickstart`)
- Modify: `sokinl-ai/app/server.mjs:1240-1244` (route raw, dùng hàm chung)
- Modify: `sokinl-ai/app/server.mjs` (import `safeRawFilename`, `filenameRejectText`, `rmSync`)

**Interfaces:**
- Consumes: `safeRawFilename`, `filenameRejectText` từ Task 1.
- Produces: `/api/quickstart` trả `400` với `{ ok: false, error: "Không nhận được file «<tên gốc>»: <lý do>" }` và không còn thư mục project.

- [x] **Step 1: Viết test fail trước**

`app/tools/test-quickstart-rollback.mjs`:

```js
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ws = mkdtempSync(join(tmpdir(), "rollback-ws-"));
const port = 4392;
const srv = spawn("node", ["app/server.mjs"], {
  cwd: new URL("..", import.meta.url).pathname.replace(/\/app\/$/, ""),
  env: { ...process.env, PORT: String(port), SOKINL_WORKSPACE: ws, SOKINL_UPLOAD_DISK_FLOOR_MB: "0" },
  stdio: "ignore",
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  for (let i = 0; i < 40; i++) {
    try { if ((await fetch(`http://127.0.0.1:${port}/health`)).ok) break; } catch {}
    await sleep(250);
  }
  assert.equal(readdirSync(ws).length, 0, "workspace phải rỗng trước khi test");
  const r = await fetch(`http://127.0.0.1:${port}/api/quickstart`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ prompt: "thử", kit: "farm-market", files: [{ name: "ảnh mắm cá lóc.jpg", data: "eA==" }] }),
  });
  const body = await r.json();
  assert.equal(r.status, 400, "phải từ chối tên file hỏng");
  assert.match(String(body.error || ""), /Không nhận được file «ảnh mắm cá lóc\.jpg»/);
  assert.deepEqual(readdirSync(ws), [], "không được để lại project mồ côi");
  console.log("test-quickstart-rollback: ok");
} finally {
  srv.kill();
  rmSync(ws, { recursive: true, force: true });
}
```

- [x] **Step 2: Chạy cho fail**

Run: `node sokinl-ai/app/tools/test-quickstart-rollback.mjs`
Expected: FAIL, `AssertionError: phải từ chối tên file hỏng` (server đang trả 500 hoặc 200 với tên ASCII cũ) hoặc `không được để lại project mồ côi`.

- [x] **Step 3: Sửa route quickstart**

Thay khối `for (const f of files) { ... }` bằng:

```js
for (const f of files) {
  if (!f?.data) continue;
  try {
    writeRawFile(id, f.name, Buffer.from(String(f.data), "base64"));
  } catch (err) {
    rmSync(dir, { recursive: true, force: true });
    const ten = String(err?.filename ?? f?.name ?? "không rõ");
    return json(res, 400, { ok: false, error: `Không nhận được file «${ten}»: ${filenameRejectText(err?.reason)}` });
  }
}
```

Bỏ `String(f.name || "file").slice(0, 120)` và bỏ `.slice(0, 120)` ở khối `intake` (dòng 744) nếu nó cắt tên file.

- [x] **Step 4: Route raw dùng hàm chung**

Thay regex inline ở dòng 1242 bằng:

```js
let safeName;
try { safeName = safeRawFilename(filename); }
catch (err) { return json(res, 400, { error: `Không nhận được file «${err.filename}»: ${filenameRejectText(err.reason)}` }); }
```

và dùng `safeName` cho đường dẫn ghi bên dưới.

- [x] **Step 5: Chạy test, phải pass**

Run: `node sokinl-ai/app/tools/test-quickstart-rollback.mjs && node sokinl-ai/app/tools/test-safe-filename.mjs`
Expected: `test-quickstart-rollback: ok` rồi `test-safe-filename: ok`.

Kiểm thêm bằng tay nếu muốn xem tận mắt:

```bash
PORT=4399 SOKINL_WORKSPACE=/tmp/qc-manual node sokinl-ai/app/server.mjs &
curl -s -X POST localhost:4399/api/quickstart -H 'content-type: application/json' \
  -d '{"prompt":"thử","kit":"farm-market","files":[{"name":"ảnh mắm cá lóc.jpg","data":"eA=="}]}'
```
Expected: `400` với chữ `Không nhận được file «ảnh mắm cá lóc.jpg»`. Sau đó `ls /tmp/qc-manual` phải **rỗng**.

- [x] **Step 6: Commit**

```bash
git add sokinl-ai/app/server.mjs
git commit -m "fix(studio): bao dung ten file hong, xoa project mo coi"
```

---

### Task 3: Harness dữ liệu xấu

**Files:**
- Create: `tools/qc-quickstart-fuzz.cases.json`
- Create: `tools/qc-quickstart-fuzz.mjs`

**Interfaces:**
- Consumes: endpoint `POST /api/projects`, `POST /api/projects/:id/raw/:filename`, `POST /api/quickstart`, `GET /health`.
- Produces: file báo cáo `qc-lead/quickstart-fuzz/<YYYY-MM-DD>.md`; exit code 1 nếu có ca fail.

- [x] **Step 1: Bộ ca**

`tools/qc-quickstart-fuzz.cases.json`:

```json
{
  "raw": [
    { "name": "ảnh mắm cá lóc.jpg", "expect": 200 },
    { "name": "Ảnh chụp 2026-11-04.png", "expect": 200 },
    { "name": "mắm tép (lọ 500g).jpg", "expect": 200 },
    { "name": "ảnh#1 & 2.jpg", "expect": 200 },
    { "name": "🏺 mắm.jpg", "expect": 200 },
    { "name": "video-1.mp4", "expect": 200 },
    { "name": "../../etc/passwd", "expect": 400 },
    { "name": "a/b.jpg", "expect": 400 },
    { "name": ".hidden.jpg", "expect": 400 },
    { "name": "a*b?.jpg", "expect": 400 },
    { "name": "", "expect": 400 },
    { "name": "ắ.jpg", "repeat": 80, "expect": 400 }
  ],
  "quickstart": [
    { "label": "tên file tiếng Việt", "files": [{ "name": "ảnh mắm cá lóc.jpg", "data": "eA==" }] },
    { "label": "tên file thiếu", "files": [{ "data": "eA==" }] },
    { "label": "đường dẫn thoát", "files": [{ "name": "../../etc/passwd", "data": "eA==" }] },
    { "label": "file thứ 3 hỏng", "files": [
      { "name": "a.jpg", "data": "eA==" }, { "name": "b.jpg", "data": "eA==" },
      { "name": "hỏng?.jpg", "data": "eA==" }, { "name": "d.jpg", "data": "eA==" } ] }
  ]
}
```

Ghi chú: mọi ca `quickstart` đều phải hỏng ở bước ghi file, nên trả về nhanh, không chạy pipeline dựng.

- [x] **Step 2: Script**

`tools/qc-quickstart-fuzz.mjs` phải làm đúng trình tự:

1. Tạo workspace tạm `mkdtempSync(join(tmpdir(), "qc-fuzz-"))`, chọn cổng trống 4391.
2. Spawn `node sokinl-ai/app/server.mjs` với env `PORT`, `SOKINL_WORKSPACE`, `SOKINL_UPLOAD_DISK_FLOOR_MB=0`; poll `GET /health` tối đa 15 giây.
3. Ca `raw`: `POST /api/projects {"kit":"farm-market","slug":"qc-fuzz"}` lấy `id`, rồi từng ca `POST /api/projects/<id>/raw/<encodeURIComponent(name)>` với body `Buffer.from("x")`, so mã HTTP với `expect`.
4. Ca `quickstart`: `POST /api/quickstart {"prompt":"qc","kit":"farm-market","files":[...]}`, assert `status === 400`, assert body `error` khớp `/^Không nhận được file «.+»: /`, và assert `readdirSync(ws).length` không tăng so với trước ca.
5. Kill server, xoá workspace tạm, in bảng kết quả, exit 1 nếu có ca fail.
6. Ghi `qc-lead/quickstart-fuzz/<YYYY-MM-DD>.md` gồm bảng ca, mã HTTP, thông báo, kết quả.

- [x] **Step 3: Chạy, phải xanh**

Run: `node tools/qc-quickstart-fuzz.mjs`
Expected: mọi ca PASS, exit 0, file báo cáo được ghi. Nếu đỏ, sửa Task 1/2 chứ không nới assert.

- [x] **Step 4: Commit**

```bash
git add tools/qc-quickstart-fuzz.mjs tools/qc-quickstart-fuzz.cases.json
git commit -m "test(studio): harness du lieu xau cho duong nhap nguyen lieu"
```

---

### Task 4: Báo cáo Telegram

**Files:**
- Modify: `tools/qc-quickstart-fuzz.mjs` (cuối script)

**Interfaces:**
- Consumes: `tools/tg.sh file <path> "<chú thích>"`.

- [x] **Step 1: Gửi một dòng tổng kết**

Cuối script, sau khi ghi báo cáo:

```js
const tomTat = `${fail ? "ĐỎ" : "XANH"} — qc-quickstart-fuzz ${pass}/${total} ca · ${path.basename(reportPath)}`;
if (!process.env.QC_NO_TELEGRAM) {
  execFileSync("bash", ["tools/tg.sh", "file", reportPath, tomTat], { stdio: "ignore" });
}
```

- [x] **Step 2: Chạy lại, xác nhận có tin Telegram**

Run: `node tools/qc-quickstart-fuzz.mjs`
Expected: exit 0 và điện thoại anh nhận được file báo cáo.

- [x] **Step 3: Commit**

```bash
git add tools/qc-quickstart-fuzz.mjs
git commit -m "feat(qc): bao cao fuzz gui telegram"
```

---

## Sau khi xong

- Chạy `npm test --prefix sokinl-ai` và `node tools/qc-quickstart-fuzz.mjs` một lần nữa, chụp lại output.
- Trả `scope-claim` đã giữ.
- Ghi 1 dòng vào `content-kit/learnings.md`.
