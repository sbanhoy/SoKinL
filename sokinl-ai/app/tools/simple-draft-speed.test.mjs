// Test tốc độ viết kịch bản (Đợt 2A — 14/11/2026). Chạy: node --test sokinl-ai/app/tools/simple-draft-speed.test.mjs
//
// Vì sao có file này: đo 14/11, mỗi kịch bản gọi LLM 3–4 lần (30–105 s/lần). Hai lần viết lại cuối
// chỉ để gỡ điểm viral 6/10 (lỗi MỀM) và gỡ cảnh 21–23 từ bị cổng số cứng 20 từ coi là vượt (cổng
// mâu thuẫn ngân sách draftBudget). Luật mới: 1 lần đầu + tối đa 1 lần viết lại, chỉ vì lỗi CỨNG.
//
// Test này KHÔNG gọi mạng: `draftProject({ llm })` nhận LLM giả trả JSON dựng sẵn.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  draftProject,
  evaluateDraftAttempt,
  sceneWordLimit,
  draftBudget,
  checkDraftWordTotal,
  DRAFT_MAX_LLM_CALLS,
} from "./simple-draft.mjs";

const PROMPT = "Xoài sấy dẻo vị chua ngọt tự nhiên";
const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;

// 5 cảnh, tổng 92 từ nằm trong 0,8–1,25× ngân sách 102 từ (82–128), cảnh 16–21 từ (ngân sách 16–25).
// Câu đầu cảnh 1 ngắn (5 từ) để hook không bị coi là quá dài.
const VO = [
  "Mẻ xoài sấy này chín tới. Ăn một miếng là thấy ngay vị chua ngọt tự nhiên của trái chín cây.",
  "Người làm chọn xoài chín cây, gọt vỏ rồi sấy lạnh suốt mười hai tiếng đồng hồ liền.",
  "Không thêm đường, không phẩm màu, nên miếng xoài vẫn giữ nguyên màu vàng óng tự nhiên.",
  "Một hộp nhỏ đủ cho cả nhà ăn trong mấy buổi chiều, cất tủ mát thì để được khá lâu.",
  "Thích ăn vặt lành thì lưu video này lại, mai mốt mua thử một hộp nhé.",
];
const OST = ["XOÀI CHÍN CÂY", "SẤY LẠNH 12 TIẾNG", "KHÔNG THÊM ĐƯỜNG", "HỘP NHỎ TIỆN", "LƯU LẠI NHÉ"];

function scriptOf(vo = VO, title = "Xoài sấy dẻo") {
  return {
    editorial_core: {
      target_audience: "Người mua đồ ăn vặt cho cả nhà",
      pain_or_curiosity: "Muốn món ăn vặt lành, không quá ngọt",
      core_message: "Xoài sấy lạnh giữ vị tự nhiên",
    },
    hook_selection: {
      hook_candidates: [
        { angle: "pain_or_mistake", text: "Mẻ xoài sấy này chín tới" },
        { angle: "result_or_stat", text: "Sấy lạnh mười hai tiếng, xoài vẫn vàng óng" },
        { angle: "curiosity_question", text: "Xoài sấy không đường có ngọt không?" },
      ],
      selected_hook: "Mẻ xoài sấy này chín tới",
      selection_reason: "Chi tiết cụ thể, đứng một mình vẫn hiểu",
    },
    title,
    scenes: vo.map((t, i) => ({
      id: `s${String(i + 1).padStart(2, "0")}`,
      scene_type: i === 0 ? "hook" : "statement",
      voiceover: t,
      on_screen_text: OST[i % OST.length],
    })),
  };
}

/** LLM giả: trả lần lượt các output đã dựng; hết thì lặp lại output cuối. Ghi lại số lần gọi. */
function fakeLlm(outputs) {
  const calls = [];
  const fn = async () => {
    const item = outputs[Math.min(calls.length, outputs.length - 1)];
    calls.push(item);
    return JSON.stringify(item);
  };
  return { fn, calls };
}

