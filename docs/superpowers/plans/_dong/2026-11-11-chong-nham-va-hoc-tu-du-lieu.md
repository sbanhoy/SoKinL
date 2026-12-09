> **ĐÓNG 04/12/2026** (P3.4): 45/46 mục xong; mục còn lại (Step 4, báo cáo anh trước 16:30 ngày 28/11) đã hết hạn, đóng không tick.

# Chống nhàm nội dung + sổ não tự học — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Mỗi ca 06h/17h sinh chủ đề mới (không lặp), chấm điểm thẩm mỹ + nội lực bằng LLM theo rubric v1.1, so với mốc video mẫu kit, và tự ghi bài học vào sổ não thay Gemini đã chết.

**Architecture:** Bốn module mới trong `tools/youtube/user-loop/` (topic-plan, rubric-score, ledger-writer, kit-baseline) cộng 2 file sửa (`run-user-shift.mjs` nối luồng, `queue-writer.mjs` sửa luật chọn thắng + công thức nội lực). Không đụng `sokinl-ai/app/**`. Mọi lần ghi state đều backup + atomic.

**Tech Stack:** Node ESM (không TypeScript), `node:test`, ffmpeg/ffprobe đã có trên máy, LLM qua `https://api.commandcode.ai/provider/v1` với `CMD_API_KEY` trong `.agents/state/cmdcode.env`, model `deepseek/deepseek-v4.1-flash`.

**Spec:** `docs/superpowers/specs/2026-11-11-chong-nham-va-hoc-tu-du-lieu-design.md`

## Global Constraints

- Không sửa `sokinl-ai/app/**`, `out/g3-samples/**`, `~/.claude/skills/**`, `sokinl-ai/app/kits.mjs`.
- Trọng số rubric thẩm mỹ cố định: A1=16, A2=14, A3=13, A4=9, A5=9, A6=8, A7=6, A8=7, A9=10, A10=8 (tổng 100). Mức 0-4.
- `diem = Σ(tron_so × muc / 4)`, tự tính lại từ `muc`, không tin số model tự cộng.
- Công thức nội lực: `internal60 = inspiration + clarity + dna + diem/100*1.5`, thang 6.0; `total10 = internal60 + youtubeSubtotal4`.
- Luật hoà A/B: `|s6 - s17| < 2` là hoà, hoà thì chọn bên `muc.A1` cao hơn, bằng nhau thì chọn 17h.
- LLM lỗi/timeout/không vision → điểm `null`, **không chặn đăng**, ghi `notes`.
- Mọi ghi `.agents/state/*.json` phải backup trước và ghi atomic (tmp + rename).
- Test không gọi mạng: inject `callModel`/`extractFrames`/`scorer`.
- Comment và thông báo tiếng Việt, không em-dash trong chuỗi xuất ra người dùng.

## Review Focus

- **Video music-only (không có tiếng nói):** A9 miễn điều kiện chênh nhạc/giọng 12-18 dB; scorer không được crash khi không trích được transcript. Test thuộc Task 3.
- **Video rất ngắn (< 6s) hoặc dài > 65s:** trích 12 frame vẫn phải ra 12 file (cho phép lặp khung), A1/A10 dùng quy tắc % thời lượng. Test thuộc Task 3.
- **Queue cũ chưa có `topicHistory`:** đọc phải trả `{}`, không ném; migrate êm khi ghi. Test thuộc Task 2.
- **Model trả JSON bọc trong ```json fence:** parse phải bóc fence. Test thuộc Task 3.
- **Chạy lại cùng ca trong ngày:** `already-done` phải chặn cả việc ghi bài học lần hai (không nhân đôi `dailyLessonsLearned`). Test thuộc Task 7.

---

### Task 1: `topic-plan.mjs` — bảng góc kể + chọn tất định, chống lặp

**Files:**
- Create: `tools/youtube/user-loop/topic-plan.mjs`
- Test: `tools/youtube/user-loop/topic-plan.test.mjs`

**Interfaces:**
- Produces:
  - `export const ANGLES: {id: string, text: string}[]` — đúng 12 phần tử, id kebab-case.
  - `export function pickAngle({kitId: string, dayIndex: number, shift: "06h"|"17h", history?: Record<string, {angle: string}[]>}): {id: string, text: string}`
  - `export function pushHistory(history: Record<string, {angle: string}[]>, kitId: string, item: {angle: string, shift: string, date: string}): Record<string, {angle: string}[]>`

- [x] **Step 1: Write the failing test**

```js
import test from "node:test";
import assert from "node:assert/strict";
import { ANGLES, pickAngle, pushHistory } from "./topic-plan.mjs";

test("12 góc, id duy nhất", () => {
  assert.equal(ANGLES.length, 12);
  assert.equal(new Set(ANGLES.map((a) => a.id)).size, 12);
});

