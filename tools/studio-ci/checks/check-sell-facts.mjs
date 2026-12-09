#!/usr/bin/env node
// check-sell-facts.mjs — Bộ kiểm của Claude cho hợp đồng dữ liệu video BÁN HÀNG (farm, product-promo).
// DSH KHÔNG được đọc/sửa file này. Task w1–w5 (24/11/2026).
//   node tools/studio-ci/checks/check-sell-facts.mjs [--only=price,facts,budget,block,outline,board,wire,regress]
// Ca thật 15/11: "Nhà tôi bán mật ong rừng Tây Nguyên. Lọ thuỷ tinh 500 ml giá 250 nghìn…" → giá 500, thẻ
// "Chất lượng/Giá bán/Chi tiết", lời bịa + lặp → duyệt nội dung chặn cả v1 lẫn v2.
import { mkdtempSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const TOOLS = path.join(WS, "sokinl-ai/app/tools");
const only = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7);
const want = (g) => !only || only.split(",").includes(g);
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${ok || !d ? "" : " — " + String(d).slice(0, 300)}`);
};
const done = () => {
  console.log(`check-sell-facts: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
  process.exit(fail ? 1 : 0);
};
const J = (x) => JSON.stringify(x);
const safe = (fn) => { try { return fn(); } catch (e) { return { __err: e.message }; } };

let SF = null;
try {
  SF = await import(pathToFileURL(path.join(TOOLS, "sell-facts.mjs")).href + "?t=" + Date.now());
} catch (e) {
  rec("import sokinl-ai/app/tools/sell-facts.mjs", false, e.message);
  done();
}

const HONEY = "Nhà tôi bán mật ong rừng Tây Nguyên. Lọ thuỷ tinh 500 ml giá 250 nghìn. Mật lấy từ tháng 3 đến tháng 5, không pha đường. Giao trong 3 ngày ở TP.HCM. Đặt qua Zalo.";
const HONEY_FACTS = ["Nhà tôi bán mật ong rừng Tây Nguyên", "Lọ thuỷ tinh 500 ml giá 250 nghìn", "Mật lấy từ tháng 3 đến tháng 5", "không pha đường", "Giao trong 3 ngày ở TP.HCM", "Đặt qua Zalo"];
const BASE35 = { sceneCount: 6, wordsTotal: 119, wordsPerScene: [15, 24], secondsPerScene: 5.83, wps: 3.4 };

// ---------- price (w1) ----------
if (want("price")) {
  const cases = [
    ["Lọ thuỷ tinh 500 ml giá 250 nghìn", { price: "250", unit: "K", per: "lọ 500 ml" }],
    [HONEY, { price: "250", unit: "K", per: "lọ 500 ml" }],
    ["Shop tôi có 3 mẫu túi da mới, 199k", { price: "199", unit: "K", per: "túi" }],
    ["Chôm chôm Long Khánh 45k/kg, giao trong ngày", { price: "45", unit: "K", per: "kg" }],
    ["Khô mực 960.000đ/kg", { price: "960000", unit: "đ", per: "kg" }],
    ["Sầu riêng 1,2 triệu một thùng", { price: "1200000", unit: "đ", per: "thùng" }],
    ["Hũ 500g, giá 120.000 đồng", { price: "120000", unit: "đ", per: "hũ 500g" }],
    ["Giá 45000 một ký", { price: "45000", unit: "đ", per: "kg" }],
    ["Bánh tráng 1,5k một bịch", { price: "1500", unit: "đ", per: "sản phẩm" }],
    ["Nhà tôi bán mật ong rừng", null],
    ["Mật lấy từ tháng 3 đến tháng 5", null],
    ["Bán 2000 cây giống bưởi da xanh", null],
    ["", null],
  ];
  for (const [t, exp] of cases) {
    const got = safe(() => SF.parsePrice(t));
    rec(`parsePrice(${J(t.slice(0, 40))}) = ${J(exp)}`, J(got) === J(exp), `nhận ${J(got)}`);
  }
}

