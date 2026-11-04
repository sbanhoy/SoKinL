// Verification oracle for the calibration fixes (2026-10-29).
// Runs assertions against the real modules; any failure exits 1.
// usage: node sokinl-ai/calibration/2026-10-29/verify-fixes.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, "../../app");

const { normalizeSpokenNumbers, countWords } = await import(pathTo(app, "tools/spoken-vietnamese.mjs"));
const {
  extractMandatorySpecs,
  validateEditorialSchema,
  checkWordRate,
  syncAudioDurations,
} = await import(pathTo(app, "tools/preflight-sync-gate.mjs"));
const {
  cleanSpokenLine,
  optionCompareStoryboard,
  defaultDraftVoice,
  buildDraftUserPrompt,
  getDraftSystemPrompt,
} = await import(pathTo(app, "tools/simple-draft.mjs"));
const { routeRequest } = await import(pathTo(app, "router.mjs"));

function pathTo(base, rel) {
  const p = path.join(base, rel);
  if (!fs.existsSync(p)) throw new Error(`missing module: ${p}`);
  return p;
}

const P1 = "So sánh củ sạc nhanh GaN 65W 3 cổng giá 350k và sạc thường 20W 1 cổng giá 180k khi đi công tác";
const P2 = "Cuộn nhựa in 3D PETG tốc độ cao 300mm/s trọng lượng 1kg sai số 0.02mm không kéo sợi, giá 280k một cuộn";

let pass = 0;
const failures = [];
function test(name, fn) {
  try {
    fn();
    pass++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failures.push(`${name}: ${err.message}`);
    console.error(`  ✗ ${name}\n    ${err.message}`);
  }
}

console.log("=== 1. spoken-vietnamese: số thập phân + đơn vị ===");
test("0.02mm -> 'không phẩy không hai mi-li-mét'", () =>
  assert.equal(normalizeSpokenNumbers("0.02mm"), "không phẩy không hai mi-li-mét"));
test("sai số 0.02mm không còn dính 'không2mm'", () => {
  const out = normalizeSpokenNumbers("sai số 0.02mm");
  assert.ok(out.includes("không phẩy không hai mi-li-mét"), out);
  assert.ok(!out.includes("không2"), out);
});
test("65W -> 'sáu mươi lăm oát'", () =>
  assert.equal(normalizeSpokenNumbers("65W"), "sáu mươi lăm oát"));
test("20W -> 'hai mươi oát'", () =>
  assert.equal(normalizeSpokenNumbers("20W"), "hai mươi oát"));
test("300mm/s -> 'ba trăm mi-li-mét trên giây'", () =>
  assert.equal(normalizeSpokenNumbers("300mm/s"), "ba trăm mi-li-mét trên giây"));
test("5mm / 10cm / 2m", () => {
  assert.equal(normalizeSpokenNumbers("5mm"), "năm mi-li-mét");
  assert.equal(normalizeSpokenNumbers("10cm"), "mười xen-ti-mét");
  assert.equal(normalizeSpokenNumbers("2m"), "hai mét");
});
test("regression: 1.5kg, 15,7mg, 350k, 1kg, 100%, 300.000đ/lít, phone", () => {
  assert.equal(normalizeSpokenNumbers("1.5kg"), "một phẩy năm kilogam");
  assert.equal(normalizeSpokenNumbers("15,7mg"), "mười lăm phẩy bảy miligram");
  assert.equal(normalizeSpokenNumbers("350k"), "ba trăm năm mươi nghìn đồng");
  assert.equal(normalizeSpokenNumbers("1kg"), "một kilogam");
  assert.equal(normalizeSpokenNumbers("100%"), "một trăm phần trăm");
  assert.equal(normalizeSpokenNumbers("300.000đ/lít"), "ba trăm nghìn đồng một lít");
  assert.ok(normalizeSpokenNumbers("0933.522.175").includes("không chín ba ba"));
});
test("full P2 prompt đọc đúng toàn bộ thông số", () => {
  const out = normalizeSpokenNumbers(P2);
  for (const needle of ["ba trăm mi-li-mét trên giây", "một kilogam", "không phẩy không hai mi-li-mét", "hai trăm tám mươi nghìn đồng"]) {
    assert.ok(out.includes(needle), `thiếu "${needle}" trong: ${out}`);
  }
});

