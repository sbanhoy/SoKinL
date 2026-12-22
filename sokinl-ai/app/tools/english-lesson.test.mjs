// Test kit Dạy tiếng Anh (22/12/2026): bài học phải đúng đề, IPA phải tra được, màu phải đọc được, không tự đóng dấu duyệt.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { applyCheck, applyPatch, badForms, buildLesson, firstClause, lookupIpa, draftLesson, fillEnglishProject, lessonProblems, lonelyLastWord, parseIpa, screenSeconds } from "./english-lesson.mjs";
import { buildKitStyles } from "./kit-playbooks-styles.mjs";
import { adaptKitTemplateDraft, applyFramejamStyleToProject } from "./framejam-bridge.mjs";
import { stampScriptGate } from "./script-gate.mjs";

const SKILL = fileURLToPath(new URL("../../../skills/explainer-english-learning-voice", import.meta.url));
const template = () => JSON.parse(fs.readFileSync(path.join(SKILL, "template", "script.json"), "utf8"));
const PROMPT = "Sửa 2 lỗi gọi món: 'I want a water' và 'Give me the menu'";
const lesson = {
  title: "Gọi món lịch sự", subtitle: "water · menu · order",
  audience: { who: "bé 9 tuổi hay đi ăn cùng bố mẹ", knows: "biết vài câu đơn giản", wants: "tự gọi món", worry: "sợ nói sai bị cười" },
  hook: { line1: "Bé hay nói?", line2a: "Câu này", line2b: "chưa đúng đâu!" },
  error1: { title: "Lỗi 1: water", wrong: "I want a water.", right: "I'd like some water.", highlight: "some water", note: "water không đếm được, dùng some" },
  ipa: { title: "Đọc cho chuẩn", word: "water", gloss: "water = nước", syllables: ["wa", "ter"], stress: 0, tip: "Nhấn âm đầu: WA-ter", before: "Nhấn âm sau: wa-TER", after: "Nhấn âm đầu: WA-ter" },
  error2: { title: "Lỗi 2: menu", wrong: "Give me the menu.", right: "Can I see the menu?", highlight: "Can I see", note: "hỏi Can I nghe lịch sự hơn Give me" },
  cards: { title: "Gọi thêm món", heading: "Muốn gọi món nói sao?", pairs: [{ vi: "Cho con cơm", en: "Rice, please" }, { vi: "Tính tiền ạ", en: "The bill" }], wrong: "I want rice.", right: "Rice, please." },
  chat: { title: "Dùng thử nào", heading: "Ở nhà hàng", them: "Waiter", me: "An", messages: ["Are you ready to order?", "Yes. I'd like some water.", "Sure. Anything else?"] },
  quiz: { title: "Kiểm tra nhanh", question: "Câu nào đúng?", options: ["I want a water.", "I'd like some water.", "I like a water."], answer: 1 },
  outro: { line1: "Nói đúng từ đầu,", line2: "gọi món tự tin." },
};
const lookup = async () => "/ˈwɔːtə/";
const OK = { error1: "sai", error2: "chua_hop", cards: "sai", problems: [] };
const isCheck = (m) => /người soát/.test(m[0].content);
const labelled = applyCheck(lesson, OK).lesson;
const project = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eng-lesson-"));
  fs.cpSync(path.join(SKILL, "template"), dir, { recursive: true });
  return dir;
};
const tmpProject = (t) => { const dir = project(); t.after(() => fs.rmSync(dir, { recursive: true, force: true })); return dir; };
const readScript = (dir) => JSON.parse(fs.readFileSync(path.join(dir, "script.json"), "utf8"));

