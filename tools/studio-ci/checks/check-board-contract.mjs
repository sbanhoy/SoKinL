#!/usr/bin/env node
// check-board-contract.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa): hợp đồng dữ liệu kịch bản ↔ khuôn kit
// cho tech và option-compare (Đợt 2C, 14/11/2026).
// Ca thật 14/11: tech ra bảng gần rỗng (tiêu đề "Chi tiết", 1 dòng mỗi khung; bước flow cảnh 2 lấy chữ của cảnh 3);
// option-compare tên phương án là chữ màn hình ("MIỄN PHÍ, DỄ LÀM QUE"), chip nào cũng "ĐÁNG THỬ",
// lời đọc "Ba lựa chọn" mà bảng "4 CÁCH"; tech "1024-QAM" ngắt dòng sau gạch nối.
// Khuôn kit: ~/.claude/skills/agentvid-motion-tech-brief-9x16/references/storyboard-reference.md,
//            ~/.claude/skills/agentvid-motion-option-compare-basic-9x16/references/storyboard-reference.md
//   node tools/studio-ci/checks/check-board-contract.mjs          (không gọi mạng)
//   node tools/studio-ci/checks/check-board-contract.mjs --live   (+ viết kịch bản thật 4 ca)
//   node tools/studio-ci/checks/check-board-contract.mjs --only=prompt,count,tech   (chấm từng phần)
import { spawnSync } from "node:child_process";
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const BC = path.join(WS, "sokinl-ai/app/tools/board-contract.mjs");
const SD = path.join(WS, "sokinl-ai/app/tools/simple-draft.mjs");
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d && !ok ? " — " + String(d).slice(0, 400) : ""}`);
};
const done = () => {
  console.log(`check-board-contract: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
  process.exit(fail ? 1 : 0);
};

let bc;
try {
  bc = await import(pathToFileURL(BC).href);
} catch (e) {
  rec("import sokinl-ai/app/tools/board-contract.mjs", false, e.message);
  done();
}
// --only=prompt,count,tech,oc  → chỉ chấm các phần này (giao việc từng phần); mặc định chấm hết.
const ONLY = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const want = (g) => !ONLY.length || ONLY.includes(g);
const FN = { prompt: "boardPromptSpec", count: "fixCountWords", tech: "normalizeTechBoard", oc: "normalizeOptionCompareBoard" };
for (const [g, fn] of Object.entries(FN)) {
  if (want(g)) rec(`export ${fn}()`, typeof bc[fn] === "function");
}
if (fail) done();

