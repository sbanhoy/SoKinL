#!/usr/bin/env node
// check-board-fill.mjs — bộ kiểm của Claude cho "điền lại bảng hình" (K1). DSH KHÔNG đọc/sửa.
//   node tools/studio-ci/checks/check-board-fill.mjs [--only=slots,apply,check,msg,project,wire]
import { mkdirSync, readFileSync, writeFileSync, existsSync, cpSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";
const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const TOOLS = path.join(WS, "sokinl-ai/app/tools");
const only = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7);
const want = (g) => !only || only.split(",").includes(g);
let fail = 0;
const rec = (n, ok, d = "") => { if (!ok) fail++; console.log(`${ok ? "PASS" : "FAIL"}  ${n}${ok || !d ? "" : " — " + String(d).slice(0, 300)}`); };
const J = (x) => JSON.stringify(x);
const safe = (fn) => { try { return fn(); } catch (e) { return { __err: e.message }; } };
const done = () => { console.log(`check-board-fill: ${fail ? "FAIL" : "PASS"} (${fail} loi)`); process.exit(fail ? 1 : 0); };
let B, S;
try {
  B = await import(pathToFileURL(path.join(TOOLS, "board-fill.mjs")).href);
  S = await import(pathToFileURL(path.join(TOOLS, "board-specs.mjs")).href);
} catch (e) { rec("import", false, e.message); done(); }
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const sample = (k) => ({ board: read(path.join(WS, `kits/kit-${k}/data/storyboard.json`)), script: read(path.join(WS, `kits/kit-${k}/data/script.json`)) });
const slotsFor = (k) => { const { board, script } = sample(k); return B.slotsOf(S.BOARD_SPECS[k], board, script); };
// Câu trả lời giả: mỗi ô một chữ khác mẫu, đúng giới hạn, không số.
const VN = ["xanh", "trời", "biển", "núi", "sông", "lúa", "gió", "mây", "nắng", "đồng", "hoa", "cỏ", "rừng", "suối", "đá"];
const fakeText = (s, i) => {
  if (s.kind === "voice") return Array.from({ length: Math.min(5, s.maxWords) }, (_, j) => VN[(i * 7 + j * 3 + Math.floor(i / 15) * (j + 1)) % VN.length]).join(" ") + ` ${VN[i % 15]}${VN[Math.floor(i / 15) % 15]}`;
  return (VN[i % VN.length] + " " + VN[(i + 4) % VN.length]).slice(0, Math.min(s.maxChars, 8)).trim();
};
const fakeAnswer = (slots) => ({ title: "Đồng lúa mùa gió", slots: Object.fromEntries(slots.map((s, i) => [s.id, fakeText(s, i)])) });

