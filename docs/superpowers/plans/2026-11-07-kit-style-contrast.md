# KIT-STYLE-CONTRAST Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Dựng cổng đo tương phản chữ/nền cho 52 kit video sau khi áp Style FrameJam, rồi sửa mọi kit bị Style làm mất tương phản, bắt đầu từ `kit-woodcut-film`.

**Architecture:** Không tự viết engine tương phản. `hyperframes validate --json` (hyperframes 0.8.75 đã cài) chạy headless Chrome, trả mảng `contrast[]` gồm `selector/text/ratio/wcagAA/large/fg/bg`. Cổng mới `tools/kit-style-contrast.mjs` điều phối: copy kit → validate bản gốc → `applyFramejamStyleToProject()` → validate lần hai → phân loại `PASS / STYLE-BROKEN / ALREADY-BROKEN / NO-DATA`. Kèm một chế độ lint tĩnh bắt token màu literal trộn với biến palette (đúng lớp lỗi của woodcut). Việc sửa kit là sửa CSS, mỗi kit một commit.

**Tech Stack:** Node 20 ESM, `spawnSync` gọi binary `hyperframes` + `magick`, `node:test` cho unit test, không thêm dependency mới.

**Spec:** `docs/superpowers/specs/2026-11-07-kit-style-contrast-design.md`

## Global Constraints

- Không thêm dependency mới vào `package.json`. Chỉ `node:*` builtin.
- Không gọi `npx` (cache `~/.npm/_cacache` có tệp root-owned). Binary hyperframes lấy qua hàm `findHyperframes()` đã có trong `tools/kit-style-pixels.mjs`.
- Không `git add -A`. Working tree đang có ~360 tệp bẩn của chat khác. Chỉ `git add <đúng đường dẫn của task>`.
- Mọi tệp tạm dùng `tmp/` trong workspace hoặc `/tmp`, không để rác trong `kits/`.
- Ngưỡng tương phản: caption và chữ thường **4.5**, chữ lớn **3.0**.
- Style đo: tối `midnight-launch`, sáng `mono-changelog`.
- Không sửa `framejam-bridge.mjs`, `kit-style-roles.mjs`, `kit-style-inject.mjs` (mạch trước vừa chốt).
- Không render MP4 trong plan này (trừ khi cần 1 ảnh bằng chứng cho woodcut).

## Review Focus

- Kit có `contrast` rỗng hoặc `validate` exit khác 0: phải ra `NO-DATA`, không được im lặng coi là đạt.
- Caption chỉ hiện ở mốc thời gian `validate` không lấy mẫu: ghi rõ hạn chế trong báo cáo, không tuyên bố phủ 100%.
- Kit dùng `rgba()` literal cho **bóng đổ, vignette, hatch** (không phải chữ): sửa token có thể đổi thị giác dù ratio vẫn đạt. Kiểm ảnh trước/sau ở kit đụng tới.
- Chữ `color-mix()` trên Safari/Chrome cũ: kiểm Chrome bundled của hyperframes hỗ trợ `color-mix` (Chrome 152 có).
- Cổng chạy song song 3 Chrome có thể tranh CPU với render của chat khác: bắt buộc chạy nền, log `/tmp/kits-contrast.log`, không chạy khi có render khác.

---

### Task 1: Khung tool + phân loại kết luận (thuần logic, có test)

**Files:**
- Create: `tools/kit-style-contrast.mjs`
- Create: `tools/kit-style-contrast.test.mjs`
- Create: `tools/fixtures/kit-style-contrast/woodcut-styled.json` (dữ liệu `validate` thật, chụp lại bằng script ở Step 1)

