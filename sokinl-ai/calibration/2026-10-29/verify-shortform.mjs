// Verification oracle for the short-form 60–90s standard (2026-10-29).
// Contract: sokinl-ai/docs/CONTENT-STANDARD-SHORT-60-90S.md
// usage: node sokinl-ai/calibration/2026-10-29/verify-shortform.mjs
// NOTE: file này do DSH viết, worker KHÔNG được sửa.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, "../../app");

function pathTo(base, rel) {
  const p = path.join(base, rel);
  if (!fs.existsSync(p)) throw new Error(`missing module: ${p}`);
  return p;
}

const { countWords, normalizeSpokenNumbers } = await import(pathTo(app, "tools/spoken-vietnamese.mjs"));
const {
  planShortform,
  estimateDraftDuration,
  validateHookBait,
  buildDraftUserPrompt,
  getDraftSystemPrompt,
  draftProject,
} = await import(pathTo(app, "tools/simple-draft.mjs"));

// Force the deterministic fallback tier for end-to-end tests (no network/LLM).
process.env.DRAFT_LLM_DISABLE = "1";

let pass = 0;
const failures = [];
async function test(name, fn) {
  try {
    await fn();
    pass++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failures.push(`${name}: ${err.message}`);
    console.error(`  ✗ ${name}\n    ${err.message}`);
  }
}

const BEAT_IDS = ["hook", "thesis", "arg1", "arg2", "caveat", "decision", "cta"];

console.log("=== 1. planShortform(runtime) ===");
await test("runtime 45 (<60) -> null (giữ hành vi cũ)", () =>
  assert.equal(planShortform(45), null));

for (const [runtime, expectedCount] of [[60, 14], [75, 18], [90, 21]]) {
  await test(`runtime ${runtime}: sceneCount ${expectedCount}, 7 beat, tổng cảnh khớp`, () => {
    const plan = planShortform(runtime);
    assert.ok(plan, "plan null");
    assert.equal(plan.format, "shortform");
    assert.equal(plan.sceneCount, expectedCount);
    assert.ok(
      plan.targetWords >= Math.round(runtime * 2.5) && plan.targetWords <= Math.round(runtime * 2.7),
      `targetWords ${plan.targetWords} ngoài [runtime×2.5, runtime×2.7]`,
    );
    assert.deepEqual(plan.beats.map((b) => b.id), BEAT_IDS);
    const sum = plan.beats.reduce((s, b) => s + b.scenes, 0);
    assert.equal(sum, plan.sceneCount, `tổng beat ${sum} != sceneCount ${plan.sceneCount}`);
    assert.ok(plan.beats.every((b) => Number.isInteger(b.scenes) && b.scenes >= 1), "có beat < 1 cảnh");
    assert.equal(plan.beats[0].scenes, 1, "hook phải 1 cảnh");
    assert.equal(plan.beats[6].scenes, 1, "cta phải 1 cảnh");
  });
}

console.log("=== 2. estimateDraftDuration(scenes) ===");
await test("60/75/90s: tổng từ đúng mục tiêu -> ước lượng trong 60–90s và ≈ runtime", () => {
  for (const runtime of [60, 75, 90]) {
    const plan = planShortform(runtime);
    const base = Math.floor(plan.targetWords / plan.sceneCount);
    const rem = plan.targetWords - base * plan.sceneCount;
    const scenes = Array.from({ length: plan.sceneCount }, (_, i) => ({
      voiceover: Array(base + (i < rem ? 1 : 0)).fill("từ").join(" "),
    }));
    const est = estimateDraftDuration(scenes);
    assert.ok(Number.isFinite(est), `runtime ${runtime}: est không phải số`);
    assert.ok(est >= runtime * 0.85 && est <= runtime * 1.1, `runtime ${runtime}: est ${est} ngoài [×0.85, ×1.1]`);
    assert.ok(est >= 60 && est <= 90, `runtime ${runtime}: est ${est} ngoài 60–90s`);
  }
});

