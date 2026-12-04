> **NỐI 04/12/2026** (P3.4): `muc_tieu_cha` = M1208-TREND. Giữ mở, làm khi tới lượt.

# Kho 3 chủ đề cho 41 kit — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Codex viết 3 chủ đề đúng nghiệp vụ cho từng kit trong 41 kit, lưu thành kho; ca 06h/17h lấy chủ đề từ kho thay vì ghép tên kit với góc kể chung.

**Architecture:** Bốn module thuần (schema, store, pick, prompt) cộng một CLI gọi codex theo lô 6 kit. Ca chạy đọc kho ở chỗ hiện gọi `buildTopic()`; thiếu kho thì rơi về đường cũ.

**Tech Stack:** Node ESM, `node --test`, gateway FOSTA qua `fetch` (không thêm dependency).

**Spec:** [docs/superpowers/specs/2026-11-12-kit-topic-bank-design.md](../specs/2026-11-12-kit-topic-bank-design.md)

## Global Constraints

- Không in, không ghi log key `FOSTA_KEY`; dùng `brainEnv()` từ `tools/youtube/user-loop/brain.mjs`.
- Ghi kho kiểu atomic: ghi `<file>.tmp` rồi rename; trước khi ghi giữ `<file>.bak.json`.
- Mọi nội dung chủ đề: tiếng Việt có dấu, không chứa từ "kit" (không phân biệt hoa thường), đề bài 8–20 từ, đúng 3 nhịp, 3–5 từ khoá.
- Pick tất định, không random.
- Test chạy offline, không gọi mạng; mọi hàm gọi mạng nhận `fetchImpl` để tiêm.
- Kho thiếu kit hoặc codex lỗi: ca chạy rơi về `buildTopic()`, không được ném lỗi ra ca.
- Một chủ đề dùng cho cả 2 ca trong ngày của cùng kit (A/B phải cùng đề bài).

## Review Focus

- Kho thiếu đúng kit đang chạy: ca vẫn ra video bằng đường cũ, không chết.
- Codex trả thiếu 2/3 mục, trả tiếng Anh, hoặc bọc ```json: lô bị coi là hỏng, không ghi gì.
- Kit đã dùng hết 3 chủ đề: ca vẫn chạy (dùng lại chủ đề cũ đổi góc kể) và bật `needsNextGeneration`.
- Hai ca trong ngày phải dùng cùng một chủ đề, không lấy 2 mục khác nhau.
- Ghi kho khi ca bị ngắt giữa chừng: file không bị hỏng, lần chạy sau đọc được.

---

### Task 1: Schema + validator

**Files:**
- Create: `tools/youtube/topic-bank/schema.mjs`
- Test: `tools/youtube/topic-bank/schema.test.mjs`

**Interfaces:**
- Produces:
  - `normalizeText(s: string) -> string`
  - `countWords(s: string) -> number`
  - `hasVietnamese(s: string) -> boolean`
  - `validateTopic(topic: object, { kitId: string, seenTitles?: string[] }) -> { ok: boolean, errors: string[] }`
  - `validateKitTopics(list: any[], { kitId: string, otherTitles?: string[] }) -> { ok: boolean, errors: string[] }`
  - const `TOPIC = { MIN_WORDS: 8, MAX_WORDS: 20, BEATS: 3, KEYWORDS_MIN: 3, KEYWORDS_MAX: 5 }`
- Topic shape: `{ id?: string, title: string, demo: { sanPham: string, chiTiet: string[] }, beats: string[], keywords: string[] }`

- [ ] **Step 1: Viết test hỏng** `schema.test.mjs`

```js
import test from "node:test";
import assert from "node:assert/strict";
import { validateTopic, validateKitTopics, countWords, hasVietnamese } from "./schema.mjs";

const good = () => ({
  title: "Shop thời trang ra mắt bộ sưu tập thu đông cho dân văn phòng",
  demo: { sanPham: "Bộ sưu tập thu đông của shop Mây", chiTiet: ["áo khoác dạ màu be", "quần ống suông đen"] },
  beats: ["Mở bằng nỗi lo mặc sai tiết trời", "Chốt 3 món dễ phối", "Mời ghé thử trong tuần này"],
  keywords: ["thời trang thu đông", "áo khoác dạ", "shop Mây"],
});