if (want("slots")) {
  const h = safe(() => slotsFor("hiring"));
  const ids = Array.isArray(h) ? h.map((s) => s.id) : [];
  rec("slots hiring: đủ ô chữ + voice, bỏ kicker tĩnh", ids.includes("s01-hook.title") && ids.includes("s02-viec.points.0") && ids.includes("s05-cachnop.highlight") && ids.includes("s01-hook.voice.1") && !ids.some((x) => /s0[1-5].*kicker/.test(x)) && ids.includes("s06-chot.kicker"), J(ids));
  rec("slots hiring: không lấy id/type/layout", !ids.some((x) => /\.(id|type|layout)$/.test(x)), J(ids));
  const bd = Array.isArray(h) ? h.find((s) => s.id === "s01-hook.badge") : null;
  rec("slots: badge optional, path đúng, không okSame", bd && bd.optional === true && J(bd.path) === J(["scenes", 0, "badge"]) && bd.okSame === false && bd.where === "board" && bd.kind === "display", J(bd));
  const pt = Array.isArray(h) ? h.find((s) => s.id === "s02-viec.points.2") : null;
  rec("slots: points optional + key + path", pt && pt.optional && pt.key === "points" && J(pt.path) === J(["scenes", 1, "points", 2]), J(pt));
  const v = Array.isArray(h) ? h.find((s) => s.id === "s01-hook.voice.0") : null;
  rec("slots: voice maxWords = từ mẫu + 3", v && v.where === "script" && v.maxWords === B.words(v.sample) + 3 && J(v.path) === J(["scenes", 0, "lines", 0, "text"]), J(v));
  const t = Array.isArray(h) ? h.find((s) => s.id === "s06-chot.title") : null; // "TRONG 3 NGÀY" 12 ký tự; max title = "THỦ KHO XƯỞNG CÀ PHÊ"=20
  rec("slots: maxChars tiêu đề = min(maxKey, ceil(1.6n)+6)", t && t.maxChars === Math.min(20, Math.ceil(12 * 1.6) + 6), J(t));
  rec("slots: thứ tự cảnh: chữ rồi voice cùng cảnh", ids.indexOf("s01-hook.voice.0") > ids.indexOf("s01-hook.title") && ids.indexOf("s01-hook.voice.0") < ids.indexOf("s02-viec.title"), J(ids));
  const sd = safe(() => slotsFor("system-decode"));
  const sid = Array.isArray(sd) ? sd.map((s) => s.id) : [];
  rec("slots system-decode: 5 trạm × (label, sub), không lấy n/scene", sid.filter((x) => /^stations\.\d\.(label|sub)$/.test(x)).length === 10 && !sid.some((x) => /stations\.\d\.(n|scene)/.test(x)), J(sid.slice(0, 12)));
  const mb = safe(() => slotsFor("myth-busting")); const mid = Array.isArray(mb) ? mb.map((s) => s.id) : [];
  rec("slots myth-busting: rumor.text có; rumor.label, stamp không; evidence có", mid.includes("s02-rumor.rumor.text") && !mid.some((x) => /stamp|rumor\.label/.test(x)) && mid.includes("s03-nhiet.evidence.value") && mid.includes("s03-nhiet.evidence.unit"), J(mid));
  const wb = safe(() => slotsFor("whiteboard-draw")); const dl = Array.isArray(wb) ? wb.find((s) => s.id === "s02-thieu-mot-phan.draw.4.text") : null;
  rec("slots whiteboard: chữ rời max(7, n+1), nhãn ô max(8, n+2)", dl && dl.maxChars === 7 && wb.find((s) => s.id === "s01-ba-phan.draw.0.label")?.maxChars === 13 && dl.sample === "LỖ", J(dl));
  const al = safe(() => slotsFor("animated-lecture"));
  rec("slots animated-lecture: ≥ 100 ô, có meta.headline", Array.isArray(al) && al.length >= 100 && al.some((s) => s.id === "meta.headline"), al?.length ?? J(al));
  const { board, script } = sample("hiring"); const before = J([board, script]); safe(() => B.slotsOf(S.BOARD_SPECS.hiring, board, script));
  rec("slots: không sửa đầu vào", before === J([board, script]));
  for (const k of S.FILL_KITS) { const s = safe(() => slotsFor(k)); rec(`slots ${k}: id không trùng, mọi ô có sample`, Array.isArray(s) && new Set(s.map((x) => x.id)).size === s.length && s.every((x) => x.sample), s?.__err || ""); }
}

