/**
 * english-lesson.mjs — viết bài cho kit Dạy tiếng Anh (english-learning), 22/12/2026.
 *
 * Trước đây Studio chỉ gắn thêm voiceover/on_screen_text (kit không vẽ các ô này), nên đề nào cũng ra video
 * «I'm agree · discuss · very like» của bài mẫu. Ở đây model điền đúng các ô kit vẽ, mã ráp vào khuôn 6 cảnh cố định.
 * Phiên âm lấy từ Wiktionary (dictionaryapi.dev), không lấy của model. Cambridge và Oxford chặn máy tra tự động nên bài
 * tự viết KHÔNG được khai hai tên đó; cổng A của kit sẽ đòi người đối chiếu. Kit không có giọng nên không giữ `vo`.
 */
import fs from "node:fs";
import path from "node:path";

const LIMITS = {
  title: 20, subtitle: 24, "hook.line1": 18, "hook.line2a": 14, "hook.line2b": 20,
  "error1.title": 20, "error1.wrong": 26, "error1.right": 26, "error1.note": 44,
  "error2.title": 20, "error2.wrong": 26, "error2.right": 26, "error2.note": 44,
  "ipa.title": 20, "ipa.word": 14, "ipa.gloss": 24, "ipa.tip": 36, "ipa.before": 32, "ipa.after": 32,
  "cards.title": 20, "cards.heading": 40,
  "chat.title": 20, "chat.heading": 30, "chat.them": 12, "chat.me": 12,
  "quiz.title": 20, "quiz.question": 36, "outro.line1": 18, "outro.line2": 20,
};
const LIST_LIMITS = { "cards.pairs": [2, 20], "chat.messages": [3, 34], "quiz.options": [3, 24] };
const PRESET_PHRASES = /(i['’]?m|i am) agree|discuss about|very like/i;
const SAMPLE = /\b(agree|discuss|very like)\b/i;
const VOWELS = /[aeiouyæɑɒɔəɚɛɜɝɪʊʌøœɐɨʉ]+/g;

const clean = (t) => String(t ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
const at = (o, key) => key.split(".").reduce((x, k) => x?.[k], o);
const roughWords = (chars) => Math.max(2, Math.floor(chars / 5.5));
const norm = (t) => clean(t).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z' ]/g, "").trim();
/** Cụm tiếng Anh người dùng để trong ngoặc kép/đơn. */
const quoted = (prompt) => [...String(prompt).matchAll(/(?:^|[\s(:])["“'‘]([^"“”]+?)["”'’](?=$|[\s,.;:)!?])/g)].map((m) => norm(m[1])).filter((t) => t.length > 2);

/** "/əˈɡɹiː/" → { ipa, stress }: stress = số âm tiết đứng trước dấu ˈ, -1 khi không có dấu. */
export function parseIpa(raw) {
  const ipa = clean(raw).replace(/^[/[]|[/\]]$/g, "").replace(/ɹ/g, "r");
  const mark = ipa.indexOf("ˈ");
  return { ipa: `/${ipa}/`, stress: mark < 0 ? -1 : (ipa.slice(0, mark).match(VOWELS) || []).length };
}

const CARD_LINE = 13;
/** Chữ trên thẻ lật xuống hai dòng mà dòng cuối còn đúng một từ: cổng hình của kit chặn («lonely last word»). */
export function lonelyLastWord(text) {
  const words = clean(text).split(" ");
  if (clean(text).length <= CARD_LINE || words.length < 2) return false;
  const widest = (i) => Math.max(words.slice(0, i).join(" ").length, words.slice(i).join(" ").length);
  const best = words.slice(1).map((_, i) => i + 1).reduce((a, b) => (widest(b) < widest(a) ? b : a));
  return best === words.length - 1;
}

const wordsOf = (text) => clean(text).toLowerCase().match(/[a-z']+/g) || [];
/** Từ sai do thêm đuôi (informations, advices): khung chat không gạch được câu sai, nên từ này không được xuất hiện ở đó. */
export function badForms(errors) {
  return errors.flatMap((e) => {
    const right = wordsOf(e?.right);
    return wordsOf(e?.wrong).filter((w) => !right.includes(w) && right.some((r) => r.length >= 4 && w.startsWith(r)));
  });
}

/** Lỗi khiến bài không dựng được đúng đề. [] = đạt. `ipa` = phiên âm từ điển của lesson.ipa.word. */
export function lessonProblems(lesson, prompt, ipa) {
  const l = lesson || {};
  const out = [];
  for (const [key, max] of Object.entries(LIMITS)) {
    const text = clean(at(l, key));
    if (!text) out.push(`thiếu ${key}`);
    else if (text.length > max) out.push(`${key} «${text}» dài ${text.length} ký tự, tối đa ${max}: viết lại cho ≤ ${max - 6} ký tự`);
  }
  for (const [key, [count, max]] of Object.entries(LIST_LIMITS)) {
    const list = at(l, key);
    if (!Array.isArray(list) || list.length !== count) { out.push(`${key} phải có đúng ${count} mục`); continue; }
    const cells = list.flatMap((x, i) => (typeof x === "string" ? [[`${key}.${i}`, x]] : [[`${key}.${i}.vi`, x?.vi], [`${key}.${i}.en`, x?.en]]));
    for (const [cell, raw] of cells) {
      const text = clean(raw);
      if (!text || text.length > max) out.push(`${cell} «${text}» ${text ? `dài ${text.length} ký tự, tối đa ${max}: viết lại cho ≤ ${max - 5} ký tự` : "đang trống"}`);
    }
  }
  if (["who", "knows", "wants", "worry"].some((k) => !clean(l.audience?.[k]))) out.push("audience thiếu who/knows/wants/worry");
  for (const key of ["error1", "error2"]) {
    const { wrong, right, highlight } = l[key] || {};
    if (norm(wrong) === norm(right)) out.push(`${key}: câu sai trùng câu đúng`);
    if (!(clean(highlight) && clean(right).includes(clean(highlight)))) out.push(`${key}.highlight phải là cụm nguyên văn trong right`);
  }
  if (norm(l.error1?.wrong) === norm(l.error2?.wrong)) out.push("error2.wrong đang trùng error1.wrong: đổi error2.title, wrong, right, highlight, note sang một câu sai KHÁC cùng chủ đề");
  for (const [key, list] of [["chat.messages", l.chat?.messages], ["cards.pairs.*.en", l.cards?.pairs?.map?.((p) => p?.en)], ["quiz.options", l.quiz?.options]]) {
    const vi = (Array.isArray(list) ? list : []).find((t) => /[^\x00-\x7F’‘“”–—…]/.test(clean(t)));
    if (vi) out.push(`${key} phải là tiếng Anh, đang có «${vi}»`);
  }
  const wrongs = [l.error1?.wrong, l.error2?.wrong, l.cards?.wrong].map(norm);
  const options = Array.isArray(l.quiz?.options) ? l.quiz.options.map(norm) : [];
  for (const [i, pair] of (Array.isArray(l.cards?.pairs) ? l.cards.pairs : []).entries()) {
    for (const k of ["vi", "en"]) if (lonelyLastWord(pair?.[k])) out.push(`cards.pairs.${i}.${k} «${clean(pair[k])}» sẽ xuống dòng còn một từ lẻ: viết ≤ ${CARD_LINE} ký tự (cả dấu cách)`);
  }
  const forms = badForms([l.error1, l.error2, l.cards]);
  const wrongLines = [l.error1?.wrong, l.error2?.wrong, l.cards?.wrong].map(norm).filter(Boolean);
  for (const [i, text] of (Array.isArray(l.chat?.messages) ? l.chat.messages : []).entries()) {
    if (wrongLines.includes(norm(text)) || wordsOf(text).some((w) => forms.includes(w))) {
      out.push(`chat.messages.${i} «${clean(text)}» là câu sai mà khung chat không gạch được: viết lại thành câu ĐÚNG, không ai nói sai trong chat`);
    }
  }
  if (!Number.isInteger(l.quiz?.answer) || !options[l.quiz.answer] || wrongs.includes(options[l.quiz.answer])) out.push("quiz: đáp án phải là câu đúng (answer = 0, 1 hoặc 2)");
  if (new Set(options).size !== options.length) out.push("quiz: các lựa chọn bị trùng");

  const word = norm(l.ipa?.word);
  const syllables = Array.isArray(l.ipa?.syllables) ? l.ipa.syllables.map(clean) : [];
  if (syllables.length < 2 || syllables.length > 4 || syllables.join("").toLowerCase() !== word) out.push("ipa.syllables phải ghép lại đúng ipa.word, 2–4 âm tiết. Từ một âm tiết (went, lend) không dạy trọng âm được: đổi ipa.word sang từ khác 2–4 âm tiết hợp chủ đề và viết lại đủ gloss, syllables, stress, tip, before, after");
  if (!clean(ipa)) out.push(`không tìm thấy phiên âm của «${word}» trong từ điển: chọn từ thông dụng khác, ở dạng gốc, có từ 2 âm tiết`);
  else if (parseIpa(ipa).stress !== l.ipa?.stress) out.push(`ipa.stress lệch trọng âm từ điển ${ipa}: sửa stress, tip, before, after hoặc chọn từ khác`);

  const shown = norm(JSON.stringify([l.hook, l.error1, l.error2, l.cards]));
  for (const phrase of quoted(prompt)) if (!shown.includes(phrase)) out.push(`đề nêu «${phrase}» mà bài không sửa câu đó`);
  if (!SAMPLE.test(prompt) && SAMPLE.test(JSON.stringify(l))) out.push("còn câu của bài mẫu (agree, discuss, very like) trong khi đề không hỏi");
  if (!out.length && screenSeconds(buildLesson(l, ipa)) < MIN_SECONDS) out.push("chữ trên hình hơi ít, video chưa đủ 60 giây: viết lại error1.note, error2.note (mỗi ô 32–40 ký tự), ipa.tip và quiz.question (mỗi ô 26–33 ký tự), cards.heading (30–36 ký tự)");
  return out;
}

const MIN_SECONDS = 60;
const NOT_READ = new Set(["kind", "pose", "prop", "from", "highlight", "answer"]);
const countWords = (x) => (typeof x === "string" ? clean(x).split(" ").filter(Boolean).length
  : Array.isArray(x) ? x.reduce((n, v) => n + countWords(v), 0)
    : x && typeof x === "object" ? Object.entries(x).reduce((n, [k, v]) => n + (NOT_READ.has(k) ? 0 : countWords(v)), 0) : 0);
/** Độ dài video không giọng, cùng công thức với screen_seconds() trong scripts/voice_common.py của skill. */
export function screenSeconds(script) {
  const read = (part, lo, hi) => Math.min(hi, Math.max(lo, 2.5 + countWords(part) / 5));
  return 7 + script.scenes.reduce((n, sc) => n + read(sc, 7, 11), 0) + read(script.outro, 6, 9);
}

/** Ráp bài vào khuôn 6 cảnh của kit. `base` = script.json mẫu (giữ language và các khoá khác). Không sửa đầu vào. */
export function buildLesson(l, ipa, base = {}) {
  // Câu đúng ngữ pháp mà chưa hợp hoàn cảnh thì không được dán tem «SAI» (nhãn do lượt soát riêng quyết, xem checkLanguage).
  const tags = (e) => (e.style ? { wrongLabel: "NÊN TRÁNH", rightLabel: "NÊN DÙNG" } : {});
  const strike = (e, pose) => ({
    title: clean(e.title), pose, before: clean(e.wrong), after: clean(e.right),
    widget: { kind: "strike-correct", wrong: clean(e.wrong), right: clean(e.right), highlight: clean(e.highlight), note: clean(e.note), ...tags(e) },
  });
  const from = ["them", "me", "them"];
  return {
    ...base,
    title: clean(l.title), subtitle: clean(l.subtitle), audience: { ...l.audience },
    intro: { prompt: clean(l.error1.wrong), line1: clean(l.hook.line1), line2a: clean(l.hook.line2a), line2b: clean(l.hook.line2b) },
    labels: { before: "Hay nói", after: "Nói đúng" },
    scenes: [
      strike(l.error1, "talking"),
      {
        title: clean(l.ipa.title), pose: "pointing", before: clean(l.ipa.before), after: clean(l.ipa.after),
        widget: { kind: "ipa", gloss: clean(l.ipa.gloss), word: l.ipa.syllables.map((s, i) => ({ s: clean(s), ...(i === l.ipa.stress ? { stress: true } : {}) })), ipa: parseIpa(ipa).ipa, tip: clean(l.ipa.tip) },
      },
      strike(l.error2, "thinking"),
      {
        title: clean(l.cards.title), pose: "talking", before: clean(l.cards.wrong) || "Nhớ từng từ rời rạc", after: clean(l.cards.right) || "Nhớ cả cụm để dùng ngay",
        widget: { kind: "flashcard", heading: clean(l.cards.heading), cards: l.cards.pairs.map((p) => ({ front: clean(p.vi), back: clean(p.en) })) },
      },
      {
        title: clean(l.chat.title), prop: "bubble", pose: "cheer", before: "Học từ lẻ, không dùng trong câu", after: "Dùng ngay trong hội thoại",
        widget: { kind: "chat", heading: clean(l.chat.heading), them: clean(l.chat.them), me: clean(l.chat.me), messages: l.chat.messages.map((text, i) => ({ from: from[i], text: clean(text).replace(/^[\p{L} ]{1,12}:\s+/u, "") })) },
      },
      {
        title: clean(l.quiz.title), pose: "thinking", before: "Học xong để đó, mai lại quên", after: "Tự kiểm tra ngay khi vừa học",
        widget: { kind: "quiz", question: clean(l.quiz.question), options: l.quiz.options.map(clean), answer: l.quiz.answer },
      },
    ],
    outro: { line1: clean(l.outro.line1), line2: clean(l.outro.line2), line3: clean(l.subtitle), credit: "Phiên âm: Wiktionary · tham khảo" },
  };
}

/** Lời nhắc model viết bài lần đầu. */
export function lessonMessages(prompt) {
  // Nói với model giới hạn thấp hơn thật vài ký tự: model đếm hụt, còn bộ kiểm vẫn dùng LIMITS.
  const max = (k) => `≤ ${LIMITS[k] - Math.round(LIMITS[k] / 8)} ký tự, khoảng ${roughWords(LIMITS[k])} từ`;
  const err = (n) => `{"title":"${max(`${n}.title`)}","wrong":"câu tiếng Anh sai, ${max(`${n}.wrong`)}","right":"câu đúng, ${max(`${n}.right`)}","highlight":"cụm nguyên văn trong right","note":"vì sao, tiếng Việt dễ hiểu, ${max(`${n}.note`)}"}`;
  return [
    { role: "system", content: "Bạn là giáo viên tiếng Anh cho người Việt, viết chữ hiện trên video ngắn. Giải thích bằng tiếng Việt có dấu, lời thường. Chỉ dạy lỗi bạn chắc chắn là sai trong tiếng Anh chuẩn. Chỉ trả về MỘT object JSON hợp lệ." },
    { role: "user", content: `Đề của người dùng: «${prompt}»

JSON: {"title":"${max("title")}","subtitle":"2–3 từ khoá TIẾNG ANH của bài nối bằng « · », ≤ 21 ký tự",
"audience":{"who":"người xem cụ thể theo đề","knows":"","wants":"","worry":""},
"hook":{"line1":"hỏi người xem có quen câu error1.wrong đang hiện phía trên không, vd «Nghe quen không?», ${max("hook.line1")}","line2a":"đầu câu, vd «Câu này», ${max("hook.line2a")}","line2b":"nối tiếp line2a, vd «chưa đúng đâu nhé!», ${max("hook.line2b")}"},
"error1":${err("error1")},
"error2":${err("error2")},
"ipa":{"title":"${max("ipa.title")}","word":"một từ tiếng Anh dạng gốc, 2–4 âm tiết, có trong bài","gloss":"word = nghĩa, ${max("ipa.gloss")}","syllables":["tách","từ"],"stress":0,"tip":"${max("ipa.tip")}","before":"cách nhấn sai, ${max("ipa.before")}","after":"cách nhấn đúng, ${max("ipa.after")}"},
"cards":{"title":"${max("cards.title")}","heading":"${max("cards.heading")}","pairs":[{"vi":"từ hoặc cụm ngắn, vd «lời khuyên», ≤ 13 ký tự","en":"tương ứng, vd «advice», ≤ 13 ký tự"},{"vi":"","en":""}],"wrong":"lỗi thứ ba khác hẳn hai lỗi trên, ≤ 28 ký tự; hết ý thì để trống","right":"câu đúng, ≤ 28 ký tự"},
"chat":{"title":"${max("chat.title")}","heading":"${max("chat.heading")}","them":"tên ngắn","me":"tên ngắn","messages":["them nói, câu đúng, ≤ 34 ký tự","me đáp, dùng câu đúng","them nói, câu đúng"]},
"quiz":{"title":"${max("quiz.title")}","question":"${max("quiz.question")}","options":["≤ 24 ký tự","",""],"answer":1},
"outro":{"line1":"${max("outro.line1")}","line2":"${max("outro.line2")}"}}
Luật:
- Đề nêu câu nào thì error1, error2 hoặc cards.wrong phải chép đúng câu đó. Câu người dùng nêu mà thật ra đúng thì vẫn nêu và note nói rõ khi nào nên dùng.
- Ưu tiên lỗi sai ngữ pháp hoặc dùng từ thật sự. KHÔNG gọi một câu đúng là lỗi: chỉ chọn câu mà giáo viên nào cũng gạch. error1 và error2 là hai lỗi khác nhau; cards.pairs đúng hai cụm. chat là đoạn trò chuyện thật, MỌI câu đều đúng và tự nhiên, không ai nói sai hay sửa lỗi ai. chat, quiz.options, pairs.en viết hoàn toàn bằng tiếng Anh.
- Mỗi câu tiếng Anh có dấu câu ở cuối, viết đúng chính tả. Quiz có đúng MỘT câu đúng; stress và answer đếm từ 0.
- Không nêu con số, phần trăm, tên thương hiệu, không viết «người bản xứ luôn», «ai cũng nói», «tuyệt đối».
- Giới hạn ký tự là cứng (tính cả dấu cách): chọn câu tiếng Anh ngắn, 4–5 từ.` },
  ];
}

/** Lời nhắc sửa: chỉ trả các ô lỗi, khoá là đường dẫn ô. Model đếm ký tự kém, bắt viết lại cả bài thì ô đang đúng lại hỏng. */
export function patchMessages(prompt, lesson, problems) {
  return [
    lessonMessages(prompt)[0],
    { role: "user", content: `Đề của người dùng: «${prompt}»

Bài hiện tại:
${JSON.stringify(lesson)}

Lỗi cần sửa:
- ${problems.join("\n- ")}

Chỉ trả JSON gồm các ô cần đổi, khoá là đường dẫn ô, ví dụ {"hook.line1":"chữ mới","quiz.options.2":"chữ mới"}. Đổi một câu thì đổi luôn các ô đi cùng (highlight, note, câu trong quiz, chat) cho khớp. Không trả ô đã đúng.` },
  ];
}

const FIELDS = new Set(["title", "subtitle", "audience", "hook", "error1", "ipa", "error2", "cards", "chat", "quiz", "outro"]);

/** Bài mới = bài cũ + các ô trong `patch` (khoá "error1.wrong", "quiz.options.2"). Khoá lạ bị bỏ qua, không sửa đầu vào. */
export function applyPatch(lesson, patch) {
  const next = structuredClone(lesson);
  for (const [key, value] of Object.entries(patch || {})) {
    const steps = key.split(".");
    if (!FIELDS.has(steps[0])) continue;
    // Model có lần trả "ipa" là một chuỗi: các ô con không có chỗ ghi, sửa mãi vẫn báo thiếu.
    if (steps.length > 1 && !(next[steps[0]] && typeof next[steps[0]] === "object")) next[steps[0]] = {};
    const parent = steps.slice(0, -1).reduce((x, k) => (x && typeof x === "object" && Object.hasOwn(x, k) ? x[k] : null), next);
    if (parent && typeof parent === "object") parent[steps.at(-1)] = value;
  }
  return next;
}

/** Phiên âm Wiktionary của một từ (chỉ gửi đi đúng từ đó). Không có thì trả "". */
const ipaCache = new Map();
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

export async function lookupIpa(word, { waits = [2000, 5000] } = {}) {
  const w = norm(word);
  if (!/^[a-z]{2,20}$/.test(w)) return "";
  if (ipaCache.has(w)) return ipaCache.get(w);
  const ask = () => fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${w}`, { signal: AbortSignal.timeout(15000) });
  let res = await ask();
  for (const ms of waits) {
    if (res.status !== 429) break;
    await pause(ms);
    res = await ask();
  }
  if (res.status === 404) return "";
  if (!res.ok) throw new Error(`từ điển trả lỗi ${res.status}`);
  const found = (await res.json()).flatMap((e) => [e.phonetic, ...(e.phonetics || []).map((p) => p.text)]).filter(Boolean);
  const ipa = found.find((t) => t.includes("ˈ")) || found[0] || "";
  ipaCache.set(w, ipa);
  return ipa;
}

const parseObject = (raw) => {
  const text = String(raw || "");
  try { return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)); } catch { return null; }
};

const endStop = (t) => (clean(t) && !/[.!?,]$/.test(clean(t)) ? `${clean(t)}.` : clean(t));
/** Lỗi thứ ba (cards.wrong/right) là phần thêm: thiếu, dài quá hoặc trùng hai lỗi kia thì bỏ, cảnh dùng nhãn chung. */
const dropWeakCard = (l) => {
  if (!l.cards || typeof l.cards !== "object") return l;
  const { wrong, right, ...cards } = l.cards;
  const fits = [wrong, right].every((t) => clean(t) && clean(t).length <= 32) && norm(wrong) !== norm(right);
  return fits && ![l.error1?.wrong, l.error2?.wrong].map(norm).includes(norm(wrong)) ? l : { ...l, cards };
};
/** Model hay lồng "ipa" vào trong error1/error2 (đo 22/12: 3/6 lượt) rồi sửa mãi ở chỗ sai đó: đưa ra đúng cấp ngoài. */
const liftIpa = (l) => {
  const inner = [l.error1?.ipa, l.error2?.ipa].find((x) => x && typeof x === "object");
  if (!inner) return l;
  const without = (e) => { if (!e || typeof e !== "object") return e; const { ipa, ...rest } = e; return rest; };
  return { ...l, error1: without(l.error1), error2: without(l.error2), ipa: l.ipa?.word ? l.ipa : inner };
};
/** Dòng từ khoá dài quá thì bỏ bớt từ khoá cuối, không cắt giữa chữ. */
const trimKeywords = (text, max) => {
  const words = clean(text).split(" · ");
  while (words.length > 1 && words.join(" · ").length > max) words.pop();
  return words.join(" · ");
};
/** Câu mẫu thiếu dấu cuối thì mã tự thêm dấu chấm, không tốn một lượt hỏi model. */
/** Câu giải thích dài quá thì giữ vế đầu («advice không đếm được, dùng a piece of advice»): vế đầu đã đủ nghĩa. */
export function firstClause(text, max) {
  const t = clean(text);
  if (t.length <= max) return t;
  const parts = t.split(/(?<=[,;:.])\s+/);
  while (parts.length > 1 && parts.join(" ").replace(/[,;:]$/, "").length > max) parts.pop();
  const short = parts.join(" ").replace(/[,;:]$/, "");
  return short.length <= max && short.length >= 14 ? short : t;
}
const shortNotes = (l) => ({
  ...l,
  ...Object.fromEntries(["error1", "error2"].filter((k) => l[k]?.note).map((k) => [k, { ...l[k], note: firstClause(l[k].note, LIMITS[`${k}.note`]) }])),
  ...(l.ipa?.tip ? { ipa: { ...l.ipa, tip: firstClause(l.ipa.tip, LIMITS["ipa.tip"]) } } : {}),
});
const tidy = (l) => dropWeakCard({ ...l, subtitle: trimKeywords(l.subtitle, LIMITS.subtitle), ...Object.fromEntries(["error1", "error2", "cards"].filter((k) => l[k] && typeof l[k] === "object").map((k) => [k, { ...l[k], ...(l[k].wrong ? { wrong: endStop(l[k].wrong) } : {}), ...(l[k].right ? { right: endStop(l[k].right) } : {}) }])) });

const PAIRS = ["error1", "error2", "cards"];

/** Lượt soát riêng (không thấy lời nhắc viết bài): câu «sai» có sai thật không, câu «đúng» có đúng không, quiz có một đáp án không. */
export function checkMessages(lesson) {
  const pairs = Object.fromEntries(PAIRS.filter((k) => lesson[k].wrong).map((k) => [k, { wrong: lesson[k].wrong, right: lesson[k].right, note: lesson[k].note }]));
  return [
    { role: "system", content: "Bạn là người soát tiếng Anh khó tính, soát bài của người khác. Chỉ trả về MỘT object JSON hợp lệ." },
    { role: "user", content: `Bài dạy tiếng Anh cho người Việt:
${JSON.stringify({ ...pairs, meanings: lesson.cards.pairs, chat: lesson.chat.messages, quiz: lesson.quiz, stress: { word: lesson.ipa.word, syllables: lesson.ipa.syllables } })}

Với từng cặp ${Object.keys(pairs).join(", ")}, cho biết "wrong" thuộc loại nào:
- "sai": sai ngữ pháp hoặc dùng sai từ trong tiếng Anh chuẩn.
- "chua_hop": đúng ngữ pháp, chỉ kém lịch sự hoặc kém tự nhiên.
- "khong_loi": không có gì phải sửa.
Trả JSON: {"error1":"sai","error2":"chua_hop",…,"problems":[{"cell":"quiz.options.2","error":"lỗi gì, sửa thành gì"}]}
problems CHỈ nêu lỗi làm người học học sai: câu tiếng Anh trong right, chat (kể cả câu cố ý nói sai để được sửa: chat phải đúng hết), meanings, quiz đúng (options[answer]) bị sai ngữ pháp hoặc chính tả; note giải thích sai luật; nghĩa Việt và Anh khác hẳn nhau; quiz có hai lựa chọn cùng đúng; answer (đếm từ 0) trỏ nhầm. Không nêu chuyện văn phong, chuyện có thể hay hơn, câu ngắn hay cụm từ không đủ câu. Đang đúng thì đừng nhắc. Không có lỗi thì problems là [].` },
  ];
}

/** Kết quả soát → { lesson (gắn nhãn style), problems }. Thiếu hoặc lạ loại nào thì coi là chưa soát được. */
export function applyCheck(lesson, check) {
  const kinds = PAIRS.filter((k) => lesson[k].wrong).map((k) => [k, check?.[k]]);
  const problems = Array.isArray(check?.problems)
    ? check.problems.map((p) => (typeof p === "string" ? clean(p) : `${clean(p?.cell).replace(/^meanings/, "cards.pairs")}: ${clean(p?.error)}`)).filter((p) => p && p !== ": ")
    : ["lượt soát không trả đúng dạng"];
  for (const [k, kind] of kinds) {
    if (kind === "khong_loi") problems.push(`${k}.wrong không phải câu sai: chọn lỗi khác, đổi wrong, right, highlight, note`);
    else if (kind !== "sai" && kind !== "chua_hop") problems.push(`${k}: chưa soát được`);
  }
  const labelled = Object.fromEntries(kinds.map(([k, kind]) => [k, { ...lesson[k], style: kind === "chua_hop" }]));
  return { lesson: { ...lesson, ...labelled }, problems };
}

/** Viết một lần rồi sửa từng ô lỗi, tối đa `tries` lượt hỏi. Không đạt → ném lỗi, không rơi về bài mẫu. */
// Model hay lặp mãi một câu dư vài ký tự: sửa 7 vòng chưa xong thì bỏ nháp, viết lại từ đầu (đo 22/12: bài đạt thường xong trong 3 tới 6 vòng).
const ROUNDS_PER_DRAFT = 7;

export async function draftLesson(prompt, { chat, lookup = lookupIpa, tries = 21 }) {
  let lesson = null;
  let problems = ["không phải JSON hợp lệ"];
  for (let i = 0; i < tries; i += 1) {
    if (i % ROUNDS_PER_DRAFT === 0) lesson = null;
    const answer = parseObject(await chat(lesson ? patchMessages(prompt, lesson, problems) : lessonMessages(prompt)));
    if (!answer) continue;
    lesson = tidy(liftIpa(lesson ? applyPatch(lesson, answer) : answer));
    if (i % ROUNDS_PER_DRAFT > 0) lesson = shortNotes(lesson); // cho model một lượt tự viết gọn trước
    const ipa = await lookup(lesson.ipa?.word || "");
    problems = lessonProblems(lesson, prompt, ipa);
    if (problems.length) continue;
    const checked = applyCheck(lesson, parseObject(await chat(checkMessages(lesson))));
    if (!checked.problems.length) return { lesson: checked.lesson, ipa };
    problems = checked.problems;
  }
  throw new Error(`chưa viết được bài tiếng Anh theo đề: ${problems.slice(0, 3).join("; ")}`);
}

/** Đề hỏi đúng các lỗi của bài mẫu (và không nêu câu nào khác) thì dùng bài mẫu đã đối chiếu. */
const usesPreset = (prompt) => PRESET_PHRASES.test(prompt) && quoted(prompt).every((q) => SAMPLE.test(q)) && !/informations/i.test(prompt);

const withoutVoice = (part) => { const { vo, ...rest } = part; return rest; };
const PRESET_FACTS = [
  "agree: phiên âm /əˈɡriː/, mẫu «I totally agree with you!» — https://www.oxfordlearnersdictionaries.com/definition/english/agree (xem 22/12/2026)",
  "discuss: «You cannot say discuss about something» — https://www.oxfordlearnersdictionaries.com/definition/english/discuss (xem 22/12/2026)",
  "very: không đi với động từ, dùng very much — https://www.oxfordlearnersdictionaries.com/definition/english/very_1 (xem 22/12/2026)",
];

const writeAtomic = (file, text) => {
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
};

/** Ghi script.json + data/facts.md của project theo đề. `chat` mặc định = cổng LLM của Studio. */
export async function fillEnglishProject(dir, prompt, { chat = null, lookup = lookupIpa } = {}) {
  const file = path.join(dir, "script.json");
  const base = JSON.parse(fs.readFileSync(file, "utf8"));
  const preset = usesPreset(prompt);
  const ask = chat || (async (messages) => (await import("./simple-draft.mjs")).callGemmaChat(messages, { caller: "english-lesson", timeoutMs: 120000, reasoning: "off", throwOnError: true }));
  let script;
  let facts;
  if (preset) {
    script = { ...base, intro: withoutVoice(base.intro), scenes: base.scenes.map(withoutVoice), outro: { ...withoutVoice(base.outro), credit: "Đối chiếu Oxford Learner's · tham khảo" } };
    facts = PRESET_FACTS;
  } else {
    const { lesson, ipa } = await draftLesson(prompt, { chat: ask, lookup });
    script = buildLesson(lesson, ipa, base);
    facts = [
      `${lesson.ipa.word}: phiên âm ${parseIpa(ipa).ipa} — https://en.wiktionary.org/wiki/${norm(lesson.ipa.word)}`,
      ...[lesson.error1, lesson.error2, lesson.cards].filter((e) => e.wrong).map((e) => `«${clean(e.wrong)}» → «${clean(e.right)}»: do model viết, ${e.style ? "đúng ngữ pháp, chưa hợp hoàn cảnh; " : ""}CHƯA đối chiếu từ điển`),
    ];
  }
  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  writeAtomic(path.join(dir, "data", "facts.md"), `# Facts — ${script.title}\n\n- Đề của người dùng: ${prompt}\n${facts.map((f) => `- ${f}`).join("\n")}\n`);
  writeAtomic(file, `${JSON.stringify(script, null, 2)}\n`);
  return { ok: true, adapted: true, kit: "english-learning", title: script.title, source: preset ? "preset" : "llm" };
}