// ---------- facts (w2) ----------
if (want("facts")) {
  const cases = [
    [[HONEY], HONEY_FACTS],
    [["Nhà tôi bán mật ong rừng Tây Nguyên, muốn video giới thiệu"], ["Nhà tôi bán mật ong rừng Tây Nguyên"]],
    [["Nhà tôi bán mật ong rừng"], ["Nhà tôi bán mật ong rừng"]],
    [["Làm video quảng cáo giúp tôi"], []],
    [[""], []],
    [["Sầu riêng 1,2 triệu một thùng. Sầu riêng 1,2 triệu một thùng."], ["Sầu riêng 1,2 triệu một thùng"]],
    [["", { name: "Mật ong rừng", price: "250000", currency: "đ", per: "lọ", channel: "Zalo 0933" }], ["Mật ong rừng", "Giá 250000 đ/lọ", "Đặt hàng: Zalo 0933"]],
    [["A b. C d. E f. G h. I k. L m. N o. P q. R s. T u."], ["A b", "C d", "E f", "G h", "I k", "L m", "N o", "P q"]],
  ];
  for (const [args, exp] of cases) {
    const got = safe(() => SF.sellerFacts(...args));
    rec(`sellerFacts(${J(args).slice(0, 70)}) = ${J(exp).slice(0, 80)}`, J(got) === J(exp), `nhận ${J(got)}`);
  }
}

// ---------- budget (w3) ----------
if (want("budget")) {
  const b6 = safe(() => SF.salesBudget(HONEY_FACTS, BASE35));
  rec("salesBudget 6 dữ kiện: 94 từ, 6 cảnh, [12,19], 28 s", b6.wordsTotal === 94 && b6.sceneCount === 6 && J(b6.wordsPerScene) === "[12,19]" && b6.estSeconds === 28 && b6.factCount === 6 && b6.wps === 3.4, J(b6));
  const b1 = safe(() => SF.salesBudget(["Nhà tôi bán mật ong rừng"], BASE35));
  rec("salesBudget 1 dữ kiện: 36 từ, 4 cảnh, [7,11], 11 s", b1.wordsTotal === 36 && b1.sceneCount === 4 && J(b1.wordsPerScene) === "[7,11]" && b1.estSeconds === 11, J(b1));
  const b10 = safe(() => SF.salesBudget(Array.from({ length: 10 }, (_, i) => `dữ kiện số ${i}`), BASE35));
  rec("salesBudget 10 dữ kiện: không vượt ngân sách gốc (119 từ, 6 cảnh)", b10.wordsTotal === 119 && b10.sceneCount === 6, J(b10));
  const b0 = safe(() => SF.salesBudget([], BASE35));
  rec("salesBudget 0 dữ kiện: giữ nguyên base", b0.wordsTotal === 119 && b0.sceneCount === 6 && J(b0.wordsPerScene) === "[15,24]", J(b0));
  const a6 = safe(() => SF.assignFacts(HONEY_FACTS, 6));
  rec("assignFacts 6/6", J(a6) === J([[], [HONEY_FACTS[0]], [HONEY_FACTS[1], HONEY_FACTS[2]], [HONEY_FACTS[3]], [HONEY_FACTS[4], HONEY_FACTS[5]], []]), J(a6));
  const a1 = safe(() => SF.assignFacts(["x y"], 4));
  rec("assignFacts 1/4", J(a1) === J([[], [], ["x y"], []]), J(a1));
}

// ---------- block (w3) ----------
if (want("block")) {
  const b = safe(() => SF.buildSellerFactsBlock(HONEY_FACTS));
  const s = typeof b === "string" ? b : J(b);
  rec("block mở đầu 'SỰ THẬT NGƯỜI BÁN'", /^SỰ THẬT NGƯỜI BÁN/.test(s), s.slice(0, 80));
  rec("block đánh số đủ 6 dữ kiện", HONEY_FACTS.every((f, i) => s.includes(`${i + 1}. ${f}`)), s.slice(0, 400));
  rec("block có luật không lặp + không chê hàng khác + nhãn cấm", /KHÔNG lặp lại/.test(s) && /Không chê hàng người khác/.test(s) && SF.GENERIC_LABELS.every((g) => s.includes(g)), s.slice(-500));
  rec("block không nói 'kể chuyện'", !/kể chuyện/i.test(s));
  rec("block rỗng khi không có dữ kiện", safe(() => SF.buildSellerFactsBlock([])) === "");
}

