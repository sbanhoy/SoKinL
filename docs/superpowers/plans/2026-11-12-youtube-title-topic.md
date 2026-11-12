# Tiêu đề YouTube theo tên chủ đề — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tiêu đề video đăng YouTube = `"<tên chủ đề của ngày> | SoKinL Studio"`, và codex viết tên chủ đề đủ ngắn để không phải cắt.

**Architecture:** Sửa luật sinh chủ đề ở prompt + schema (trần 80 ký tự, 14 từ), đổi `titleFor()` để ưu tiên `queue.dayTopic.title` rồi ghép hậu tố brand, sau đó sinh lại kho chủ đề 41 kit bằng luật mới.

**Tech Stack:** Node ESM, `node --test` (không thư viện ngoài), codex gateway qua `tools/youtube/topic-bank/codex.mjs`.

**Spec:** `docs/superpowers/specs/2026-11-12-youtube-title-topic-design.md`

## Global Constraints

- Trần tiêu đề YouTube: **100 ký tự**. Hậu tố brand: ` | SoKinL Studio` (16 ký tự) → tên chủ đề ≤ **80** ký tự.
- Tên chủ đề: **8–14 từ**, tiếng Việt có dấu, có từ khoá tìm kiếm; cấm hashtag, emoji, ngoặc kép, dấu `|`, chữ "kit".
- Không đổi API công khai đã dùng: `titleFor(candidate, kitTitle)` phải giữ chạy được với 2 tham số như cũ.
- Mọi kiểm tra là `node --test`, không thêm dependency.

---

### Task 1: Luật sinh chủ đề chuẩn tiêu đề YouTube (prompt)

**Files:**
- Modify: `tools/youtube/topic-bank/prompt.mjs` (luật 3 trong `buildBatchPrompt`, mẫu JSON `title`)
- Test: `tools/youtube/topic-bank/prompt.test.mjs`

**Interfaces:**
- Consumes: `buildBatchPrompt(kits)` như hiện tại.
- Produces: prompt chứa chuỗi luật mới; không đổi chữ ký.

- [x] **Step 1: Viết test đỏ** — thêm test khẳng định prompt chứa luật mới:

```js
test("buildBatchPrompt: title viết như tiêu đề YouTube, 8-14 từ, tối đa 80 ký tự", () => {
  const prompt = buildBatchPrompt([{ id: "farm", name: "Bán nông sản", subtitle: "s", kind: "k", aspect: "9:16", outputLength: "30s", inputs: ["ảnh"], skillName: "x" }]);
  assert.match(prompt, /8-14 từ/);
  assert.match(prompt, /80 ký tự/);
  assert.match(prompt, /YouTube/);
  assert.match(prompt, /không dùng hashtag|không hashtag/i);
});
```

- [x] **Step 2: Chạy test, phải đỏ** — `node --test tools/youtube/topic-bank/prompt.test.mjs`, kỳ vọng FAIL ở test vừa thêm.
- [x] **Step 3: Sửa luật 3** trong `buildBatchPrompt` thành: `title` là tiêu đề đăng YouTube: 8–14 từ, tối đa 80 ký tự, nêu đối tượng + tình huống/lợi ích, có từ khoá người xem gõ để tìm; không hashtag, không ngoặc kép, không emoji, không dấu `|`, không viết hoa cả câu. Sửa mẫu JSON `"title"` thành `"<tiêu đề YouTube 8-14 từ, tối đa 80 ký tự>"`.
- [x] **Step 4: Chạy test, phải xanh** — `node --test tools/youtube/topic-bank/prompt.test.mjs`.
- [x] **Step 5: Commit** — `git add tools/youtube/topic-bank/prompt.mjs tools/youtube/topic-bank/prompt.test.mjs && git commit -m "feat(topic-bank): codex viết tên chủ đề chuẩn tiêu đề YouTube (8-14 từ, ≤80 ký tự)"`

---

### Task 2: Schema chặn tên chủ đề quá dài