**Interfaces:**
- Produces:
  - `export const CONTRAST_VERDICTS = ["PASS", "STYLE-BROKEN", "ALREADY-BROKEN", "NO-DATA"]`
  - `export const DEFAULT_STYLES = { dark: "midnight-launch", light: "mono-changelog" }`
  - `export function captionThreshold(selector: string, large: boolean): number` → 4.5 nếu selector khớp `/cap|cw|caption|band/i`, ngược lại 3.0 nếu `large`, còn lại 4.5.
  - `export function parseValidateJson(stdout: string): { contrastFailures: number, entries: Array<{time:number, selector:string, text:string, ratio:number, wcagAA:boolean, large:boolean, fg:string, bg:string}> }` — ném lỗi có thông điệp rõ nếu không tìm thấy JSON.
  - `export function classifyKit({ baseline, styled }): { verdict, worst, introduced, preexisting, counts: {baseline:number, styled:number} }` — `introduced` là entry có `ratio < captionThreshold()` ở `styled` mà selector tương ứng không vi phạm ở `baseline`; `preexisting` là vi phạm đã có ở `baseline`.
  - `export function formatRow(entry): string` — một dòng báo cáo.

- [x] **Step 1: Chụp fixture thật**

Chạy script một lần để lưu JSON `validate` của woodcut **sau khi áp style** vào fixture (dùng đúng 3 dòng đã kiểm: copy kit → `applyFramejamStyleToProject(dir, {styleId:"midnight-launch", kitId:"kit-woodcut-film"})` → `hyperframes validate <dir> --json`).

Verify: `node -e "const j=require('./tools/fixtures/kit-style-contrast/woodcut-styled.json'); console.log(j.contrastFailures, j.contrast.length)"` → in ra `28 36` (hoặc số ≥ 20 nếu hyperframes đổi cách lấy mẫu; ghi số thật vào test).

- [x] **Step 2: Viết test thất bại**

`tools/kit-style-contrast.test.mjs`:

```js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  CONTRAST_VERDICTS, DEFAULT_STYLES, captionThreshold,
  parseValidateJson, classifyKit,
} from "./kit-style-contrast.mjs";

const styled = JSON.parse(fs.readFileSync(new URL("./fixtures/kit-style-contrast/woodcut-styled.json", import.meta.url)));

test("hằng số", () => {
  assert.deepEqual(CONTRAST_VERDICTS, ["PASS", "STYLE-BROKEN", "ALREADY-BROKEN", "NO-DATA"]);
  assert.deepEqual(DEFAULT_STYLES, { dark: "midnight-launch", light: "mono-changelog" });
});

test("ngưỡng: caption 4.5, chữ lớn 3.0, thường 4.5", () => {
  assert.equal(captionThreshold("span.cw", true), 4.5);
  assert.equal(captionThreshold("#wc-captions span", false), 4.5);
  assert.equal(captionThreshold(".wc-title", true), 3.0);
  assert.equal(captionThreshold(".wc-credit", false), 4.5);
});

test("parseValidateJson tách được entries", () => {
  const r = parseValidateJson(JSON.stringify(styled));
  assert.ok(r.entries.length > 0);
  assert.equal(typeof r.entries[0].ratio, "number");
});

test("parseValidateJson ném lỗi khi không có JSON", () => {
  assert.throws(() => parseValidateJson("không phải json"), /không đọc được JSON/);
});

test("classify: gốc sạch, sau Style có vi phạm → STYLE-BROKEN", () => {
  const r = classifyKit({ baseline: { entries: [], contrastFailures: 0 }, styled: parseValidateJson(JSON.stringify(styled)) });
  assert.equal(r.verdict, "STYLE-BROKEN");
  assert.ok(r.introduced.length > 0);
  assert.ok(r.worst.ratio < 4.5);
});

test("classify: cả hai sạch → PASS", () => {
  const r = classifyKit({ baseline: { entries: [], contrastFailures: 0 }, styled: { entries: [], contrastFailures: 0 } });
  assert.equal(r.verdict, "PASS");
});

test("classify: gốc đã hỏng → ALREADY-BROKEN dù styled cũng hỏng", () => {
  const bad = { entries: [{ selector: ".wc-credit", text: "x", ratio: 2.1, large: false, time: 1, fg: "", bg: "" }], contrastFailures: 1 };
  const r = classifyKit({ baseline: bad, styled: bad });
  assert.equal(r.verdict, "ALREADY-BROKEN");
  assert.equal(r.preexisting.length, 1);
});

test("classify: không có entry nào → NO-DATA", () => {
  const r = classifyKit({ baseline: { entries: [], contrastFailures: 0 }, styled: { entries: [], contrastFailures: 0 }, noData: true });
  assert.equal(r.verdict, "NO-DATA");
});
```