function tempProject(tag) {
  const dir = mkdtempSync(path.join(os.tmpdir(), `draft-speed-${tag}-`));
  mkdirSync(path.join(dir, "data"), { recursive: true });
  return dir;
}

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const totalWords = (script) => (script.scenes || []).reduce((n, sc) => n + words(sc.voiceover || sc.lines?.[0]?.text || ""), 0);

test("1. lần đầu đạt → đúng 1 lần gọi LLM", async () => {
  const { fn, calls } = fakeLlm([scriptOf()]);
  const dir = tempProject("one");
  const res = await draftProject({ dir, kit: "farm", prompt: PROMPT, runtime: 30, llm: fn });
  assert.equal(calls.length, 1, `phải gọi 1 lần, gọi ${calls.length}`);
  assert.equal(res.llm_calls, 1);
  const quality = readJson(path.join(dir, "data/quality.json"));
  assert.equal(quality.llm_calls, 1);
  assert.deepEqual(quality.hard_errors, []);
  assert.ok(totalWords(readJson(path.join(dir, "data/script.json"))) >= 82);
});

test("2. lỗi cứng (tổng từ quá ngắn) → đúng 2 lần gọi, nhận bản 2", async () => {
  const tooShort = scriptOf(VO.map(() => "Xoài sấy dẻo, ăn là nghiền."));
  const { fn, calls } = fakeLlm([tooShort, scriptOf()]);
  const dir = tempProject("hard");
  const res = await draftProject({ dir, kit: "farm", prompt: PROMPT, runtime: 30, llm: fn });
  assert.equal(calls.length, 2, `phải gọi đúng 2 lần, gọi ${calls.length}`);
  assert.equal(res.llm_calls, 2);
  const quality = readJson(path.join(dir, "data/quality.json"));
  assert.deepEqual(quality.hard_errors, [], "bản 2 sạch lỗi cứng");
  assert.ok(totalWords(readJson(path.join(dir, "data/script.json"))) >= 82, "nhận bản 2 đủ từ");
});

test("3. chỉ lỗi mềm (điểm viral thấp) → 1 lần gọi, ghi quality.json", async () => {
  const softVo = VO.slice();
  softVo[4] = "Thích ăn vặt lành thì thử một hộp nhé, mai mốt mua cũng được."; // bỏ CTA khỏi cảnh cuối
  const { fn, calls } = fakeLlm([scriptOf(softVo)]);
  const dir = tempProject("soft");
  const res = await draftProject({ dir, kit: "farm", prompt: PROMPT, runtime: 30, llm: fn });
  assert.equal(calls.length, 1, `lỗi mềm không được gây viết lại, gọi ${calls.length}`);
  assert.equal(res.llm_calls, 1);
  const quality = readJson(path.join(dir, "data/quality.json"));
  assert.deepEqual(quality.hard_errors, []);
  assert.ok(quality.soft_errors.some((e) => /viral/i.test(e)), `phải ghi lỗi mềm viral: ${JSON.stringify(quality.soft_errors)}`);
});

test("4. lỗi cứng dai dẳng → không bao giờ gọi quá 2 lần", async () => {
  const tooShort = scriptOf(VO.map(() => "Xoài sấy dẻo, ăn là nghiền."));
  const { fn, calls } = fakeLlm([tooShort, tooShort, tooShort, tooShort]);
  const dir = tempProject("cap");
  const res = await draftProject({ dir, kit: "farm", prompt: PROMPT, runtime: 30, llm: fn });
  assert.equal(DRAFT_MAX_LLM_CALLS, 2);
  assert.equal(calls.length, 2, `trần cứng 2 lần, gọi ${calls.length}`);
  assert.equal(res.llm_calls, 2);
  assert.ok(readJson(path.join(dir, "data/quality.json")).hard_errors.length > 0, "bản nhận vẫn ghi lỗi cứng");
});

test("5. trần từ/cảnh lấy từ draftBudget: ceil(wordsPerScene[1] × 1,2)", () => {
  const budget = draftBudget({ kit: "farm", runtime: 30 });
  assert.equal(budget.wordsPerScene[1], 25);
  assert.equal(sceneWordLimit(budget), 30);
  assert.equal(sceneWordLimit(null), 15);
});