test("cùng kit, 3 ngày liên tiếp ra 3 góc khác nhau", () => {
  const seen = new Set();
  let history = {};
  for (const day of [3, 4, 5]) {
    const a = pickAngle({ kitId: "tech", dayIndex: day, shift: "06h", history });
    seen.add(a.id);
    history = pushHistory(history, "tech", { angle: a.id, shift: "06h", date: `2026-11-${day}` });
  }
  assert.equal(seen.size, 3);
});

test("tất định: cùng đầu vào cho cùng kết quả", () => {
  const h = { tech: [{ angle: "chi-phi-that" }] };
  assert.deepEqual(
    pickAngle({ kitId: "tech", dayIndex: 3, shift: "06h", history: h }),
    pickAngle({ kitId: "tech", dayIndex: 3, shift: "06h", history: h }),
  );
});

test("06h và 17h cùng ngày khác góc", () => {
  const a = pickAngle({ kitId: "tech", dayIndex: 3, shift: "06h" });
  const b = pickAngle({ kitId: "tech", dayIndex: 3, shift: "17h" });
  assert.notEqual(a.id, b.id);
});

test("history thiếu kit hoặc undefined không ném", () => {
  assert.ok(pickAngle({ kitId: "moi-kit", dayIndex: 1, shift: "06h" }).id);
  assert.ok(pickAngle({ kitId: "moi-kit", dayIndex: 1, shift: "06h", history: undefined }).id);
});