if (want("apply")) {
  for (const k of S.FILL_KITS) {
    const { board, script } = sample(k); const before = J([board, script]);
    const r = safe(() => { const s = B.slotsOf(S.BOARD_SPECS[k], board, script); return { s, out: B.applyFill(s, board, script, fakeAnswer(s)) }; });
    const okShape = r?.out?.storyboard?.scenes?.length === board.scenes.length && r?.out?.script?.scenes?.every((sc, i) => sc.lines.length === script.scenes[i].lines.length);
    rec(`apply ${k}: giữ số cảnh + số câu mỗi cảnh, mẫu không đổi`, okShape && before === J([board, script]), r?.__err || "");
    if (!okShape) continue;
    const left = B.slotsOf(S.BOARD_SPECS[k], r.out.storyboard, r.out.script).filter((x) => { const o = r.s.find((y) => y.id === x.id); return o && B.words(o.sample) >= 3 && B.normText(x.sample) === B.normText(o.sample); });
    rec(`apply ${k}: không còn chữ mẫu ≥ 3 từ`, left.length === 0, J(left.map((x) => x.id)));
    const up = r.s.find((x) => x.key === "title" && /\p{L}/u.test(x.sample) && x.sample === x.sample.toUpperCase());
    if (up) { const val = up.path.reduce((o, p) => o[p], r.out.storyboard); rec(`apply ${k}: mẫu hoa → hoa`, val === val.toUpperCase(), val); }
    if (board.meta) rec(`apply ${k}: meta chuỗi không còn mẫu`, Object.entries(r.out.storyboard.meta).every(([kk, vv]) => typeof vv !== "string" || kk === "headline" || vv === "Đồng lúa mùa gió"), J(r.out.storyboard.meta));
    const dr = board.scenes.findIndex((x) => Array.isArray(x.draw));
    if (dr >= 0) rec(`apply ${k}: hình + mốc giờ giữ nguyên`, J(board.scenes[dr].draw.map((d) => [d.kind, d.x, d.when])) === J(r.out.storyboard.scenes[dr].draw.map((d) => [d.kind, d.x, d.when])));
  }
  const { board, script } = sample("hiring"); const s = safe(() => B.slotsOf(S.BOARD_SPECS.hiring, board, script));
  if (Array.isArray(s)) {
    const a = fakeAnswer(s); a.slots["s01-hook.badge"] = ""; a.slots["s02-viec.points.1"] = ""; delete a.slots["s05-cachnop.highlight"]; a.slots["s01-hook.voice.0"] = "Lương 12 triệu  một tháng."; a.slots["s05-cachnop.points.0"] = ""; a.slots["s05-cachnop.points.1"] = "";
    const o = safe(() => B.applyFill(s, board, script, a));
    rec("apply: ô trống bị xoá khoá", o?.storyboard && !("badge" in o.storyboard.scenes[0]) && !("highlight" in o.storyboard.scenes[4]), J(o?.storyboard?.scenes?.[0]));
    rec("apply: points bỏ đúng phần tử", o?.storyboard && o.storyboard.scenes[1].points.length === 2 && o.storyboard.scenes[1].points[1] === a.slots["s02-viec.points.2"], J(o?.storyboard?.scenes?.[1]));
    rec("apply: points rỗng hết → xoá khoá", o?.storyboard && !("points" in o.storyboard.scenes[4]), J(o?.storyboard?.scenes?.[4]));
    const l = o?.script?.scenes?.[0]?.lines?.[0];
    rec("apply: voice gọn khoảng trắng + say đọc số bằng chữ", l?.text === "Lương 12 triệu một tháng." && /mười hai/.test(l?.say || ""), J(l));
    rec("apply: voiceover = text = nối câu; on_screen_text = title cảnh", o?.script && o.script.scenes[0].voiceover === o.script.scenes[0].lines.map((x) => x.text).join(" ") && o.script.scenes[0].text === o.script.scenes[0].voiceover && o.script.scenes[0].on_screen_text === o.storyboard.scenes[0].title, J(o?.script?.scenes?.[0]));
    rec("apply: title", o?.script?.title === "Đồng lúa mùa gió" && o?.storyboard?.title === "Đồng lúa mùa gió");
  }
}