test("6. evaluateDraftAttempt: cảnh vượt trần và hook > 14 từ là lỗi CỨNG", () => {
  const budget = draftBudget({ kit: "farm", runtime: 30 });
  const clean = evaluateDraftAttempt(scriptOf(), { budget, sceneCount: 5, prompt: PROMPT });
  assert.deepEqual(clean.hard, []);

  const overScene = scriptOf();
  overScene.scenes[0].voiceover += " thêm năm sáu bảy tám chín mười một từ nữa"; // 31 > 30
  const rScene = evaluateDraftAttempt(overScene, { budget, sceneCount: 5, prompt: PROMPT });
  assert.ok(rScene.hard.some((e) => /tối đa 30 từ/.test(e)), JSON.stringify(rScene.hard));

  const longHook = scriptOf();
  longHook.scenes[0].voiceover = "Một hai ba bốn năm sáu bảy tám chín mười mười một mười hai mười ba mười bốn. Câu sau.";
  const rHook = evaluateDraftAttempt(longHook, { budget, sceneCount: 5, prompt: PROMPT });
  assert.ok(rHook.hard.some((e) => /hook/.test(e)), JSON.stringify(rHook.hard));
});

test("7. viral thấp chỉ là lỗi mềm, không nằm trong hard", () => {
  const budget = draftBudget({ kit: "farm", runtime: 30 });
  const softVo = VO.slice();
  softVo[4] = "Thích ăn vặt lành thì thử một hộp nhé, mai mốt mua cũng được.";
  const r = evaluateDraftAttempt(scriptOf(softVo), { budget, sceneCount: 5, prompt: PROMPT });
  assert.deepEqual(r.hard, []);
  assert.ok(r.soft.some((e) => /viral/i.test(e)));
});

test("8. tổng từ/ngân sách vẫn là một nguồn duy nhất (checkDraftWordTotal)", () => {
  const budget = draftBudget({ kit: "farm", runtime: 30 });
  assert.equal(checkDraftWordTotal(scriptOf().scenes, budget).ok, true);
  assert.equal(checkDraftWordTotal(scriptOf(VO.map(() => "Xoài sấy dẻo, ăn là nghiền.")).scenes, budget).ok, false);
});

test("9. hook 14 chữ nhưng 15 từ sau khi đọc số (8GB = 2 từ) vẫn là lỗi CỨNG", () => {
  const budget = draftBudget({ kit: "farm", runtime: 30 });
  const s = scriptOf();
  // 14 chữ, nhưng "8GB" đọc thành "tám gi-ga-bai" → kịch bản cuối 15 từ, vượt trần 14.
  s.scenes[0].voiceover = "Bỏ tiền thuê Premiere, máy 8GB ram đứng hình ngay lần xuất đầu tiên.";
  const r = evaluateDraftAttempt(s, { budget, sceneCount: 5, prompt: PROMPT });
  assert.equal(words(s.scenes[0].voiceover.split(/[.!?…]/)[0]), 14, "bản viết là 14 chữ");
  assert.ok(r.hard.some((e) => /hook/.test(e)), JSON.stringify(r.hard));
});

test("10. không có nguồn: số tiền không có trong đề (bịa vốn 10–30 triệu) là lỗi CỨNG (tiep31 21/12/2026)", () => {
  const budget = draftBudget({ kit: "farm", runtime: 30 });
  const s = scriptOf();
  s.scenes[2].voiceover = "Mở xe đẩy cần vốn chừng mười đến 30 triệu, hoà vốn sau vài tháng nếu đông khách.";
  const r = evaluateDraftAttempt(s, { budget, sceneCount: 5, prompt: PROMPT });
  assert.ok(r.hard.some((e) => /30 triệu/.test(e)), JSON.stringify(r.hard));
  // số tiền có trong đề (người bán nói giá) thì không chặn
  const r2 = evaluateDraftAttempt(s, { budget, sceneCount: 5, prompt: PROMPT + ", vốn 30 triệu" });
  assert.ok(!r2.hard.some((e) => /30 triệu/.test(e)), JSON.stringify(r2.hard));
});