// ---------------------------------------------------------------- tiện ích đo
const N = (s) => String(s ?? "").normalize("NFC").toLowerCase().trim();
const fold = (s) => N(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
const PUNCT = /^[\s"'“”‘’()[\]{}.,;:!?…*]+|[\s"'“”‘’()[\]{}.,;:!?…*]+$/g;
const vis = (s) => String(s ?? "").replace(/[⁠​*]/g, "").trim();
const txt = (t) => (typeof t === "string" ? t : t && typeof t === "object" ? t.vi || t.text || "" : "");

function tokens(text) {
  const out = new Set();
  for (const raw of N(text).split(/\s+/)) {
    const w = raw.replace(PUNCT, "");
    if (!w) continue;
    out.add(w);
    for (const p of w.split(/[-/–]/)) {
      const q = p.replace(PUNCT, "");
      if (q) out.add(q);
    }
    for (const x of w.match(/\d+(?:[.,]\d+)*/g) || []) out.add(x);
  }
  return out;
}
function anchorWord(a) {
  if (typeof a === "number") return null; // giây sau điểm cắt: luôn hợp lệ
  if (a && typeof a === "object" && "word" in a) return N(a.word).replace(/#\d+$/, "").replace(PUNCT, "");
  if (typeof a === "string") return N(a).replace(/#\d+$/, "").replace(PUNCT, "");
  return undefined;
}
// Gom mọi neo của 1 cảnh: khoá at / atB / focus (chuỗi) ở mọi tầng; "at" dạng map {title:"x"} thì lấy từng giá trị.
function collectAnchors(node, out = []) {
  if (Array.isArray(node)) {
    node.forEach((x) => collectAnchors(x, out));
    return out;
  }
  if (!node || typeof node !== "object") return out;
  for (const [k, v] of Object.entries(node)) {
    if (k === "at" || k === "atB" || (k === "focus" && typeof v === "string")) {
      if (v && typeof v === "object" && !Array.isArray(v) && !("word" in v)) Object.values(v).forEach((x) => out.push(x));
      else out.push(v);
    } else collectAnchors(v, out);
  }
  return out;
}
function badAnchors(scene, voice) {
  const tk = tokens(voice);
  return collectAnchors(scene).filter((a) => {
    const w = anchorWord(a);
    return w !== null && (!w || !tk.has(w));
  });
}
const SKIP = new Set(["at", "atB", "type", "id", "tone", "tagTone", "valueTone", "icon", "src", "logo", "side", "focus", "transition", "accent", "word", "dim"]);
function displayStrings(node, out = []) {
  if (Array.isArray(node)) {
    node.forEach((x) => displayStrings(x, out));
    return out;
  }
  if (typeof node === "string") {
    out.push(node);
    return out;
  }
  if (!node || typeof node !== "object") return out;
  for (const [k, v] of Object.entries(node)) if (!SKIP.has(k)) displayStrings(v, out);
  return out;
}
const GENERIC = ["chi tiết", "tổng quan", "nội dung", "giới thiệu", "đặc tính kỹ thuật", "thông tin thêm", "khởi tạo", "xử lý", "tóm tắt nhanh", "một ý cần hiểu", "đáng thử"];
const isGeneric = (s) => {
  const t = N(vis(s)).replace(/[:.!?…]+$/g, "").trim();
  return GENERIC.includes(t) || /^(phần|bước|cách|lựa chọn|ý|option)\s*\d+$/.test(t);
};
const RAW_HYPHEN = /[\p{L}\p{N}]-[\p{L}\p{N}]/u;
const DANGLING = /\s(và|hay|hoặc|nhưng|thì|là|của|cho|với|để|khi|mà|theo|từ|vào|các|những)$/u;
function numSpoken(v, tk) {
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(/\./g, "").replace(",", "."));
  if (!Number.isFinite(n)) return false;
  const forms = new Set([String(n), String(n).replace(".", ","), n.toLocaleString("vi-VN")]);
  return [...forms].some((f) => tk.has(f));
}

const TECH_MID = ["flow", "compare", "bars", "stat", "tree", "stack", "segments", "code"];
function techContent(sc, voice) {
  const tk = tokens(voice);
  switch (sc?.type) {
    case "flow":
      return Array.isArray(sc.steps) && sc.steps.length >= 2 && sc.steps.length <= 6 && sc.steps.every((s) => vis(txt(s.label)).length > 0);
    case "compare":
      return !!(sc.a && sc.b && vis(txt(sc.a.name)) && vis(txt(sc.b.name)) && Array.isArray(sc.rows) && sc.rows.length >= 1);
    case "bars":
      return Array.isArray(sc.bars) && sc.bars.length >= 1 && sc.bars.length <= 4 && sc.bars.every((b) => Array.isArray(b.parts) || numSpoken(b.value, tk));
    case "stat":
      return numSpoken(sc.value, tk);
    case "tree":
      return !!(sc.root && vis(txt(sc.root.text)) && Array.isArray(sc.children) && sc.children.length >= 2 && sc.children.length <= 4);
    case "stack":
      return Array.isArray(sc.rows) && sc.rows.length >= 2;
    case "segments":
      return Array.isArray(sc.parts) && sc.parts.length >= 2;
    case "code":
      return Array.isArray(sc.lines) && sc.lines.length >= 2;
    default:
      return false;
  }
}

function common(label, sc, scenesIn) {
  const all = sc.flatMap((s) => displayStrings(s));
  const gen = all.filter(isGeneric);
  rec(`${label}: không có chữ chung chung`, gen.length === 0, gen.join(" | "));
  const hy = all.filter((s) => RAW_HYPHEN.test(s));
  rec(`${label}: gạch nối không bị ngắt dòng (U+2060 sau "-")`, hy.length === 0, hy.join(" | "));
  const dang = all.filter((s) => DANGLING.test(N(vis(s)).replace(/[.,;:!?…]+$/, "")));
  rec(`${label}: chữ hiển thị không kết thúc bằng hư từ treo ("và", "theo"…)`, dang.length === 0, dang.join(" | "));
  const bad = sc.flatMap((s, i) => badAnchors(s, scenesIn[i]?.voiceover || "").map((a) => `${s.id}:${JSON.stringify(a)}`));
  rec(`${label}: mọi neo "at" là từ có đọc trong chính cảnh đó`, bad.length === 0, bad.join(" | "));
}

function checkTech(label, out, scenesIn, { expectTypes = null, minDistinct = 0 } = {}) {
  const sc = Array.isArray(out?.scenes) ? out.scenes : [];
  rec(`${label}: ${scenesIn.length} cảnh, đúng id và thứ tự`, sc.length === scenesIn.length && sc.every((s, i) => s.id === scenesIn[i].id), sc.map((s) => s.id).join(","));
  if (!sc.length) return;
  rec(`${label}: cảnh đầu "title", cảnh cuối "outro"`, sc[0]?.type === "title" && sc.at(-1)?.type === "outro", sc.map((s) => s.type).join(","));
  rec(`${label}: title có tiêu đề thật`, vis(txt(sc[0]?.title)).length >= 4 && !isGeneric(txt(sc[0]?.title)), txt(sc[0]?.title));
  rec(`${label}: outro có câu hỏi`, vis(txt(sc.at(-1)?.question)).length >= 4, txt(sc.at(-1)?.question));
  for (let i = 1; i < sc.length - 1; i++) {
    const v = scenesIn[i]?.voiceover || "";
    rec(`${label}: ${sc[i].id} loại "${sc[i].type}" hợp lệ + đủ nội dung`, TECH_MID.includes(sc[i].type) && techContent(sc[i], v), String(JSON.stringify(sc[i])).slice(0, 240));
    const leak = displayStrings(sc[i]).filter((s) => scenesIn.some((o, j) => j !== i && N(o.on_screen_text) && N(vis(s)) === N(vis(o.on_screen_text))));
    rec(`${label}: ${sc[i].id} không mượn chữ màn hình của cảnh khác`, leak.length === 0, leak.join(" | "));
    const long = displayStrings(sc[i]).filter((s) => vis(s).length > 40);
    rec(`${label}: ${sc[i].id} chữ trên bảng ≤ 40 ký tự`, long.length === 0, long.join(" | "));
  }
  if (expectTypes) rec(`${label}: giữ đúng loại cảnh hợp lệ LLM đã chọn`, JSON.stringify(sc.map((s) => s.type)) === JSON.stringify(expectTypes), sc.map((s) => s.type).join(","));
  if (minDistinct) {
    const d = new Set(sc.slice(1, -1).map((s) => s.type));
    rec(`${label}: ≥ ${minDistinct} loại cảnh giữa khác nhau`, d.size >= minDistinct, [...d].join(","));
  }
  common(label, sc, scenesIn);
}

function checkOC(label, out, scenesIn, { expectN, hookNoun = null, firstWords = null } = {}) {
  const opts = Array.isArray(out?.options) ? out.options : [];
  const sc = Array.isArray(out?.scenes) ? out.scenes : [];
  rec(`${label}: ${scenesIn.length} cảnh, đúng id và thứ tự`, sc.length === scenesIn.length && sc.every((s, i) => s.id === scenesIn[i].id), sc.map((s) => s.id).join(","));
  rec(`${label}: options = ${expectN}`, opts.length === expectN, JSON.stringify(opts.map((o) => o.name)));
  const optScenes = sc.filter((s) => s.type === "option");
  rec(`${label}: số cảnh option = số options, opt 1..N đúng thứ tự`, optScenes.length === opts.length && optScenes.every((s, i) => s.opt === i + 1), optScenes.map((s) => s.opt).join(","));
  opts.forEach((o, i) => {
    const nm = vis(txt(o.name));
    rec(`${label}: tên option ${i + 1} "${nm}" ≤ 12 ký tự, không dấu phẩy, không chung chung`, nm.length > 0 && nm.length <= 12 && !/[,;:]/.test(nm) && !isGeneric(nm));
    const s = optScenes[i];
    const voice = scenesIn.find((x) => x.id === s?.id)?.voiceover || "";
    const first = fold(nm.split(/\s+/)[0]);
    rec(`${label}: tên option ${i + 1} "${nm}" có trong lời đọc cảnh ${s?.id}`, !!first && fold(voice).split(/[^a-z0-9]+/).includes(first), voice.slice(0, 80));
    if (firstWords?.[i]) rec(`${label}: tên option ${i + 1} bắt đầu bằng "${firstWords[i]}"`, first === fold(firstWords[i]), nm);
  });
  const chipSets = [];
  for (const s of optScenes) {
    const chips = Array.isArray(s.chips) ? s.chips.map((c) => vis(txt(c.text ?? c))) : [];
    chipSets.push(chips.map(N).join("|"));
    rec(`${label}: ${s.id} có 1–3 chip ≤ 19 ký tự, không trùng`, chips.length >= 1 && chips.length <= 3 && chips.every((c) => c.length > 0 && c.length <= 19) && new Set(chips.map(N)).size === chips.length, JSON.stringify(chips));
  }
  if (optScenes.length > 1) rec(`${label}: chip các option không giống hệt nhau`, new Set(chipSets).size === chipSets.length, chipSets.join(" / "));
  const st = sc[0];
  rec(`${label}: cảnh đầu "stack", items = ${expectN}, opt 1..N`, st?.type === "stack" && Array.isArray(st.items) && st.items.length === expectN && st.items.every((it, i) => it.opt === i + 1), String(JSON.stringify(st)).slice(0, 200));
  if (hookNoun) rec(`${label}: stack count.unit khớp danh từ lời đọc ("${hookNoun}")`, N(vis(st?.count?.unit)) === N(hookNoun), st?.count?.unit);
  const last = sc.at(-1);
  if (last?.type === "pick") {
    const rows = Array.isArray(last.rows) ? last.rows : [];
    rec(`${label}: pick có ${expectN} dòng (dòng cuối có thể "?"), mỗi dòng ≤ 28 ký tự`, (rows.length === expectN || rows.length === expectN - 1) && rows.every((r, i) => r.opt === i + 1 && vis(txt(r.text)).length > 0 && vis(txt(r.text)).length <= 28), JSON.stringify(rows));
  } else {
    rec(`${label}: cảnh cuối là "pick" hoặc "outro" có line`, last?.type === "outro" && vis(txt(last.line)).length > 0, JSON.stringify(last));
  }
  common(label, sc, scenesIn);
}

// ---------------------------------------------------------------- 1. boardPromptSpec
if (want("prompt")) {
  const t = String(bc.boardPromptSpec("tech", { sceneCount: 6 }) || "");
  rec("boardPromptSpec tech: nêu đủ loại flow/compare/stat/tree + luật neo \"at\"", ["flow", "compare", "stat", "tree", '"at"'].every((k) => t.includes(k)) && t.length < 4000, `${t.length} ký tự`);
  const o5 = String(bc.boardPromptSpec("option-compare", { sceneCount: 5 }) || "");
  const o6 = String(bc.boardPromptSpec("option-compare", { sceneCount: 6 }) || "");
  rec("boardPromptSpec option-compare: 5 cảnh → đúng 3 lựa chọn, 6 cảnh → 4", /\b3\b/.test(o5) && /\b4\b/.test(o6) && o5.includes("options") && o5.length < 4000);
  rec("boardPromptSpec farm/comic: chuỗi rỗng (không đổi kit khác)", !bc.boardPromptSpec("farm", { sceneCount: 5 }) && !bc.boardPromptSpec("comic", { sceneCount: 5 }));
}

// ---------------------------------------------------------------- 2. fixCountWords
if (want("count")) {
  const cases = [
    ["Bốn cách dựng video cho người mới", 3, "Ba cách dựng video cho người mới"],
    ["Ba lựa chọn để học tiếng Anh", 4, "Bốn lựa chọn để học tiếng Anh"],
    ["Có 3 cách làm", 4, "Có 4 cách làm"],
    ["Ba cách dựng video", 3, "Ba cách dựng video"],
    ["Hai bạn trẻ thử ba ứng dụng", 3, "Hai bạn trẻ thử ba ứng dụng"],
    ["hai công cụ miễn phí", 3, "ba công cụ miễn phí"],
    ["Năm phương án, chọn sai là mất tiền", 4, "Bốn phương án, chọn sai là mất tiền"],
  ];
  for (const [s, n, want] of cases) {
    const got = bc.fixCountWords(s, n);
    rec(`fixCountWords("${s}", ${n})`, got === want, `được "${got}", cần "${want}"`);
  }
}

// ---------------------------------------------------------------- 2b. listedOptions: người dùng đã nêu sẵn các lựa chọn
// Ca thật 14/11 22:00: "CapCut, Premiere hay AI editor cho người mới?" → kit ép 4 cột, LLM bịa thêm "DaVinci".
if (want("listed")) {
  rec("export listedOptions()", typeof bc.listedOptions === "function");
  if (typeof bc.listedOptions === "function") {
    const cases = [
      ["CapCut, Premiere hay AI editor cho người mới?", ["capcut", "premiere", "ai editor"]],
      ["Học tiếng Anh bằng app, trung tâm hay gia sư?", ["app", "trung tâm", "gia sư"]],
      ["Nên mua iPhone, Samsung, Xiaomi hay Oppo", ["iphone", "samsung", "xiaomi", "oppo"]],
      ["Python hay JavaScript cho người mới", ["python", "javascript"]],
      ["Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", []],
      ["Cách học tiếng Anh hiệu quả", []],
      ["So sánh Notion, Obsidian và Google Docs để ghi chú", ["notion", "obsidian", "google docs"]],
    ];
    for (const [p, want] of cases) {
      const got = (bc.listedOptions(p) || []).map((x) => N(x));
      rec(`listedOptions("${p}")`, JSON.stringify(got) === JSON.stringify(want), `được ${JSON.stringify(got)}, cần ${JSON.stringify(want)}`);
    }
  }
}

// ---------------------------------------------------------------- 3. tech: dữ liệu LLM tốt → giữ nguyên ý
const TECH_IN = [
  { id: "s01", voiceover: "Wi-Fi 7 không chỉ nhanh hơn Wi-Fi 6, nó đổi cách chia sóng.", on_screen_text: "Wi-Fi 7 khác gì?" },
  { id: "s02", voiceover: "Wi-Fi 6 dùng kênh 160 MHz, còn Wi-Fi 7 mở rộng lên 320 MHz.", on_screen_text: "Kênh 320 MHz" },
  { id: "s03", voiceover: "Thiết bị gửi dữ liệu trên nhiều băng tần cùng lúc, gọi là MLO.", on_screen_text: "MLO: nhiều băng cùng lúc" },
  { id: "s04", voiceover: "Tốc độ lý thuyết tối đa của Wi-Fi 7 là 46 Gbps.", on_screen_text: "46 Gbps lý thuyết" },
  { id: "s05", voiceover: "Điều chế 4096-QAM nhét nhiều dữ liệu hơn vào mỗi tín hiệu.", on_screen_text: "4096-QAM" },
  { id: "s06", voiceover: "Bạn đang dùng router đời nào? Bình luận cho mình biết.", on_screen_text: "Router nhà bạn đời nào?" },
];
if (want("tech")) {
  const boards = [
    { type: "title", title: "Wi-Fi 7 khác gì Wi-Fi 6?", sub: "Đổi cách chia sóng" },
    { type: "compare", a: { name: "Wi-Fi 6", at: "160" }, b: { name: "Wi-Fi 7", at: "320" }, rows: [{ a: "160 MHz", b: "320 MHz", at: "160", atB: "320" }], winner: { side: "b", text: "kênh rộng gấp đôi", at: "rộng" } },
    { type: "flow", steps: [{ label: "Băng 2,4 GHz", at: "nhiều" }, { label: "Băng 5 GHz", at: "băng" }, { label: "Băng 6 GHz", at: "cùng" }] },
    { type: "stat", label: "Tốc độ tối đa", value: 46, suffix: " Gbps", at: { label: "tốc", value: "46" } },
    { type: "segments", title: "Điều chế 4096-QAM", parts: [{ text: "4096", label: "mức tín hiệu", at: "điều" }, { text: "QAM", at: "nhét" }] },
    { type: "outro", question: "Router nhà bạn đời nào?", cta: "Bình luận cho mình biết" },
  ];
  const out = bc.normalizeTechBoard({ scenes: TECH_IN, boards, title: "Wi-Fi 7 khác Wi-Fi 6 ở đâu", intent: "knowledge" });
  checkTech("tech tốt", out, TECH_IN, { expectTypes: ["title", "compare", "flow", "stat", "segments", "outro"] });
  rec("tech tốt: stat giữ số 46", out?.scenes?.[3]?.value === 46);
  rec("tech tốt: có danh sách repairs", Array.isArray(out?.repairs));
}

// ---------------------------------------------------------------- 4. tech: dữ liệu LLM hỏng → tự vá, không chung chung, không bịa số
if (want("tech")) {
  const boards = [
    null,
    { type: "chart", data: [1, 2] },
    { type: "flow", steps: [{ label: "Chi tiết" }, { label: "Xử lý", at: "không-có" }] },
    { type: "stat", label: "Tốc độ", value: 99, suffix: " Gbps", at: { value: "99" } },
    { type: "segments", title: "Chi tiết", parts: [{ text: "Đặc tính kỹ thuật" }] },
    { type: "outro", question: "", cta: "" },
  ];
  const out = bc.normalizeTechBoard({ scenes: TECH_IN, boards, title: "Wi-Fi 7 khác Wi-Fi 6 ở đâu", intent: "knowledge" });
  checkTech("tech hỏng", out, TECH_IN);
  rec("tech hỏng: không giữ số 99 không có trong lời đọc", !JSON.stringify(out?.scenes?.[3] ?? {}).includes("99"), JSON.stringify(out?.scenes?.[3]));
  rec("tech hỏng: repairs ghi lại các chỗ đã vá (≥ 4)", Array.isArray(out?.repairs) && out.repairs.length >= 4, String(JSON.stringify(out?.repairs)).slice(0, 200));
  const none = bc.normalizeTechBoard({ scenes: TECH_IN, boards: [], title: "Wi-Fi 7 khác Wi-Fi 6 ở đâu", intent: "knowledge" });
  checkTech("tech không có board (đường dự phòng)", none, TECH_IN);
}

// ---------------------------------------------------------------- 4b. số trên màn hình đúng như lời đọc
// Dựng thật 14/11 22:11: lời "2,4 lần" → màn hình "2lần" (thiếu dec + thiếu dấu cách); lời "9,6 Gbps" → thanh "10 Gbps".
if (want("num")) {
  const IN = [
    { id: "s01", voiceover: "Wi-Fi 7 khác Wi-Fi 6 thế nào?", on_screen_text: "Wi-Fi 7 vs Wi-Fi 6" },
    { id: "s02", voiceover: "Wi-Fi 7 nhanh hơn 2,4 lần.", on_screen_text: "Nhanh hơn" },
    { id: "s03", voiceover: "Lý thuyết 46 Gbps so với 9,6 Gbps của Wi-Fi 6.", on_screen_text: "46 vs 9,6 Gbps" },
    { id: "s04", voiceover: "Thêm khoảng 20% dữ liệu mỗi ký hiệu.", on_screen_text: "Thêm 20%" },
    { id: "s05", voiceover: "Bạn dùng Wi-Fi mấy?", on_screen_text: "Bạn dùng Wi-Fi mấy?" },
  ];
  const boards = [
    { type: "title", title: "Wi-Fi 7 vs Wi-Fi 6" },
    { type: "stat", label: "Nhanh hơn", value: 2.4, suffix: "lần", at: "2,4" },
    { type: "bars", bars: [{ label: "Wi-Fi 7", value: 46, unit: "Gbps", at: "46" }, { label: "Wi-Fi 6", value: 9.6, unit: "Gbps", at: "9,6" }] },
    { type: "stat", label: "Dữ liệu mỗi ký hiệu", value: 20, suffix: "%", at: "20%" },
    { type: "outro", question: "Bạn dùng Wi-Fi mấy?", cta: "Bình luận nhé" },
  ];
  const out = bc.normalizeTechBoard({ scenes: IN, boards, title: "Wi-Fi 7", intent: "knowledge" });
  const sc = out?.scenes || [];
  const st = sc[1] || {};
  rec("số: stat 2,4 giữ 1 chữ số thập phân (dec ≥ 1)", st.type === "stat" && st.value === 2.4 && Number(st.dec) >= 1, String(JSON.stringify(st)));
  rec("số: đơn vị chữ có dấu cách trước (\" lần\")", typeof st.suffix === "string" && /^\s\S/.test(st.suffix), String(JSON.stringify(st.suffix)));
  const bars = sc[2]?.bars || [];
  rec("số: thanh 9,6 có dec ≥ 1, thanh 46 dec 0 hoặc không ghi", bars.length === 2 && Number(bars[1].dec) >= 1 && !(Number(bars[0].dec) > 0), String(JSON.stringify(bars)));
  const pct = sc[3] || {};
  rec("số: \"%\" dính liền số, không thêm dấu cách", pct.suffix === "%" && !(Number(pct.dec) > 0), String(JSON.stringify(pct)));
  common("số", sc, IN);
}

// ---------------------------------------------------------------- 4c. header: cảnh giữa tech có tiêu đề phụ (lớp thứ 2 của khung)
// Khuôn kit: "a frame always carries a second and third layer: header + diagram + chips / note / source".
// LLM thường không viết header → lấy chữ màn hình của CHÍNH cảnh đó (đã là cụm từ khoá 3–6 từ).
if (want("header")) {
  const IN = [
    { id: "s01", voiceover: "Wi-Fi 7 khác Wi-Fi 6 thế nào?", on_screen_text: "Wi-Fi 7 vs Wi-Fi 6" },
    { id: "s02", voiceover: "Wi-Fi 6 dùng kênh 160 MHz, còn Wi-Fi 7 lên 320 MHz.", on_screen_text: "Độ rộng kênh" },
    { id: "s03", voiceover: "Tốc độ lý thuyết của Wi-Fi 7 là 46 Gbps.", on_screen_text: "Chi tiết" },
    { id: "s04", voiceover: "Một băng nghẽn thì băng kia gánh, không rơi kết nối.", on_screen_text: "Băng kia gánh" },
    { id: "s05", voiceover: "MLO gộp nhiều băng tần cùng lúc.", on_screen_text: "MLO là gì" },
    { id: "s06", voiceover: "Bạn dùng Wi-Fi mấy?", on_screen_text: "Bạn dùng Wi-Fi mấy?" },
  ];
  const boards = [
    { type: "title", title: "Wi-Fi 7 vs Wi-Fi 6" },
    { type: "compare", a: { name: "Wi-Fi 6" }, b: { name: "Wi-Fi 7" }, rows: [{ a: "160 MHz", b: "320 MHz", at: "160" }] },
    { type: "stat", label: "Tốc độ tối đa", value: 46, suffix: " Gbps", at: { value: "46" } },
    { type: "flow", steps: [{ label: "Một băng nghẽn", at: "một" }, { label: "Băng kia gánh", at: "băng" }, { label: "Không rơi kết nối", at: "không" }] },
    { type: "tree", header: { text: "Gộp băng tần" }, root: { text: "MLO" }, children: [{ title: "Băng 5 GHz", at: "gộp" }, { title: "Băng 6 GHz", at: "băng" }] },
    { type: "outro", question: "Bạn dùng Wi-Fi mấy?", cta: "Bình luận nhé" },
  ];
  const out = bc.normalizeTechBoard({ scenes: IN, boards, title: "Wi-Fi 7", intent: "knowledge" });
  const sc = out?.scenes || [];
  const h = (i) => vis(txt(sc[i]?.header?.text ?? sc[i]?.header));
  rec("header: cảnh giữa có chữ màn hình cụ thể → header = chữ màn hình", N(h(1)) === N("Độ rộng kênh"), String(JSON.stringify(sc[1]?.header)));
  rec("header: chữ màn hình chung chung → không gắn header", !sc[2]?.header, String(JSON.stringify(sc[2]?.header)));
  rec("header: chữ màn hình trùng 1 mục trên bảng → không gắn (khỏi lặp)", !sc[3]?.header, String(JSON.stringify(sc[3]?.header)));
  rec("header: board đã có header → giữ header của board", N(h(4)) === N("Gộp băng tần"), String(JSON.stringify(sc[4]?.header)));
  rec("header: cảnh đầu (title) và cảnh cuối (outro) không gắn header", !sc[0]?.header && !sc.at(-1)?.header);
  common("header", sc, IN);
  // Chữ trên bảng đã chèn U+2060 sau "-" ("Wi-⁠Fi 7") vẫn phải nhận ra trùng với chữ màn hình "Wi-Fi 7".
  const IN2 = [
    { id: "a1", voiceover: "So hai chuẩn Wi-Fi.", on_screen_text: "Hai chuẩn" },
    { id: "a2", voiceover: "Wi-Fi 7 mở kênh 320 MHz.", on_screen_text: "Wi-Fi 7" },
    { id: "a3", voiceover: "Bạn chọn chuẩn nào?", on_screen_text: "Bạn chọn chuẩn nào?" },
  ];
  const B2 = [null, { type: "compare", a: { name: "Wi-Fi 7" }, b: { name: "Wi-Fi 6" }, rows: [{ a: "320 MHz", b: "160 MHz", at: "320" }] }, null];
  const o2 = bc.normalizeTechBoard({ scenes: IN2, boards: B2, title: "Hai chuẩn", intent: "knowledge" });
  rec("header: chữ màn hình trùng chữ bảng có U+2060 (\"Wi-Fi 7\") → không gắn", !o2?.scenes?.[1]?.header, String(JSON.stringify(o2?.scenes?.[1]?.header)));
}

// ---------------------------------------------------------------- 5. option-compare: dữ liệu tốt
const OC_IN = [
  { id: "s01", voiceover: "Ba lựa chọn dựng video cho người mới: CapCut, Premiere và AI editor.", on_screen_text: "Chọn công cụ dựng" },
  { id: "s02", voiceover: "CapCut miễn phí, dễ làm quen, có sẵn mẫu chữ và nhạc.", on_screen_text: "CapCut: dễ làm quen" },
  { id: "s03", voiceover: "Premiere mạnh và chuyên nghiệp, nhưng phải học lâu và trả phí tháng.", on_screen_text: "Premiere: chuyên nghiệp" },
  { id: "s04", voiceover: "AI editor tự cắt ghép theo lời, hợp khi cần làm nhanh nhiều video.", on_screen_text: "AI editor: làm nhanh" },
  { id: "s05", voiceover: "Mới bắt đầu thì chọn CapCut, cần nghề thì học Premiere.", on_screen_text: "Chọn theo mục tiêu" },
];
if (want("oc")) {
  const options = [{ name: "CapCut", icon: "smartphone" }, { name: "Premiere", icon: "layers" }, { name: "AI editor", icon: "cpu" }];
  const boards = [
    { type: "stack", unit: "lựa chọn", alert: { text: "DỄ CHỌN NHẦM", at: "mới" } },
    { type: "option", chips: [{ text: "Miễn phí", at: "miễn" }, { text: "Có sẵn mẫu", at: "mẫu" }] },
    { type: "option", chips: [{ text: "Chuyên nghiệp", at: "chuyên" }, { text: "Trả phí tháng", at: "trả" }] },
    { type: "option", chips: [{ text: "Tự cắt ghép", at: "cắt" }, { text: "Làm nhanh", at: "nhanh" }] },
    { type: "pick", title: { text: "Chọn nhanh", at: "chọn" }, rows: [{ opt: 1, text: "Mới bắt đầu", at: "mới" }, { opt: 2, text: "Cần làm nghề", at: "nghề" }, { opt: 3, text: "Cần nhiều video" }] },
  ];
  const out = bc.normalizeOptionCompareBoard({ scenes: OC_IN, boards, options, title: "CapCut, Premiere hay AI editor", intent: "comparison" });
  checkOC("oc tốt", out, OC_IN, { expectN: 3, hookNoun: "lựa chọn", firstWords: ["capcut", "premiere", "ai"] });
  const chips = (out?.scenes || []).filter((s) => s.type === "option").map((s) => (s.chips || []).map((c) => N(vis(c.text))).join("|"));
  rec("oc tốt: giữ chip LLM viết", chips[0] === "miễn phí|có sẵn mẫu" && chips[2] === "tự cắt ghép|làm nhanh", JSON.stringify(chips));
  rec("oc tốt: icon nằm trong bộ icon kit", (out?.options || []).every((o) => typeof o.icon === "string" && o.icon.length > 0));
}

// ---------------------------------------------------------------- 5b. pick: dòng "khi nào chọn" không được lặp tên lựa chọn
// Dựng thật 14/11 22:49: cảnh CHỌN NHANH hiện "PYTHON → PYTHON", "JAVA → JAVA".
if (want("pick")) {
  const IN = [
    { id: "s01", voiceover: "Ba lựa chọn: Python, JavaScript, Java.", on_screen_text: "Học ngôn ngữ nào" },
    { id: "s02", voiceover: "Python đọc gần như tiếng Anh, mạnh về dữ liệu.", on_screen_text: "Python" },
    { id: "s03", voiceover: "JavaScript chạy ngay trên trình duyệt, làm web nhanh.", on_screen_text: "JavaScript" },
    { id: "s04", voiceover: "Java dùng nhiều ở hệ thống ngân hàng lớn.", on_screen_text: "Java" },
    { id: "s05", voiceover: "Chưa rõ hướng thì chọn Python, muốn web thì JavaScript, hệ thống lớn thì Java.", on_screen_text: "Chọn nhanh" },
  ];
  const options = [{ name: "Python" }, { name: "JavaScript" }, { name: "Java" }];
  const boards = [
    { type: "stack", unit: "lựa chọn" },
    { type: "option", chips: [{ text: "Gần tiếng Anh" }] },
    { type: "option", chips: [{ text: "Chạy trên trình duyệt" }] },
    { type: "option", chips: [{ text: "Ngân hàng, hệ thống lớn" }] },
    { type: "pick", title: { text: "CHỌN NHANH" }, rows: [{ opt: 1, text: "PYTHON", at: "python" }, { opt: 2, text: "JavaScript", at: "web" }, { opt: 3, text: "Hệ thống lớn", at: "hệ" }] },
  ];
  const out = bc.normalizeOptionCompareBoard({ scenes: IN, boards, options, title: "Học ngôn ngữ nào", intent: "comparison" });
  const rows = out?.scenes?.at(-1)?.rows || [];
  const same = rows.filter((r) => fold(vis(txt(r.text))) === fold(vis(txt((out.options || [])[r.opt - 1]?.name))));
  rec("pick: không dòng nào lặp đúng tên lựa chọn", rows.length >= 2 && same.length === 0, String(JSON.stringify(rows)));
  rec("pick: giữ dòng LLM đã đúng (\"Hệ thống lớn\")", fold(vis(txt(rows[2]?.text))) === fold("Hệ thống lớn"), String(JSON.stringify(rows[2])));
  common("pick", out?.scenes || [], IN);
}

// ---------------------------------------------------------------- 6. option-compare: dữ liệu hỏng (đúng lỗi ca thật 14/11)
if (want("oc")) {
  const IN = OC_IN.map((s, i) => (i === 0 ? { ...s, voiceover: "Bốn cách dựng video cho người mới: CapCut, Premiere và AI editor." } : s));
  const options = [{ name: "MIỄN PHÍ, DỄ LÀM QUEN" }, { name: "" }, { name: "AI editor" }, { name: "Thêm" }];
  const boards = [
    null,
    { type: "option", chips: [] },
    null,
    { type: "option", chips: [{ text: "ĐÁNG THỬ" }, { text: "ĐÁNG THỬ" }, { text: "Làm nhanh", at: "nhanh" }, { text: "Tự cắt ghép theo lời nói của bạn", at: "cắt" }] },
    null,
  ];
  const out = bc.normalizeOptionCompareBoard({ scenes: IN, boards, options, title: "CapCut, Premiere hay AI editor", intent: "comparison" });
  checkOC("oc hỏng", out, IN, { expectN: 3, hookNoun: "cách", firstWords: ["capcut", "premiere", "ai"] });
  const ok = bc.normalizeOptionCompareBoard({ scenes: OC_IN, boards: [], options: [], title: "", intent: "knowledge" });
  checkOC("oc không có board, intent knowledge (đường dự phòng)", ok, OC_IN, { expectN: 3, firstWords: ["capcut", "premiere", "ai"] });
}

// ---------------------------------------------------------------- 7. --live: viết kịch bản thật
const sceneText = (sc) => (Array.isArray(sc.lines) && sc.lines.length ? sc.lines.map((l) => l.text || "").join(" ") : sc.voiceover || "");
if (process.argv.includes("--live") && !ONLY.length) {
  const { validateDraft } = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/tools/draft-validate.mjs")).href);
  const runs = [
    { kit: "tech", prompt: "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu" },
    { kit: "tech", prompt: "Vì sao pin điện thoại bị chai sau vài năm" },
    { kit: "option-compare", prompt: "CapCut, Premiere hay AI editor cho người mới?", listed: ["capcut", "premiere", "ai"] },
    { kit: "option-compare", prompt: "Học tiếng Anh bằng app, trung tâm hay gia sư?", listed: ["app", "trung", "gia"] },
  ];
  for (const r of runs) {
    const dir = tmpDir(`board-${r.kit}-`);
    mkdirSync(path.join(dir, "data"));
    const t0 = Date.now();
    const p = spawnSync(process.execPath, [SD, "--project", dir, "--kit", r.kit, "--prompt", r.prompt, "--runtime", "45"], { encoding: "utf8", timeout: 360000, env: { ...process.env, LLM_USAGE_LOG: path.join(dir, "u.jsonl") } });
    let script = {};
    let sb = {};
    let calls = 0;
    try {
      script = JSON.parse(readFileSync(path.join(dir, "data/script.json"), "utf8"));
      sb = JSON.parse(readFileSync(path.join(dir, "data/storyboard.json"), "utf8"));
    } catch {}
    try {
      calls = readFileSync(path.join(dir, "u.jsonl"), "utf8").split("\n").filter(Boolean).length;
    } catch {}
    const label = `THẬT ${r.kit} "${r.prompt.slice(0, 26)}"`;
    const engine = (String(p.stdout).match(/engine: ([^·\n]+)/) || [])[1]?.trim() || "";
    const v = validateDraft(r.kit, script, sb);
    rec(`${label}: viết xong bằng LLM, ≤ 2 lần gọi, schema ok`, p.status === 0 && !/fallback/.test(engine) && calls >= 1 && calls <= 2 && v.ok, `exit ${p.status} engine=${engine} calls=${calls} schema=${v.ok ? "ok" : v.errors.join(";")} ${Math.round((Date.now() - t0) / 1000)}s ${String(p.stderr).slice(-200)}`);
    const scenesIn = (script.scenes || []).map((sc) => ({ id: sc.id, voiceover: sceneText(sc), on_screen_text: sc.on_screen_text || "" }));
    if (!scenesIn.length) continue;
    if (r.kit === "tech") {
      checkTech(label, sb, scenesIn, { minDistinct: 2 });
    } else {
      const n = scenesIn.length - 2;
      const hook = N(scenesIn[0].voiceover);
      const noun = /lựa chọn/.test(hook) ? "lựa chọn" : /(^|\s)cách(\s|$|[,.])/.test(hook) ? "cách" : null;
      checkOC(label, sb, scenesIn, { expectN: n, hookNoun: noun, firstWords: r.listed || null });
      if (r.listed) rec(`${label}: đúng ${r.listed.length} lựa chọn người dùng nêu, không bịa thêm`, n === r.listed.length && (sb.options || []).length === r.listed.length, (sb.options || []).map((o) => o.name).join("/"));
      const m = hook.match(/(^|\s)(hai|ba|bốn|năm|\d+)\s+(cách|lựa chọn|phương án|công cụ|ứng dụng|app|loại|kiểu|lối)/);
      const val = m ? ({ hai: 2, ba: 3, bốn: 4, năm: 5 }[m[2]] ?? Number(m[2])) : null;
      rec(`${label}: số lựa chọn trong lời hook = số cột (${n})`, val === null || val === n, `hook: "${scenesIn[0].voiceover}"`);
    }
    console.log(`      ${label}: ${(sb.scenes || []).map((s) => s.type).join(" → ")}${sb.options ? " · options " + sb.options.map((o) => o.name).join("/") : ""}`);
  }
}
done();