- [x] **Step 3: Chạy test, xác nhận fail**

Run: `node --test tools/kit-style-contrast.test.mjs`
Expected: FAIL `Cannot find module './kit-style-contrast.mjs'`

- [x] **Step 4: Viết `tools/kit-style-contrast.mjs`** phần logic thuần (hằng số, `captionThreshold`, `parseValidateJson`, `classifyKit`, `formatRow`). Chép nguyên `findHyperframes`, `copyKit`, `SKIP_DIRS`, `resolveKitDir`, `listAllKits`, `walkFiles` từ `tools/kit-style-pixels.mjs` (cùng repo, giữ y hành vi).

`classifyKit` trả `verdict` theo thứ tự kiểm: `noData` → `NO-DATA`; `preexisting.length` → `ALREADY-BROKEN`; `introduced.length` → `STYLE-BROKEN`; còn lại `PASS`.

- [x] **Step 5: Chạy test, xác nhận pass**

Run: `node --test tools/kit-style-contrast.test.mjs`
Expected: PASS toàn bộ

- [x] **Step 6: Commit**

```bash
git add tools/kit-style-contrast.mjs tools/kit-style-contrast.test.mjs tools/fixtures/kit-style-contrast/
git commit -m "feat(kit-contrast): khung cong tuong phan + phan loai ket luan"
```

---

### Task 2: Chạy thật trên một kit (`runKit`)

**Files:**
- Modify: `tools/kit-style-contrast.mjs`

**Interfaces:**
- Consumes: Task 1 (`parseValidateJson`, `classifyKit`, `findHyperframes`, `copyKit`, `resolveKitDir`).
- Produces: `export async function runKit(kitId: string, opts: { styleId: string, projectRoot?: string, keepTmp?: boolean }): Promise<{ kit: string, styleId: string, verdict: string, counts: object, worst: object|null, introduced: object[], preexisting: object[], styleRoles: object|null, errors: string[] }>`

- [x] **Step 1: Viết test tích hợp (đánh dấu chậm)**

Thêm vào `tools/kit-style-contrast.test.mjs`:

```js
test("runKit woodcut sau Style tối → STYLE-BROKEN", { skip: !process.env.KSC_SLOW }, async () => {
  const { runKit } = await import("./kit-style-contrast.mjs");
  const r = await runKit("kit-woodcut-film", { styleId: "midnight-launch" });
  assert.equal(r.kit, "kit-woodcut-film");
  assert.equal(r.verdict, "STYLE-BROKEN");
  assert.ok(r.worst.ratio < 4.5);
});
```

- [x] **Step 2: Chạy, xác nhận fail** — Run: `KSC_SLOW=1 node --test tools/kit-style-contrast.test.mjs` → FAIL vì `runKit` chưa có.

- [x] **Step 3: Cài `runKit`**

Luồng: tạo thư mục tạm `tmp/ksc/<kit>-<style>-<pid>`; `copyKit`; `validateJson(tmp)` → `baseline`; `applyFramejamStyleToProject(tmp, { styleId, kitId })` qua `import(pathToFileURL(BRIDGE_PATH))`; `validateJson(tmp)` → `styled`; `classifyKit`; xoá tmp trừ khi `keepTmp`. `validateJson(dir)` = `spawnSync(HF, ["validate", dir, "--json"], { maxBuffer: 64*1024*1024, env: {...process.env, HYPERFRAMES_NO_UPDATE_CHECK: "1"} })`. Nếu `status !== 0`: vẫn thử parse stdout; parse fail → `verdict: "NO-DATA"` và đẩy `errors`.

- [x] **Step 4: Chạy, xác nhận pass** — Run: `KSC_SLOW=1 node --test tools/kit-style-contrast.test.mjs` → PASS.