// ---------- outline (w3) ----------
if (want("outline")) {
  const o = safe(() => SF.salesOutline(HONEY_FACTS, 6));
  rec("outline 6 dòng", Array.isArray(o) && o.length === 6, J(o));
  if (Array.isArray(o) && o.length === 6) {
    rec("outline dòng 1 là hook có dữ kiện 1", /^- Cảnh 1 \(hook\):/.test(o[0]) && o[0].includes(`«${HONEY_FACTS[0]}»`), o[0]);
    rec("outline cảnh 3 nói đúng 2 dữ kiện", o[2].startsWith("- Cảnh 3:") && o[2].includes(`«${HONEY_FACTS[1]}»`) && o[2].includes(`«${HONEY_FACTS[2]}»`) && /không thêm ý mới/.test(o[2]), o[2]);
    rec("outline dòng cuối là CTA", /^- Cảnh 6 \(cuối\): CTA/.test(o[5]), o[5]);
  }
  const o1 = safe(() => SF.salesOutline(["Nhà tôi bán mật ong rừng"], 4));
  rec("outline 1 dữ kiện/4 cảnh: cảnh 2 không có dữ kiện → mời hỏi, KHÔNG nêu đặc điểm mới", Array.isArray(o1) && o1.length === 4 && /KHÔNG nêu đặc điểm mới/.test(o1[1]) && o1[2].includes("«Nhà tôi bán mật ong rừng»"), J(o1));
}

// ---------- board (w4): farmStoryboard ----------
const GEN = new Set((SF.GENERIC_LABELS || []).map((x) => x.toLowerCase()));
const genericHits = (sb) => {
  const hits = [];
  for (const s of sb?.scenes || []) for (const k of ["title", "top", "tag"]) if (typeof s[k] === "string" && GEN.has(s[k].trim().toLowerCase())) hits.push(`${s.id}.${k}=${s[k]}`);
  for (const s of sb?.scenes || []) if (s.card && typeof s.card.label === "string" && GEN.has(s.card.label.trim().toLowerCase())) hits.push(`${s.id}.card.label=${s.card.label}`);
  return hits;
};
let SD = null;
if (want("board") || want("wire")) {
  try {
    SD = await import(pathToFileURL(path.join(TOOLS, "simple-draft.mjs")).href + "?t=" + Date.now());
  } catch (e) {
    rec("import simple-draft.mjs", false, e.message);
  }
}
if (want("board") && SD) {
  const ids = ["s01", "s02", "s03", "s04", "s05", "s06"];
  const ost = ["Mật rừng Tây Nguyên", "Mật rừng nhà làm", "Lọ 500 ml · 250K", "Không pha đường", "Giao 3 ngày TP.HCM", "Đặt qua Zalo"];
  const price = { price: "250", unit: "K", per: "lọ 500 ml" };
  const fbs = [[], [HONEY_FACTS[0]], [HONEY_FACTS[1], HONEY_FACTS[2]], [HONEY_FACTS[3]], [HONEY_FACTS[4], HONEY_FACTS[5]], []];
  const sb = safe(() => SD.farmStoryboard(ids, [], ost, [], "Mật ong rừng Tây Nguyên", price, "", "", [], false, fbs));
  rec("board chạy được (11 tham số, có factsByScene)", Array.isArray(sb?.scenes) && sb.scenes.length === 6, J(sb).slice(0, 200));
  if (Array.isArray(sb?.scenes) && sb.scenes.length === 6) {
    const offers = sb.scenes.filter((s) => s.type === "offer");
    const last = sb.scenes[5];
    rec("board: đúng 1 cảnh offer và nằm CUỐI, giá 250 K / lọ 500 ml", offers.length === 1 && last.type === "offer" && Number(last.price) === 250 && last.unit === "K" && last.per === "lọ 500 ml", J(sb.scenes.map((s) => [s.type, s.price, s.unit, s.per])));
    rec("board: không nhãn chung chung", genericHits(sb).length === 0, genericHits(sb).join(", "));
    rec("board: nhãn trên cảnh 2 = 'MẬT ONG RỪNG TÂY NGUYÊN'", sb.scenes[1].top === "MẬT ONG RỪNG TÂY NGUYÊN", sb.scenes[1].top);
    const tips = sb.scenes.filter((s) => s.type === "tips");
    rec("board: có ≥ 3 cảnh tips ở giữa", tips.length >= 3, J(sb.scenes.map((s) => s.type)));
    const s3 = sb.scenes[2];
    rec("board: cảnh 3 tiêu đề = chữ màn hình cảnh 3, thẻ liệt kê đúng 2 dữ kiện người bán", s3.title === ost[2] && J((s3.card?.items || []).map((x) => x.text)) === J([HONEY_FACTS[1], HONEY_FACTS[2]]), J(s3));
    const s4 = sb.scenes[3];
    rec("board: cảnh 4 thẻ = 'không pha đường'", J((s4.card?.items || []).map((x) => x.text)) === J([HONEY_FACTS[3]]), J(s4));
  }
  const sb2 = safe(() => SD.farmStoryboard(["a1", "a2", "a3", "a4"], [], [], [], "", null, "", "", [], false));
  const txt2 = J(sb2);
  rec("board trống dữ liệu: không chữ khẳng định dự phòng (nguyên chất/chọn lọc/tươi sạch/dễ dàng)", Array.isArray(sb2?.scenes) && !/nguyên chất|chọn lọc|tươi sạch|dễ dàng/i.test(txt2), txt2.slice(0, 300));
  rec("board trống dữ liệu: không nhãn chung chung, cảnh cuối không phải offer (không có giá)", Array.isArray(sb2?.scenes) && genericHits(sb2).length === 0 && sb2.scenes[3].type !== "offer", J(sb2?.scenes?.map((s) => [s.type, s.title])));
  const sb3 = safe(() => SD.farmStoryboard(["a1", "a2", "a3", "a4"], [], ["x", "y", "z", "w"], [], "Mật ong rừng nguyên chất Tây Nguyên Đắk Lắk", null, "", "", [], false));
  const top3 = sb3?.scenes?.[1]?.top || "";
  const full3 = "MẬT ONG RỪNG NGUYÊN CHẤT TÂY NGUYÊN ĐẮK LẮK";
  rec("board: tên dài → nhãn trên ≤ 26 ký tự, cắt đúng ranh giới từ", top3.length > 0 && top3.length <= 26 && (full3 + " ").startsWith(top3 + " "), top3);
  const sb4 = safe(() => SD.farmStoryboard(["a1", "a2", "a3", "a4", "a5"], [], ["Hook", "Tên", "Ý ba", "Ý bốn", "Nhắn đặt hàng"], [], "Chôm chôm", null, "", "", [], false));
  rec("board gọi kiểu cũ (10 tham số) vẫn chạy, tips có thẻ không rỗng", Array.isArray(sb4?.scenes) && sb4.scenes.filter((s) => s.type === "tips").every((s) => (s.card?.items || []).length > 0), J(sb4).slice(0, 300));
}

