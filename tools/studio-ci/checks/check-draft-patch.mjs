#!/usr/bin/env node
// check-draft-patch.mjs — Bộ kiểm của Claude (DSH KHÔNG được sửa, KHÔNG cần đọc): viết lại KHOANH VÙNG sau khi duyệt chặn
// (anh Long duyệt 15/11/2026 "Làm luôn"). Ca thật: đề "pin chai" dựng 3 lần, mỗi lần viết lại TOÀN BỘ lại sinh
// khẳng định mới không nguồn → chặn mãi. Mới: giữ bản LLM trước (data/draft-parsed.json), chỉ sửa cảnh bị trích.
//   node tools/studio-ci/checks/check-draft-patch.mjs                 (không gọi mạng; LLM giả)
//   node tools/studio-ci/checks/check-draft-patch.mjs --only=pu|pm|wire
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const DP = path.join(WS, "sokinl-ai/app/tools/draft-patch.mjs");
const SD = path.join(WS, "sokinl-ai/app/tools/simple-draft.mjs");
const SERVER = path.join(WS, "sokinl-ai/app/server.mjs");
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d && !ok ? " — " + String(d).slice(0, 400) : ""}`);
};
const ONLY = (process.argv.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const want = (g) => !ONLY.length || ONLY.includes(g);
const S = (v) => String(JSON.stringify(v)).slice(0, 300);
const safe = (fn) => {
  try {
    return { v: fn(), e: "" };
  } catch (e) {
    return { v: undefined, e: e.message };
  }
};

let dp = null;
if (want("pu") || want("pm")) {
  try {
    dp = await import(pathToFileURL(DP).href);
  } catch (e) {
    rec("import sokinl-ai/app/tools/draft-patch.mjs", false, e.message);
  }
}

// Kịch bản mẫu theo ca thật 15/11 11:55 (đề pin, lần 3).
const PREV = {
  title: "Pin chai vì đâu",
  pronounce: { "Li-ion": "li ion" },
  scenes: [
    { id: "s1", voiceover: "Vì sao pin điện thoại chai sau vài năm?", on_screen_text: "Pin chai vì đâu", motion_preset: "rise" },
    { id: "s2", voiceover: "Pin LiCoO2 phổ biến. Loại này mỏng, nhẹ, nhưng không bền mãi.", on_screen_text: "Pin LiCoO2", board: { type: "stack", items: [{ label: "Mỏng, nhẹ" }, { label: "Không bền mãi" }] } },
    { id: "s3", voiceover: "Điện thoại cất tủ cả năm mà pin vẫn chai.", on_screen_text: "Cất tủ vẫn chai" },
    { id: "s4", voiceover: "Mỗi lần sạc, một ít ion lithium kẹt lại làm tạp chất.", on_screen_text: "Ion kẹt lại" },
    { id: "s5", voiceover: "Lưu video để sạc đúng cách nhé.", on_screen_text: "Lưu lại" },
  ],
};
const FEEDBACK =
  "Bản trước bị duyệt nội dung chặn: Chi tiết 'Loại này mỏng, nhẹ, nhưng không bền mãi' về LiCoO2 không có trong nguồn nào (fact:null); " +
  'thêm thắt: "Điện thoại cất tủ cả năm mà pin vẫn chai" (nguồn [7]) — Nguồn chỉ nói pin lithium có thể già đi dù không được dùng nhiều.; ' +
  'phóng đại: "Mỗi lần như vậy, một ít ion lithium kẹt lại làm tạp chất" (nguồn [2]) — Nguồn nói "một số ion lithium có thể bị mất hướng"';

if (want("pu") && dp) {
  for (const [raw, ok, name] of [
    ['{"scenes":[]}', true, "JSON trơn"],
    ['```json\n{"scenes":[{"id":"s1"}]}\n```', true, "khối ```json"],
    ['Đây là bản sửa:\n{"scenes":[{"id":"s3"}]}\nXong.', true, "chữ lẫn quanh JSON"],
    ["không phải json", false, "không có JSON"],
    ["[1,2]", false, "mảng (không phải object)"],
  ]) {
    const r = safe(() => dp.parseJsonLoose(raw));
    rec(`parseJsonLoose: ${name}`, ok ? !!r.v && typeof r.v === "object" && !Array.isArray(r.v) : r.v === null, r.e || S(r.v));
  }
  {
    const r = safe(() => dp.flaggedSceneIds(PREV.scenes, FEEDBACK));
    rec("flaggedSceneIds: ca thật → s2 ('…' khớp nguyên câu), s3 (\"…\" khớp nguyên câu), s4 (trích lệch \"như vậy\"≠\"sạc\", khớp ≥ 70% từ) theo thứ tự", Array.isArray(r.v) && r.v.join(",") === "s2,s3,s4", r.e || S(r.v));
  }
  {
    const fb = 'gán sai nghĩa: "Nó xuất video 4K / Xuất video 4K" (nguồn [3])';
    const sc = [{ id: "a", voiceover: "CapCut miễn phí.", on_screen_text: "" }, { id: "b", voiceover: "Nó xuất video 4K.", on_screen_text: "Xuất video 4K" }];
    const r = safe(() => dp.flaggedSceneIds(sc, fb));
    rec("flaggedSceneIds: tách \"A / B\" → b", Array.isArray(r.v) && r.v.join(",") === "b", r.e || S(r.v));
    const r2 = safe(() => dp.flaggedSceneIds(sc, "Tiêu đề cảnh chung chung, không trích câu nào"));
    rec("flaggedSceneIds: không trích được câu nào → []", Array.isArray(r2.v) && r2.v.length === 0, r2.e || S(r2.v));
    const sc3 = [{ id: "x", voiceover: "Wi-\u2060Fi 7 chạm 46 Gbps, nhanh lắm." }];
    const r3 = safe(() => dp.flaggedSceneIds(sc3, 'phóng đại: "Wi-Fi 7 chạm 46 Gbps"'));
    rec("flaggedSceneIds: bỏ ký tự U+2060 khi so (Wi-\u2060Fi)", Array.isArray(r3.v) && r3.v.join(",") === "x", r3.e || S(r3.v));
  }
  {
    const before = JSON.stringify(PREV);
    const patches = [
      { id: "s3", voiceover: "Không dùng nhiều, pin lithium vẫn có thể già đi.", motion_preset: "XXX" },
      { id: "s1", voiceover: "ĐỔI LUNG TUNG" },
      { id: "s9", voiceover: "cảnh không tồn tại" },
      { id: "s2", board: { type: "stack", items: [{ label: "Phổ biến" }] }, on_screen_text: "   " },
      "rác",
    ];
    const r = safe(() => dp.mergePatch(PREV, patches, ["s2", "s3"]));
    const p = r.v?.parsed;
    const sc = (id) => (p?.scenes || []).find((x) => x.id === id) || {};
    rec("mergePatch: không sửa prev (bản sao sâu)", JSON.stringify(PREV) === before, "");
    rec("mergePatch: s3 đổi lời đọc; motion_preset KHÔNG bị ghi đè", sc("s3").voiceover === "Không dùng nhiều, pin lithium vẫn có thể già đi." && sc("s3").motion_preset === undefined, r.e || S(sc("s3")));
    rec("mergePatch: s1 không nằm trong allowedIds → giữ nguyên", sc("s1").voiceover === PREV.scenes[0].voiceover, S(sc("s1")));
    rec("mergePatch: s2 đổi board; on_screen_text rỗng bị bỏ qua", JSON.stringify(sc("s2").board) === JSON.stringify({ type: "stack", items: [{ label: "Phổ biến" }] }) && sc("s2").on_screen_text === "Pin LiCoO2", S(sc("s2")));
    rec("mergePatch: changed = [s3, s2]; giữ title/pronounce", S(r.v?.changed) === S(["s3", "s2"]) && p?.title === PREV.title && p?.pronounce?.["Li-ion"] === "li ion", S(r.v?.changed));
    const r2 = safe(() => dp.mergePatch(PREV, [{ id: "s1", voiceover: "Mở đầu mới" }], []));
    rec("mergePatch: allowedIds rỗng → nhận mọi cảnh có id", r2.v?.parsed?.scenes?.[0]?.voiceover === "Mở đầu mới" && S(r2.v?.changed) === S(["s1"]), r2.e || S(r2.v));
    const r3 = safe(() => dp.mergePatch(PREV, [{ id: "s3", voiceover: PREV.scenes[2].voiceover }], []));
    rec("mergePatch: giá trị y như cũ → changed rỗng", Array.isArray(r3.v?.changed) && r3.v.changed.length === 0, r3.e || S(r3.v));
  }
}

