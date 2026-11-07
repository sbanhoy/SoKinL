# Kit Style — vai trò màu + cổng pixel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Style FrameJam phải đổi màu thật ở frame cho 41/41 kit và không bao giờ làm nền sáng chữ sáng.

**Architecture:** Hai lớp. Lớp nguồn (A): module nhận vai trò màu quét CSS của project copy, phát hiện kit quy ước ngược (`background: var(--ink)` + `color: var(--paper)`) và hoán đổi `paper/ink` trước khi ghi `framejam-style.css`. Lớp đo (B): tool chụp frame trước/sau khi áp Style, đo độ sáng, kết luận PASS/NO-EFFECT/UNSUPPORTED và ghi JSON làm bằng chứng.

**Tech Stack:** Node ESM (`.mjs`), `node:test`, hyperframes 0.8.75 đã cache (`~/.npm/_npx/56de3f8b9956197b/node_modules/.bin/hyperframes`), ImageMagick (`magick`), hàm có sẵn `applyFramejamStyleToProject()`.

**Spec:** `docs/superpowers/specs/2026-11-07-kit-style-role-mapping-design.md`

## Global Constraints

- **Không sửa CSS/scene của kit.** Chỉ sửa: `sokinl-ai/app/tools/kit-style-roles.mjs` (mới), `sokinl-ai/app/tools/kit-style-inject.mjs`, `sokinl-ai/app/tools/framejam-bridge.mjs`, `tools/kit-style-pixels.mjs` (mới), tệp test cạnh chúng, `sokinl-ai/docs/KIT-STYLE-PIXELS.json` (mới).
- **Không đụng tầng đóng băng** `~/.claude/skills/**`, `~/.agents/skills/**`, `LANES.md`, `COORDINATION.md`.
- **Không commit** bất kỳ tệp nào ngoài danh sách trên. Working tree đang có ~368 tệp bẩn của chat khác; mọi lệnh commit phải `git add` **đúng đường dẫn**, cấm `git add -A`/`git commit -a`.
- Đo độ sáng bằng `magick <png> -resize 1x1\! -format "%[fx:mean]" info:` (0 = đen, 1 = trắng).
- Ảnh chụp phải xóa sạch sau mỗi kit: thư mục tạm `< D >`, `< D >.before`, giữ đỉnh đĩa ≤ 1,6 GB.
- Style tối dùng để kiểm: `midnight-launch` (`--paper: #0a0a0b`, `--ink: #f2f2f3`). Style sáng kiểm phụ: `paper-cream` nếu có trong catalog, không có thì bỏ qua bước sáng.
- Mọi script mới phải chạy được không cần mạng (dùng hyperframes cache trong máy).

## Review Focus

- **Kit đúng quy ước bị đảo oan:** kit dùng `background: var(--paper)` + `color: var(--ink)` (đa số) không được phép bị hoán đổi. Test của Task 1 phải có ca này.
- **Kit trộn nhiều stylesheet:** `kit-hiring` có `farm.css` (quy ước thường), `hiring.css` (quy ước ngược), `theme.css` (thường). Ngưỡng đếm phải chọn theo stylesheet được `index.html` nạp sau cùng, không cộng dồn mù.
- **Ảnh chụp rỗng:** mốc 3s ở một số kit là màn đen/transition, dễ kết luận sai `NO-EFFECT`. Phải chụp 3 mốc và chỉ kết luận khi cả 3 cùng chiều.
- **Đo trên PNG có kênh alpha:** `-resize 1x1` cộng cả kênh alpha; phải `-background black -alpha remove -alpha off` trước khi đo.
- **Style sáng:** kiểm tối đa một lần với 3 kit (woodcut-film, animated-lecture, myth-busting) để chắc chiều ngược lại cũng đúng; không chạy `--all` 2 lần.
- **Đĩa:** `woodcut-film` 1,4 GB; nếu copy 2 bản và quên xóa, đĩa 22 GB sẽ đầy sau ~8 kit.

---

### Task 1: Module nhận vai trò màu + test

**Files:**
- Create: `sokinl-ai/app/tools/kit-style-roles.mjs`
- Test: `sokinl-ai/app/tools/kit-style-roles.test.mjs`

**Interfaces:**
- Produces:
  - `detectPaletteRoles(cssSources: Array<{ file: string, text: string }>): { bgVar: string|null, fgVar: string|null, inverted: boolean, votes: { bg: Record<string, number>, fg: Record<string, number> } }`
  - `swapPaletteForInverted(pal: { paper: string, ink: string, accent: string }, roles: ReturnType<typeof detectPaletteRoles>): { paper: string, ink: string, accent: string, swapped: boolean }`

