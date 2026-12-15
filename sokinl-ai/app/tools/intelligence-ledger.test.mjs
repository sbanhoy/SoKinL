import test from "node:test";
import assert from "node:assert/strict";
import {
  LEDGER_FILE,
  MAX_LESSONS,
  INTERNAL_LAWS,
  pickLessons,
  buildLearningBlock,
  injectLearning,
} from "./intelligence-ledger.mjs";

const ledger = {
  loopConfig: { lastMetricsAt: "2026-11-09T15:30:00.000Z" },
  youtubePublicPerformance: { subtotal: 3.25, computedAt: "2026-11-09T15:30:00.000Z" },
  youtubeByKit: { "english-learning": { subtotal: 2.5 } },
  dailyLessonsLearned: [
    {
      date: "2026-11-07",
      kitId: "farm",
      v1Score: { note: "bài cũ của kit farm" },
      aiEvolutionRuleForNextRun: "Nêu giá theo kg, không theo bó.",
    },
    {
      date: "2026-11-08",
      kitId: "english-learning",
      v1Score: { note: "thiếu âm thanh đọc mẫu ở cảnh IPA" },
      aiEvolutionRuleForNextRun: "Cảnh IPA phải có âm thanh đọc mẫu từ khóa.",
    },
    {
      date: "2026-11-09",
      kitId: "english-learning",
      v1Score: { note: "chưa có điểm YouTube" },
      aiEvolutionRuleForNextRun: "Đăng Public vào đúng Playlist của kit để lấy điểm thực chiến.",
    },
  ],
};

test("sổ não nằm đúng chỗ trong workspace", () => {
  assert.match(LEDGER_FILE, /\.agents\/state\/sokinl-intelligence-ledger\.json$/);
});

test("chọn bài học: kit đang dựng trước, tối đa 5, giữ thứ tự thời gian", () => {
  const picked = pickLessons(ledger, { kitId: "english-learning" });
  assert.equal(picked.length, 3);
  assert.deepEqual(
    picked.map((l) => l.kitId),
    ["english-learning", "english-learning", "farm"],
  );
  assert.equal(pickLessons(ledger, { kitId: "farm", maxLessons: 1 }).length, 1);
  assert.deepEqual(pickLessons({}, { kitId: "farm" }), []);
  assert.equal(MAX_LESSONS, 5);
});

test("khối học hỏi có điểm YouTube của kit, bài học và 3 luật nội lực", () => {
  const block = buildLearningBlock(ledger, { kitId: "english-learning" });
  assert.match(block, /2\.50\/4\.0/);
  assert.match(block, /Cảnh IPA phải có âm thanh đọc mẫu/);
  assert.match(block, /Đăng Public vào đúng Playlist/);
  assert.match(block, /3\.5\/6\.0/);
  for (const law of INTERNAL_LAWS) assert.match(block, new RegExp(law.title.split(" ")[0]));
  assert.match(block, /bằng chứng/i);
  assert.match(block, /Giản dị|GIẢN DỊ/);
});

test("sổ não trống hoặc lỗi thì prompt giữ nguyên (không làm chết việc dựng)", () => {
  assert.equal(injectLearning("PROMPT GỐC", { kitId: "farm", ledger: null }), "PROMPT GỐC");
  assert.equal(buildLearningBlock(undefined), "");
  const out = injectLearning("PROMPT GỐC", { kitId: "english-learning", ledger });
  assert.ok(out.startsWith("PROMPT GỐC"));
  assert.ok(out.length > "PROMPT GỐC".length + 200);
});

test("chưa có điểm YouTube thì vẫn bơm luật nội lực, không bịa số", () => {
  const block = buildLearningBlock({ dailyLessonsLearned: [] }, { kitId: "farm" });
  assert.match(block, /Chưa có điểm YouTube Public/);
  assert.doesNotMatch(block, /\d\.\d{2}\/4\.0/);
});

test("bài học schema Gemini: rule là array vẫn đọc được, có điểm 6.0", () => {
  const gem = {
    dailyLessonsLearned: [
      {
        date: "2026-11-09",
        kitId: "english-learning",
        abEvaluation: { winner: { internalScore60: 5.3 } },
        aiEvolutionRuleForNextRun: ["LUẬT AI #1: fitWithin chống tràn chữ.", "LUẬT AI #3: thêm audio đọc mẫu."],
      },
    ],
  };
  const block = buildLearningBlock(gem, { kitId: "english-learning" });
  assert.match(block, /LUẬT AI #1: fitWithin/);
  assert.match(block, /LUẬT AI #3: thêm audio đọc mẫu/);
  assert.match(block, /5\.3\/6/);
  assert.doesNotMatch(block, /undefined|\[object/);
});