// ---------- wire (w5): draftProject với LLM giả ----------
function payload(vos, osts, title) {
  return {
    editorial_core: { target_audience: "Người mua mật ong", pain_or_curiosity: "Muốn mua đúng hàng", core_message: title },
    title,
    hook_selection: {
      hook_candidates: [{ angle: "result_or_stat", text: vos[0] }, { angle: "pain_or_mistake", text: vos[0] }, { angle: "curiosity_question", text: vos[0] }],
      selected_hook: vos[0],
      selection_reason: "Cụ thể",
    },
    scenes: vos.map((voiceover, i) => ({ id: `s0${i + 1}`, voiceover, on_screen_text: osts[i] })),
  };
}
async function runDraft(prompt, pl, runtime = 35) {
  const calls = [];
  const fn = async (messages) => { calls.push(messages); return JSON.stringify(pl); };
  const dir = tmpDir("sell-wire-");
  mkdirSync(path.join(dir, "data"), { recursive: true });
  let res = null, err = null;
  const prevW = console.warn, prevL = console.log;
  console.warn = () => {}; console.log = () => {};
  try { res = await SD.draftProject({ dir, kit: "farm", prompt, runtime, llm: fn }); } catch (e) { err = e; }
  console.warn = prevW; console.log = prevL;
  const user = calls.map((m) => (Array.isArray(m) ? m.map((x) => (typeof x?.content === "string" ? x.content : J(x?.content))).join("\n") : J(m))).join("\n=====\n");
  let sb = res?.storyboard || null;
  if (!sb && existsSync(path.join(dir, "data/storyboard.json"))) sb = JSON.parse(readFileSync(path.join(dir, "data/storyboard.json"), "utf8"));
  return { res, err, calls, user, sb };
}
if (want("wire") && SD) {
  const vos = [
    // hook ≤ 14 từ ĐỌC (số đọc thành chữ: "500" = "năm trăm") — trần cứng của simple-draft
    "Mật ong rừng Tây Nguyên, nhà tôi tự bán.",
    "Nhà tôi bán mật ong rừng Tây Nguyên. Bạn muốn hỏi gì thêm thì cứ nhắn cho tôi.",
    "Mỗi lọ thuỷ tinh 500 ml giá 250 nghìn. Mật lấy từ tháng 3 đến tháng 5.",
    "Mật không pha đường. Bạn cần biết thêm điều gì thì nhắn tôi hỏi trước nhé.",
    "Giao trong 3 ngày ở TP.HCM. Đặt qua Zalo là tôi gửi hàng cho bạn.",
    "Bạn đặt qua Zalo nhé, tôi giữ lọ cho bạn và báo ngày giao ngay.",
  ];
  const osts = ["Mật rừng Tây Nguyên", "Nhà tôi tự bán", "Lọ 500 ml · 250K", "Không pha đường", "Giao 3 ngày TP.HCM", "Đặt qua Zalo"];
  const r = await runDraft(HONEY, payload(vos, osts, "Mật ong rừng Tây Nguyên"));
  rec("wire: draftProject farm chạy xong", !r.err && r.calls.length >= 1, r.err?.message);
  rec("wire: prompt có khối SỰ THẬT NGƯỜI BÁN + đủ dữ kiện", /SỰ THẬT NGƯỜI BÁN/.test(r.user) && HONEY_FACTS.every((f) => r.user.includes(f)), r.user.slice(0, 200));
  rec("wire: prompt KHÔNG còn 'lợi ích/đặc điểm bán hàng cụ thể' và 'video kể chuyện/cảm xúc'", !/lợi ích\/đặc điểm bán hàng cụ thể/.test(r.user) && !/video kể chuyện\/cảm xúc/.test(r.user));
  rec("wire: prompt dùng dàn cảnh dữ kiện (Cảnh 3 nói đúng «Lọ thuỷ tinh…»)", r.user.includes("- Cảnh 3: nói đúng «Lọ thuỷ tinh 500 ml giá 250 nghìn»"), (r.user.match(/- Cảnh 3[^\n]*/) || [""])[0]);
  rec("wire: ngân sách co theo dữ kiện ('khoảng 94 từ cho 6 cảnh')", /khoảng 94 từ cho 6 cảnh/.test(r.user), (r.user.match(/khoảng \d+ từ[^\n]*/) || [""])[0]);
  rec("wire: chỉ gọi LLM 1 lần (bản nháp đúng ngân sách, không viết lại)", r.calls.length === 1, `${r.calls.length} lần`);
  const sc = r.sb?.scenes || [];
  const last = sc[sc.length - 1] || {};
  rec("wire: storyboard cảnh cuối là offer 250 K / lọ 500 ml", last.type === "offer" && Number(last.price) === 250 && last.unit === "K" && last.per === "lọ 500 ml", J(sc.map((s) => [s.type, s.price, s.unit, s.per])));
  rec("wire: storyboard không nhãn chung chung", sc.length > 0 && genericHits(r.sb).length === 0, genericHits(r.sb).join(", "));
  rec("wire: thẻ tips mang dữ kiện thật ('không pha đường')", sc.some((s) => (s.card?.items || []).some((x) => x.text === "không pha đường")), J(sc.map((s) => s.card)).slice(0, 300));
  const r1 = await runDraft("Nhà tôi bán mật ong rừng", payload(
    ["Nhà tôi bán mật ong rừng.", "Bạn cần hỏi gì thì nhắn tôi nhé.", "Nhà tôi bán mật ong rừng, nhắn hỏi thêm.", "Nhắn tôi để đặt mật ong rừng nhé."],
    ["Mật ong rừng", "Nhắn hỏi thêm", "Mật ong rừng", "Nhắn đặt hàng"], "Mật ong rừng"));
  rec("wire: 1 dữ kiện → 'khoảng 36 từ cho 4 cảnh'", /khoảng 36 từ cho 4 cảnh/.test(r1.user), (r1.user.match(/khoảng \d+ từ[^\n]*/) || [r1.err?.message || ""])[0]);
}

// ---------- regress: test sẵn có của simple-draft ----------
if (want("regress")) {
  const files = ["simple-draft-board", "simple-draft-comic", "simple-draft-length", "simple-draft-pronounce", "simple-draft-speed"].map((f) => `sokinl-ai/app/tools/${f}.test.mjs`);
  const p = spawnSync("node", ["--test", ...files], { cwd: WS, encoding: "utf8", timeout: 300000 });
  const tail = (p.stdout || "").split("\n").filter((l) => /^# (pass|fail)/.test(l)).join(" ");
  rec("regress: node --test 5 file simple-draft-*.test.mjs", p.status === 0, `${tail} ${(p.stdout || "").split("\n").filter((l) => /^not ok/.test(l)).slice(0, 3).join(" | ")}`);
}
done();