console.log("\n=== 2. Fact-Preservation Gate ===");
test("extractMandatorySpecs(P1) đủ 65W/20W/350k/180k", () => {
  const specs = extractMandatorySpecs(P1);
  const raw = JSON.stringify(specs);
  for (const t of ["65W", "20W", "350k", "180k"]) assert.ok(raw.includes(t), `thiếu ${t} trong ${raw}`);
});
test("extractMandatorySpecs(P2) đủ 300mm/s/1kg/0.02mm/280k", () => {
  const specs = extractMandatorySpecs(P2);
  const raw = JSON.stringify(specs);
  for (const t of ["300mm/s", "1kg", "0.02mm", "280k"]) assert.ok(raw.includes(t), `thiếu ${t} trong ${raw}`);
});
const keepPayload = (sceneTexts) => ({
  editorial_core: { target_audience: "người đi công tác", pain_or_curiosity: "sạc chậm", core_message: "chọn đúng củ sạc" },
  intent: "sales",
  hook_selection: {
    hook_candidates: [
      { angle: "pain_or_mistake", text: "Sạc chậm làm mất thời gian công tác." },
      { angle: "result_or_stat", text: "Một củ sạc gánh cả ba thiết bị." },
      { angle: "curiosity_question", text: "Củ sạc nào đáng tiền?" },
    ],
    selected_hook: "Sạc chậm làm mất thời gian công tác.",
    selection_reason: "đánh vào nỗi đau",
  },
  scenes: sceneTexts.map((t, i) => ({ id: `s${i + 1}0`, voiceover: t, on_screen_text: `Điểm ${i + 1}` })),
});
test("schema ĐẠT khi giữ đủ 100% thông số", () => {
  const res = validateEditorialSchema(
    keepPayload(["Sạc GaN 65W giá 350k dùng ba cổng.", "Sạc thường 20W giá 180k chậm hơn.", "Đi công tác chỉ mang một củ.", "Chọn GaN 65W, lưu bài này."]),
    { prompt: P1, mandatorySpecs: extractMandatorySpecs(P1) },
  );
  assert.equal(res.ok, true, res.errors.join("; "));
});
test("schema TRƯỢT khi làm rơi quá nửa thông số", () => {
  const res = validateEditorialSchema(
    keepPayload(["Sạc chậm làm mất thời gian.", "Củ sạc nhỏ gọn dễ mang.", "Đi công tác chỉ mang một củ.", "Lưu bài này để chọn sạc."]),
    { prompt: P1, mandatorySpecs: extractMandatorySpecs(P1) },
  );
  assert.equal(res.ok, false, "phải trượt khi thiếu thông số");
  assert.ok(res.errors.some((e) => /thông số|spec|giá/i.test(e)), res.errors.join("; "));
});
test("schema TRƯỢT khi bịa số ngoài prompt ('gấp ba lần', '230 độ C')", () => {
  const base = keepPayload(["Sạc GaN 65W giá 350k dùng ba cổng.", "Sạc thường 20W giá 180k chậm hơn.", "Sạc nhanh gấp ba lần, nóng 230 độ C.", "Chọn GaN 65W, lưu bài này."]);
  const res = validateEditorialSchema(base, { prompt: P1, mandatorySpecs: extractMandatorySpecs(P1) });
  assert.equal(res.ok, false, "phải trượt khi có số bịa");
  assert.ok(res.errors.some((e) => /bịa|ngoài prompt|không có trong/i.test(e)), res.errors.join("; "));
});
test("backward compat: validateEditorialSchema(payload) không truyền prompt vẫn chạy", () => {
  const res = validateEditorialSchema(keepPayload(["a", "b", "c"]));
  assert.equal(typeof res.ok, "boolean");
});
test("checkWordRate cho phép 13 từ khi câu có thông số kỹ thuật", () => {
  const res = checkWordRate([{ id: "s01", voiceover: "Sạc GaN 65W sạc đầy nhanh gấp ba lần thiết kế cũ.", duration: 4 }]);
  assert.equal(res.ok, true, JSON.stringify(res.violations));
});

console.log("\n=== 3. cleanSpokenLine không cắt cụt câu ===");
test("câu 13 từ có '65W' giữ trọn chữ 'cũ'", () => {
  const out = cleanSpokenLine("Sạc GaN 65W sạc đầy nhanh gấp ba lần thiết kế cũ.");
  // 13 words raw; "65W" -> "sáu mươi lăm oát" adds 2 spoken words, which is expected.
  assert.ok(countWords(out) <= 15, `${countWords(out)} từ: ${out}`);
  assert.ok(out.includes("cũ"), out);
});
test("câu nhiều từ đệm không có specs -> <=13 từ (không cắt cụt)", () => {
  const out = cleanSpokenLine("Đây thực sự là một chiếc sạc rất tốt cho bạn khi đi công tác xa nhà");
  assert.ok(countWords(out) <= 13, `${countWords(out)} từ: ${out}`);
});