test("pushHistory giữ 3 phần tử/kit, kit khác không bị ảnh hưởng", () => {
  let h = { farm: [{ angle: "a" }, { angle: "b" }, { angle: "c" }] };
  h = pushHistory(h, "farm", { angle: "d", shift: "06h", date: "2026-11-11" });
  assert.deepEqual(h.farm.map((x) => x.angle), ["b", "c", "d"]);
  assert.deepEqual(h.farm[0].date, undefined);
  h = pushHistory(h, "tech", { angle: "x", shift: "17h", date: "2026-11-11" });
  assert.equal(h.tech.length, 1);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `node --test tools/youtube/user-loop/topic-plan.test.mjs`
Expected: FAIL, `Cannot find module .../topic-plan.mjs`.

- [x] **Step 3: Implement `tools/youtube/user-loop/topic-plan.mjs`**

12 góc (id + text tiếng Việt) đúng như spec §5.1, theo thứ tự: `mat-mat-that`, `so-sanh-2-lua-chon`, `chi-phi-that`, `quy-trinh-3-buoc`, `hau-qua-lam-sai`, `nguoi-moi-sai`, `truoc-sau`, `mot-ngay-lam-nghe`, `be-hieu-lam`, `con-so-gay-soc`, `loi-khuyen-1-cau`, `cau-hoi-mo`.

`pickAngle` chọn chỉ số: `base = (dayIndex * 7 + hash(kitId) + (shift === "17h" ? 5 : 0)) % 12`, `hash` = tổng charCode của kitId; nếu góc ở `base` nằm trong 3 góc gần nhất của kit (mảng `history[kitId]`) thì tăng chỉ số và quay vòng cho tới khi hợp lệ, tối đa 12 lần. Trả `{id, text}`.

`pushHistory` trả object mới (không mutate đầu vào), mỗi kit giữ 3 phần tử cuối, phần tử dạng `{angle, shift, date}`.

- [x] **Step 4: Run test to verify it passes**

Run: `node --test tools/youtube/user-loop/topic-plan.test.mjs`
Expected: PASS 6/6.

- [x] **Step 5: Commit**

```bash
git add tools/youtube/user-loop/topic-plan.mjs tools/youtube/user-loop/topic-plan.test.mjs
git commit -m "feat(user-loop): bảng 12 góc kể, chọn góc tất định chống lặp"
```

---

### Task 2: `buildTopic` dùng góc kể + lịch sử trong queue

**Files:**
- Modify: `tools/youtube/user-loop/run-user-shift.mjs` (hàm `buildTopic`, phần đọc/ghi queue)
- Modify: `tools/youtube/user-loop/run-user-shift.test.mjs`

**Interfaces:**
- Consumes: `pickAngle`, `pushHistory` từ Task 1.
- Produces:
  - `buildTopic(shift, kit, dayIndex, subject = null, angle = null) -> string` — giữ chữ ký cũ, tham số 5 tuỳ chọn. Có `angle` thì dùng `angle.text`; không có thì hành vi cũ.
  - Queue có thêm `topicHistory: Record<kitId, {angle, shift, date}[]>` (schemaVersion `1.4.0`).

- [x] **Step 1: Write the failing test** (thêm vào `run-user-shift.test.mjs`)

```js
import { buildTopic } from "./run-user-shift.mjs";

test("buildTopic có angle: chủ đề khác nhau giữa 2 góc, giữ ground + suffix ca", () => {
  const kit = { kitTitle: "Giải thích công nghệ" };
  const subject = { sanPham: "SSD NVMe", chiTiet: ["hàng đợi 64.000"] };
  const a = buildTopic("06h", kit, 3, subject, { id: "chi-phi-that", text: "chi phí thật" });
  const b = buildTopic("06h", kit, 3, subject, { id: "quy-trinh-3-buoc", text: "quy trình 3 bước" });
  assert.notEqual(a, b);
  assert.match(a, /chi phí thật/);
  assert.match(a, /một chi tiết đáng tin/);
  assert.match(a, /SSD NVMe/);
});

test("buildTopic 17h giữ suffix chốt đơn", () => {
  const s = buildTopic("17h", { kitTitle: "X" }, 1, null, { id: "a", text: "lợi ích" });
  assert.match(s, /lời mời chốt đơn/);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `node --test tools/youtube/user-loop/run-user-shift.test.mjs`
Expected: FAIL ở 2 test mới (kết quả không chứa `chi phí thật`).

- [x] **Step 3: Sửa `buildTopic` và luồng queue**

`buildTopic`: giữ 2 suffix theo ca y nguyên hiện tại (`06h`: "kể bằng hình ảnh và một chi tiết đáng tin"; `17h`: "kèm một lời mời chốt đơn cụ thể ở cuối video"), thay phần mô tả chủ đề bằng `angle.text` khi có. Rule `ground` giữ nguyên.

Trong luồng ca: đọc `queue.topicHistory || {}` (thiếu thì `{}`), gọi `pickAngle({kitId, dayIndex: queue.dayIndex, shift, history})`, truyền `angle` vào `buildTopic`, sau khi `writeCandidate` thành công thì ghi `queue.topicHistory = pushHistory(...)` trong cùng lần ghi queue. `writeQueue` phải set `schemaVersion: "1.4.0"`.

- [x] **Step 4: Run test to verify it passes**

Run: `node --test tools/youtube/user-loop/run-user-shift.test.mjs`
Expected: PASS toàn bộ (cũ + 2 test mới).

- [x] **Step 5: Commit**

```bash
git add tools/youtube/user-loop/run-user-shift.mjs tools/youtube/user-loop/run-user-shift.test.mjs
git commit -m "feat(user-loop): chủ đề theo góc kể, lưu topicHistory trong queue"
```

---

### Task 3: `rubric-score.mjs` — chấm thẩm mỹ + nội lực bằng LLM

**Files:**
- Create: `tools/youtube/user-loop/rubric-score.mjs`
- Test: `tools/youtube/user-loop/rubric-score.test.mjs`

**Interfaces:**
- Produces:
  - `export const WEIGHTS = {A1:16,A2:14,A3:13,A4:9,A5:9,A6:8,A7:6,A8:7,A9:10,A10:8}`
  - `export function computeDiem(muc: Record<string, number>): number`
  - `export function internal60From({noi_luc: {inspiration:number, clarity:number, dna:number}, diem: number}): number`
  - `export function parseModelJson(raw: string): object|null` — bóc fence ```json, parse, trả null nếu hỏng.
  - `export async function scoreVideo({videoPath, kitId, shift=null, transcriptPath=null, timelinePath=null, root=ROOT, callModel, extractFrames, runs=3}): Promise<null | {diem, muc, ly_do, flaws, noi_luc, luat_cho_luot_sau, cong_cu, model, at, spread, unstable}>`

- [x] **Step 1: Write the failing test**

```js
import test from "node:test";
import assert from "node:assert/strict";
import { WEIGHTS, computeDiem, internal60From, parseModelJson, scoreVideo } from "./rubric-score.mjs";

const okMuc = { A1:3,A2:3,A3:3,A4:3,A5:3,A6:3,A7:3,A8:3,A9:3,A10:3 };

test("trọng số tổng 100 và computeDiem đúng", () => {
  assert.equal(Object.values(WEIGHTS).reduce((a, b) => a + b, 0), 100);
  assert.equal(computeDiem(okMuc), 75);
  assert.equal(computeDiem({ ...okMuc, A1: 4 }), 79);
});

test("internal60 = 3 thành phần + diem/100*1.5", () => {
  assert.equal(internal60From({ noi_luc: { inspiration: 2, clarity: 1.5, dna: 1 }, diem: 80 }), 5.7);
});

test("parseModelJson bóc fence ```json", () => {
  assert.deepEqual(parseModelJson('```json\n{"diem":1}\n```'), { diem: 1 });
  assert.equal(parseModelJson("không phải json"), null);
});