- [x] **Step 5: Kiểm bằng mắt số đo** — Run: `node -e 'import("./tools/kit-style-contrast.mjs").then(m=>m.runKit("kit-woodcut-film",{styleId:"midnight-launch"}).then(r=>console.log(r.verdict, r.worst)))'`
Expected: `STYLE-BROKEN` và `worst.ratio` ≈ 1.03, `worst.selector` = `span.cw`.

- [x] **Step 6: Commit** — `git add tools/kit-style-contrast.mjs tools/kit-style-contrast.test.mjs` + `feat(kit-contrast): runKit chay validate that tren mot kit`

---

### Task 3: CLI, quét nhiều kit, ghi báo cáo JSON + MD

**Files:**
- Modify: `tools/kit-style-contrast.mjs`
- Create: `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` (do tool sinh)
- Create: `sokinl-ai/docs/KIT-STYLE-CONTRAST.md` (do tool sinh)

**Interfaces:**
- Produces: `export function summarize(entries): { pass, styleBroken, alreadyBroken, noData, total }`; `export function writeReports(entries, { jsonPath, mdPath }): void`; CLI `node tools/kit-style-contrast.mjs [--only <id>] [--style <id>] [--both-styles] [--jobs N] [--lint] [--report]`.

- [x] **Step 1: Test `summarize`** — 4 entry giả, mỗi verdict một cái → `{pass:1, styleBroken:1, alreadyBroken:1, noData:1, total:4}`.
- [x] **Step 2: Chạy, xác nhận fail.**
- [x] **Step 3: Cài `summarize` + `writeReports`.** MD có: bảng tổng, bảng `STYLE-BROKEN` (kit, style, selector, text, ratio, fg/bg), mục "Hạn chế đo" chép từ Review Focus, mục lệnh tái lập.
- [x] **Step 4: Cài CLI.** `--jobs` dùng `Promise.all` theo lô N (mặc định 3). `--both-styles` chạy `DEFAULT_STYLES.dark` rồi `.light`. `--report` chỉ đọc JSON đã có và in bảng. Tiến trình in một dòng/kit ra stderr để theo dõi qua log.
- [x] **Step 5: Chạy thật một kit ghi báo cáo** — `node tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles --report` → in ra 2 dòng (tối, sáng), và `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` tồn tại.
- [x] **Step 6: Commit** — `feat(kit-contrast): CLI quet nhieu kit + bao cao JSON/MD`

---

### Task 4: Lint tĩnh token màu literal

**Files:**
- Modify: `tools/kit-style-contrast.mjs`
- Modify: `tools/kit-style-contrast.test.mjs`

**Interfaces:**
- Produces: `export function lintLiteralPalette(cssText: string, { paperHex: string, inkHex: string }): Array<{ line: number, prop: string, value: string, matches: "paper"|"ink", alpha?: number }>`
- CLI: `--lint` in bảng kit × số token literal; exit 1 nếu có kit > 0.

- [x] **Step 1: Test** — CSS mẫu chứa `--wc-paper-42: rgba(239, 230, 212, 0.42);` với `paperHex="#efe6d4"` → 1 kết quả `matches:"paper"`, `alpha:0.42`. CSS dùng `color-mix(in srgb, var(--paper) 42%, transparent)` → 0 kết quả. Hex sai khác > 3/kênh → 0 kết quả.
- [x] **Step 2: Chạy, xác nhận fail.**
- [x] **Step 3: Cài.** Đọc palette gốc của kit từ `:root` trong stylesheet được `index.html` nạp (dùng lại cách quét của `sokinl-ai/app/tools/kit-style-roles.mjs`, không quét rác scaffold). Bắt cả `stroke='%23rrggbb'` trong data URI.
- [x] **Step 4: Chạy, xác nhận pass.**
- [x] **Step 5: Chạy thật** — `node tools/kit-style-contrast.mjs --lint` → ghi nhận số kit > 0 và số token; đây là đầu vào cho Task 6.
- [x] **Step 6: Commit** — `feat(kit-contrast): lint token mau literal tron palette`