console.log("=== 3. validateHookBait(hook) — luật 30% ===");
const GOOD_HOOKS = [
  "Đi công tác, anh mang một củ sạc hay hai cục?",
  "In PETG ở 300mm/s hay bị kéo sợi, đứt.",
  "Mua sai cục sạc, tốn thêm 300k.",
  "Cùng 14 triệu, máy bé hơn lại dựng 4K mượt hơn.",
];
for (const hook of GOOD_HOOKS) {
  await test(`nhận hook mồi tốt: "${hook}"`, () => {
    const res = validateHookBait(hook);
    assert.equal(typeof res?.ok, "boolean", "trả về {ok, errors}");
    assert.equal(res.ok, true, `bị từ chối: ${(res.errors || []).join("; ")}`);
  });
}
const BAD_HOOKS = [
  "Hôm nay chúng ta sẽ tìm hiểu về máy in 3D.",
  "Bạn có biết máy in 3D giá bao nhiêu không?",
  "Video này nói về một chủ đề khá thú vị.",
  "Hãy cùng xem nội dung dưới đây nhé mọi người.",
  "Máy in 3D nào cũng có thể chạy nhanh hơn nếu bạn biết cách chỉnh đúng thông số và làm nóng đúng lúc.",
  "",
];
for (const hook of BAD_HOOKS) {
  await test(`từ chối hook không đạt: "${hook.slice(0, 45)}…"`, () => {
    const res = validateHookBait(hook);
    assert.equal(res.ok, false, "hook xấu lại được chấp nhận");
    assert.ok(Array.isArray(res.errors) && res.errors.length > 0, "phải có errors[]");
  });
}

console.log("=== 4. prompt nhúng chuẩn 60–90s ===");
await test("buildDraftUserPrompt có beat map + luật 30% + số cảnh", () => {
  const plan = planShortform(75);
  const p = buildDraftUserPrompt({
    kit: "tech",
    intent: "knowledge",
    sceneCount: plan.sceneCount,
    prompt: "Mac Mini M4 16GB dựng video 4K tiết kiệm điện giá 14 triệu",
    plan,
  });
  for (const kw of ["HOOK MỒI", "LUẬN ĐỀ", "PHẢN BIỆN", "CTA", "30%", "18"]) {
    assert.ok(p.includes(kw), `thiếu "${kw}" trong user prompt`);
  }
});
await test("getDraftSystemPrompt shortform nhúng video mồi + 30%", () => {
  const sp = getDraftSystemPrompt("tech", "knowledge", { shortform: true });
  assert.ok(sp.includes("video mồi"), "thiếu 'video mồi'");
  assert.ok(sp.includes("30%"), "thiếu '30%'");
});

console.log("=== 5. draftProject end-to-end (fallback deterministic) ===");
const mkProject = () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "shortform-"));
  fs.mkdirSync(path.join(d, "data"), { recursive: true });
  return d;
};

await test("runtime=75 -> 14–22 cảnh, ước lượng 60–90s, không cảnh rỗng, storyboard khớp", async () => {
  const dir = mkProject();
  const res = await draftProject({
    dir,
    kit: "tech",
    prompt: "Mac Mini M4 16GB dựng video 4K tiết kiệm điện giá 14 triệu",
    runtime: 75,
  });
  assert.ok(res.scenes.length >= 14 && res.scenes.length <= 22, `scenes ${res.scenes.length}`);
  const est = estimateDraftDuration(res.scenes);
  assert.ok(est >= 60 && est <= 90, `est ${est} ngoài 60–90s`);
  for (const s of res.scenes) {
    assert.ok(String(s.voiceover || "").trim().length >= 3, `cảnh ${s.id} voiceover rỗng`);
    const w = countWords(normalizeSpokenNumbers(s.voiceover));
    assert.ok(w <= 15, `cảnh ${s.id} đọc ${w} từ (>15)`);
  }
  assert.equal(res.storyboard.scenes.length, res.scenes.length, "storyboard lệch số cảnh");
  const saved = JSON.parse(fs.readFileSync(path.join(dir, "data/script.json"), "utf8"));
  assert.equal(saved.scenes.length, res.scenes.length, "script.json lệch số cảnh");
  const hook = res.hook_selection?.selected_hook || res.scenes[0]?.voiceover;
  assert.equal(validateHookBait(hook).ok, true, `hook fallback chưa đạt luật 30%: "${hook}"`);
});

await test("runtime=30 giữ hành vi cũ: 4–5 cảnh, dưới 60s", async () => {
  const dir = mkProject();
  const res = await draftProject({
    dir,
    kit: "farm",
    prompt: "Xoài sấy dẻo vị chua ngọt tự nhiên",
    runtime: 30,
  });
  assert.ok(res.scenes.length >= 4 && res.scenes.length <= 5, `scenes ${res.scenes.length}`);
  assert.ok(estimateDraftDuration(res.scenes) < 60, "video ngắn 30s lại > 60s");
});

console.log("\n==================================================");
if (failures.length) {
  console.error(`FAIL: ${pass}/${pass + failures.length}`);
  for (const f of failures) console.error(` - ${f}`);
  process.exit(1);
}
console.log(`PASS: ${pass}/${pass}`);
