// Test nối hợp đồng bảng hình (board) vào simple-draft cho kit tech + option-compare.
// Chạy: node --test sokinl-ai/app/tools/simple-draft-board.test.mjs
//
// Vì sao có file này (Đợt 2C — 14/11/2026): board-contract.mjs đã có prompt + normalizer nhưng
// simple-draft chưa dùng, nên storyboard vẫn rơi về bộ dựng cũ (mất bảng hình LLM viết, hook
// option-compare đếm sai số cột). Test này KHÔNG gọi mạng: `draftProject({ llm })` nhận LLM giả.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  draftProject,
  buildDraftUserPrompt,
  techStoryboard,
  optionCompareStoryboard,
} from "./simple-draft.mjs";

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));

function tempProject(tag) {
  const dir = mkdtempSync(path.join(os.tmpdir(), `draft-board-${tag}-`));
  mkdirSync(path.join(dir, "data"), { recursive: true });
  return dir;
}

/** LLM giả: trả cùng một payload JSON nhưng ghi lại NỘI DUNG messages (để soi prompt). */
function fakeLlmSpy(payload) {
  const calls = [];
  const fn = async (messages) => {
    calls.push(messages);
    return JSON.stringify(payload);
  };
  return { fn, calls };
}

/** LLM giả: trả cùng một payload JSON, ghi lại số lần gọi. */
function fakeLlm(payload) {
  const calls = [];
  const fn = async () => {
    calls.push(payload);
    return JSON.stringify(payload);
  };
  return { fn, calls };
}

const core = (title) => ({
  editorial_core: {
    target_audience: "Người xem phổ thông",
    pain_or_curiosity: "Muốn hiểu nhanh, chọn đúng",
    core_message: title,
  },
  title,
  hook_selection: {
    hook_candidates: [
      { angle: "pain_or_mistake", text: "Một chi tiết đáng chú ý" },
      { angle: "result_or_stat", text: "Kết quả cụ thể" },
      { angle: "curiosity_question", text: "Vì sao lại thế?" },
    ],
    selected_hook: "Một chi tiết đáng chú ý",
    selection_reason: "Cụ thể, đứng một mình vẫn hiểu",
  },
});

// ── 1. Prompt: chỉ tech + option-compare được dạy viết "board" ───────────────
test("1. prompt tech/option-compare có hợp đồng board, farm/comic không có", () => {
  const base = { intent: "knowledge", sceneCount: 5, prompt: "Một chủ đề bất kỳ" };
  const tech = buildDraftUserPrompt({ ...base, kit: "tech" });
  const oc = buildDraftUserPrompt({ ...base, kit: "option-compare" });
  const farm = buildDraftUserPrompt({ ...base, kit: "farm" });
  const comic = buildDraftUserPrompt({ ...base, kit: "comic" });

  assert.match(tech, /Viết thêm trường "board"/);
  assert.match(tech, /compare/);
  assert.doesNotMatch(tech, /trường "options" ở gốc JSON/);

  assert.match(oc, /Viết thêm trường "board"/);
  assert.match(oc, /"options"/);
  assert.match(oc, /ĐÚNG 3 phần tử/);

  for (const [name, text] of [["farm", farm], ["comic", comic]]) {
    assert.doesNotMatch(text, /trường "board"/, `${name} không được nhận spec board`);
  }
  // Kit khác: prompt phải giữ nguyên từng chữ — chỉ thiếu đúng khối board ở cuối.
  assert.equal(farm.endsWith('- Trả về đúng 5 phần tử trong "scenes".'), true);
});

// ── 2. tech: board đi đúng vào storyboard, không rò vào script.json ─────────
const TECH_VO = [
  "Cục sạc GaN nhỏ hơn sạc thường rất nhiều. Vì sao cùng công suất mà kích thước lại chênh lệch đến vậy?",
  "Chất bán dẫn GaN chịu nhiệt tốt hơn silicon nên linh kiện gọn hơn. Ít linh kiện hơn cũng nghĩa là ít nhiệt thải hơn.",
  "Vì vậy cục sạc nhỏ vẫn chạy mát và bền. Bạn cầm theo balo cũng không thấy nặng như trước.",
  "Chọn sạc GaN cho túi đồ gọn nhẹ. Lưu video này để lần sau mua sạc không chọn nhầm.",
];
const TECH_OST = ["SẠC GAN", "GỌN HƠN", "CHẠY MÁT", "CHỌN ĐÚNG"];

function techPayload() {
  return {
    ...core("Sạc GaN nhỏ gọn"),
    scenes: TECH_VO.map((voiceover, i) => ({
      id: `s0${i + 1}`,
      voiceover,
      on_screen_text: TECH_OST[i],
      board: [
        { type: "title", title: "SẠC GAN", sub: "NHỎ HƠN THẬT" },
        { type: "compare", a: { name: "GaN" }, b: { name: "Silicon" }, rows: [{ a: "gọn", b: "cồng kềnh", at: "gọn" }] },
        { type: "flow", steps: [{ label: "ít nhiệt", at: "mát" }, { label: "bền hơn", at: "bền" }] },
        { type: "outro", question: "Mua sạc gì cho gọn?", cta: "Lưu video để chọn đúng" },
      ][i],
    })),
  };
}