test("thiếu tiêu chí thì trả null", async () => {
  const r = await scoreVideo({
    videoPath: "x.mp4", kitId: "tech", root: "/tmp",
    extractFrames: async () => ["a.jpg"],
    callModel: async () => ({ ok: true, text: JSON.stringify({ muc: { A1: 3 }, noi_luc: { inspiration: 1, clarity: 1, dna: 1 }, diem: 0 }) }),
  });
  assert.equal(r, null);
});

test("chấm 3 lần lấy trung vị từng tiêu chí, spread đúng", async () => {
  const replies = [
    { ...okMuc, A1: 4, noi_luc: { inspiration: 2, clarity: 1.5, dna: 1 } },
    { ...okMuc, A1: 2, noi_luc: { inspiration: 1, clarity: 1, dna: 1 } },
    { ...okMuc, A1: 3, noi_luc: { inspiration: 2, clarity: 1, dna: 1 } },
  ];
  let i = 0;
  const r = await scoreVideo({
    videoPath: "x.mp4", kitId: "tech", root: "/tmp",
    extractFrames: async () => ["a.jpg"],
    callModel: async () => ({ ok: true, text: JSON.stringify({ ...replies[i++], diem: 0 }) }),
  });
  assert.equal(r.muc.A1, 3);
  assert.equal(r.diem, computeDiem({ ...okMuc, A1: 3 }));
  assert.equal(r.unstable, false);
});

test("model trả JSON hỏng cả 3 lần thì null", async () => {
  const r = await scoreVideo({
    videoPath: "x.mp4", kitId: "tech", root: "/tmp",
    extractFrames: async () => ["a.jpg"],
    callModel: async () => ({ ok: true, text: "xin chào" }),
  });
  assert.equal(r, null);
});

