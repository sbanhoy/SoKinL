// Self-test suite cho toàn bộ kit SoKinL AI (26 kit sau đợt golive 2026-11-04).
// Pure offline test: no HTTP server, no file writing, no network.
// Asserts mode === kit, style in styles, runtime in outputLength, aspect (16:9 for profile-intro, 9:16 for others).

import assert from "node:assert/strict";
import fs from "node:fs";
import { KITS, KIT_LIST } from "../kits.mjs";
import { routeForKit, routeRequest, parseOutputLength } from "../router.mjs";

console.log("=== Self-test 26 SoKinL AI Kits: routeForKit & consistency ===\n");

const EXPECTED_KITS = [
  "farm",
  "tech",
  "comic",
  "option-compare",
  "explainer",
  "product-promo",
  "profile-intro",
  "english-learning",
  "big-canvas",
  "unboxing",
  "kids-story",
  "food-recipe",
  "book-summary",
  "travel-spot",
  "hiring",
  "learning-path",
  "myth-busting",
  "product-launch",
  "english-listening",
  "system-decode",
  "whiteboard-draw",
  "beat-motion",
  "math-formula",
  "niche-explainer",
  "stickman-meme",
];

// Verify registry contains exactly the kits the roadmap marks live.
// Con số đi theo .agents/state/kit-roadmap.md (nguồn sự thật), không hard-code: roadmap đổi thì
// test đổi theo, còn kit bị xoá khỏi registry mà roadmap vẫn "live" thì test vẫn bắt được.
const roadmapPath = new URL("../../../.agents/state/kit-roadmap.md", import.meta.url);
let liveSlots = null;
try { liveSlots = fs.readFileSync(roadmapPath, "utf8").split("\n").filter((l) => /^\|\s*\d{2}\s*\|/.test(l) && /\blive\b/i.test(l)).length; } catch {}
if (liveSlots) {
  assert.strictEqual(KIT_LIST.length, liveSlots, `KITS registry phải khớp roadmap (${liveSlots} kit live), hiện có ${KIT_LIST.length}`);
}
for (const id of EXPECTED_KITS) {
  assert.ok(KITS[id], `Kit "${id}" thiếu trong KITS registry`);
}

let passedCount = 0;

for (const kitId of EXPECTED_KITS) {
  const kit = KITS[kitId];
  try {
    // 1. routeForKit without prompt (defaults)
    const r = routeForKit(kitId);

    // Assert mode and kit
    assert.strictEqual(r.mode, kitId, `Kit ${kitId}: route.mode ("${r.mode}") !== "${kitId}"`);
    assert.strictEqual(r.kit, kitId, `Kit ${kitId}: route.kit ("${r.kit}") !== "${kitId}"`);

    // Assert style is valid for kit
    const validStyles = kit.styles.map((s) => s.id);
    assert.ok(
      validStyles.includes(r.style),
      `Kit ${kitId}: style "${r.style}" không thuộc styles của kit: [${validStyles.join(", ")}]`,
    );

    // Assert aspect: profile-intro must be 16:9, all other 8 kits 9:16
    const expectedAspect = kitId === "profile-intro" ? "16:9" : kitId === "stickman-meme" ? "1:1" : "9:16";
    assert.strictEqual(
      r.aspect,
      expectedAspect,
      `Kit ${kitId}: aspect "${r.aspect}" !== "${expectedAspect}"`,
    );
    assert.strictEqual(
      r.aspect,
      kit.aspect,
      `Kit ${kitId}: aspect "${r.aspect}" !== kit.aspect ("${kit.aspect}")`,
    );

    // Assert runtime within outputLength
    const range = parseOutputLength(kit.outputLength);
    assert.ok(range, `Kit ${kitId}: không parse được outputLength "${kit.outputLength}"`);
    assert.ok(
      r.runtime >= range.min && r.runtime <= range.max,
      `Kit ${kitId}: runtime ${r.runtime}s nằm ngoài khoảng outputLength [${range.min}, ${range.max}] ("${kit.outputLength}")`,
    );

    // Assert label and styleWhy are non-empty
    assert.ok(typeof r.label === "string" && r.label.length > 0, `Kit ${kitId}: label không hợp lệ`);
    assert.ok(typeof r.styleWhy === "string" && r.styleWhy.length > 0, `Kit ${kitId}: styleWhy rỗng`);

    // 2. routeForKit with a conflicting prompt — kit must still win
    const conflictingPrompt = "Làm video bán mật ong rừng hũ chanh đặc sản cho nhà vườn";
    const rConflict = routeForKit(kitId, conflictingPrompt);
    assert.strictEqual(
      rConflict.mode,
      kitId,
      `Kit ${kitId}: khi prompt mang tín hiệu khác, mode vẫn phải là "${kitId}" (kit thắng)`,
    );
    assert.strictEqual(rConflict.kit, kitId);

    // 3. routeRequest with forcedKit
    const rForced = routeRequest(conflictingPrompt, { forcedKit: kitId });
    assert.strictEqual(
      rForced.mode,
      kitId,
      `Kit ${kitId}: routeRequest({ forcedKit: "${kitId}" }) mode phải là "${kitId}"`,
    );

    console.log(
      `  [PASS] ${kitId.padEnd(16)} | mode=${r.mode.padEnd(16)} | aspect=${r.aspect.padEnd(4)} | runtime=${String(r.runtime).padStart(2)}s (${kit.outputLength.padEnd(9)}) | style=${r.style.padEnd(15)} | "${r.label}"`,
    );
    passedCount++;
  } catch (err) {
    console.error(`  [FAIL] ${kitId}: ${err.message}`);
    process.exit(1);
  }
}

console.log(`\n Kết quả: ${passedCount}/${EXPECTED_KITS.length} kit PASS tự kiểm tra!`);
process.exit(0);