if (want("check")) {
  const spec = S.BOARD_SPECS.hiring; const s = safe(() => slotsFor("hiring"));
  if (Array.isArray(s)) {
    const run = (mut, extra = {}) => { const a = fakeAnswer(s); mut(a); return safe(() => B.checkFill({ spec, slots: s, answer: a, sourceText: "Tuyển đầu bếp lương 15 triệu", ...extra })); };
    const has = (r, id, re) => Array.isArray(r) && r.some((e) => e.startsWith(id + ": ") && re.test(e));
    rec("check: bản giả sạch → []", J(run(() => {})) === "[]", J(run(() => {})));
    rec("check: sai khuôn", J(safe(() => B.checkFill({ spec, slots: s, answer: null }))) === J(["title: câu trả lời sai khuôn JSON"]));
    rec("check: thiếu title / title dài", has(run((a) => { a.title = ""; }), "title", /thiếu/) && has(run((a) => { a.title = "x".repeat(61); }), "title", /dài 61/));
    rec("check: ô bắt buộc thiếu; ô optional trống thì được", has(run((a) => { delete a.slots["s02-viec.title"]; }), "s02-viec.title", /thiếu chữ/) && J(run((a) => { a.slots["s01-hook.badge"] = ""; })) === "[]");
    rec("check: hình quá dài", has(run((a) => { a.slots["s06-chot.title"] = "x".repeat(30); }), "s06-chot.title", /dài 30 ký tự, tối đa 20/));
    rec("check: hình quá trong 15% thì được", J(run((a) => { a.slots["s06-chot.title"] = "y".repeat(23); })) === "[]");
    rec("check: lời đọc quá dài", has(run((a) => { a.slots["s06-chot.voice.0"] = Array(20).fill("gió").join(" "); }), "s06-chot.voice.0", /20 từ/));
    rec("check: chép mẫu", has(run((a) => { a.slots["s03-yeucau.points.1"] = "đọc được phiếu, và số lô!"; }), "s03-yeucau.points.1", /video mẫu/) && has(run((a) => { a.slots["s03-yeucau.points.1"] = "đọc được phiếu và số lô."; }), "s03-yeucau.points.1", /video mẫu/));
    rec("check: okSame được trùng", J(run((a) => { a.slots["s02-viec.title"] = "MỖI NGÀY LÀM GÌ"; })) === "[]");
    rec("check: lặp câu đọc", has(run((a) => { a.slots["s06-chot.voice.0"] = "gió mây nắng đồng"; a.slots["s06-chot.voice.1"] = "Gió mây nắng, đồng."; }), "s06-chot.voice.1", /lặp lại câu của s06-chot\.voice\.0/));
    rec("check: số bịa bị bắt, số trong đề được", has(run((a) => { a.slots["s01-hook.voice.0"] = "Lương 20 triệu mỗi tháng"; }), "s01-hook.voice.0", /20/) && J(run((a) => { a.slots["s01-hook.voice.0"] = "Lương 15 triệu mỗi tháng"; })) === "[]");
    rec("check: overclaim theo nguồn", has(run((a) => { a.slots["s01-hook.voice.0"] = "Pin hỏng ở mọi máy"; }, { researchFacts: [{ text: "Pin hỏng ở máy cũ" }] }), "s01-hook.voice.0", /mọi/));
    rec("check: hedge theo nguồn", has(run((a) => { a.slots["s01-hook.voice.0"] = "Wi-Fi 7 chạm 46 Gbps"; }, { researchFacts: [{ text: "Wi-Fi 7 lên đến 46 Gbps." }] }), "s01-hook.voice.0", /lên đến/));
    const lp = S.BOARD_SPECS["learning-path"], ls = safe(() => slotsFor("learning-path"));
    const la = fakeAnswer(ls); la.slots["s02-tuan12.voice.0"] = "Tập 25 phút, 12 buổi"; la.slots["s03-tuan34.voice.0"] = "Giảm 30 kg luôn nhé";
    const lr = safe(() => B.checkFill({ spec: lp, slots: ls, answer: la, sourceText: "Lộ trình học Excel" }));
    rec("check: freeUnits cho kế hoạch, kg vẫn bắt", Array.isArray(lr) && !lr.some((e) => e.startsWith("s02-tuan12.voice.0")) && lr.some((e) => e.startsWith("s03-tuan34.voice.0")), J(lr));
    const ms = S.BOARD_SPECS["myth-busting"], mm = safe(() => slotsFor("myth-busting")); const ma = fakeAnswer(mm); ma.slots["s03-nhiet.evidence.value"] = "46"; ma.slots["s03-nhiet.evidence.unit"] = "Gbps";
    rec("check: evidence có nguồn thì được", !(safe(() => B.checkFill({ spec: ms, slots: mm, answer: ma, sourceText: "x", researchFacts: [{ text: "Tốc độ 46 Gbps." }] })) || []).some?.((e) => /46/.test(e)));
    const many = run((a) => { for (const k of Object.keys(a.slots)) a.slots[k] = ""; });
    const gl = { ...fakeAnswer(mm) }; gl.slots = { ...gl.slots, "s03-nhiet.evidence.value": "KHOẢNG36" };
    rec("check: chữ dính số bị bắt", (B.checkFill({ spec: ms, slots: mm, answer: gl, sourceText: "x", researchFacts: [{ text: "khoảng 36 độ" }] }) || []).some((e) => e.startsWith("s03-nhiet.evidence.value: chữ dính số")));
    rec("check: tối đa 40 lỗi", Array.isArray(many) && many.length <= 40 && many.length > 10, many?.length);
  }
}