test("topic đúng chuẩn thì qua", () => {
  assert.deepEqual(validateTopic(good(), { kitId: "comic" }), { ok: true, errors: [] });
});

test("thiếu nhịp hoặc thừa từ khoá thì báo lỗi đọc được", () => {
  const t = { ...good(), beats: ["một nhịp"], keywords: ["a", "b", "c", "d", "e", "f"] };
  const r = validateTopic(t, { kitId: "comic" });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => /3 nhịp/.test(e)), r.errors.join("; "));
  assert.ok(r.errors.some((e) => /3-5 từ khoá/.test(e)), r.errors.join("; "));
});

test("nội dung chứa chữ kit là hỏng", () => {
  const t = { ...good(), title: "Kit comic ra mắt bộ sưu tập thu đông cho dân văn phòng" };
  const r = validateTopic(t, { kitId: "comic" });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => /"kit"/i.test(e)));
});

test("đề bài phải có dấu tiếng Việt và đúng 8-20 từ", () => {
  assert.equal(hasVietnamese("Shop thoi trang ra mat"), false);
  assert.equal(hasVietnamese("Shop thời trang ra mắt"), true);
  assert.equal(countWords("  một   hai ba "), 3);
  const short = { ...good(), title: "Shop ra mắt đồ mới" };
  assert.equal(validateTopic(short, { kitId: "comic" }).ok, false);
});

test("trùng đề bài với kho hiện có là hỏng", () => {
  const r = validateTopic(good(), { kitId: "comic", seenTitles: [good().title] });
  assert.equal(r.ok, false);
});