- [ ] **Step 1: Write the failing test**

```js
// sokinl-ai/app/tools/kit-style-roles.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { detectPaletteRoles, swapPaletteForInverted } from "./kit-style-roles.mjs";

const INVERTED = `.scene{background:var(--ink);color:var(--paper)}`;
const NORMAL = `.scene{background:var(--paper);color:var(--ink)}`;

test("kit quy ước ngược -> inverted", () => {
  const r = detectPaletteRoles([{ file: "a.css", text: INVERTED }]);
  assert.equal(r.bgVar, "ink");
  assert.equal(r.fgVar, "paper");
  assert.equal(r.inverted, true);
});

test("kit quy ước thường -> không đảo", () => {
  const r = detectPaletteRoles([{ file: "a.css", text: NORMAL }]);
  assert.equal(r.bgVar, "paper");
  assert.equal(r.fgVar, "ink");
  assert.equal(r.inverted, false);
});

test("chỉ đảo khi cả hai đầu cùng ngược", () => {
  const mixed = `.scene{background:var(--ink)} .card{background:var(--paper)} .t{color:var(--ink)}`;
  const r = detectPaletteRoles([{ file: "a.css", text: mixed }]);
  assert.equal(r.inverted, false);
});

test("hoà phiếu giữa 2 stylesheet -> null, không đoán", () => {
  const a = `.scene{background:var(--ink);color:var(--paper)}`;
  const b = `.scene{background:var(--paper);color:var(--ink)}`;
  const r = detectPaletteRoles([{ file: "a.css", text: a }, { file: "b.css", text: b }]);
  assert.equal(r.inverted, false);
  assert.equal(r.bgVar, null);
});

test("không có khai báo màu -> null, không đảo", () => {
  const r = detectPaletteRoles([{ file: "a.css", text: ".x{margin:0}" }]);
  assert.equal(r.bgVar, null);
  assert.equal(r.fgVar, null);
  assert.equal(r.inverted, false);
});

test("bỏ qua color-mix và gradient khi đếm", () => {
  const noisy = `.a{background:color-mix(in srgb,var(--ink) 10%,white)} .b{background:var(--ink)} .c{color:var(--paper)}`;
  const r = detectPaletteRoles([{ file: "a.css", text: noisy }]);
  assert.equal(r.votes.bg.ink, 1);
});

test("swapPaletteForInverted đảo paper/ink, giữ accent", () => {
  const out = swapPaletteForInverted(
    { paper: "#0a0a0b", ink: "#f2f2f3", accent: "#ff5b3a" },
    { inverted: true },
  );
  assert.deepEqual(out, { paper: "#f2f2f3", ink: "#0a0a0b", accent: "#ff5b3a", swapped: true });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test sokinl-ai/app/tools/kit-style-roles.test.mjs`
Expected: FAIL — `Cannot find module './kit-style-roles.mjs'`.

- [ ] **Step 3: Implement `sokinl-ai/app/tools/kit-style-roles.mjs`**

Đếm bằng regex trên từng nguồn CSS:
- background: `/(?:^|[;{\s])background(?:-color|-image)?\s*:\s*([^;{}]+)/gi`, trong giá trị chỉ nhận khi có đúng một `var(--X)` và giá trị **không** chứa `color-mix(`, `gradient(`, `rgba(`.
- color: `/(?:^|[;{\s])color\s*:\s*([^;{}]+)/gi` cùng điều kiện.
- Chuẩn hoá tên biến: bỏ tiền tố `--`, map `bg|page|panel->paper`, `fg|text->ink`, chỉ đếm `paper|ink`.
- `bgVar`/`fgVar` = tên có điểm cao nhất; hoà thì trả `null` (không đoán).
- `inverted` chỉ true khi `bgVar === "ink" && fgVar === "paper"`.
- `swapPaletteForInverted` trả `swapped: false` và giữ nguyên khi `inverted !== true`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test sokinl-ai/app/tools/kit-style-roles.test.mjs`
Expected: PASS 7/7.

- [ ] **Step 5: Commit**

```bash
git add sokinl-ai/app/tools/kit-style-roles.mjs sokinl-ai/app/tools/kit-style-roles.test.mjs
git commit -m "feat(kit-style): nhan vai tro mau paper/ink, phat hien kit quy uoc nguoc"
```

---

### Task 2: Nối vào đường áp Style của Studio

**Files:**
- Modify: `sokinl-ai/app/tools/framejam-bridge.mjs` (quanh dòng 1378-1450, hàm `applyFramejamStyleToProject`)
- Modify: `sokinl-ai/app/tools/kit-style-inject.mjs` (quanh dòng 488, hàm `injectKitStylePalette`)

**Interfaces:**
- Consumes: `detectPaletteRoles`, `swapPaletteForInverted` từ Task 1.
- Produces:
  - `applyFramejamStyleToProject(dir, opts)` trả thêm trường `styleRoles: { bgVar, fgVar, inverted, swapped }`.
  - `injectKitStylePalette(dir, styleId, kitId, opts)` trả thêm trường `roles` cùng hình dạng.

- [ ] **Step 1: Viết test tích hợp tạm (fixture tự dựng, không cần render)**

```js
// sokinl-ai/app/tools/kit-style-roles.integration.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { applyFramejamStyleToProject } from "./framejam-bridge.mjs";