**Files:**
- Modify: `tools/youtube/topic-bank/schema.mjs` (`TOPIC` + `validateTopic`)
- Test: `tools/youtube/topic-bank/schema.test.mjs`

**Interfaces:**
- Produces: `TOPIC = { MIN_WORDS: 8, MAX_WORDS: 14, MAX_CHARS: 80, BEATS: 3, KEYWORDS_MIN: 3, KEYWORDS_MAX: 5 }`; `validateTopic` trả lỗi `title tối đa 80 ký tự, đang có N` khi vượt.

- [x] **Step 1: Viết test đỏ** — title 81 ký tự bị chặn, title 80 ký tự qua; title 15 từ bị chặn.

```js
test("validateTopic: title quá 80 ký tự bị chặn", () => {
  const t = { title: "a".repeat(80) + " b", demo: { sanPham: "Sản phẩm A", chiTiet: ["c1", "c2"] }, beats: ["b1", "b2", "b3"], keywords: ["k1", "k2", "k3"] };
  const v = validateTopic(t, { kitId: "farm", seenTitles: [] });
  assert.equal(v.ok, false);
  assert.ok(v.errors.some((e) => /80 ký tự/.test(e)));
});
```

- [x] **Step 2: Chạy test, phải đỏ** — `node --test tools/youtube/topic-bank/schema.test.mjs`.
- [x] **Step 3: Sửa `TOPIC`** (`MAX_WORDS: 14`, thêm `MAX_CHARS: 80`) và thêm kiểm độ dài sau kiểm số từ trong `validateTopic`.
- [x] **Step 4: Sửa các test cũ dùng 15–20 từ** (nếu đỏ vì `MAX_WORDS` mới) để dùng title 8–14 từ; không nới luật.
- [x] **Step 5: Chạy xanh** — `node --test tools/youtube/topic-bank/`.
- [x] **Step 6: Commit** — `git commit -m "feat(topic-bank): schema chặn title quá 14 từ hoặc quá 80 ký tự"`

---

### Task 3: `titleFor` lấy tên chủ đề của ngày rồi ghép hậu tố brand

**Files:**
- Modify: `tools/youtube/user-loop/queue-writer.mjs` (`titleFor`, chỗ gọi trong `pickWinner`)
- Test: `tools/youtube/user-loop/queue-writer.test.mjs`

**Interfaces:**
- Consumes: `queue.dayTopic.title` (do `setDayTopic` ghi).
- Produces: `titleFor(candidate, kitTitle, { dayTopicTitle = null, maxLength = 100 } = {}) -> string`; `pickWinner` truyền `queue.dayTopic?.title`.

- [x] **Step 1: Viết test đỏ**

```js
test("titleFor: ưu tiên tên chủ đề của ngày + hậu tố brand, ≤100 ký tự", () => {
  const topic = "Stanley Quencher H2.0 cho nhân viên văn phòng cần mang nước cả ngày";
  const t = titleFor({ scriptTitle: "Tiêu đề Studio viết" }, "Bán nông sản", { dayTopicTitle: topic });
  assert.equal(t, `${topic} | SoKinL Studio`);
  assert.ok(t.length <= 100);
});

test("titleFor: chủ đề dài bị cắt ở ranh giới từ, không cắt giữa từ", () => {
  const long = "Nhân viên văn phòng Hà Nội chọn ứng dụng giao cơm trưa nhanh và rẻ cho cả tuần làm việc";
  const t = titleFor({}, "Kit", { dayTopicTitle: long.repeat(3) });
  assert.ok(t.length <= 100);
  assert.ok(t.endsWith("| SoKinL Studio"));
  const base = t.slice(0, -" | SoKinL Studio".length);
  assert.ok(!/\s$/.test(base));
  assert.ok(long.startsWith(base.slice(0, 10)));
});

test("titleFor: không có dayTopic thì giữ đường cũ (tên kit + scriptTitle)", () => {
  const t = titleFor({ scriptTitle: "Mẻ Vườn Vừa Hái Sáng Nay Rất Tươi" }, "Bán nông sản");
  assert.ok(t.startsWith("Bán nông sản — "));
});
```