test("fallback không vision thì null", async () => {
  const r = await scoreVideo({
    videoPath: "x.mp4", kitId: "tech", root: "/tmp",
    extractFrames: async () => ["a.jpg"],
    callModel: async () => ({ ok: false, reason: "fallback_no_vision" }),
  });
  assert.equal(r, null);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `node --test tools/youtube/user-loop/rubric-score.test.mjs`
Expected: FAIL, module chưa có.

- [x] **Step 3: Implement `rubric-score.mjs`**

- `defaultExtractFrames(videoPath, outDir)`: ffprobe lấy `duration`, trích 12 frame cách đều (`ffmpeg -ss t -i ... -frames:v 1 -vf scale='min(1280,iw)':-2 -q:v 6`), trả mảng đường dẫn. Video < 6s vẫn ra 12 file (cho phép lặp mốc thời gian), video dài thì chia đều 12 mốc.
- `defaultCallModel({model, text, images, key})`: POST `/chat/completions` như `tools/review-llm.mjs` (đọc `CMD_API_KEY` từ `.agents/state/cmdcode.env`), timeout 120s, trả `{ok, text, model, reason}`. Model mặc định `deepseek/deepseek-v4.1-flash`; nếu rơi fallback không nằm trong `VISION_CAPABLE` thì trả `{ok:false, reason:"fallback_no_vision"}`.
- Prompt hệ thống: dán nguyên văn 10 tiêu chí rubric (đọc `bench/rubric-video-9x16/tham-my/RUBRIC-THAM-MY-v1.1.md`, tách khối JSON, lấy `rubric` + `cach_tinh`), kèm `INTERNAL_LAWS` (import từ `sokinl-ai/app/tools/intelligence-ledger.mjs`) để chấm `noi_luc`, kèm câu bắt buộc "nếu thiếu transcript ghi rõ thiếu" và "chỉ trả JSON".
- Chấm `runs=3` lần, mỗi tiêu chí lấy trung vị; `spread = max(diem3) - min(diem3)`; `unstable = spread > 2`.
- `diem` luôn `computeDiem(mucTrungVị)`, không dùng số model trả.
- `internal60From` theo công thức Global Constraints.
- Không có frame hoặc callModel hỏng hết → `null`.

- [x] **Step 4: Run test to verify it passes**

Run: `node --test tools/youtube/user-loop/rubric-score.test.mjs`
Expected: PASS 7/7.

- [x] **Step 5: Chấm thật 5 video CHAM-5 để kiểm định**

Run:
```bash
node -e 'import("./tools/youtube/user-loop/rubric-score.mjs").then(async m=>{
 for (const v of ["out/g3-samples/english-learning/master-9x16.mp4","out/g3-samples/farm/master-9x16.mp4","out/g3-samples/tech/master-9x16.mp4"]) {
  const r = await m.scoreVideo({videoPath:v, kitId:"bench"}); console.log(v, r?.diem ?? null, r?.spread ?? "-");
 }})'
```
Expected: in ra 3 dòng có điểm; ghi lại số để so với 65,5 / 63,3 / 76,0 (lệch ≤ 10 điểm). Lệch hơn 10 thì chỉnh prompt và chạy lại, chưa commit.

- [x] **Step 6: Commit**

```bash
git add tools/youtube/user-loop/rubric-score.mjs tools/youtube/user-loop/rubric-score.test.mjs
git commit -m "feat(user-loop): chấm thẩm mỹ + nội lực bằng LLM theo rubric v1.1, 3 lần lấy trung vị"
```

---

### Task 4: `kit-baseline.mjs` + `sokinl-ai/data/kit-baseline-rubric.json`

**Files:**
- Create: `tools/youtube/user-loop/kit-baseline.mjs`
- Create: `sokinl-ai/data/kit-baseline-rubric.json` (sinh ra, commit kết quả)
- Test: `tools/youtube/user-loop/kit-baseline.test.mjs`

**Interfaces:**
- Consumes: `scoreVideo` từ Task 3.
- Produces:
  - `export function readBaseline(file = "sokinl-ai/data/kit-baseline-rubric.json"): Record<kitId, {diem:number, hasTranscript:boolean, at:string}>`
  - `export async function buildBaseline({root, scorer, outFile, dryRun=false}): Promise<{ok:boolean, count:number, missing:string[]}>`

- [x] **Step 1: Write the failing test**

```js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildBaseline, readBaseline } from "./kit-baseline.mjs";

test("chấm từng kit có mẫu, bỏ kit thiếu mẫu vào missing, ghi file", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kb-"));
  fs.mkdirSync(path.join(dir, "out/g3-samples/tech"), { recursive: true });
  fs.writeFileSync(path.join(dir, "out/g3-samples/tech/master-9x16.mp4"), "x");
  fs.mkdirSync(path.join(dir, "out/g3-samples/unboxing"), { recursive: true });
  const out = path.join(dir, "base.json");
  const r = await buildBaseline({
    root: dir, outFile: out,
    scorer: async () => ({ diem: 76, muc: { A1: 3 } }),
    kits: ["tech", "unboxing"],
  });
  assert.equal(r.count, 1);
  assert.deepEqual(r.missing, ["unboxing"]);
  assert.equal(readBaseline(out).tech.diem, 76);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `node --test tools/youtube/user-loop/kit-baseline.test.mjs`
Expected: FAIL, module chưa có.

- [x] **Step 3: Implement `kit-baseline.mjs`**

Duyệt danh sách kit (mặc định đọc `sokinl-ai/app/kits.mjs` qua import động, hoặc tham số `kits`), với mỗi kit tìm `out/g3-samples/<kit>/master-9x16.mp4`; không có thì đẩy vào `missing`. Chấm tuần tự (không song song, tránh nghẽn LLM), ghi `{kitId: {diem, hasTranscript, at, source:"g3-sample", muc}}`. Ghi atomic.

- [x] **Step 4: Run test to verify it passes**

Run: `node --test tools/youtube/user-loop/kit-baseline.test.mjs`
Expected: PASS.

- [x] **Step 5: Chạy thật (nền, ~30-45 phút)**

Run: `node tools/youtube/user-loop/kit-baseline.mjs > tmp/logs/kit-baseline.log 2>&1 &`
Expected: `sokinl-ai/data/kit-baseline-rubric.json` có 39 kit, `missing` gồm `profile-intro`, `stickman-meme`, `unboxing`.

- [x] **Step 6: Commit**

```bash
git add tools/youtube/user-loop/kit-baseline.mjs tools/youtube/user-loop/kit-baseline.test.mjs sokinl-ai/data/kit-baseline-rubric.json
git commit -m "feat(user-loop): chấm mốc 39 video mẫu kit, lưu kit-baseline-rubric.json"
```

---

### Task 5: `ledger-writer.mjs` — ghi bài học thay Gemini

**Files:**
- Create: `tools/youtube/user-loop/ledger-writer.mjs`
- Test: `tools/youtube/user-loop/ledger-writer.test.mjs`

**Interfaces:**
- Consumes: kết quả `scoreVideo` + queue đã có `selectedWinner`.
- Produces:
  - `export function buildLessonEntry({queue, scores, baselineDiem=null, unstable=false, date, round, day, angleId=null, shift}): object` — đúng shape spec §5.5.
  - `export function appendLesson({ledgerFile, entry, dryRun=false}): {ok:boolean, backup:string|null, replaced:boolean}`
  - `export function writeOwnerDecision(ledger, {approvedAt}): object` — thêm `scoringRubric.internalComposition` như spec §5.4.

- [x] **Step 1: Write the failing test**

```js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildLessonEntry, appendLesson, writeOwnerDecision } from "./ledger-writer.mjs";

const scores = (d) => ({ diem: d, muc: { A1: 3 }, ly_do: {}, flaws: ["lỗi 1"], noi_luc: { inspiration: 2, clarity: 1.5, dna: 1 }, luat_cho_luot_sau: ["luật A"], unstable: false, spread: 1 });
const queue = { dayIndex: 3, round: 1, kitId: "tech", kitTitle: "Giải thích công nghệ", candidates: { candidate_6h: { version: "v1_6h_Basic", filePath: "tmp/a.mp4", rubricThamMyV1_1: scores(78) }, candidate_17h: { version: "v2_17h_Pro", filePath: "tmp/b.mp4", rubricThamMyV1_1: scores(68.5) } }, selectedWinner: { version: "v1_6h_Basic" } };

test("entry đúng shape: winner/loser, internalScore60, luật, cluster", () => {
  const e = buildLessonEntry({ queue, scores: { candidate_6h: scores(78), candidate_17h: scores(68.5) }, date: "2026-11-11", round: 1, day: 3, angleId: "chi-phi-that", shift: "06h" });
  assert.equal(e.kitId, "tech");
  assert.equal(e.abEvaluation.winner.rubricScore100, 78);
  assert.ok(e.abEvaluation.winner.internalScore60 > 5);
  assert.equal(e.abEvaluation.loser.id.includes("17h"), true);
  assert.deepEqual(e.aiEvolutionRuleForNextRun, ["luật A"]);
  assert.equal(e.topicCluster, "chi-phi-that");
});

test("appendLesson thêm mới, backup tạo ra, trùng ngày+kit thì cập nhật", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lw-"));
  const f = path.join(dir, "ledger.json");
  fs.writeFileSync(f, JSON.stringify({ dailyLessonsLearned: [] }));
  const e1 = buildLessonEntry({ queue, scores: { candidate_6h: scores(78), candidate_17h: scores(68.5) }, date: "2026-11-11", round: 1, day: 3, angleId: "a", shift: "06h" });
  const r1 = appendLesson({ ledgerFile: f, entry: e1 });
  assert.equal(r1.replaced, false);
  assert.ok(fs.existsSync(r1.backup));
  const e2 = { ...e1, aiEvolutionRuleForNextRun: ["luật mới"] };
  const r2 = appendLesson({ ledgerFile: f, entry: e2 });
  assert.equal(r2.replaced, true);
  assert.equal(JSON.parse(fs.readFileSync(f, "utf8")).dailyLessonsLearned.length, 1);
});

