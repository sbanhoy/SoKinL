// Test ngân sách độ dài kịch bản (Đợt 2A — 15/11/2026).
// Chạy: node --test sokinl-ai/app/tools/simple-draft-length.test.mjs
//
// Vì sao có file này: ca "làm video về hesman" (kit comic, runtime 35) ra kịch bản 4 cảnh/41 từ,
// VieNeu đọc 12,1 s nên video chỉ 12 s. draftBudget() là nguồn duy nhất cho số cảnh + số từ;
// test này khoá con số đó và khoá luôn phần kiểm tổng từ sau khi LLM trả (không gọi mạng).
import test from "node:test";
import assert from "node:assert/strict";
import {
  draftBudget,
  checkDraftWordTotal,
  cleanSpokenLine,
  DRAFT_WPS_MEASURED,
  SHORTFORM_MIN_SEC,
  planShortform,
} from "./simple-draft.mjs";

const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;
const sceneOf = (n) => ({ voiceover: Array.from({ length: n }, (_, i) => `từ${i + 1}`).join(" ") });

test("1. draftBudget comic 35s: 6 cảnh, 119 từ (3,4 từ/giây), khoảng từ/cảnh hợp lệ", () => {
  const b = draftBudget({ kit: "comic", runtime: 35 });
  assert.equal(b.sceneCount, 6);
  assert.equal(b.wordsTotal, Math.round(35 * DRAFT_WPS_MEASURED));
  assert.equal(b.wordsTotal, 119);
  assert.ok(Array.isArray(b.wordsPerScene));
  assert.ok(b.wordsPerScene[0] >= 8 && b.wordsPerScene[1] <= 40, `khoảng ${b.wordsPerScene}`);
  assert.ok(b.wordsPerScene[0] <= b.wordsPerScene[1]);
  assert.ok(b.secondsPerScene > 5 && b.secondsPerScene < 7, `sceneSec ${b.secondsPerScene}`);
});

test("2. draftBudget tech 45s: 7 cảnh (5–8)", () => {
  const b = draftBudget({ kit: "tech", runtime: 45 });
  assert.ok(b.sceneCount >= 5 && b.sceneCount <= 8, `${b.sceneCount}`);
  assert.equal(b.sceneCount, 7);
});

test("3. draftBudget option-compare 45s bị kẹp 5–6 cảnh (palette 3–4 cột)", () => {
  const b = draftBudget({ kit: "option-compare", runtime: 45 });
  assert.ok(b.sceneCount >= 5 && b.sceneCount <= 6, `${b.sceneCount}`);
  assert.equal(b.sceneCount, 6);
});

test("4. draftBudget video bán hàng giữ tối thiểu 5 cảnh để còn CTA", () => {
  const withSales = draftBudget({ kit: "farm", runtime: 30, sales: true });
  assert.ok(withSales.sceneCount >= 5 && withSales.sceneCount <= 6, `${withSales.sceneCount}`);
  const tiny = draftBudget({ kit: "farm", runtime: 24, sales: true });
  assert.equal(tiny.sceneCount, 5, "runtime 24 thường ra 4 cảnh, bán hàng phải 5");
});

test("5. draftBudget runtime >= 60s giữ sceneCount của planShortform, vẫn đủ từ", () => {
  const b = draftBudget({ kit: "tech", runtime: 80 });
  assert.equal(b.sceneCount, planShortform(80).sceneCount);
  assert.ok(Math.abs(b.wordsTotal - Math.round(80 * DRAFT_WPS_MEASURED)) <= 6);
  assert.ok(b.sceneCount >= 14, `${b.sceneCount}`);
});

test("6. draftBudget kẹp 4–7 cảnh cho mọi runtime < 60s và mọi kit", () => {
  for (const kit of ["farm", "tech", "comic", "product-promo", "option-compare"]) {
    for (let runtime = 5; runtime < SHORTFORM_MIN_SEC; runtime += 5) {
      const b = draftBudget({ kit, runtime });
      const lo = kit === "option-compare" ? 5 : 4;
      const hi = kit === "option-compare" ? 6 : 7;
      assert.ok(b.sceneCount >= lo && b.sceneCount <= hi, `${kit} ${runtime}s → ${b.sceneCount}`);
      assert.ok(b.wordsTotal > 0 && b.wordsPerScene[0] >= 8 && b.wordsPerScene[1] <= 40, `${kit} ${runtime}s → ${JSON.stringify(b)}`);
    }
  }
});

test("7. checkDraftWordTotal: đạt khoảng 0,8×–1,25×, báo đúng số từ", () => {
  const b = draftBudget({ kit: "comic", runtime: 35 }); // 119 từ
  const exact = [sceneOf(20), sceneOf(20), sceneOf(20), sceneOf(20), sceneOf(20), sceneOf(19)];
  const good = checkDraftWordTotal(exact, b);
  assert.equal(good.words, 119);
  assert.equal(good.ok, true);
  assert.equal(good.min, 95);
  assert.equal(good.max, 149);

  const short = [sceneOf(10), sceneOf(10), sceneOf(10), sceneOf(10), sceneOf(10), sceneOf(9)];
  const tooShort = checkDraftWordTotal(short, b);
  assert.equal(tooShort.words, 59);
  assert.equal(tooShort.ok, false, "kịch bản 59 từ phải bị coi là chưa đạt");

  const long = Array.from({ length: 6 }, () => sceneOf(30));
  assert.equal(checkDraftWordTotal(long, b).ok, false, "180 từ phải bị coi là quá dài");
});

test("8. checkDraftWordTotal không có ngân sách thì luôn đạt (đường cũ giữ nguyên)", () => {
  assert.equal(checkDraftWordTotal([sceneOf(3)], null).ok, true);
  assert.equal(checkDraftWordTotal([], null).ok, true);
});

test("9. cleanSpokenLine có maxWords giữ được 2 câu ngắn trong một cảnh", () => {
  const line = "Hesman là bộ truyện tranh dài 160 tập. Mỗi tập dày 72 trang, ra mỗi tuần một tập.";
  assert.ok(words(line) > 14, "câu mẫu phải dài hơn trần cũ 14 từ");
  const legacy = cleanSpokenLine(line);
  assert.ok(words(legacy) <= 15, `trần cũ vẫn phải giữ: ${words(legacy)} từ`);
  const budgeted = cleanSpokenLine(line, { maxWords: 24 });
  assert.ok(words(budgeted) > 15, `có ngân sách phải giữ nhiều hơn 15 từ: ${words(budgeted)}`);
  assert.ok(words(budgeted) <= 26, `không vượt trần cảnh 24+2: ${words(budgeted)}`);
  assert.match(budgeted, /\./, "phải còn dấu chấm ngắt câu");
});