test("bài học mẫu đạt; mọi chữ hiện trên hình theo đề, không còn agree/discuss của bài mẫu", () => {
  assert.deepEqual(lessonProblems(lesson, PROMPT, "/ˈwɔːtə/"), []);
  const s = buildLesson(lesson, "/ˈwɔːtə/", template());
  assert.doesNotMatch(JSON.stringify(s), /agree|discuss|very like/i);
  assert.equal(s.intro.prompt, "I want a water.");
  assert.deepEqual(s.scenes.map((x) => x.widget.kind), ["strike-correct", "ipa", "strike-correct", "flashcard", "chat", "quiz"]);
  assert.deepEqual(s.scenes[1].widget.word, [{ s: "wa", stress: true }, { s: "ter" }]);
  assert.ok(![s.intro, ...s.scenes, s.outro].some((p) => "vo" in p), "kit không có giọng thì không giữ lời đọc");
});

test("bộ kiểm khuôn của chính kit nhận bài dựng ra", (t) => {
  const dir = tmpProject(t);
  fs.writeFileSync(path.join(dir, "script.json"), JSON.stringify(buildLesson(lesson, "/ˈwɔːtə/", template())));
  const r = spawnSync("python3", [path.join(SKILL, "scripts", "validate-script.py"), "--project", dir, "--music-only"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const theirs = Number(/about (\d+) s/.exec(r.stdout)[1]);
  assert.ok(Math.abs(theirs - screenSeconds(readScript(dir))) <= 1, `kit tính ${theirs} s`);
});

test("bắt lỗi: lạc đề, chép bài mẫu, câu sai trùng câu đúng, đáp án quiz là câu sai, chữ dài, trọng âm lệch từ điển", () => {
  const bad = (patch, re, ipa = "/ˈwɔːtə/") => assert.match(lessonProblems({ ...lesson, ...patch }, PROMPT, ipa).join("; "), re);
  bad({ error1: { ...lesson.error1, wrong: "He go to school." }, quiz: { ...lesson.quiz, options: ["He go.", "He goes.", "He going."] } }, /đề nêu/);
  bad({ error2: { ...lesson.error2, wrong: "Let's discuss about it." } }, /bài mẫu/);
  bad({ error1: { ...lesson.error1, right: "I want a water." } }, /trùng/);
  bad({ quiz: { ...lesson.quiz, answer: 0 } }, /đáp án/);
  bad({ title: "Một tiêu đề dài hơn hai mươi ký tự" }, /title/);
  bad({}, /trọng âm/, "/wɔːˈtə/");
  bad({}, /từ điển/, "");
  bad({ error2: lesson.error1 }, /error2.wrong đang trùng/);
});

test("chữ trên thẻ không để một từ lẻ ở dòng cuối; hội thoại bỏ tên lặp ở đầu câu", () => {
  assert.equal(lonelyLastWord("some information"), true);
  assert.equal(lonelyLastWord("a piece of advice"), false);
  assert.equal(lonelyLastWord("information"), false);
  const chat = { ...lesson.chat, messages: ["Con: I need some water.", "Sure.", "Thanks!"] };
  assert.equal(buildLesson({ ...lesson, chat }, "/ˈwɔːtə/", template()).scenes[4].widget.messages[0].text, "I need some water.");
});

test("khung chat không được có câu sai hay từ sai", () => {
  assert.deepEqual(badForms([{ wrong: "I need informations.", right: "I need information." }]), ["informations"]);
  assert.deepEqual(badForms([{ wrong: "Can you borrow me a pen?", right: "Can you lend me a pen?" }]), []);
  const sick = { ...lesson, error1: { ...lesson.error1, wrong: "I need informations.", right: "I need information.", highlight: "information" },
    chat: { ...lesson.chat, messages: ["I have many informations.", "Sure.", "Thanks!"] } };
  assert.ok(lessonProblems(sick).some((p) => p.startsWith("chat.messages.0")));
});

test("câu giải thích quá dài giữ vế đầu, không cắt giữa vế", () => {
  assert.equal(firstClause("advice không đếm được, dùng a piece of advice", 44), "advice không đếm được");
  assert.equal(firstClause("ngắn thì giữ nguyên, cả hai vế", 44), "ngắn thì giữ nguyên, cả hai vế");
  const one = "một vế duy nhất nhưng dài hơn hẳn giới hạn cho phép của ô";
  assert.equal(firstClause(one, 44), one);
});

test("tra phiên âm: bị 429 thì chờ rồi hỏi lại, tra rồi thì nhớ", async () => {
  const real = globalThis.fetch;
  let calls = 0;
  try {
    globalThis.fetch = async () => { calls += 1; return calls === 1 ? { status: 429, ok: false } : { status: 200, ok: true, json: async () => [{ phonetic: "/ədˈvaɪs/" }] }; };
    assert.equal(await lookupIpa("advice", { waits: [1] }), "/ədˈvaɪs/");
    assert.equal(await lookupIpa("advice"), "/ədˈvaɪs/");
    assert.equal(calls, 2);
  } finally { globalThis.fetch = real; }
});

test("kẹt một ô quá 7 vòng thì bỏ nháp, viết lại từ đầu", async () => {
  let drafts = 0;
  const stuck = async (m) => {
    if (isCheck(m)) return JSON.stringify(OK);
    if (/Lỗi cần sửa:/.test(m[1].content)) return JSON.stringify({ title: "tiêu đề này dài quá hai mươi ký tự" });
    drafts += 1;
    return JSON.stringify(drafts === 1 ? { ...lesson, title: "tiêu đề này dài quá hai mươi ký tự" } : lesson);
  };
  assert.equal((await draftLesson(PROMPT, { chat: stuck, lookup })).lesson.title, lesson.title);
  assert.equal(drafts, 2);
});

test("parseIpa: vị trí trọng âm lấy từ phiên âm từ điển", () => {
  assert.equal(parseIpa("/əˈɡɹiː/").stress, 1);
  assert.equal(parseIpa("/ˈwɔːtə/").stress, 0);
  assert.equal(parseIpa("/kæt/").stress, -1);
});

test("viết hỏng thì chỉ sửa ô lỗi, giữ phần đã đạt; hỏng mãi thì báo lỗi và giữ nguyên file", async (t) => {
  const seen = [];
  const answers = [{ ...lesson, title: "Một tiêu đề dài hơn hai mươi ký tự", quiz: { ...lesson.quiz, options: ["I want a water.", "x".repeat(40), "I like a water."] } }, { title: "Gọi món", "quiz.options.1": "I'd like some water.", "__proto__.x": 1, "error9.right": "lạ" }];
  const chat = async (m) => { if (isCheck(m)) return JSON.stringify(OK); seen.push(JSON.stringify(m)); return JSON.stringify(answers[seen.length - 1]); };
  const got = (await draftLesson(PROMPT, { chat, lookup })).lesson;
  assert.equal(got.title, "Gọi món");
  assert.deepEqual({ ...got, title: lesson.title }, labelled);
  assert.match(seen[1], /title/);
  assert.equal({}.x, undefined);
  assert.equal(applyPatch({ ...lesson, ipa: "/ˈwɔːtə/" }, { "ipa.word": "water" }).ipa.word, "water");
  const { ipa, ...flat } = lesson;
  const nested = async (m) => JSON.stringify(isCheck(m) ? OK : { ...flat, error1: { ...lesson.error1, ipa } });
  assert.deepEqual((await draftLesson(PROMPT, { chat: nested, lookup, tries: 1 })).lesson, labelled);
  const long = async (m) => JSON.stringify(isCheck(m) ? OK : { ...lesson, subtitle: "water · menu · uncountable noun" });
  assert.equal((await draftLesson(PROMPT, { chat: long, lookup, tries: 1 })).lesson.subtitle, "water · menu");
  const twin = async (m) => JSON.stringify(isCheck(m) ? OK : { ...lesson, cards: { ...lesson.cards, wrong: lesson.error1.wrong } });
  const card = buildLesson((await draftLesson(PROMPT, { chat: twin, lookup })).lesson, "/ˈwɔːtə/", template()).scenes[3];
  assert.equal(card.before, "Nhớ từng từ rời rạc");
  const dir = tmpProject(t);
  const before = fs.readFileSync(path.join(dir, "script.json"), "utf8");
  await assert.rejects(fillEnglishProject(dir, PROMPT, { chat: async () => "xin lỗi", lookup }), /chưa viết được bài/);
  assert.equal(fs.readFileSync(path.join(dir, "script.json"), "utf8"), before);
});

test("câu đúng ngữ pháp mà chưa hợp thì không dán tem SAI; soát thấy lỗi thật thì phải viết lại", async () => {
  const s = buildLesson(labelled, "/ˈwɔːtə/", template());
  assert.equal(s.scenes[0].widget.wrongLabel, undefined);
  assert.equal(s.scenes[2].widget.wrongLabel, "NÊN TRÁNH");
  assert.match(applyCheck(lesson, { ...OK, error1: "khong_loi" }).problems.join(), /error1.wrong không phải câu sai/);
  assert.ok(applyCheck(lesson, null).problems.length > 0);
  const chat = async (m) => JSON.stringify(isCheck(m) ? { ...OK, problems: [{ cell: "quiz.options.2", error: "hai đáp án" }] } : lesson);
  await assert.rejects(draftLesson(PROMPT, { chat, lookup, tries: 3 }), /hai đáp án/);
});

test("đường Studio thật: đề «I'm agree» dùng bài đã đối chiếu, bỏ lời đọc thừa, ghi nguồn", async (t) => {
  const dir = tmpProject(t);
  const res = await adaptKitTemplateDraft(dir, "english-learning", "Con tôi nói I'm agree mỗi ngày");
  assert.equal(res.source, "preset");
  const s = readScript(dir);
  assert.match(s.outro.credit, /Oxford/);
  assert.ok(!s.scenes.some((x) => x.vo || x.voiceover || x.on_screen_text));
  assert.match(fs.readFileSync(path.join(dir, "data", "facts.md"), "utf8"), /oxfordlearnersdictionaries/);
});

test("đề khác: ghi rõ phiên âm lấy từ Wiktionary, không khai Cambridge/Oxford", async (t) => {
  const dir = tmpProject(t);
  await fillEnglishProject(dir, PROMPT, { chat: async (m) => JSON.stringify(isCheck(m) ? OK : lesson), lookup });
  assert.match(readScript(dir).outro.credit, /Wiktionary/);
  assert.doesNotMatch(readScript(dir).outro.credit, /Cambridge|Oxford/);
});

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test("màu: mọi style của kit đọc được trên giấy, trên thẻ trắng và trên giấy ghi chú vàng", () => {
  for (const { id, palette: p } of buildKitStyles("english-learning")) {
    for (const bg of [p.bg, p.surface, "#ffd93d"]) assert.ok(contrast(p.ink, bg) >= 4.5, `${id}: chữ ${p.ink} trên ${bg}`);
    assert.ok(contrast(p.accent, p.surface) >= 4.5, `${id}: nhấn ${p.accent} trên ${p.surface}`);
  }
});

test("màu: chữ trên tem SAI/ĐÚNG không trùng màu tem", (t) => {
  const dir = tmpProject(t);
  applyFramejamStyleToProject(dir, { styleId: "english-learning--style-sticky-doodle", kitId: "english-learning" });
  const values = [...fs.readFileSync(path.join(dir, "framejam-style.css"), "utf8").matchAll(/--on-accent:\s*([^;]+);/g)].map((m) => m[1].trim());
  assert.equal(values.at(-1), "#ffffff");
});

test("cổng duyệt: kit có review-gate.py trong skill thì Studio không tự đóng dấu", (t) => {
  const dir = tmpProject(t);
  const args = { dir, gate: "A", scriptName: "review-script.py", reportFile: "content-review.json" };
  assert.equal(stampScriptGate({ ...args, skillDir: SKILL }), null);
  assert.ok(!fs.existsSync(path.join(dir, "review", "gates.json")));
  assert.equal(stampScriptGate({ ...args, skillDir: os.tmpdir() }).reviewerKind, "script");
});