- [x] **Step 2: Chạy test, phải đỏ** — `node --test tools/youtube/user-loop/queue-writer.test.mjs`.
- [x] **Step 3: Sửa `titleFor`**: nếu `dayTopicTitle` khác rỗng → `truncateAtWord(dayTopicTitle, maxLength - 16)` + `" | SoKinL Studio"`; ngược lại giữ nguyên nhánh cũ. Thêm helper nội bộ cắt theo khoảng trắng, bỏ từ cuối cho tới khi vừa trần, không để khoảng trắng cuối. Log cảnh báo qua `log` nếu có truyền (không bắt buộc).
- [x] **Step 4:** Trong `pickWinner`, đổi `title: titleFor(win, titleBase)` thành `title: titleFor(win, titleBase, { dayTopicTitle: queue.dayTopic?.title ?? null })`.
- [x] **Step 5: Chạy xanh** — `node --test tools/youtube/user-loop/`.
- [x] **Step 6: Commit** — `git commit -m "feat(user-loop): tiêu đề YouTube lấy tên chủ đề của ngày + hậu tố brand"`

---

### Task 4: Sinh lại kho bằng luật mới + soi + ghi review

**Files:**
- Modify: `.agents/state/kit-topic-bank.json` (sinh ra, gitignored)
- Create: `docs/research/kit-topic-bank-review.md`
- Modify: `docs/superpowers/plans/2026-11-12-youtube-title-topic.md` (tick tiến độ)

**Interfaces:**
- Consumes: CLI `node tools/youtube/topic-bank/build.mjs --kit <id> --next` và `--missing --limit 1`.
- Produces: kho 41 kit × 3 chủ đề, mọi title ≤ 80 ký tự.

- [x] **Step 1: Sinh lại 7 kit cũ** — với mỗi kit đang có trong kho: `node tools/youtube/topic-bank/build.mjs --kit <id> --next` (1 kit/lượt vì lô 6 kit hay bị gateway 502).
- [x] **Step 2: Chạy tiếp 34 kit còn thiếu** — `nohup bash tmp/fill-topic-bank.sh` (script gọi `--missing --limit 1`), theo dõi `/tmp/topic-bank-fill.log`.
- [x] **Step 3: Verify kho** — `node tmp/verify-topic-bank.mjs` phải in `kits=41/41 topics=123/123 problems=0`; kiểm thêm mọi `title.length <= 80`.
- [x] **Step 4: Soi 8 kit đại diện** (comic, farm, tech, property, kids-story, food-recipe, english-learning, mascot-3d): đọc 3 chủ đề mỗi kit, chấm đúng nghiệp vụ kit, không nhắc chữ "kit", tiêu đề đọc được như tiêu đề YouTube. Ghi nhận xét + danh sách phải sửa vào `docs/research/kit-topic-bank-review.md`.
- [x] **Step 5: Chạy ca khô** — `node tools/youtube/user-loop/run-user-shift.mjs --shift 17h --dry-run`, phải đọc kho, không ném lỗi; kiểm queue JSON có `dayTopic.title` đúng chủ đề.
- [x] **Step 6: Commit** — `git add docs/research/kit-topic-bank-review.md docs/superpowers/plans/2026-11-12-youtube-title-topic.md && git commit -m "docs(topic-bank): soi kho 41 kit + tiến độ plan"`

---

### Task 5: Đổi giọng tiêu đề theo 3 mẫu của anh Long + sinh lại toàn bộ kho

**Files:** Modify `tools/youtube/topic-bank/prompt.mjs`, `tools/youtube/topic-bank/schema.mjs` (+ test), tạo `tmp/regen-topic-bank.sh`.