---

### Task 5: Sửa `kits/kit-woodcut-film/woodcut.css`

**Files:**
- Modify: `kits/kit-woodcut-film/woodcut.css`
- Test: `tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles`

**Interfaces:**
- Consumes: Task 3 CLI.

- [x] **Step 1: Ghi lại số đo trước khi sửa** — `node tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles` → lưu output, tối phải ra `STYLE-BROKEN` với `span.cw` ratio ≈ 1.03.
- [x] **Step 2: Đổi 5 token phụ sang `color-mix`**

Giữ nguyên **alpha thật** đang dùng (không phải số trong tên token: `--wc-ink-45` đang là `0.66`):

```css
--wc-ink-70: color-mix(in srgb, var(--wc-ink) 70%, transparent);
--wc-ink-45: color-mix(in srgb, var(--wc-ink) 66%, transparent);
--wc-ink-18: color-mix(in srgb, var(--wc-ink) 18%, transparent);
--wc-paper-60: color-mix(in srgb, var(--wc-paper) 60%, transparent);
--wc-paper-42: color-mix(in srgb, var(--wc-paper) 42%, transparent);
```

- [x] **Step 3: Đổi hatch sang mask + `background-color`**

`--wc-hatch` và `--wc-hatch-2` hiện là SVG nét `%232a1f16`. Đổi `stroke` trong data URI thành `%23000` và dùng pattern làm **mask** (alpha), tô màu bằng biến:

```css
.wc-plate .wc-hatch-layer {
  background-color: var(--wc-ink);
  -webkit-mask-image: var(--wc-hatch), var(--wc-hatch-2);
  mask-image: var(--wc-hatch), var(--wc-hatch-2);
  -webkit-mask-size: 14px 14px, 19px 19px;
  mask-size: 14px 14px, 19px 19px;
  opacity: 0.22;
}
#root::after { /* cùng cách, giữ opacity 0.14 và mix-blend-mode */ }
```

Giữ `mix-blend-mode: multiply` nếu ảnh sau/sửa không xám hơn đáng kể; nếu có, bỏ `multiply` ở lớp `#root::after` và ghi lý do trong commit.

- [x] **Step 4: Đổi 2 inset shadow của `.wc-vignette`** sang `color-mix(in srgb, var(--wc-ink) 22%, transparent)` và `... 35%, transparent)`.

- [x] **Step 5: Verify cổng** — `node tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles`
Expected: cả `midnight-launch` và `mono-changelog` ra `PASS`, 0 phần tử dưới ngưỡng.

- [x] **Step 6: Ảnh bằng chứng** — chụp 1 frame dải caption (như `sokinl-ai/docs/kit-woodcut-film-footer-contrast.jpg`) bằng `hyperframes snapshot` ở mốc caption của câu "Không phải một lời dạy.", lưu `sokinl-ai/docs/kit-woodcut-film-footer-contrast-fixed.jpg`.

- [x] **Step 7: Không hồi quy** — `node tools/kit-style-pixels.mjs --only kit-woodcut-film` vẫn `PASS`; `cd sokinl-ai && node app/tools/kit-css-vars.mjs --report --path ../kits` vẫn `0/298`.

- [x] **Step 8: Commit** — `fix(kit-woodcut-film): token phu di theo palette, khong con kem tren kem`

---

### Task 6: Sửa các kit còn lại bị cổng đánh `STYLE-BROKEN`

**Files:**
- Modify: `kits/<kit>/<stylesheet>.css` cho từng kit trong danh sách cổng trả về.
- Modify: `sokinl-ai/docs/KIT-STYLE-CONTRAST.json|md` (sinh lại bằng tool).

**Interfaces:**
- Consumes: Task 3 CLI, Task 4 lint.