test("writeOwnerDecision thêm internalComposition, giữ locked=true", () => {
  const l = { ownerDecisionsLocked: { scoringRubricLocked: true } };
  const out = writeOwnerDecision(l, { approvedAt: "2026-11-11" });
  assert.equal(out.ownerDecisionsLocked.scoringRubricLocked, true);
  assert.equal(out.ownerDecisionsLocked.scoringRubric.internalComposition.approvedBy, "anh Long");
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `node --test tools/youtube/user-loop/ledger-writer.test.mjs`
Expected: FAIL, module chưa có.

- [x] **Step 3: Implement `ledger-writer.mjs`**

`buildLessonEntry`: xác định winner/loser theo `queue.selectedWinner.version` so với 2 candidate; mỗi bên gồm `id` (tên file bỏ đường dẫn), `internalScore60` (tính từ `noi_luc` + `diem`), `rubricScore100`, `muc`, `flaws`. `margin = |diem6 - diem17|`, `hoa = margin < 2`. `aiEvolutionRuleForNextRun` lấy `luat_cho_luot_sau` của bản thắng. `baselineDiem`, `topicCluster`, `writtenBy: "user-loop/rubric-llm"`.

`appendLesson`: đọc ledger (lỗi → tạo `{dailyLessonsLearned: []}`), backup `ledger.bak-<HHMM>.json`, nếu có entry cùng `date + kitId` thì thay thế (`replaced: true`), ngược lại push. Ghi atomic.

`writeOwnerDecision`: mutate bản copy, trả về ledger mới; viết vào `ownerDecisionsLocked.scoringRubric.internalComposition = {visualAudioPacing: "diem_tham_my_v1_1 / 100 * 1.5", others: "llm/user-loop", approvedBy: "anh Long", approvedAt}`.

- [x] **Step 4: Run test to verify it passes**

Run: `node --test tools/youtube/user-loop/ledger-writer.test.mjs`
Expected: PASS 3/3.

- [x] **Step 5: Commit**

```bash
git add tools/youtube/user-loop/ledger-writer.mjs tools/youtube/user-loop/ledger-writer.test.mjs
git commit -m "feat(user-loop): tự ghi bài học vào sổ não thay Gemini"
```

---

### Task 6: `pickWinner` đúng luật hoà + ghi điểm nội lực

**Files:**
- Modify: `tools/youtube/user-loop/queue-writer.mjs` (`pickWinner`)
- Modify: `tools/youtube/user-loop/queue-writer.test.mjs`

**Interfaces:**
- Consumes: `internal60From` từ Task 3.
- Produces: `pickWinner({queueFile, root, kitTitle, dryRun})` trả thêm `{hoa: boolean, reason: string}`; `selectedWinner` có `internalScore`, `rubricScore100`, `mucA1`, `baselineDiem`, `deltaVsBaseline`, `unstable`.

- [x] **Step 1: Write the failing test** (thêm vào `queue-writer.test.mjs`)

```js
const mk = (d, a1) => ({ rubic: { diem: d, muc: { A1: a1 }, noi_luc: { inspiration: 2, clarity: 1.5, dna: 1 } } });
// helper trong test: dựng queueFile tạm với 2 candidate (rubricThamMyV1_1 = mk(...))

test("hoà <2 điểm thì so A1; A1 bằng nhau chọn 17h", () => {
  assert.equal(call({ c6: mk(78, 2), c17: mk(79, 3) }).winner, "candidate_17h");
  assert.equal(call({ c6: mk(78, 3), c17: mk(79, 3) }).winner, "candidate_17h");
  assert.equal(call({ c6: mk(79, 4), c17: mk(78, 2) }).winner, "candidate_6h");
});

test("chênh >=2 điểm: điểm cao thắng, không xét A1", () => {
  assert.equal(call({ c6: mk(70, 4), c17: mk(72.5, 0) }).winner, "candidate_17h");
});

test("một bên null thì bên kia thắng; cả hai null fallback 17h", () => {
  assert.equal(call({ c6: null, c17: mk(70, 2) }).winner, "candidate_17h");
  assert.equal(call({ c6: mk(70, 2), c17: null }).winner, "candidate_6h");
  const r = call({ c6: null, c17: null });
  assert.equal(r.winner, "candidate_17h");
  assert.equal(r.pickFallback, true);
});

test("internalScore = noi_luc + diem/100*1.5", () => {
  const r = call({ c6: mk(80, 3), c17: null });
  assert.equal(r.selectedWinner.internalScore, 5.7);
  assert.equal(r.selectedWinner.rubricScore100, 80);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `node --test tools/youtube/user-loop/queue-writer.test.mjs`
Expected: FAIL ở các test mới.

- [x] **Step 3: Sửa `pickWinner`**

Lấy `diem` và `muc.A1` từ `candidate.rubricThamMyV1_1`; áp luật Global Constraints; ghi `internalScore = internal60From({noi_luc, diem})` (nếu thiếu `noi_luc` thì `null`); ghi `baselineDiem` từ `readBaseline()` và `deltaVsBaseline = diem - baselineDiem` (null nếu thiếu).

- [x] **Step 4: Run test to verify it passes**

Run: `node --test tools/youtube/user-loop/queue-writer.test.mjs`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add tools/youtube/user-loop/queue-writer.mjs tools/youtube/user-loop/queue-writer.test.mjs
git commit -m "fix(user-loop): luật hoà A/B theo rubric, ghi điểm nội lực kết hợp"
```

---

### Task 7: Nối luồng ca 06h/17h + chống nhân đôi bài học

**Files:**
- Modify: `tools/youtube/user-loop/run-user-shift.mjs` (sau `check.ok`, trước `writeCandidate`)
- Modify: `tools/youtube/user-loop/run-user-shift.test.mjs`

**Interfaces:**
- Consumes: `scoreVideo` (Task 3), `buildLessonEntry`/`appendLesson`/`writeOwnerDecision` (Task 5), `pickWinner` (Task 6), `readBaseline` (Task 4).
- Produces: `--no-score` cờ tắt chấm; `summary.rubric = {diem, baseline, delta, unstable}`; `summary.lesson = {written, replaced}`.

- [x] **Step 1: Write the failing test**

```js
test("--no-score: candidate vẫn ghi, rubricThamMyV1_1 null, không gọi scorer", async () => {
  let called = false;
  const r = await runShift({ shift: "06h", noScore: true, scorer: async () => { called = true; return null; }, root: tmpRoot() });
  assert.equal(called, false);
  assert.equal(readQueue().candidates.candidate_6h.rubricThamMyV1_1, null);
});

test("chạy lại cùng ca trong ngày: already-done, ledger không thêm entry thứ hai", async () => {
  await runShift({ shift: "06h", scorer: okScorer, root: tmpRoot() });
  const n1 = readLedger().dailyLessonsLearned.length;
  const r2 = await runShift({ shift: "06h", scorer: okScorer, root: tmpRoot() });
  assert.equal(r2.skipped, "already-done");
  assert.equal(readLedger().dailyLessonsLearned.length, n1);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `node --test tools/youtube/user-loop/run-user-shift.test.mjs`
Expected: FAIL ở 2 test mới.

- [x] **Step 3: Nối luồng**

Sau khi `check.ok`: nếu không có `--no-score` thì `score = await scoreVideo({videoPath, kitId, shift, transcriptPath, timelinePath})`, bọc `try/catch` (lỗi → null + `notes`). Gán `entry.rubricThamMyV1_1 = score && {diem, muc, ly_do, flaws, unstable, spread, at}`; `entry.internalScore6 = score && {total: internal60From(score), max: 6}`; `entry.topicCluster = angleId`. Rồi `writeCandidate` → `pickWinner` → `buildLessonEntry` + `appendLesson` (chỉ khi chưa `already-done`). `writeOwnerDecision` chạy 1 lần: nếu ledger chưa có `scoringRubric.internalComposition` thì thêm.

- [x] **Step 4: Run test to verify it passes**

Run: `node --test tools/youtube/user-loop/run-user-shift.test.mjs`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add tools/youtube/user-loop/run-user-shift.mjs tools/youtube/user-loop/run-user-shift.test.mjs
git commit -m "feat(user-loop): nối chấm điểm + ghi bài học vào luồng ca 06h/17h"
```

---

### Task 8: `metrics.mjs` cộng dồn theo cụm chủ đề

**Files:**
- Modify: `tools/youtube/metrics.mjs` (`applyToLedger`)
- Modify: `tools/youtube/metrics.test.mjs`

- [x] **Step 1: Write the failing test**

```js
test("cộng dồn topicClusters, chỉ tính score khi n >= 3", () => {
  const ledger = { topicClusters: {} };
  const payload = { kitId: "tech", ids: ["v1"], result: { subtotal: 1.2, videoCount: 1 }, videos: [{ videoId: "v1", topicCluster: "chi-phi-that", views: 10, likes: 1, retention: 0.3 }] };
  applyToLedger(ledger, payload);
  assert.equal(ledger.topicClusters["chi-phi-that"].n, 1);
  assert.equal(ledger.topicClusters["chi-phi-that"].score, undefined);
  applyToLedger(ledger, payload);
  applyToLedger(ledger, payload);
  assert.equal(ledger.topicClusters["chi-phi-that"].n, 3);
  assert.equal(typeof ledger.topicClusters["chi-phi-that"].score, "number");
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `node --test tools/youtube/metrics.test.mjs`
Expected: FAIL.

- [x] **Step 3: Implement**

Trong `applyToLedger`, cộng `viewCount`/`likeCount`/`retention` vào `ledger.topicClusters[cluster]` cho các cluster của video trong `payload.videos`, tăng `n`, ghi `score` khi `n >= 3`.

- [x] **Step 4: Run test to verify it passes**

Run: `node --test tools/youtube/metrics.test.mjs`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add tools/youtube/metrics.mjs tools/youtube/metrics.test.mjs
git commit -m "feat(youtube): cộng dồn điểm theo cụm chủ đề"
```

---

### Task 9: Nghiệm thu toàn tuyến + bật cho ca 17h

**Files:** không tạo/sửa file sản phẩm.

- [x] **Step 1: Chạy toàn bộ test**

Run: `node --test tools/youtube/*.test.mjs tools/youtube/user-loop/*.test.mjs`
Expected: PASS toàn bộ (117 test cũ + test mới), 0 fail.

- [x] **Step 2: Chạy thử ca 06h ở chế độ ghi khô, không chấm mạng**

Run: `node tools/youtube/user-loop/run-user-shift.mjs --shift 06h --dry-write --no-score`
Expected: `skipped: "already-done"` hoặc `ok: true`; không có exception.

- [x] **Step 3: Xác nhận queue/ledger không hỏng**

Run:
```bash
node -e 'const q=require("./.agents/state/daily-publish-queue.json");console.log(q.schemaVersion, Object.keys(q.candidates), q.topicHistory?Object.keys(q.topicHistory):"none")'
python3 -c "import json;d=json.load(open('.agents/state/sokinl-intelligence-ledger.json'));print(d['ownerDecisionsLocked']['scoringRubric'].get('internalComposition'), len(d['dailyLessonsLearned']))"
```
Expected: schema `1.4.0`; `topicHistory` có kit `tech`; ledger có `internalComposition.approvedBy = "anh Long"`.

- [ ] **Step 4: Báo cáo cho anh Long trước 16:30; 17:00 để ca 17h chạy với code mới**

Nếu chưa xong trước 16:30: không bật, ca 17h chạy code cũ, phần mới bật từ ca 06h ngày 12/11.