if (want("msg")) {
  const s = safe(() => slotsFor("hiring")); const spec = S.BOARD_SPECS.hiring;
  const m = safe(() => B.buildFillMessages({ spec, slots: s, prompt: "Tuyển đầu bếp", factsBlock: "SỰ THẬT X" }));
  const u = m?.[1]?.content || "";
  rec("msg: system + user, có brief, đề, facts, đủ id", m?.length === 2 && u.includes(spec.brief) && u.includes("Tuyển đầu bếp") && u.includes("SỰ THẬT X") && s.every((x) => u.includes(`"${x.id}"`)), m?.__err || u.slice(0, 200));
  rec("msg: ghi giới hạn + được để trống + vai trò cảnh + đếm ô", /tối đa 20 ký tự/.test(u) && /được để trống/.test(u) && u.includes(spec.roles["s04-quyenloi"]) && u.includes(`ĐỦ ${s.length} ô`), u.slice(-300));
  const a = fakeAnswer(s);
  const p = safe(() => B.buildPatchMessages({ spec, slots: s, prompt: "Tuyển đầu bếp", factsBlock: "SỰ THẬT X", current: a, problems: ["s01-hook.title: dài 40 ký tự, tối đa 20"] }));
  const pu = p?.[1]?.content || "";
  rec("msg patch: chữ hiện tại + lỗi + chỉ trả ô cần đổi", s.every((x) => pu.includes(a.slots[x.id])) && pu.includes("dài 40 ký tự") && /Chỉ trả về các ô CẦN ĐỔI/.test(pu), p?.__err || pu.slice(0, 200));
  const mg = safe(() => B.mergeAnswer(a, { title: "", slots: { "s01-hook.title": "MỚI", "lạ.x": "bỏ", "s01-hook.note": 5 } }, s));
  rec("merge: giữ title cũ, nhận ô đúng, bỏ ô lạ/không phải chuỗi", mg?.title === a.title && mg.slots["s01-hook.title"] === "MỚI" && !("lạ.x" in mg.slots) && mg.slots["s01-hook.note"] === a.slots["s01-hook.note"], J(mg?.slots));
  rec("parse: rào + rác quanh JSON; hỏng → null", J(B.parseAnswer("abc ```json\n{\"title\":\"a\",\"slots\":{}}\n``` x")) === J({ title: "a", slots: {} }) && B.parseAnswer("không") === null && B.parseAnswer(null) === null);
}