- [x] **Step 1: Quét toàn bộ** — `node tools/kit-style-contrast.mjs --both-styles --jobs 3 --report` chạy nền, log `/tmp/kits-contrast.log`. Ghi lại bảng tổng và danh sách `STYLE-BROKEN`.
- [x] **Step 2: Lập danh sách sửa** — nhóm theo pattern: (a) token literal trộn palette, (b) nền dải chữ không theo `--ink`, (c) chữ có alpha thấp trên nền cùng cực. Ghi danh sách vào commit message, không tạo tệp mới.
- [x] **Step 3: Sửa theo lô ≤ 5 kit**, mỗi lô: sửa CSS → `node tools/kit-style-contrast.mjs --only <kit> --both-styles` từng kit → phải `PASS` → commit một lần cho cả lô với tiêu đề `fix(<kit1>,<kit2>): ...` ghi rõ kit nào.
- [x] **Step 4: Kit không sửa được bằng CSS** (renderer không đọc palette, media phủ toàn khung): giữ nguyên, ghi `NO-DATA`/`ALREADY-BROKEN`, thêm một dòng lý do trong MD. Không giả vờ đã sửa.
- [x] **Step 5: Quét lại toàn bộ** — còn `0` kit `STYLE-BROKEN` (hoặc còn đúng những kit đã ghi lý do), cập nhật báo cáo, commit báo cáo.

---

### Task 7: Chốt hồ sơ + chặn tái phát

**Files:**
- Create: `sokinl-ai/docs/KIT-STYLE-CONTRAST.md` (bản cuối, do tool sinh + 1 đoạn tay ở đầu)
- Modify: `docs/superpowers/specs/2026-11-07-kit-style-contrast-design.md` (mục "Kết quả" ở cuối, ghi số thật)
- Modify: `sokinl-ai/docs/KIT-STYLE-PIXEL-PROOF.md` mục 5 (thay câu "ca còn hỏng" bằng kết quả đã sửa + đường dẫn ảnh sau)

- [x] **Step 1: Viết lại mục 5 của PIXEL-PROOF** để không còn câu "còn hỏng" sai sự thật, dẫn sang báo cáo contrast mới.
- [x] **Step 2: Cập nhật design doc** mục "Kết quả": số kit PASS/STYLE-BROKEN/ALREADY-BROKEN/NO-DATA lần chạy cuối.
- [x] **Step 3: Verify toàn bộ trong một lần**

```bash
node --test tools/kit-style-contrast.test.mjs
node tools/kit-style-contrast.mjs --report --both-styles
node tools/kit-style-pixels.mjs --report
cd sokinl-ai && node app/tools/kit-css-vars.mjs --report --path ../kits
```
Expected: test pass; contrast không còn `STYLE-BROKEN` ngoài danh sách có lý do; pixel vẫn 45 PASS / 7 NO-EFFECT / 0 INVERTED; css-vars `0/298`.

- [x] **Step 4: Commit** — `docs(kit-contrast): ket qua 52 kit + dong muc 5 pixel-proof`

---

## Kết quả kỳ vọng

| Chỉ số | Trước mạch | Sau mạch |
|---|---|---|
| Cổng đo tương phản | không có | `tools/kit-style-contrast.mjs` |
| `kit-woodcut-film` sau Style tối | 28 lỗi, ratio 1.03 | 0 lỗi |
| Kit khác bị Style làm mất tương phản | chưa biết | 0 (hoặc có lý do ghi rõ) |
| Lint chặn token literal | không có | `--lint`, exit 1 khi còn vi phạm |

---

## Trạng thái cuối (2026-11-07 20:00)

Tất cả task đã chạy. Task 6 đóng với **2 kit còn STYLE-BROKEN có lý do ghi trong spec mục 9** (`comic-hype` cần đổi bảng màu nhận diện, `kit-app-teardown` cần plate sau chữ), và **2 kit lỗi sẵn** (`kit-website-build-reel`, `test6-product-promo-9x16`) lấy màu từ `theme.json`/renderer. Kết quả: PASS 88 · STYLE-BROKEN 2 · ALREADY-BROKEN 4 · NO-DATA 10 · UNMEASURED 0 trên 104 lượt đo.