test("một kit phải đủ 3 chủ đề và không trùng nhau", () => {
  assert.equal(validateKitTopics([good(), good(), good()], { kitId: "comic" }).ok, false);
  assert.equal(validateKitTopics([good(), good(), good()], { kitId: "comic" }).errors.some((e) => /trùng/.test(e)), true);
});
```

- [ ] **Step 2: Chạy test cho đỏ**

Run: `node --test tools/youtube/topic-bank/schema.test.mjs`
Expected: FAIL `Cannot find module './schema.mjs'`

- [ ] **Step 3: Viết `schema.mjs`**

Cài `validateTopic` theo đúng 6 test trên: kiểm `title` là string, `countWords` trong 8..20, `hasVietnamese`, không chứa `\bkit\b` (dùng `/[kK][iI][tT]/` trên chuỗi đã normalize), `demo.sanPham` khác rỗng, `demo.chiTiet` có ít nhất 2 mục, `beats` đúng 3 mục, `keywords` 3..5, title không nằm trong `seenTitles`. `validateKitTopics` kiểm từng mục rồi kiểm trùng title trong cùng kit và `otherTitles`. Thông điệp lỗi bằng tiếng Việt, nêu rõ trường hỏng.

- [ ] **Step 4: Chạy test cho xanh**

Run: `node --test tools/youtube/topic-bank/schema.test.mjs`
Expected: PASS 6/6

- [ ] **Step 5: Commit**

```bash
git add tools/youtube/topic-bank/schema.mjs tools/youtube/topic-bank/schema.test.mjs
git commit -m "feat(topic-bank): schema + validator chủ đề kit"
```

---

### Task 2: Store + pick

**Files:**
- Create: `tools/youtube/topic-bank/store.mjs`
- Create: `tools/youtube/topic-bank/pick.mjs`
- Test: `tools/youtube/topic-bank/store.test.mjs`
- Test: `tools/youtube/topic-bank/pick.test.mjs`

**Interfaces:**
- Produces (store): `readBank(file) -> object`, `writeBank(file, bank) -> void` (atomic + `.bak.json`), `emptyBank() -> { schemaVersion: 1, updatedAt, kits: {} }`
- Produces (pick):
  - `pickTopic(bank, kitId) -> { entry, index, exhausted: boolean } | null`
  - `markTopicUsed(bank, kitId, index, { at, shift, videoPath }) -> object` (trả bản mới, không sửa bản cũ)
  - `topicPrompt(entry, { shift, dayIndex }) -> string`
- Bank shape: `{ schemaVersion: 1, updatedAt: string, kits: { [kitId]: { kitId, generation: number, needsNextGeneration?: boolean, topics: Topic[] } } }`, mỗi Topic có thêm `status: "new"|"used"`, `usedAt?`, `usedShifts?: string[]`, `videoPaths?: string[]`.

- [ ] **Step 1: Viết test hỏng** `store.test.mjs` (dùng `mkdtempSync`): đọc file không tồn tại → `emptyBank()`; ghi rồi đọc lại khớp; ghi lần hai thì có `<file>.bak.json` và nội dung bak là bản cũ; ghi file tạm xong đổi tên, không để lại `.tmp`.

- [ ] **Step 2: Viết test hỏng** `pick.test.mjs`

```js
const bank = { schemaVersion: 1, updatedAt: "x", kits: { comic: { kitId: "comic", generation: 1, topics: [
  { title: "A", status: "used" }, { title: "B", status: "new" }, { title: "C", status: "new" },
] } } };
test("pick lấy chủ đề chưa dùng đầu tiên, tất định", () => {
  const r = pickTopic(bank, "comic");
  assert.equal(r.entry.title, "B");
  assert.equal(r.index, 1);
  assert.equal(r.exhausted, false);
});
test("dùng hết 3 thì exhausted = true và trả chủ đề dùng lâu nhất", () => { /* ... */ });
test("markTopicUsed ghi usedAt/shift/videoPath và không sửa bank gốc", () => { /* ... */ });
test("kit không có trong kho trả null", () => { assert.equal(pickTopic(bank, "farm"), null); });
test("topicPrompt ghép đề bài, đối tượng demo, 3 nhịp, từ khoá và không chứa key", () => { /* ... */ });
```

- [ ] **Step 3: Chạy test cho đỏ** `node --test tools/youtube/topic-bank/store.test.mjs tools/youtube/topic-bank/pick.test.mjs` → FAIL module not found.

- [ ] **Step 4: Viết `store.mjs` và `pick.mjs`**

Pick: chủ đề `status === "new"` đầu tiên theo thứ tự mảng; hết thì chọn mục có `usedAt` cũ nhất và đặt `exhausted: true`. `markTopicUsed` clone nông rồi `structuredClone` phần kit để không sửa gốc; thêm `shift`/`videoPath` vào mảng, `status: "used"`, `usedAt`. `topicPrompt` trả chuỗi tiếng Việt: `Chủ đề: <title>. Sản phẩm/dịch vụ cụ thể: <sanPham> (<chiTiet.join>). Ba nhịp nội dung bắt buộc: ... Từ khoá phải có mặt: ...` cộng một câu khác nhau cho `shift` 06h (kể chuyện) và 17h (lợi ích + CTA) để 2 ca không trùng câu mở.

- [ ] **Step 5: Chạy test cho xanh** → PASS toàn bộ.

- [ ] **Step 6: Commit** `git commit -m "feat(topic-bank): kho + pick tất định"`

---

### Task 3: Prompt + parse cho codex

**Files:**
- Create: `tools/youtube/topic-bank/prompt.mjs`
- Test: `tools/youtube/topic-bank/prompt.test.mjs`

**Interfaces:**
- Produces:
  - `chunkKits(kitIds: string[], size = 6) -> string[][]`
  - `buildBatchPrompt(kits: object[]) -> string`
  - `parseBatchResponse(text: string, kitIds: string[]) -> { topicsByKit: Record<string, Topic[]>, errors: string[] }`
- `kits` mỗi phần tử: `{ id, name, subtitle, kind, aspect, inputs, outputLength, skillName }` (lấy từ `KITS` trong `sokinl-ai/app/kits.mjs`).

- [ ] **Step 1: Viết test hỏng**
  - `chunkKits` với 13 id → 3 lô 6/6/1.
  - `buildBatchPrompt` chứa tên 6 kit, subtitle đầy đủ, và 4 câu bắt buộc ("Ai xem video này", "Sản phẩm/dịch vụ demo nào", "3 nhịp nội dung", "Vì sao chủ đề này chỉ").
  - `parseBatchResponse` với ```` ```json ... ``` ```` → parse được, đủ 6 kit; với chuỗi rác → `errors` có câu, `topicsByKit` rỗng; thiếu 1 kit trong JSON → báo lỗi nêu tên kit thiếu.

- [ ] **Step 2: Chạy test cho đỏ** → FAIL.

- [ ] **Step 3: Viết `prompt.mjs`**

`buildBatchPrompt` yêu cầu trả đúng một mảng JSON gồm mỗi kit một object `{ kitId, topics: [3] }`; nêu rõ luật (tiếng Việt có dấu, không dùng chữ "kit" trong nội dung, sản phẩm demo cụ thể, 3 nhịp, 3-5 từ khoá) và 4 câu phải tự trả lời trước khi viết. `parseBatchResponse` bóc khối JSON bằng `indexOf("[")` tới `lastIndexOf("]")`, loại kit lạ, gắn `kitId`, trả lỗi cho kit thiếu.

- [ ] **Step 4: Chạy test** → PASS.

- [ ] **Step 5: Commit** `git commit -m "feat(topic-bank): prompt 4 câu + parse JSON codex"`

---

### Task 4: Client codex + CLI build

**Files:**
- Create: `tools/youtube/topic-bank/codex.mjs`
- Create: `tools/youtube/topic-bank/build.mjs`
- Test: `tools/youtube/topic-bank/codex.test.mjs`
- Test: `tools/youtube/topic-bank/build.test.mjs`

**Interfaces:**
- Produces (codex): `callCodex(prompt, { fetchImpl, env, timeoutMs = 180000 }) -> Promise<string>`
  - `env` mặc định `brainEnv()`; dùng `CLOUD_LLM_BASE_URL`, `CLOUD_LLM_MODEL`, `CLOUD_LLM_API_KEY`; gửi `reasoning_effort: "high"` và tự thử lại một lần không có trường đó nếu gateway trả 400; lỗi mạng hoặc HTTP khác 200 thì ném `Error` có `redact()`.
- Produces (build):
  - `runBuild({ argv, deps }) -> Promise<{ ok: boolean, written: number, errors: string[] }>`
  - CLI: `node tools/youtube/topic-bank/build.mjs --all | --missing | --kit <id> [--next] [--dry-run] [--limit N]`; `--next` sinh bộ 3 mới cho kit đã hết chủ đề (generation + 1, nạp title cũ vào `seenTitles` để không lặp), xong thì xoá `needsNextGeneration`
  - `deps` để tiêm: `{ kits, callCodex, readBank, writeBank, now, log }`.

- [ ] **Step 1: Viết test hỏng** `codex.test.mjs`: `fetchImpl` giả trả 200 + NDJSON/JSON chuẩn → trả text; 400 lần đầu rồi 200 → thành công (kiểm `reasoning_effort` bị bỏ ở lần 2); 500 → ném lỗi có nội dung, không chứa key.

- [ ] **Step 2: Viết test hỏng** `build.test.mjs`
  - `--all` với `callCodex` giả trả đúng 3 chủ đề/kit → `written === 3 × số kit`, kho ghi qua `writeBank` một lần.
  - Lô đầu trả thiếu 1 kit → không ghi gì, `ok === false`, lỗi nêu tên kit; `callCodex` được gọi lại lần 2 kèm lỗi.
  - `--missing` chỉ gọi cho kit chưa có `topics.length === 3`.
  - `--dry-run` không gọi `writeBank`.

- [ ] **Step 3: Chạy test cho đỏ** → FAIL.

- [ ] **Step 4: Viết `codex.mjs`** theo signature trên; timeout bằng `AbortSignal.timeout`; không log key.

- [ ] **Step 5: Viết `build.mjs`**: chia lô 6, gọi codex, validate bằng `validateKitTopics` + `validateTopic` với `seenTitles` toàn kho, hỏng thì gọi lại tối đa 2 lần kèm danh sách lỗi, vẫn hỏng thì bỏ lô (không ghi), cuối cùng ghi kho một lần, in tổng kết một dòng `TOPIC-BANK ok=<bool> kits=<n> topics=<n> errors=<n>`.

- [ ] **Step 6: Chạy test** → PASS.

- [ ] **Step 7: Commit** `git commit -m "feat(topic-bank): client codex + CLI build theo lô"`

---

### Task 5: Nối vào ca chạy

**Files:**
- Modify: `tools/youtube/user-loop/run-user-shift.mjs:368-378` (chỗ `groundSubject` / `pickAngle` / `buildTopic`)
- Modify: `tools/youtube/user-loop/queue-writer.mjs` (ghi `dayTopic` vào queue)
- Test: `tools/youtube/user-loop/run-user-shift.test.mjs` (thêm test)

**Interfaces:**
- Consumes: `readBank`, `pickTopic`, `markTopicUsed`, `topicPrompt` (Task 2); `buildTopic` (giữ nguyên làm fallback).
- Produces: `ensureDayTopic(queue, { kitId, bank, shift, dayIndex }) -> { topic: string, entry: object|null, fresh: boolean }`; `recordTopicUse(queue, entry, { shift, videoPath }) -> queue` (ghi `topicUsed` trong queue).

- [ ] **Step 1: Viết test hỏng** trong `run-user-shift.test.mjs`:
  - Có kho, queue chưa có `dayTopic` → `ensureDayTopic` trả topic từ kho, gắn `queue.dayTopic`, `fresh: true`.
  - Queue đã có `dayTopic` (ca 17h đọc sau ca 06h) → trả đúng entry cũ, không lấy mục khác, kể cả khi mục đó đã `status: "used"`; ca 17h không được gọi `pickTopic` lần nữa mà dùng lại `dayTopic.index`.
  - Kho không có kit → trả `topic` từ `buildTopic()`, `entry: null`.
  - `recordTopicUse` ghi `usedShifts: ["06h","17h"]` khi hai ca cùng ngày và không ném khi entry null.

- [ ] **Step 2: Chạy test cho đỏ** → FAIL.

- [ ] **Step 3: Sửa `run-user-shift.mjs`**: bọc `readBank(BANK_FILE)` trong try/catch, thay 3 dòng chọn topic bằng `ensureDayTopic`, giữ nguyên biến `subject`/`angle` cho fallback. Khi `pickTopic` trả `exhausted: true` thì ghi `needsNextGeneration: true` vào kit trong kho (để ca 00h chạy `--next`), ca vẫn dùng chủ đề cũ đổi góc kể. Sau khi render xong (`action=rendered`) gọi `recordTopicUse` rồi `writeBank` (bọc try/catch, lỗi ghi thì chỉ log, không đổi exit code). Thêm hằng `BANK_FILE = .agents/state/kit-topic-bank.json`.

- [ ] **Step 4: Sửa `queue-writer.mjs`**: thêm `setDayTopic(queue, entry)` và `pushTopicUse(queue, { shift, videoPath })` theo khuôn `pushHistory` sẵn có, có test riêng trong `queue-writer.test.mjs`.

- [ ] **Step 5: Chạy test** `node --test tools/youtube/user-loop/` → PASS toàn bộ, không test cũ nào đỏ.

- [ ] **Step 6: Commit** `git commit -m "feat(user-loop): ca chạy lấy chủ đề từ kho, fallback đường cũ"`

---

### Task 6: Chạy thật 7 lô + soi chất lượng

**Files:**
- Modify: `.agents/state/kit-topic-bank.json` (sinh ra)
- Create: `.agents/state/kit-topic-bank.json.bak.json` (bản trước, theo quy ước `<file>.bak.json` của brief Task 2)

- [ ] **Step 1: Chạy nền** `node tools/youtube/topic-bank/build.mjs --missing > /tmp/topic-bank-run.log 2>&1 &`, theo dõi bằng `tail -1`; ước 15–25 phút, 7 lô.
- [ ] **Step 2: Kiểm đủ** chạy `node -e` đọc kho: 41 kit, mỗi kit đúng 3 chủ đề, không kit nào rỗng; in số kit thiếu; exit 1 nếu thiếu.
- [ ] **Step 3: Soi tay** đọc 8 kit đại diện (comic, farm, tech, property, kids-story, food-recipe, english-learning, dance nếu có) xem chủ đề có đúng nghiệp vụ kit và không nhắc kit; ghi nhận xét vào `.agents/state/kit-topic-bank-review.md`.
- [ ] **Step 4: Chạy thử một ca khô** `node tools/youtube/user-loop/run-user-shift.mjs --shift 17h --dry-run` (hoặc test tích hợp) để xác nhận ca đọc kho, không ném lỗi.
- [ ] **Step 5: Commit** kho + review + plan progress.

---

## Progress

- [ ] Task 1: schema
- [ ] Task 2: store + pick
- [ ] Task 3: prompt + parse
- [ ] Task 4: codex + build
- [ ] Task 5: nối ca chạy
- [ ] Task 6: chạy thật + soi