if (want("project")) {
  const root = tmpDir("bf-");
  const mk = (k, name) => { const d = path.join(root, name); mkdirSync(path.join(d, "data"), { recursive: true }); for (const f of ["storyboard.json", "script.json", "timeline-config.json", "cues.json"]) if (existsSync(path.join(WS, `kits/kit-${k}/data/${f}`))) cpSync(path.join(WS, `kits/kit-${k}/data/${f}`), path.join(d, "data", f)); writeFileSync(path.join(d, "index.html"), "<html><head><title>MẪU</title></head></html>"); return d; };
  const run = async (o) => { try { return await B.fillProject(o); } catch (e) { return { __err: e.message }; } };
  // 1. suôn sẻ
  let d = mk("hiring", "p1"), calls = []; const s = slotsFor("hiring");
  let r = await run({ dir: d, kit: "hiring", prompt: "Tuyển đầu bếp lương 15 triệu", generate: async (m) => { calls.push(m); return "```json\n" + J(fakeAnswer(s)) + "\n```"; } });
  rec("project: đạt ngay lần 1", r?.ok === true && r.calls === 1 && calls.length === 1 && r.mode === "board-fill" && r.adapted === true, J(r));
  const b1 = safe(() => read(path.join(d, "data/storyboard.json"))), s1 = safe(() => read(path.join(d, "data/script.json")));
  rec("project: storyboard + script mới, giữ voice", b1?.scenes?.length === 6 && b1.scenes[0].title !== "THỦ KHO XƯỞNG CÀ PHÊ" && s1?.voice?.engine === "vieneu" && s1.title === "Đồng lúa mùa gió" && s1.scenes[0].lines.length === 2, J(s1?.voice));
  const tc = safe(() => read(path.join(d, "data/timeline-config.json")));
  rec("project: xoá mốc giờ của mẫu", J(tc?.anchors) === "{}" && J(tc?.kick) === "[]" && tc?.fps === 30, J(tc));
  const cu = safe(() => read(path.join(d, "data/cues.json")));
  rec("project: cues theo cảnh, không neo chữ", Array.isArray(cu) && cu.length === 6 && cu.every((c) => c.scene && !c.word) && cu[0].sfx === "synth-pop" && cu[5].sfx === "synth-success", J(cu));
  const fm = existsSync(path.join(d, "data/facts.md")) ? readFileSync(path.join(d, "data/facts.md"), "utf8") : "";
  rec("project: facts.md có dòng Yêu cầu", /^- Yêu cầu: Tuyển đầu bếp lương 15 triệu$/m.test(fm), fm);
  rec("project: <title> đổi", readFileSync(path.join(d, "index.html"), "utf8").includes("<title>Đồng lúa mùa gió</title>"));
  rec("project: board-fill.json", safe(() => read(path.join(d, "data/board-fill.json")))?.kit === "hiring");
  rec("project: tin nhắn seller có SỰ THẬT NGƯỜI BÁN", /SỰ THẬT NGƯỜI BÁN/.test(calls[0]?.[1]?.content || ""), (calls[0]?.[1]?.content || "").slice(0, 200));
  // 2. lần 1 lỗi → sửa
  d = mk("hiring", "p2"); let n = 0;
  r = await run({ dir: d, kit: "hiring", prompt: "Tuyển đầu bếp", generate: async (m) => { n++; if (n === 1) { const a = fakeAnswer(s); a.slots["s02-viec.title"] = ""; return J(a); } return J({ slots: { "s02-viec.title": "MỖI NGÀY" } }); } });
  rec("project: lỗi → sửa khoanh vùng → đạt 2 lượt", r?.ok && r.calls === 2 && read(path.join(d, "data/storyboard.json")).scenes[1].title === "MỖI NGÀY", J(r));
  // 3. hỏng mãi → ném lỗi, không ghi
  d = mk("hiring", "p3"); const bef = readFileSync(path.join(d, "data/storyboard.json"), "utf8"); n = 0;
  r = await run({ dir: d, kit: "hiring", prompt: "Tuyển đầu bếp", generate: async () => { n++; const a = fakeAnswer(s); a.slots["s02-viec.title"] = ""; return J(a); } });
  rec("project: hết 3 lượt → lỗi rõ, không ghi gì", /điền bảng hình kit hiring chưa đạt: s02-viec\.title/.test(r?.__err || "") && n === 3 && bef === readFileSync(path.join(d, "data/storyboard.json"), "utf8") && !existsSync(path.join(d, "data/board-fill.json")), J([r, n]));
  n = 0; r = await run({ dir: d, kit: "hiring", prompt: "Tuyển", generate: async () => { n++; return null; } });
  rec("project: LLM không trả lời", /LLM không trả lời/.test(r?.__err || "") && n === 3, J([r, n]));
  // 4. feedback → sửa trên bản cũ
  d = path.join(root, "p1"); calls = [];
  r = await run({ dir: d, kit: "hiring", prompt: "Tuyển đầu bếp lương 15 triệu", feedback: "Bản trước bị duyệt nội dung chặn: LỖI-ABC", generate: async (m) => { calls.push(m); return J({ slots: { "s03-yeucau.title": "CẦN CHĂM" } }); } });
  rec("project: feedback sửa đúng ô, giữ ô khác", r?.ok && calls.length === 1 && calls[0][1].content.includes("LỖI-ABC") && read(path.join(d, "data/storyboard.json")).scenes[2].title === "CẦN CHĂM" && read(path.join(d, "data/storyboard.json")).scenes[0].title === b1.scenes[0].title, J(r));
  // 5. knowledge + research
  d = mk("whiteboard-draw", "p5"); writeFileSync(path.join(d, "data/research.json"), J({ facts: [{ text: "Câu nguồn ABC.", source: { title: "Nguồn Z" } }] })); calls = []; const ws = slotsFor("whiteboard-draw");
  r = await run({ dir: d, kit: "whiteboard-draw", prompt: "Ba phần của lãi kép", generate: async (m) => { calls.push(m); return J(fakeAnswer(ws)); } });
  rec("project: knowledge đưa sự thật có nguồn vào prompt + facts.md", r?.ok && /Câu nguồn ABC/.test(calls[0]?.[1]?.content || "") && /Câu nguồn ABC/.test(readFileSync(path.join(d, "data/facts.md"), "utf8")), J(r));
  r = await run({ dir: d, kit: "farm", prompt: "x", generate: async () => "" });
  rec("project: kit lạ → lỗi", /không có mô tả/.test(r?.__err || ""), J(r));
}