console.log("\n=== 4. Audio sync co giãn 2 chiều ===");
test("timeline 54s co xuống khớp 2 cảnh 8s", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sokinl-verify-sync-"));
  try {
    fs.mkdirSync(path.join(tmp, "data"), { recursive: true });
    fs.mkdirSync(path.join(tmp, "assets", "audio", "vo"), { recursive: true });
    fs.writeFileSync(path.join(tmp, "data", "timeline-config.json"), JSON.stringify({ duration: 54 }));
    fs.writeFileSync(path.join(tmp, "data", "storyboard.json"), JSON.stringify({ scenes: [{ id: "s01", type: "title" }, { id: "s02", type: "flow" }] }));
    const byteRate = 96000;
    const dataSize = byteRate * 8;
    const header = Buffer.alloc(44);
    header.write("RIFF", 0); header.writeUInt32LE(36 + dataSize, 4); header.write("WAVE", 8);
    header.write("fmt ", 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20);
    header.writeUInt16LE(1, 22); header.writeUInt32LE(48000, 24); header.writeUInt32LE(byteRate, 28);
    header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34); header.write("data", 36); header.writeUInt32LE(dataSize, 40);
    const wav = Buffer.concat([header, Buffer.alloc(dataSize)]);
    fs.writeFileSync(path.join(tmp, "assets/audio/vo/s01.wav"), wav);
    fs.writeFileSync(path.join(tmp, "assets/audio/vo/s02.wav"), wav);
    const res = syncAudioDurations(tmp);
    assert.equal(res.ok, true);
    assert.equal(res.updatedTimeline, true);
    const tc = JSON.parse(fs.readFileSync(path.join(tmp, "data/timeline-config.json"), "utf8"));
    assert.ok(tc.duration >= 19 && tc.duration <= 21, `timeline phải co về ~20s, nhận ${tc.duration}`);
    const sb = JSON.parse(fs.readFileSync(path.join(tmp, "data/storyboard.json"), "utf8"));
    assert.equal(sb.scenes[0].duration, 8.5);
    assert.equal(sb.scenes[1].duration, 8.5);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

console.log("\n=== 5. Router sales + kit an toàn ===");
test("P2 nhận diện sales + khóa farm/product-promo + reason nêu lý do ảnh", () => {
  const res = routeRequest(P2, { hasFiles: false });
  assert.equal(res.intent, "sales", `intent=${res.intent}`);
  assert.equal(res.selected_kit, "comic", `kit=${res.selected_kit}`);
  assert.ok(/không tải lên ảnh|thiếu ảnh sản phẩm|Kit yêu cầu ảnh/i.test(res.reason), res.reason);
});
test("P1 vẫn là option-compare (comparison thắng sales)", () => {
  const res = routeRequest(P1, { hasFiles: false });
  assert.equal(res.selected_kit, "option-compare", res.selected_kit);
  assert.equal(res.intent, "comparison", res.intent);
  assert.equal(res.voice, "Hải Đăng");
});

console.log("\n=== 6. Voice + storyboard đúng kit ===");
test("defaultDraftVoice theo kit", () => {
  assert.equal(defaultDraftVoice("option-compare"), "Hải Đăng");
  assert.equal(defaultDraftVoice("tech"), "Hải Đăng");
  assert.equal(defaultDraftVoice("farm"), "Ngọc Huyền");
});
test("optionCompareStoryboard dùng scene types của kit", () => {
  const sb = optionCompareStoryboard(["s01", "s02", "s03", "s04"], ["a", "b", "c", "d"], ["A", "B", "C", "D"], "Sạc GaN", "sales");
  const types = sb.scenes.map((s) => s.type);
  const allowed = new Set(["stack", "option", "pick", "focus", "rule", "outro", "teaser"]);
  assert.ok(types.every((t) => allowed.has(t)), `types=${types}`);
  assert.equal(types[0], "stack");
  assert.ok(["pick", "outro"].includes(types[types.length - 1]), `last=${types[types.length - 1]}`);
  assert.deepEqual(sb.scenes.map((s) => s.id), ["s01", "s02", "s03", "s04"]);
});

console.log("\n=== 7. Prompt nâng cấp + multi-tier LLM ===");
test("system prompt có few-shot + cấm văn máy", () => {
  const sys = getDraftSystemPrompt("option-compare", "comparison");
  assert.ok(/ví dụ/i.test(sys), "thiếu few-shot examples");
  assert.ok(/tối ưu hóa/.test(sys) && /lực căng ổn định/.test(sys), "thiếu danh sách cấm văn máy");
  assert.ok(/mandatory_specs|thông số bắt buộc/i.test(sys), "thiếu quy tắc mandatory_specs");
});
test("buildDraftUserPrompt nhận mandatoryTokens", () => {
  const user = buildDraftUserPrompt({ kit: "option-compare", intent: "comparison", sceneCount: 4, prompt: P1, mandatoryTokens: ["65W", "350k"] });
  assert.ok(/mandatory_tokens/.test(user), "thiếu mandatory_tokens");
  assert.ok(user.includes("65W") && user.includes("350k"));
});
test("simple-draft.mjs có multi-tier cloud LLM", () => {
  const src = fs.readFileSync(path.join(app, "tools/simple-draft.mjs"), "utf8");
  for (const needle of ["CLOUD_LLM_PROVIDER", "CLOUD_LLM_API_KEY", "CLOUD_LLM_MODEL", "callCloudLlm", "anthropic", "generativelanguage", "openai"]) {
    assert.ok(new RegExp(needle, "i").test(src), `thiếu ${needle}`);
  }
});

console.log(`\n${failures.length ? "FAIL" : "PASS"}: ${pass}/${pass + failures.length} assertions groups`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
