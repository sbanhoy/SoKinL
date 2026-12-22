#!/usr/bin/env node
// make-manifest.mjs — ghi sokinl-core/pipeline/MANIFEST.json + sokinl-core/pipeline/merges/<f>.diff.
// baseSha lấy đúng sha256 của biến thể chuẩn trong báo cáo đo lõi (c16); sha là sha256 nội dung LÕI sau khi gộp.
//   node tools/core/make-manifest.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const CORE = path.join(WS, "sokinl-core/pipeline");
const SCR = path.join(CORE, "scripts");
const audit = JSON.parse(readFileSync(path.join(WS, ".agents/reports/claude-2026-11-14/core-audit/core-audit.json"), "utf8"));
const matrix = JSON.parse(readFileSync(path.join(WS, ".agents/reports/claude-2026-11-13/kit-matrix/kit-matrix.json"), "utf8"));
const kitDir = Object.fromEntries(matrix.kits.map((k) => [k.id, k.templateDir]));
const lf = (s) => s.replace(/\r\n/g, "\n");
const sha = (s) => createHash("sha256").update(s).digest("hex");

const FAMILIES = ["render-and-verify.mjs", "snapshot-scenes.mjs", "build-timeline.mjs", "timeline-config.mjs",
  "check-storyboard.mjs", "generate-voiceover.mjs", "inject-timing.mjs", "match-script-words.mjs", "project-io.mjs",
  "resolve-sfx-cues.mjs", "schedule-voice-lines.mjs", "tts-engines.mjs", "vieneu-env.mjs", "align-voiceover.mjs"];

// Hợp đồng gộp: mỗi họ ghi rõ đã gộp biến thể nào + vì sao. Không gộp thì để rỗng và nội dung phải y bản chuẩn.
const MERGES = {
  "render-and-verify.mjs": { ids: ["4181c3c5", "seek2mp4-20261222"], notes: "Gộp bugfix đường dẫn tương đối trong data/render-report.json từ 4181c3c5 (big-canvas): project chép sang máy khác vẫn đọc được. Không lấy aca1ec60 (engine Remotion khác hợp đồng). 22/12/2026 (anh Long duyệt 21/12): chọn máy dựng qua tools/seek2mp4/engine.mjs, seek2mp4 khi kit chỉ GSAP, còn lại hoặc lỗi thì HyperFrames; report ghi thêm engine." },
  "build-timeline.mjs": { ids: ["231d87b7", "33fcdbcc", "a98bb75f", "e349085f"], notes: "Gốc 7cb0d1db (có khối ghi duration). Thêm mode --music-only từ 231d87b7+33fcdbcc (encode kèm -t D), hook validateRecipe có điều kiện từ a98bb75f (chỉ khi project có data/recipe.json + lib/validate-recipe.mjs), và inject flow art/plan/template từ e349085f (chỉ khi project có file flow). Cờ --lenient chuyển xuống resolve-sfx-cues." },
  "timeline-config.mjs": { ids: ["a515b08a", "09540fd7"], notes: "Gốc f0cf0d9d (đã có V5 soft anchor + kẹp beat 05/11). Thêm tham số override {bpm,beat0,arrangement,anchors} từ a515b08a (tech) và 09540fd7 (food-recipe); không lấy 2 bản đó vì chúng thiếu V5 fix." },
  "check-storyboard.mjs": { ids: ["8fad9071", "113e5a18"], notes: "Gộp cảnh báo transition lặp (2 cảnh liền nhau cùng transition khác none) từ 8fad9071 (tech) — 113e5a18 cùng nội dung, khác CRLF." },
  "generate-voiceover.mjs": { ids: ["a9b0aee8"], notes: "Gộp hook intake/framejam từ a9b0aee8 (kids-story) thành hook cấu hình: chỉ chạy khi có data/intake.json, bridge nằm ngoài lõi nên tìm mới nạp, thiếu thì bỏ qua và đọc script.json." },
  "inject-timing.mjs": { ids: ["ced0e855"], notes: "Gộp inject FLOW_ART/FLOW_PLAN/KIT_TEMPLATE_FILE từ ced0e855 (kids-story) thành tham số tuỳ chọn flow; không truyền flow thì index.html không đổi." },
  "project-io.mjs": { ids: ["bc4b85bf"], notes: "Gộp bugfix spokenText nhận string và trả \"\" khi thiếu say/text từ bc4b85bf (food-recipe), tránh crash khi line không phải object." },
  "resolve-sfx-cues.mjs": { ids: ["fc204fed"], notes: "Gộp fallback khoan dung từ fc204fed (kids-story) thành cờ --lenient / {lenient}; mặc định vẫn throw để không giấu lỗi data." },
  "schedule-voice-lines.mjs": { ids: ["giong-chong-20261222"], notes: "22/12/2026 (anh Long: «xử lý ngay»): lời mới dài hơn giọng mẫu thì mốc cảnh cũ đè lên giọng cảnh trước; nay dời cảnh ra sau giọng cảnh trước và bỏ neo câu. Gộp hai bản vá riêng của english-listening và travel-spot. Bản gốc để so là kit-kinetic-type (kit đó không gọi scheduler) nên bản chép ở đó giữ nguyên." },
  "tts-engines.mjs": { ids: ["0d5a171e"], notes: "Gộp engine macsay (macOS say, offline) + mkdir vo/ trước khi ghi từ 0d5a171e (english-listening); không phá engine cũ." },
  "align-voiceover.mjs": { ids: ["p11-no-words-20261124"], notes: "P11 (53e18f7, phiên Claude Mac 24/11): nghe 0 chữ nhưng audio có tiếng thì chia đều mốc câu + cảnh báo thay vì dừng; im lặng thật vẫn dừng (lib/no-words-policy.mjs)." },
};