- [x] **Step 1:** Test đỏ: prompt phải chứa 3 mẫu giọng + luật 8-18 từ + chữ "MẪU GIỌNG" + "CẤM" khuôn catalog.
- [x] **Step 2:** Sửa luật 3 trong prompt (mở bằng chi tiết cụ thể, kết bằng vế khuyên-tò mò, cấm catalog, một dấu `!`), nới `TOPIC.MAX_WORDS` 14 → 18; sửa test cũ 8-14 → 8-18.
- [x] **Step 3:** `node --test tools/youtube/topic-bank/` → 51/51; `node --test tools/youtube/user-loop/` → 145/145.
- [x] **Step 4:** Sinh lại 41 kit (`tmp/regen-topic-bank.sh`: pha A `--kit <id> --next` cho 22 kit đã có, pha B `--missing --limit 1` cho 19 kit thiếu), log `/tmp/topic-bank-regen.log`.
- [x] **Step 5:** Verify + soi 8 kit + ghi `docs/research/kit-topic-bank-review.md` + ca khô + commit.

## Review Focus

1. **Tên chủ đề 79–81 ký tự**: ranh giới trần. Biên phải chặn ở 81, cho qua ở 80.
2. **Tiêu đề ghép vượt 100**: chủ đề 84–200 ký tự (dữ liệu cũ hoặc kho lệch) — phải cắt ở ranh giới từ, không cắt giữa từ, không để khoảng trắng đuôi.
3. **Queue chưa có `dayTopic`** (ca chạy đường cũ, `subject.mjs`): `titleFor` phải giữ đúng tiêu đề cũ, không ném.
4. **`dayTopic.title` rỗng hoặc toàn khoảng trắng**: rơi về đường cũ, không tạo tiêu đề `" | SoKinL Studio"`.
5. **Kho sinh lại giữa ngày** khi queue đã ghim `dayTopic`: tiêu đề phải theo `dayTopic.title` đã ghim, không theo mục mới cùng vị trí.

## Progress

- [x] Task 1: prompt tiêu đề YouTube
- [x] Task 2: schema trần 80 ký tự / 14 từ
- [x] Task 3: titleFor theo dayTopic
- [x] Task 4: sinh lại kho + soi + review
- [x] Task 5: giọng tiêu đề theo 3 mẫu của anh Long + sinh lại toàn bộ kho

## Trạng thái cuối (2026-11-12 22:41) — Task 1-5 xong

- Kho: 41/41 kit × 3 chủ đề = 123 tiêu đề, không trùng, 38-69 ký tự, 10-16 từ (`node tmp/verify-topic-bank.mjs` → `problems=0`).
- Test: `tools/youtube/topic-bank/` 52/52 · `tools/youtube/user-loop/` 145/145.
- Giọng: 40/41 kit có 3 vế kết khác kiểu; vế `nên biết`/`không nên bỏ qua`/`đừng` = 42/39/40. Vòng sinh đầu lệch (31/45 dồn 2 vế, 3 câu khuôn `"X với 3 cách"`) nên đã siết prompt rồi chạy lại toàn bộ (commit `6eebe33`).
- Soi tay 8 kit + điểm yếu còn lại: `docs/research/kit-topic-bank-review.md`.
- Ca khô 17h: `ok:true`, `skipped:"already-done"` (ca hôm nay đã chạy trước thay đổi); đường ghi `dayTopic.title` khoá bằng test `queue-writer.test.mjs` (setDayTopic + titleFor).
- Review nhánh độc lập (subagent): PASS, 5/5 điểm rủi ro đạt. Sửa thêm commit `c41a786`: nhánh tiêu đề cũ chưa áp trần 100 ký tự (đo 117/121 -> nay 72/75/96) + 2 test nói sai điều mình đo. Test: 52/52 · 148/148.
- Nợ đã biết, không sửa: (a) ngày chuyển đổi queue có `candidate_6h` mà chưa có `dayTopic` thì 2 ca lệch đề; (b) `dayTopic` thiếu `entry` khi queue sửa tay -> đề và tiêu đề lệch. Chi tiết + lý do trong `docs/research/kit-topic-bank-review.md`.
- Lệch so với plan gốc, có chủ đích: trần từ 14 → 18 (mẫu của anh dài 17 từ) · `tmp/fill-topic-bank.sh` → `tmp/regen-topic-bank.sh` (pha A + pha B).