if (want("drop")) {
  const spec = { ...S.BOARD_SPECS.hiring, droppable: ["s03-yeucau", "s04-quyenloi"] }; const { board, script } = sample("hiring"); const s = B.slotsOf(spec, board, script);
  const a = fakeAnswer(s); for (const k of Object.keys(a.slots)) if (k.startsWith("s04-")) delete a.slots[k]; a.drop = ["s04-quyenloi", "s01-hook", 5];
  rec("drop: dropList chỉ nhận cảnh droppable", J(safe(() => B.dropList(spec, a))) === J(["s04-quyenloi"]) && J(B.dropList({}, a)) === "[]" && J(B.dropList(spec, null)) === "[]");
  rec("drop: check bỏ qua ô của cảnh bị bỏ, không bỏ cảnh khác", J(safe(() => B.checkFill({ spec, slots: s, answer: a, sourceText: "x" }))) === "[]", J(safe(() => B.checkFill({ spec, slots: s, answer: a, sourceText: "x" }))));
  const o = safe(() => B.applyFill(s, board, script, { ...a, drop: ["s04-quyenloi"] }));
  rec("drop: apply bỏ cảnh ở cả hai file", o?.storyboard?.scenes.length === 5 && o.script.scenes.length === 5 && !o.storyboard.scenes.some((x) => x.id === "s04-quyenloi") && !o.script.scenes.some((x) => x.id === "s04-quyenloi") && o.storyboard.scenes[0].title && board.scenes.length === 6, o?.__err);
  const u = B.buildFillMessages({ spec, slots: s, prompt: "x" })[1].content; const pu = B.buildPatchMessages({ spec, slots: s, prompt: "x", current: { ...a, drop: ["s04-quyenloi"] }, problems: ["p"] })[1].content;
  rec("drop: prompt nói cảnh được bỏ + khoá drop", /## s04-quyenloi.*được BỎ cả cảnh/.test(u) && !/## s01-hook.*được BỎ/.test(u) && /"drop"/.test(u), u.slice(-260));
  rec("drop: prompt sửa có khoá drop + không liệt kê ô của cảnh đã bỏ", /"drop"/.test(pu) && !pu.includes('"s04-quyenloi.title":'), pu.slice(-260));
  rec("drop: kit không có droppable thì không nhắc drop", !/"drop"/.test(B.buildFillMessages({ spec: S.BOARD_SPECS["whiteboard-draw"], slots: slotsFor("whiteboard-draw"), prompt: "x" })[1].content));
  const m = B.mergeAnswer({ ...a, drop: ["s04-quyenloi"] }, { slots: {} }, s), m2 = B.mergeAnswer({ ...a, drop: ["s04-quyenloi"] }, { drop: [], slots: {} }, s);
  rec("drop: merge giữ drop cũ, nhận drop mới", J(m.drop) === J(["s04-quyenloi"]) && J(m2.drop) === "[]");
  const d = path.join(tmpDir("bfd-"), "p"); mkdirSync(path.join(d, "data"), { recursive: true }); for (const f of ["storyboard.json", "script.json"]) cpSync(path.join(WS, `kits/kit-hiring/data/${f}`), path.join(d, "data", f));
  const r = await B.fillProject({ dir: d, kit: "hiring", prompt: "Tuyển phụ bếp", generate: async () => J(a) }).catch((e) => ({ __err: e.message }));
  rec("drop: project ghi 5 cảnh, cues 5, board-fill.json có drop", r.ok && read(path.join(d, "data/storyboard.json")).scenes.length === 5 && read(path.join(d, "data/script.json")).scenes.length === 5 && read(path.join(d, "data/cues.json")).length === 5 && J(read(path.join(d, "data/board-fill.json")).drop) === J(["s04-quyenloi"]), J(r));
}

if (want("wire")) {  const srv = readFileSync(path.join(WS, "sokinl-ai/app/server.mjs"), "utf8");
  const fb = readFileSync(path.join(TOOLS, "framejam-bridge.mjs"), "utf8");
  const cr = readFileSync(path.join(TOOLS, "content-review.mjs"), "utf8");
  rec("wire: server import FILL_KITS", /import \{[^}]*FILL_KITS[^}]*\} from "\.\/tools\/board-(fill|specs)\.mjs"/.test(srv));
  rec("wire: duyệt nội dung chạy cho FILL_KITS", /!DRAFT_KITS\.has\(kitId\) && !FILL_KITS\.has\(kitId\)/.test(srv));
  rec("wire: viết lại bằng board-fill.mjs", /board-fill\.mjs/.test(srv));
  rec("wire: tìm hiểu cho kit knowledge", /BOARD_SPECS\[kitId\]\?*\.mode === "knowledge"/.test(srv));
  rec("wire: adaptKitTemplateDraft đi đường fillProject", /FILL_KITS\.has\(kitId\)/.test(fb) && /fillProject\(/.test(fb));
  rec("wire: content-review thấy points/note/claim của kit fill", /FILL_KITS|wide/.test(cr));
  // chạy thật content-review với LLM giả: lời nhắc phải chứa points + trạm
  const M = await import(pathToFileURL(path.join(TOOLS, "content-review.mjs")).href);
  const root = tmpDir("bfw-"); mkdirSync(path.join(root, "data"), { recursive: true });
  const put = (k) => { const { board, script } = sample(k); writeFileSync(path.join(root, "data/storyboard.json"), J(board)); writeFileSync(path.join(root, "data/script.json"), J({ ...script, scenes: script.scenes.map((x) => ({ ...x, voiceover: x.lines.map((l) => l.text).join(" ") })) })); };
  const seen = async (k) => { put(k); let all = ""; await M.reviewDraft({ dir: root, prompt: "x", kitId: k, chat: async (o) => { all += J(o.messages); return { ok: true, text: "{}" }; } }).catch(() => {}); return all; };
  const h = await seen("hiring"); rec("wire: lời nhắc duyệt có points + highlight", h.includes("Xếp kho theo lô") && h.includes("công chứng"), h.length);
  const sdm = await seen("system-decode"); rec("wire: lời nhắc duyệt có trạm (label, sub)", sdm.includes("TRUNG CHUYỂN TỈNH") && sdm.includes("hàng về kho tỉnh"));
  rec("wire: luật lời đồn chỉ ở myth-busting", (await seen("myth-busting")).split("BỊ BÁC BỎ").length === 3 && !(await seen("hiring")).includes("BỊ BÁC BỎ"));
  const m = await seen("myth-busting"); rec("wire: lời nhắc duyệt có claim + evidence + source", m.includes("35°C") && m.includes("Battery University"));
}
done();