// File phụ (role=dep) đã sửa trong lõi: khai báo ở đây thì được phép lệch bản gốc của kit.
const DEP_MERGES = {
  "lib/render-audio-mix.mjs": { ids: ["claude-sfx-fallback-20261115"], notes: "Thiếu file SFX (vd cue mặc định synth-pop ở kit chỉ có pop/swish/chime) thì pickSfx() chọn SFX cùng loại có sẵn, không có thì bỏ cue + cảnh báo, không dừng build (lỗi thật 15/11: english-listening, farm)." },
};

const files = [];
for (const fam of FAMILIES) {
  const entry = audit.families.find((f) => f.name === fam);
  const variant = entry.variants.find((v) => String(v.sha256).startsWith(String(entry.canonical.base).slice(0, 8)));
  const kit = variant.kits[0];
  const kitRoot = kitDir[kit];
  const rel = [`scripts/${fam}`, `scripts/lib/${fam}`].find((r) => existsSync(path.join(kitRoot, r)));
  const baseText = lf(readFileSync(path.join(kitRoot, rel), "utf8"));
  const coreText = readFileSync(path.join(SCR, fam), "utf8");
  const merged = MERGES[fam]?.ids || [];
  if (merged.length) {
    mkdirSync(path.join(CORE, "merges"), { recursive: true });
    const tmpBase = path.join(CORE, "merges", `.base-${fam}`);
    const tmpCore = path.join(CORE, "merges", `.core-${fam}`);
    writeFileSync(tmpBase, baseText);
    writeFileSync(tmpCore, coreText);
    let diff = "";
    try {
      diff = execFileSync("diff", ["-u", "--label", `a/${fam} (bản chuẩn ${String(entry.canonical.base).slice(0, 8)})`,
        "--label", `b/${fam} (lõi đã gộp)`, tmpBase, tmpCore], { encoding: "utf8" });
    } catch (e) {
      diff = e.stdout || "";
    }
    writeFileSync(path.join(CORE, "merges", `${fam}.diff`), diff);
    execFileSync("rm", ["-f", tmpBase, tmpCore]);
    if (sha(coreText) === sha(baseText)) throw new Error(`${fam}: khai báo gộp nhưng nội dung y bản chuẩn — bỏ khỏi MERGES hoặc gộp thật`);
  } else if (sha(coreText) !== sha(baseText)) {
    throw new Error(`${fam}: không khai báo gộp nhưng nội dung khác bản chuẩn (${sha(coreText).slice(0, 8)} != ${sha(baseText).slice(0, 8)})`);
  }
  files.push({
    name: fam,
    role: "family",
    baseSha: variant.sha256,
    sha: sha(coreText),
    baseLfSha: sha(baseText),
    lines: coreText.split("\n").length - 1,
    merged,
    mergeNotes: MERGES[fam]?.notes || "Giữ nguyên bản chuẩn; chỉ chuẩn hoá CRLF→LF.",
    from: kitRoot,
    basePath: rel,
    targets: [rel],
  });
}

// File phụ mà 14 họ import (lib/*, …) — lõi tự đủ, không họ nào phải mượn file của kit.
const importReport = JSON.parse(readFileSync(path.join(CORE, "import-report.json"), "utf8"));
for (const d of importReport.deps) {
  const coreText = readFileSync(path.join(SCR, d.file), "utf8");
  const srcText = lf(readFileSync(path.join(kitDir[d.kit], d.from), "utf8"));
  if (sha(coreText) !== sha(srcText) && !DEP_MERGES[d.file] && !readFileSync(path.join(SCR, d.file), "utf8").startsWith("// Shim:")) {
    throw new Error(`dep ${d.file}: nội dung lệch bản gốc của kit ${d.kit}`);
  }
  files.push({
    name: path.basename(d.file),
    role: "dep",
    path: d.file,
    baseSha: sha(srcText),
    sha: sha(coreText),
    merged: DEP_MERGES[d.file]?.ids || [],
    mergeNotes: DEP_MERGES[d.file]?.notes || (readFileSync(path.join(SCR, d.file), "utf8").startsWith("// Shim:") ? "Shim re-export, không chứa mã." : "Lấy đúng bản của kit nguồn; chuẩn hoá CRLF→LF."),
    from: path.join(kitDir[d.kit], d.from),
  });
}

writeFileSync(path.join(CORE, "MANIFEST.json"), JSON.stringify({ version: "1", generatedAt: new Date().toISOString(), files }, null, 1) + "\n");
console.log(`MANIFEST: ${files.length} file (${files.filter((f) => f.role === "family").length} họ, ${files.filter((f) => f.role === "dep").length} phụ thuộc, ${Object.keys(MERGES).length} họ có gộp)`);