test("2. tech: board vào storyboard đúng loại cảnh, script.json không có board", async () => {
  const { fn, calls } = fakeLlm(techPayload());
  const dir = tempProject("tech");
  const res = await draftProject({ dir, kit: "tech", prompt: "Vì sao sạc GaN nhỏ hơn sạc thường", runtime: 30, llm: fn });

  assert.equal(calls.length, 1, `không nên viết lại, đã gọi ${calls.length}`);
  const sb = res.storyboard;
  assert.deepEqual(sb.scenes.map((s) => s.id), ["s01", "s02", "s03", "s04"]);
  assert.deepEqual(sb.scenes.map((s) => s.type), ["title", "compare", "flow", "outro"]);
  assert.equal(sb.scenes[1].a.name, "GaN");
  assert.equal(sb.scenes[1].rows[0].a, "gọn");

  const script = readJson(path.join(dir, "data/script.json"));
  for (const scene of script.scenes) {
    assert.equal(Object.prototype.hasOwnProperty.call(scene, "board"), false, "board không được ghi vào script.json");
  }
});

// ── 3. tech trả 4 cảnh (< sceneCount 5 nhưng ≥ tối thiểu 4): không nhồi câu đệm ─
test("3. tech: LLM trả 4 cảnh thì giữ 4 cảnh và cảnh cuối mang cờ outro", async () => {
  const { fn, calls } = fakeLlm(techPayload());
  const dir = tempProject("tech-short");
  const res = await draftProject({ dir, kit: "tech", prompt: "Vì sao sạc GaN nhỏ hơn sạc thường", runtime: 30, llm: fn });

  assert.equal(calls.length, 1);
  const script = readJson(path.join(dir, "data/script.json"));
  assert.equal(script.scenes.length, 4, "không được chèn câu đệm thành 5 cảnh");
  assert.equal(script.scenes[3].outro, true, "cảnh cuối thật phải mang cờ outro");
  assert.equal(res.storyboard.scenes[3].type, "outro");
});

// ── 4. option-compare: hook "Bốn cách" + 3 cột → "Ba cách" ───────────────────
const OC_VO = [
  "Bốn cách chọn công cụ dựng video cho người mới. Mỗi cách có điểm mạnh riêng, tuỳ việc bạn cần.",
  "CapCut miễn phí, dễ dùng, mẫu có sẵn. Nhưng ít hiệu ứng nâng cao và phải trả phí để mở khoá.",
  "Premiere chuyên nghiệp, nhiều hiệu ứng. Nhược điểm là tốn tiền thuê bao và máy phải khoẻ.",
  "DaVinci Resolve miễn phí, chỉnh màu rất mạnh. Nhưng giao diện nặng, người mới cần thời gian làm quen.",
  "Người mới thì bắt đầu CapCut. Lưu video này để chọn đúng công cụ cho việc của mình.",
];
const OC_OST = ["BỐN CÁCH CHỌN", "CAPCUT", "PREMIERE", "DAVINCI", "CHỌN NHANH"];

function optionComparePayload() {
  return {
    ...core("Bốn cách dựng video"),
    options: [
      { name: "CapCut", icon: "smartphone" },
      { name: "Premiere", icon: "layers" },
      { name: "DaVinci", icon: "cpu" },
    ],
    scenes: OC_VO.map((voiceover, i) => ({
      id: `s0${i + 1}`,
      voiceover,
      on_screen_text: OC_OST[i],
      board: [
        { type: "stack", unit: "lựa chọn", alert: { text: "DỄ CHỌN NHẦM", at: "chọn" } },
        { type: "option", chips: [{ text: "Miễn phí, dễ dùng", at: "miễn phí" }, { text: "Ít hiệu ứng", at: "ít" }] },
        { type: "option", chips: [{ text: "Chuyên nghiệp", at: "chuyên nghiệp" }, { text: "Tốn thuê bao", at: "tốn" }] },
        { type: "option", chips: [{ text: "Chỉnh màu mạnh", at: "mạnh" }, { text: "Giao diện nặng", at: "nặng" }] },
        { type: "pick", title: { text: "CHỌN NHANH", at: "chọn" }, rows: [{ opt: 1, text: "Người mới", at: "mới" }, { opt: 2, text: "Dự án lớn", at: "lớn" }, { opt: 3, text: "Chỉnh màu", at: "màu" }] },
      ][i],
    })),
  };
}