function fixture(html, css) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "kit-role-"));
  fs.writeFileSync(path.join(d, "index.html"), html);
  fs.writeFileSync(path.join(d, "kit.css"), css);
  return d;
}

test("kit quy ước ngược: --ink nhan paper cua Style", () => {
  const d = fixture(
    "<html><head></head><body><div class='scene'></div></body></html>",
    ".scene{background:var(--ink);color:var(--paper)}",
  );
  const r = applyFramejamStyleToProject(d, { styleId: "midnight-launch", kitId: "fixture" });
  const css = fs.readFileSync(path.join(d, "framejam-style.css"), "utf8");
  assert.equal(r.styleRoles.inverted, true);
  assert.match(css, /--ink:\s*#0a0a0b/i); // kit dùng --ink làm nền -> nền phải tối
  assert.match(css, /--paper:\s*#f2f2f3/i);
});

test("kit quy ước thường: không đảo", () => {
  const d = fixture(
    "<html><head></head><body><div class='scene'></div></body></html>",
    ".scene{background:var(--paper);color:var(--ink)}",
  );
  const r = applyFramejamStyleToProject(d, { styleId: "midnight-launch", kitId: "fixture" });
  const css = fs.readFileSync(path.join(d, "framejam-style.css"), "utf8");
  assert.equal(r.styleRoles.inverted, false);
  assert.match(css, /--paper:\s*#0a0a0b/i);
});
```

- [ ] **Step 2: Chạy test, xác nhận fail**

Run: `node --test sokinl-ai/app/tools/kit-style-roles.integration.test.mjs`
Expected: FAIL — `r.styleRoles` undefined.

- [ ] **Step 3: Sửa `framejam-bridge.mjs`**

- Import `detectPaletteRoles`, `swapPaletteForInverted`.
- Trước khi dựng `cssOverride`, đọc CSS của project (`index.html` + mọi `*.css` trừ `framejam-style.css`), gọi `detectPaletteRoles`, rồi `swapPaletteForInverted({ paper, ink, accent }, roles)`.
- Dùng `pal` đã hoán đổi cho **cả** `cssOverride` và lời gọi `injectKitStylePalette(..., { palette: pal })`.
- Trả thêm `styleRoles: { ...roles, swapped }`.
- Đảm bảo `--surface`/`--surface-2` vẫn suy từ **màu nền đúng** (biến đang làm background), không phải luôn từ `--paper`.

- [ ] **Step 4: Sửa `kit-style-inject.mjs`** — `injectKitStylePalette` gọi cùng hai hàm trên `pal` đã resolve, và trả `roles`. Nếu `opts.palette` đã được bridge hoán đổi thì không hoán đổi lần hai (`opts.rolesSwapped !== true` mới được đảo).

- [ ] **Step 5: Chạy lại toàn bộ test**

Run: `node --test sokinl-ai/app/tools/kit-style-roles*.test.mjs && node --check sokinl-ai/app/tools/framejam-bridge.mjs && node --check sokinl-ai/app/tools/kit-style-inject.mjs`
Expected: PASS 9/9, `node --check` im lặng.

- [ ] **Step 6: Commit**

```bash
git add sokinl-ai/app/tools/framejam-bridge.mjs sokinl-ai/app/tools/kit-style-inject.mjs sokinl-ai/app/tools/kit-style-roles.integration.test.mjs
git commit -m "feat(kit-style): ap vai tro mau khi ghi framejam-style.css, tra styleRoles de debug"
```

---

### Task 3: Tool cổng pixel + test quyết định

**Files:**
- Create: `tools/kit-style-pixels.mjs`
- Test: `tools/kit-style-pixels.test.mjs`

**Interfaces:**
- Produces:
  - `decideVerdict({ beforeLums: number[], afterLums: number[], styleDark: boolean }): { verdict: "PASS"|"PASS-SWAPPED"|"NO-EFFECT"|"INVERTED", delta: number, reason: string }`
  - CLI: `node tools/kit-style-pixels.mjs --kit <id> [--style <id>] [--keep]`, `--all`, `--report`.

- [ ] **Step 1: Viết test cho luật quyết định**

```js
// tools/kit-style-pixels.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { decideVerdict } from "./kit-style-pixels.mjs";

test("style toi, frame toi di -> PASS", () => {
  const r = decideVerdict({ beforeLums: [0.64, 0.7, 0.6], afterLums: [0.15, 0.2, 0.18], styleDark: true });
  assert.equal(r.verdict, "PASS");
});

test("style toi, frame sang len -> INVERTED", () => {
  const r = decideVerdict({ beforeLums: [0.12, 0.1, 0.13], afterLums: [0.9, 0.92, 0.88], styleDark: true });
  assert.equal(r.verdict, "INVERTED");
});

test("doi qua it -> NO-EFFECT", () => {
  const r = decideVerdict({ beforeLums: [0.61, 0.6, 0.62], afterLums: [0.61, 0.6, 0.605], styleDark: true });
  assert.equal(r.verdict, "NO-EFFECT");
});

test("style sang, frame sang len -> PASS", () => {
  const r = decideVerdict({ beforeLums: [0.2, 0.25, 0.22], afterLums: [0.8, 0.85, 0.82], styleDark: false });
  assert.equal(r.verdict, "PASS");
});
```

- [ ] **Step 2: Chạy test, xác nhận fail**

Run: `node --test tools/kit-style-pixels.test.mjs`
Expected: FAIL — không import được `./kit-style-pixels.mjs`.

- [ ] **Step 3: Implement `tools/kit-style-pixels.mjs`**

- Luật quyết định: `delta = mean(after) - mean(before)`. Style tối: `delta <= -0.20` → PASS; `delta >= +0.15` → INVERTED; `-0.20 < delta < 0.10` → NO-EFFECT. Style sáng đối xứng.
- Chọn mốc: đọc thời lượng hợp lệ từ `data/timeline.json` nếu có, không thì dùng `3, 20, 0.85 * duration` lấy từ `ffprobe` trên `renders/*.mp4` nếu có, cuối cùng fallback `3, 20, 60`.
- Copy kit sang `os.tmpdir()/ksp-<kit>`, bỏ `node_modules`, `snapshots`, `renders`, `out`, `review`.
- Chụp frame: `"$HF" snapshot --at <list>` với `HF` = `~/.npm/_npx/56de3f8b9956197b/node_modules/.bin/hyperframes`; nếu không tồn tại thì fail rõ ràng, **không** gọi `npx` (cache máy có tệp root-owned).
- Đo: `magick <png> -background black -alpha remove -alpha off -resize 1x1\! -format "%[fx:mean]" info:`.
- Áp Style: gọi `applyFramejamStyleToProject(dir, { styleId, kitId })`.
- Nếu verdict INVERTED và chưa `--no-swap`: chạy lại với mapping đảo `--paper/--ink` trong `framejam-style.css`, đo lại; nếu PASS thì ghi `PASS-SWAPPED`.
- Ghi `sokinl-ai/docs/KIT-STYLE-PIXELS.json` với `{ generatedAt, styleId, kits: [{ kit, verdict, beforeLums, afterLums, delta, roles }], summary }`; sắp xếp tên kit tăng dần.
- In bảng một dòng/kit ra stdout. Exit code 1 nếu có `INVERTED` chưa cứu được.
- Luôn dọn thư mục tạm trừ khi có `--keep`.

- [ ] **Step 4: Chạy test**

Run: `node --test tools/kit-style-pixels.test.mjs`
Expected: PASS 4/4.

- [ ] **Step 5: Chạy thật trên một kit đã biết (chậm ~2 phút)**

Run: `node tools/kit-style-pixels.mjs --kit kit-myth-busting --style midnight-launch`
Expected: `PASS` hoặc `PASS-SWAPPED`, `delta` ≈ −0.7; ảnh chụp lại được, không còn nền trắng chữ trắng.

- [ ] **Step 6: Commit**

```bash
git add tools/kit-style-pixels.mjs tools/kit-style-pixels.test.mjs
git commit -m "feat(kit-style): cong pixel do mau that theo frame, ghi KIT-STYLE-PIXELS.json"
```

---

### Task 4: Quét toàn bộ 41 kit và xử lý ca không đạt

**Files:**
- Modify: `sokinl-ai/docs/KIT-STYLE-PIXELS.json` (do tool sinh)
- Modify: `sokinl-ai/app/tools/kit-style-roles.mjs` (chỉ khi cần nới luật đếm, có test mới)

**Interfaces:**
- Consumes: CLI Task 3, `detectPaletteRoles` Task 1.

- [ ] **Step 1: Chạy quét nền, ghi log**

```bash
nohup node tools/kit-style-pixels.mjs --all --style midnight-launch > /tmp/kits-pixels.log 2>&1 &
```

- [ ] **Step 2: Đọc kết quả một lệnh, không poll**

Run: `tail -45 /tmp/kits-pixels.log`
Expected: bảng 41 dòng, tổng kết `PASS + PASS-SWAPPED + UNSUPPORTED(có lý do) = 41`, `INVERTED = 0`.

- [ ] **Step 3: Phân loại ca không đạt**

- `NO-EFFECT`: kiểm tra kit có phải ảnh/video phủ toàn khung (CSS chỉ là khung chữ) → ghi `UNSUPPORTED` với lý do `scene-photo-covered`.
- `INVERTED` còn lại: đọc CSS của kit, nếu kit trộn 2 quy ước trong 2 stylesheet cùng được nạp thì ghi vào `docs/` là ca cần quyết định của người, **không tự đoán**.

- [ ] **Step 4: Kiểm lại không phá thứ khác**

Run: `cd sokinl-ai && node app/tools/kit-css-vars.mjs --report --path ../kits`
Expected: `0/… file cần đổi` (idempotent vẫn đúng), không tăng số lỗi.

- [ ] **Step 5: Commit**

```bash
git add sokinl-ai/docs/KIT-STYLE-PIXELS.json
git commit -m "test(kit-style): ket qua quet pixel 41 kit + danh sach khong ho tro co ly do"
```

---

### Task 5: Nghiệm cuối bằng mắt + regression + báo cáo

**Files:**
- Create: `sokinl-ai/docs/KIT-STYLE-PIXEL-PROOF.md` (ảnh so sánh + số liệu)

**Interfaces:**
- Consumes: kết quả Task 4.

- [ ] **Step 1: Dựng ảnh so sánh trước/sau cho 3 kit**

`kit-myth-busting`, `kit-product-launch`, `kit-woodcut-film`: mỗi kit một ảnh `before|after` cạnh nhau (magick `+append`), lưu vào `sokinl-ai/docs/`, nhúng vào `KIT-STYLE-PIXEL-PROOF.md` kèm số `delta`.

- [ ] **Step 2: Kiểm 3 ca đã từng hỏng**

Điều kiện đạt: `myth-busting` và `product-launch` chuyển từ `INVERTED` sang `PASS-SWAPPED`; `woodcut-film` vẫn `PASS`. Nếu một ca vẫn hỏng, ghi rõ trong proof, không tô hồng.

- [ ] **Step 3: Regression dịch vụ**

Run: `curl -s -m 5 http://127.0.0.1:4317/api/health` → `ok:true`; `node --check` 3 tệp đã sửa; `node --test sokinl-ai/app/tools/kit-style-roles*.test.mjs tools/kit-style-pixels.test.mjs` → PASS hết.

- [ ] **Step 4: Thử 1 project thật trên Studio (không render cả video)**

Tạo project từ 1 kit đã sửa qua API (`/api/quickstart` với `styleId=midnight-launch`), xác nhận `data/framejam-style.json` có style và `index.html` có `<link framejam-style.css>`, rồi xoá project thử. Không render video dài.

- [ ] **Step 5: Báo cáo + commit**

`KIT-STYLE-PIXEL-PROOF.md` ghi: tổng số kit theo từng kết luận, danh sách `UNSUPPORTED` kèm lý do, ảnh so sánh, lệnh tái lập.

```bash
git add sokinl-ai/docs/KIT-STYLE-PIXEL-PROOF.md sokinl-ai/docs/*.jpg
git commit -m "docs(kit-style): bang chung pixel truoc/sau + ket luan 41 kit"
```