if (want("pm") && dp) {
  {
    const r = safe(() => dp.buildPatchMessages({ prev: PREV, feedback: FEEDBACK, factsBlock: "SỰ THẬT CÓ NGUỒN (mẫu):\n- Pin lithium có thể già đi dù ít dùng.", flagged: ["s2", "s3"] }));
    const m = r.v || [];
    const sys = String(m[0]?.content || "");
    const usr = String(m[1]?.content || "");
    rec("buildPatchMessages: [system, user]; system mở đầu đúng PATCH_MARKER", m.length === 2 && m[0]?.role === "system" && m[1]?.role === "user" && sys.startsWith(dp.PATCH_MARKER), r.e || S(m.map((x) => x.role)));
    rec("buildPatchMessages: system có luật giữ nguyên câu khác + không thêm khẳng định + độ dài + chỉ trả cảnh có sửa", /GIỮ NGUYÊN/.test(sys) && /Không thêm/.test(sys) && /≤ 3 từ/.test(sys) && /chỉ gồm cảnh có sửa/.test(sys), sys.slice(0, 600));
    rec("buildPatchMessages: user có sự thật, lỗi, CẢNH CẦN SỬA: s2, s3, kịch bản JSON (đủ 5 cảnh)", usr.includes("SỰ THẬT CÓ NGUỒN (mẫu)") && usr.includes("LỖI BỘ DUYỆT BẮT:") && usr.includes("cất tủ cả năm") && usr.includes("CẢNH CẦN SỬA: s2, s3") && usr.includes("KỊCH BẢN HIỆN TẠI (JSON):") && PREV.scenes.every((s) => usr.includes(s.voiceover)), usr.slice(0, 500));
    rec("buildPatchMessages: JSON kịch bản không mang trường ngoài (motion_preset)", !usr.includes("motion_preset"), "");
    const r2 = safe(() => dp.buildPatchMessages({ prev: PREV, feedback: "x", flagged: [] }));
    rec("buildPatchMessages: flagged rỗng → không có dòng CẢNH CẦN SỬA", Array.isArray(r2.v) && !String(r2.v[1]?.content).includes("CẢNH CẦN SỬA"), r2.e || "");
  }
  {
    let seen = null;
    const gen = async (messages) => {
      seen = messages;
      return '```json\n{"scenes":[{"id":"s3","voiceover":"Không dùng nhiều, pin lithium vẫn có thể già đi."},{"id":"s1","voiceover":"ĐỔI LUNG TUNG"}]}\n```';
    };
    const out = await dp.patchDraft({ prev: PREV, feedback: FEEDBACK, factsBlock: "", generate: gen }).catch((e) => ({ err: e.message }));
    rec("patchDraft: gọi LLM với messages khoanh vùng, chỉ nhận cảnh bị trích (s3), bỏ s1", String(seen?.[0]?.content || "").startsWith(dp.PATCH_MARKER) && S(out?.changed) === S(["s3"]) && out?.parsed?.scenes?.[0]?.voiceover === PREV.scenes[0].voiceover, S(out));
    const bad = await dp.patchDraft({ prev: PREV, feedback: FEEDBACK, generate: async () => "xin lỗi" }).catch((e) => ({ err: e.message }));
    rec("patchDraft: LLM trả rác → null", bad === null, S(bad));
    const thr = await dp.patchDraft({ prev: PREV, feedback: FEEDBACK, generate: async () => { throw new Error("timeout"); } }).catch((e) => ({ err: e.message }));
    rec("patchDraft: LLM ném lỗi → null (không ném ra ngoài)", thr === null, S(thr));
    const none = await dp.patchDraft({ prev: PREV, feedback: FEEDBACK, generate: async () => '{"scenes":[{"id":"s1","voiceover":"ngoài vùng"}]}' }).catch((e) => ({ err: e.message }));
    rec("patchDraft: chỉ sửa cảnh ngoài vùng bị trích → null (để rơi về viết lại toàn bộ)", none === null, S(none));
    // lỗi máy soát còn sót (cảnh bộ duyệt không trích) → alsoFlag + extraFeedback
    let seen2 = null;
    const gen2 = async (messages) => {
      seen2 = messages;
      return JSON.stringify({ scenes: [{ id: "s5", voiceover: "Lưu video để sạc vừa đủ nhé." }, { id: "s1", voiceover: "ĐỔI LUNG TUNG" }] });
    };
    const extra = 'MÁY SOÁT THÊM (sửa luôn):\ncảnh s5: con số "2,7 v" không có trong sự thật nguồn';
    const o2 = await dp.patchDraft({ prev: PREV, feedback: FEEDBACK, extraFeedback: extra, alsoFlag: ["s5"], generate: gen2 }).catch((e) => ({ err: e.message }));
    const u2 = String(seen2?.[1]?.content || "");
    rec("patchDraft alsoFlag: cảnh máy soát (s5) được sửa, cảnh ngoài vùng (s1) vẫn bị bỏ", S(o2?.changed) === S(["s5"]), S(o2));
    rec("patchDraft alsoFlag: prompt có lỗi máy soát + CẢNH CẦN SỬA: s2, s3, s4, s5", u2.includes("MÁY SOÁT THÊM") && u2.includes("CẢNH CẦN SỬA: s2, s3, s4, s5"), u2.slice(0, 400));
    const o3 = await dp.patchDraft({ prev: PREV, feedback: "Tiêu đề cảnh chung chung", alsoFlag: ["s5"], generate: async () => '{"scenes":[{"id":"s1","voiceover":"Mở đầu cụ thể hơn"}]}' }).catch((e) => ({ err: e.message }));
    rec("patchDraft alsoFlag: lỗi bộ duyệt không trích được câu nào → vẫn cho sửa mọi cảnh (không khoá vào cảnh máy soát)", S(o3?.changed) === S(["s1"]), S(o3));
    let called = 0;
    const empty = await dp.patchDraft({ prev: { scenes: [] }, feedback: "x", generate: async () => { called++; return "{}"; } }).catch((e) => ({ err: e.message }));
    rec("patchDraft: prev không có cảnh → null, không gọi LLM", empty === null && called === 0, S(empty));
  }
}