test("4. option-compare: hook đếm đúng số cột và options vào storyboard", async () => {
  const { fn, calls } = fakeLlm(optionComparePayload());
  const dir = tempProject("oc");
  const res = await draftProject({ dir, kit: "option-compare", prompt: "Bốn cách chọn công cụ dựng video cho người mới", runtime: 30, llm: fn });

  assert.equal(calls.length, 1, `không nên viết lại, đã gọi ${calls.length}`);
  const script = readJson(path.join(dir, "data/script.json"));
  assert.match(script.scenes[0].voiceover, /Ba cách/, `hook phải sửa thành "Ba cách": ${script.scenes[0].voiceover}`);
  assert.doesNotMatch(script.scenes[0].voiceover, /Bốn cách/);
  assert.match(script.scenes[0].on_screen_text, /BA CÁCH/i);

  const sb = res.storyboard;
  assert.deepEqual(sb.options.map((o) => o.name.toUpperCase()), ["CAPCUT", "PREMIERE", "DAVINCI"]);
  assert.equal(sb.scenes[0].type, "stack");
  assert.equal(sb.scenes.filter((s) => s.type === "option").length, 3);
  const stack = sb.scenes.find((s) => s.type === "stack");
  assert.ok(
    (stack.items || []).every((it) => !/^cach-\d+$/.test(String(it?.at ?? ""))),
    "neo tổng hợp cach-N của draft-validate không được rò ra storyboard",
  );
  assert.equal(new Set(sb.options.map((o) => o.name)).size, 3, "3 cột phải khác tên nhau");
});

// ── 5. Hàm cũ vẫn export và vẫn ra đúng từ vựng (file khác còn import) ────────
test("5. techStoryboard/optionCompareStoryboard cũ vẫn chạy qua normalizer", () => {
  const tech = techStoryboard(["s01", "s02", "s03"], ["a", "b", "c"], ["A", "B", "C"], "Tiêu đề", "knowledge");
  assert.deepEqual(tech.scenes.map((s) => s.id), ["s01", "s02", "s03"]);
  const midTypes = ["flow", "compare", "bars", "stat", "tree", "stack", "segments", "code"];
  assert.equal(tech.scenes[0].type, "title");
  assert.equal(tech.scenes[2].type, "outro");
  assert.ok(midTypes.includes(tech.scenes[1].type), `cảnh giữa phải là loại của tech: ${tech.scenes[1].type}`);

  const oc = optionCompareStoryboard(["s01", "s02", "s03", "s04"], ["a", "b", "c", "d"], ["A", "B", "C", "D"], "Sạc GaN", "comparison");
  assert.deepEqual(oc.scenes.map((s) => s.id), ["s01", "s02", "s03", "s04"]);
  assert.deepEqual(oc.scenes.map((s) => s.type), ["stack", "option", "option", "pick"]);
});

// ── 6. option-compare: đề bài nêu đúng 3 lựa chọn → khóa 5 cảnh + prompt chốt danh sách ─────
test("6. option-compare: 3 lựa chọn trong đề bài khóa 5 cảnh và prompt nêu đúng tên", async () => {
  const payload = optionComparePayload();
  payload.options = [
    { name: "CapCut", icon: "smartphone" },
    { name: "Premiere", icon: "layers" },
    { name: "AI editor", icon: "zap" },
  ];
  payload.scenes[3].voiceover = "AI editor miễn phí, chỉnh màu rất mạnh. Nhưng giao diện nặng, người mới cần thời gian làm quen.";
  payload.scenes[3].on_screen_text = "AI EDITOR";
  const { fn, calls } = fakeLlmSpy(payload);
  const dir = tempProject("oc-listed");
  const res = await draftProject({ dir, kit: "option-compare", prompt: "CapCut, Premiere hay AI editor cho người mới", runtime: 30, llm: fn });

  assert.equal(calls.length, 1, `không nên viết lại, đã gọi ${calls.length}`);
  const prompt = String(calls[0]?.[1]?.content || "");
  assert.match(prompt, /video dọc 5 cảnh/);
  assert.match(prompt, /Người dùng đã nêu đúng 3 lựa chọn: CapCut, Premiere, AI editor\./);
  assert.match(prompt, /KHÔNG thêm lựa chọn khác/);

  const script = readJson(path.join(dir, "data/script.json"));
  assert.equal(script.scenes.length, 5, "3 lựa chọn + hook + chốt = 5 cảnh");
  assert.equal(res.storyboard.options.length, 3, "không được thêm cột thứ 4");
  assert.deepEqual(res.storyboard.options.map((o) => o.name.toUpperCase()), ["CAPCUT", "PREMIERE", "AI EDITOR"]);
});

// ── 7. option-compare: đề bài không có danh sách → giữ nguyên số cảnh theo ngân sách ────────
test("7. option-compare: đề bài không nêu danh sách thì không chèn khối danh sách", async () => {
  const { fn, calls } = fakeLlmSpy(optionComparePayload());
  const dir = tempProject("oc-nolist");
  await draftProject({ dir, kit: "option-compare", prompt: "Bốn cách chọn công cụ dựng video cho người mới", runtime: 45, llm: fn });

  const prompt = String(calls[0]?.[1]?.content || "");
  assert.match(prompt, /video dọc 6 cảnh/, "không có danh sách thì số cảnh đi theo ngân sách cũ");
  assert.doesNotMatch(prompt, /Người dùng đã nêu đúng/);
});