if (want("wire")) {
  const src = readFileSync(SD, "utf8");
  rec("simple-draft: import patchDraft từ ./draft-patch.mjs", /import\s*\{[^}]*\bpatchDraft\b[^}]*\}\s*from\s*"\.\/draft-patch\.mjs"/.test(src), "");
  rec("simple-draft: CLI đọc --patch và truyền patch vào draftProject", /args\.includes\("--patch"\)|val\("--patch"/.test(src) && /\bpatch\b/.test(src.slice(src.indexOf("async function runCli"))), "");
  rec("simple-draft: lưu bản LLM đã chọn ra data/draft-parsed.json", /draft-parsed\.json/.test(src), "");
  // e2e với LLM giả: lần 1 viết thường (lưu draft-parsed.json), lần 2 --patch chỉ sửa cảnh bị trích.
  const dir = tmpDir("dpatch-");
  mkdirSync(path.join(dir, "data"), { recursive: true });
  const log = path.join(dir, "calls.json");
  const FULL = JSON.stringify(PREV);
  const PATCH = JSON.stringify({ scenes: [{ id: "s3", voiceover: "Không dùng nhiều, pin lithium vẫn có thể già đi." }, { id: "s1", voiceover: "ĐỔI LUNG TUNG Ở MỞ ĐẦU" }] });
  const code = (patch) => `
    import { draftProject } from ${JSON.stringify(pathToFileURL(SD).href)};
    import { writeFileSync, readFileSync, existsSync } from "node:fs";
    const log = ${JSON.stringify(log)};
    const calls = existsSync(log) ? JSON.parse(readFileSync(log, "utf8")) : [];
    const llm = async (messages) => {
      const sys = String(messages[0]?.content || "");
      const kind = sys.startsWith(${JSON.stringify("Bạn SỬA KHOANH VÙNG kịch bản đã có")}) ? "patch" : "full";
      calls.push({ run: ${patch ? 2 : 1}, kind });
      writeFileSync(log, JSON.stringify(calls));
      return kind === "patch" ? ${JSON.stringify(PATCH)} : ${JSON.stringify(FULL)};
    };
    try {
      await draftProject({ dir: ${JSON.stringify(dir)}, kit: "tech", prompt: "Vì sao pin điện thoại bị chai sau vài năm", runtime: 30, llm, ${patch ? `patch: true, reviewFeedback: ${JSON.stringify(FEEDBACK)}` : ""} });
      console.log("OK");
    } catch (e) { console.log("ERR " + e.message); }
  `;
  const p1 = spawnSync(process.execPath, ["--input-type=module", "-e", code(false)], { encoding: "utf8", timeout: 240000, cwd: dir });
  rec("e2e lần 1 (viết thường, LLM giả): chạy xong + có data/draft-parsed.json", /^OK/m.test(p1.stdout) && existsSync(path.join(dir, "data/draft-parsed.json")), `${String(p1.stdout).slice(-200)} ${String(p1.stderr).slice(-200)}`);
  let sc1 = {};
  try {
    sc1 = JSON.parse(readFileSync(path.join(dir, "data/script.json"), "utf8"));
  } catch {}
  const first1 = String(sc1.scenes?.[0]?.voiceover || "");
  rec("e2e lần 1: kịch bản có câu sẽ bị chặn (\"cất tủ cả năm\") — tiền đề của ca thử", JSON.stringify(sc1).includes("cất tủ cả năm") && first1.length > 0, JSON.stringify(sc1).slice(0, 300));
  const p2 = spawnSync(process.execPath, ["--input-type=module", "-e", code(true)], { encoding: "utf8", timeout: 240000, cwd: dir });
  let calls = [];
  try {
    calls = JSON.parse(readFileSync(log, "utf8"));
  } catch {}
  const run2 = calls.filter((c) => c.run === 2);
  rec("e2e lần 2 (--patch): đúng 1 lần gọi LLM, là lượt sửa khoanh vùng (không viết lại toàn bộ)", /^OK/m.test(p2.stdout) && run2.length === 1 && run2[0].kind === "patch", `${S(run2)} ${String(p2.stdout).slice(-200)} ${String(p2.stderr).slice(-300)}`);
  let sc = "";
  try {
    sc = readFileSync(path.join(dir, "data/script.json"), "utf8");
  } catch {}
  rec("e2e lần 2: script.json có câu đã sửa ở cảnh bị trích", sc.includes("pin lithium vẫn có thể già đi"), sc.slice(0, 300));
  let first2 = "";
  try {
    first2 = String(JSON.parse(sc).scenes?.[0]?.voiceover || "");
  } catch {}
  rec("e2e lần 2: cảnh không bị trích giữ nguyên (cảnh 1 y như lần 1, không có \"ĐỔI LUNG TUNG\")", !sc.includes("ĐỔI LUNG TUNG") && first2 === first1 && first1.length > 0, `lần1="${first1}" lần2="${first2}"`);
  rec("e2e lần 2: câu bị chặn cũ đã mất (\"cất tủ cả năm\")", !sc.includes("cất tủ cả năm"), "");
  // không có draft-parsed.json → --patch rơi về viết lại toàn bộ như cũ
  const dir2 = tmpDir("dpatch-none-");
  mkdirSync(path.join(dir2, "data"), { recursive: true });
  const code2 = `
    import { draftProject } from ${JSON.stringify(pathToFileURL(SD).href)};
    let kinds = [];
    const llm = async (messages) => { const k = String(messages[0]?.content || "").startsWith(${JSON.stringify("Bạn SỬA KHOANH VÙNG kịch bản đã có")}) ? "patch" : "full"; kinds.push(k); return ${JSON.stringify(FULL)}; };
    try { await draftProject({ dir: ${JSON.stringify(dir2)}, kit: "tech", prompt: "Vì sao pin chai", runtime: 30, llm, patch: true, reviewFeedback: "x" }); console.log("OK " + kinds.join(",")); } catch (e) { console.log("ERR " + e.message); }
  `;
  const p3 = spawnSync(process.execPath, ["--input-type=module", "-e", code2], { encoding: "utf8", timeout: 240000, cwd: dir2 });
  rec("e2e: --patch mà chưa có draft-parsed.json → viết lại toàn bộ như cũ (không gọi lượt khoanh vùng)", /^OK full/m.test(p3.stdout) && !/patch/.test(p3.stdout.split("\n").find((l) => l.startsWith("OK")) || "patch"), String(p3.stdout).slice(-200));
  // lỗi máy soát còn sót ở cảnh bộ duyệt KHÔNG trích (bản pin cuối 15/11: "Xuống 2,7V…" không nguồn) → lượt sửa cũng sửa cảnh đó
  {
    const dir3 = tmpDir("dpatch-machine-");
    mkdirSync(path.join(dir3, "data"), { recursive: true });
    writeFileSync(path.join(dir3, "data/research.json"), JSON.stringify({ facts: [{ text: "Pin lithium có thể già đi dù ít dùng.", source: { title: "mẫu" } }, { text: "Để pin cạn lâu ngày, pin có thể mất khả năng sạc.", source: { title: "mẫu" } }] }));
    const FULL3 = JSON.stringify({ ...PREV, scenes: PREV.scenes.map((s) => (s.id === "s4" ? { ...s, voiceover: "Xuống 2,7V, mạch bảo vệ cho pin ngủ.", on_screen_text: "Pin ngủ" } : s)) });
    const PATCH3 = JSON.stringify({ scenes: [{ id: "s3", voiceover: "Không dùng nhiều, pin lithium vẫn có thể già đi." }, { id: "s4", voiceover: "Để cạn lâu ngày, pin có thể mất khả năng sạc." }] });
    const log3 = path.join(dir3, "calls.json");
    const code3 = (patch) => `
      import { draftProject } from ${JSON.stringify(pathToFileURL(SD).href)};
      import { writeFileSync, readFileSync, existsSync } from "node:fs";
      const log = ${JSON.stringify(log3)};
      const calls = existsSync(log) ? JSON.parse(readFileSync(log, "utf8")) : [];
      const llm = async (messages) => {
        const sys = String(messages[0]?.content || "");
        const kind = sys.startsWith(${JSON.stringify("Bạn SỬA KHOANH VÙNG kịch bản đã có")}) ? "patch" : "full";
        calls.push({ run: ${patch ? 2 : 1}, kind, user: String(messages[1]?.content || "").slice(0, 4000) });
        writeFileSync(log, JSON.stringify(calls));
        return kind === "patch" ? ${JSON.stringify(PATCH3)} : ${JSON.stringify(FULL3)};
      };
      try {
        await draftProject({ dir: ${JSON.stringify(dir3)}, kit: "tech", prompt: "Vì sao pin điện thoại bị chai sau vài năm", runtime: 30, llm, ${patch ? `patch: true, reviewFeedback: ${JSON.stringify(FEEDBACK)}` : ""} });
        console.log("OK");
      } catch (e) { console.log("ERR " + e.message); }
    `;
    spawnSync(process.execPath, ["--input-type=module", "-e", code3(false)], { encoding: "utf8", timeout: 240000, cwd: dir3 });
    const q2 = spawnSync(process.execPath, ["--input-type=module", "-e", code3(true)], { encoding: "utf8", timeout: 240000, cwd: dir3 });
    let calls3 = [];
    try {
      calls3 = JSON.parse(readFileSync(log3, "utf8"));
    } catch {}
    const pc = calls3.find((c) => c.run === 2 && c.kind === "patch");
    rec("e2e máy soát: lượt sửa khoanh vùng nhận \"MÁY SOÁT THÊM\" + cảnh s4 trong CẢNH CẦN SỬA", !!pc && pc.user.includes("MÁY SOÁT THÊM") && /CẢNH CẦN SỬA: [^\n]*\bs4\b/.test(pc.user), `${String(q2.stdout).slice(-150)} ${pc ? pc.user.slice(0, 300) : S(calls3.map((c) => c.kind))}`);
    let sc3 = "";
    try {
      sc3 = readFileSync(path.join(dir3, "data/script.json"), "utf8");
    } catch {}
    rec("e2e máy soát: câu không nguồn \"2,7V\" đã được sửa (script.json có câu mới, không còn 2,7V)", sc3.includes("pin có thể mất khả năng sạc") && !sc3.includes("2,7V"), sc3.slice(0, 300));
  }
  // server: đường viết lại sau duyệt chặn dùng --patch; nhánh "sai khuôn" vẫn viết lại toàn bộ
  const s = readFileSync(SERVER, "utf8");
  const a = s.indexOf('registerCustom("content-review"');
  const b = s.indexOf('registerCustom("quickstart-draft"');
  const sec = a >= 0 && b > a ? s.slice(a, b) : "";
  rec("server content-review: viết lại sau duyệt chặn truyền \"--patch\"", /"--patch"/.test(sec), "");
  const v = s.indexOf('registerCustom("validate-draft"');
  const secV = v >= 0 && a > v ? s.slice(v, a) : "";
  rec("server validate-draft (sai khuôn): KHÔNG dùng --patch (cần viết lại toàn bộ)", !!secV && !/"--patch"/.test(secV), "");
  const chk = spawnSync(process.execPath, ["--check", SERVER], { encoding: "utf8" });
  rec("server.mjs cú pháp hợp lệ", chk.status === 0, chk.stderr);
}

console.log(`check-draft-patch: ${fail ? "FAIL" : "PASS"} (${fail} loi)`);
process.exit(fail ? 1 : 0);
