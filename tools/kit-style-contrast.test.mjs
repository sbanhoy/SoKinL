#!/usr/bin/env node
// tools/kit-style-contrast.test.mjs — test cho cổng tương phản chữ/nền (plan 2026-11-07-kit-style-contrast).
//
// Chạy: node --test tools/kit-style-contrast.test.mjs
// Phần chậm (gọi hyperframes thật) chỉ chạy khi đặt KSC_SLOW=1.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import zlib from "node:zlib";
import path from "node:path";
import {
  CONTRAST_VERDICTS,
  ALL_VERDICTS,
  NO_TEXT_VERDICT,
  VANISHED_VERDICT,
  SURFACE_STUCK_VERDICT,
  SURFACE_DARK_L,
  SURFACE_MIN_SIDE,
  isBlockLike,
  DEFAULT_STYLES,
  captionThreshold,
  captionWarnings,
  parseValidateJson,
  parseColor,
  relativeLuminance100,
  isNearWhiteSurface,
  surfaceStuckElements,
  classifyKit,
  vanishedElements,
  identityCounts,
  formatRow,
  summarize,
  writeReports,
  writeSurfaceReport,
  lintLiteralPalette,
  declarationProps,
  ownsTextOrBackgroundPaint,
  detectBlindTextColor,
  isBlindColorValue,
  AA_NORMAL,
  AA_LARGE,
  parseFontSizePx,
  parseFontWeight,
  isLargeText,
  compositeColorOver,
  contrastRatio,
  resolveTextColor,
  selectTextRepresentatives,
  summarizeTextMeasurement,
  splitTextViolations,
  textEvidenceForReport,
  blindTextKits,
  varFallbackSpans,
  collectDefinedTokens,
  textKey,
  resolvePaintBackground,
  TEXT_MAX_UNMEASURED_RATIO,
  writeFileAtomic,
  decodePngRgb,
  backgroundClustersFromPixels,
} from "./kit-style-contrast.mjs";

const styled = JSON.parse(
  fs.readFileSync(new URL("./fixtures/kit-style-contrast/woodcut-styled.json", import.meta.url), "utf8")
);

test("hằng số", () => {
  assert.deepEqual(CONTRAST_VERDICTS, ["PASS", "STYLE-BROKEN", "ALREADY-BROKEN", "NO-DATA", "UNMEASURED"]);
  assert.deepEqual(DEFAULT_STYLES, { dark: "midnight-launch", light: "mono-changelog" });
});

test("ngưỡng FAIL = WCAG AA thuần: large 3.0, còn lại 4.5", () => {
  assert.equal(captionThreshold("span.cw", true), 3.0);
  assert.equal(captionThreshold("#wc-captions span", false), 4.5);
  assert.equal(captionThreshold(".wc-title", true), 3.0);
  assert.equal(captionThreshold(".wc-credit", false), 4.5);
});

test("captionWarnings: caption large ratio 3.31 chỉ cảnh báo, không phải lỗi", () => {
  const entries = [
    { selector: "span.cw", text: "lửa,", ratio: 3.31, large: true, time: 16.5, fg: "rgb(129,119,107)", bg: "rgb(50,39,31)" },
    { selector: "span.cw", text: "người", ratio: 4.6, large: true, time: 16.5, fg: "", bg: "" },
    { selector: ".wc-title", text: "T", ratio: 3.4, large: true, time: 16.5, fg: "", bg: "" },
  ];
  const warns = captionWarnings(entries);
  assert.equal(warns.length, 1);
  assert.equal(warns[0].text, "lửa,");
  assert.equal(warns[0].ratio, 3.31);
});

test("captionWarnings: caption dưới 3.0 là lỗi cổng, không nằm trong cảnh báo", () => {
  const warns = captionWarnings([{ selector: "span.cw", text: "x", ratio: 1.03, large: true, time: 1, fg: "", bg: "" }]);
  assert.equal(warns.length, 0);
});

test("parseValidateJson tách được entries", () => {
  const r = parseValidateJson(JSON.stringify(styled));
  assert.ok(r.entries.length > 0);
  assert.equal(typeof r.entries[0].ratio, "number");
});

test("parseValidateJson ném lỗi khi không có JSON", () => {
  assert.throws(() => parseValidateJson("không phải json"), /không đọc được JSON/);
});

test("parseValidateJson ném lỗi tiếng Việt khi JSON thiếu mảng contrast", () => {
  assert.throws(() => parseValidateJson('{"ok":true}'), /không có mảng "contrast"/);
});

test("classify: gốc sạch, sau Style có vi phạm → STYLE-BROKEN", () => {
  const r = classifyKit({
    baseline: { entries: [], contrastFailures: 0 },
    styled: parseValidateJson(JSON.stringify(styled)),
  });
  assert.equal(r.verdict, "STYLE-BROKEN");
  assert.ok(r.introduced.length > 0);
  assert.ok(r.worst.ratio < 4.5);
});

test("classify: cả hai sạch → PASS", () => {
  const r = classifyKit({ baseline: { entries: [], contrastFailures: 0 }, styled: { entries: [], contrastFailures: 0 } });
  assert.equal(r.verdict, "PASS");
});

test("classify: gốc đã hỏng → ALREADY-BROKEN dù styled cũng hỏng", () => {
  const bad = {
    entries: [{ selector: ".wc-credit", text: "x", ratio: 2.1, large: false, time: 1, fg: "", bg: "" }],
    contrastFailures: 1,
  };
  const r = classifyKit({ baseline: bad, styled: bad });
  assert.equal(r.verdict, "ALREADY-BROKEN");
  assert.equal(r.preexisting.length, 1);
});

test("classify: không có entry nào → NO-DATA", () => {
  const r = classifyKit({
    baseline: { entries: [], contrastFailures: 0 },
    styled: { entries: [], contrastFailures: 0 },
    noData: true,
  });
  assert.equal(r.verdict, "NO-DATA");
});

test("classify: chữ lớn ngưỡng 3.0 nên ratio 3.2 vẫn đạt", () => {
  const big = {
    entries: [{ selector: ".wc-title", text: "T", ratio: 3.2, large: true, time: 1, fg: "rgb(1,1,1)", bg: "rgb(255,255,255)" }],
    contrastFailures: 0,
  };
  const r = classifyKit({ baseline: { entries: [], contrastFailures: 0 }, styled: big });
  assert.equal(r.verdict, "PASS");
  assert.equal(r.styledViolations.length, 0);
});

test("formatRow chứa kit, style, kết luận và số đếm", () => {
  const line = formatRow({
    kit: "kit-woodcut-film",
    styleId: "midnight-launch",
    verdict: "STYLE-BROKEN",
    counts: { baseline: 0, styled: 28 },
    worst: { selector: "span.cw", ratio: 1.03 },
  });
  assert.match(line, /kit-woodcut-film/);
  assert.match(line, /midnight-launch/);
  assert.match(line, /STYLE-BROKEN/);
  assert.match(line, /1\.03/);
});

test("summarize đếm đủ 5 kết luận", () => {
  const s = summarize([
    { kit: "a", styleId: "s", verdict: "PASS" },
    { kit: "b", styleId: "s", verdict: "STYLE-BROKEN" },
    { kit: "c", styleId: "s", verdict: "ALREADY-BROKEN" },
    { kit: "d", styleId: "s", verdict: "NO-DATA" },
    { kit: "e", styleId: "s", verdict: "UNMEASURED" },
  ]);
  assert.deepEqual(s, { pass: 1, styleBroken: 1, alreadyBroken: 1, noData: 1, unmeasured: 1, total: 5 });
});

test("classify: số phần tử đo tụt mạnh sau Style → UNMEASURED, không phải PASS", () => {
  // Đúng ca color-mix: Chrome serialize thành color(srgb ...) nên hyperframes bỏ qua phần tử.
  const baseline = { entries: Array.from({ length: 36 }, () => ({ selector: "span.cw", text: "x", ratio: 5, large: true, time: 1, fg: "", bg: "" })) };
  const styled = { entries: Array.from({ length: 8 }, () => ({ selector: "span.cw", text: "y", ratio: 17, large: true, time: 1, fg: "", bg: "" })) };
  const r = classifyKit({ baseline, styled });
  assert.equal(r.verdict, "UNMEASURED");
  assert.equal(r.measurementCollapsed, true);
});

test("fixture thật: baseline woodcut PASS, styled STYLE-BROKEN, worst 1.03 span.cw", () => {
  const baseline = parseValidateJson(
    fs.readFileSync(new URL("./fixtures/kit-style-contrast/woodcut-baseline.json", import.meta.url), "utf8")
  );
  const r = classifyKit({ baseline, styled: parseValidateJson(JSON.stringify(styled)) });
  assert.equal(r.verdict, "STYLE-BROKEN");
  assert.equal(r.counts.baseline, 0);
  assert.ok(r.counts.styled >= 20);
  assert.equal(r.worst.selector, "span.cw");
  assert.ok(r.worst.ratio < 1.1);
  // caption mờ chủ ý ở bản gốc: có cảnh báo, không phải lỗi
  assert.ok(r.captionWarnings.length > 0);
});

test("lint: rgba literal trùng palette paper → 1 kết quả, alpha thật", () => {
  const css = `:root {\n  --wc-paper: var(--paper, #efe6d4);\n  --wc-paper-42: rgba(239, 230, 212, 0.42);\n}`;
  const hits = lintLiteralPalette(css, { paperHex: "#efe6d4", inkHex: "#2a1f16" });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].matches, "paper");
  assert.equal(hits[0].alpha, 0.42);
  assert.equal(hits[0].prop, "--wc-paper-42");
  assert.equal(hits[0].line, 3);
});

test("lint: color-mix đi qua var() thì 0 kết quả", () => {
  const css = ":root { --wc-paper-42: color-mix(in srgb, var(--paper) 42%, transparent); }";
  assert.equal(lintLiteralPalette(css, { paperHex: "#efe6d4", inkHex: "#2a1f16" }).length, 0);
});

test("lint: hex lệch >3/kênh thì 0 kết quả", () => {
  const css = ":root { --x: #123456; }";
  assert.equal(lintLiteralPalette(css, { paperHex: "#efe6d4", inkHex: "#2a1f16" }).length, 0);
});

test("lint: bắt stroke='%23rrggbb' trong data URI", () => {
  const css = `:root { --wc-hatch: url("data:image/svg+xml;utf8,<svg><path d='M0 14' stroke='%232a1f16'/></svg>"); }`;
  const hits = lintLiteralPalette(css, { paperHex: "#efe6d4", inkHex: "#2a1f16" });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].matches, "ink");
  assert.equal(hits[0].prop, "data-uri");
});

test("lint: token gốc --wc-ink: var(--ink, #2a1f16) không bị bắt (đi qua var)", () => {
  const css = ":root { --wc-ink: var(--ink, #2a1f16); }";
  assert.equal(lintLiteralPalette(css, { paperHex: "#efe6d4", inkHex: "#2a1f16" }).length, 0);
});

test("runKit woodcut chạy thật: đo được phần tử, không NO-DATA, không nuốt lỗi", { skip: !process.env.KSC_SLOW }, async () => {
  const { runKit, CONTRAST_VERDICTS } = await import("./kit-style-contrast.mjs");
  const r = await runKit("kit-woodcut-film", { styleId: "midnight-launch" });
  assert.equal(r.kit, "kit-woodcut-film");
  assert.ok(CONTRAST_VERDICTS.includes(r.verdict));
  // woodcut.css đã được sửa sang color-mix (Task 5, 2026-11-07) nên giờ phải PASS; bằng chứng cổng
  // bắt được lỗi cũ nằm ở test "fixture thật" (dữ liệu validate chụp trước khi sửa: 28 lỗi, ratio 1.03).
  assert.equal(r.verdict, "PASS");
  assert.equal(r.counts.styled, 0);
  assert.ok(r.counts.entriesStyled > 10, `chỉ đo được ${r.counts.entriesStyled} phần tử, nghi validate hỏng`);
  assert.deepEqual(r.errors, []);
  // PASS = mọi phần tử đạt ngưỡng CỦA NÓ, không phải "mọi phần tử > 4.5": caption `span.cw` là chữ
  // lớn (ngưỡng 3.0) nên ratio 3.39 vẫn PASS và được ghi ở captionWarnings. Assertion cũ (> 4.5)
  // sai sẵn từ trước, chỉ chưa lộ vì test này bị skip.
  assert.ok(r.worst && r.worst.ratio >= 3.0, `worst ratio ${r.worst && r.worst.ratio} dưới ngưỡng chữ lớn 3.0`);
});

test("lint: CSS minify 1 dòng vẫn bắt literal (không bỏ cả dòng vì có var())", () => {
  const css = ":root{--wc-ink:var(--ink,#2a1f16);--wc-paper-42:rgba(239,230,212,.42)}";
  const hits = lintLiteralPalette(css, { paperHex: "#efe6d4", inkHex: "#2a1f16" });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].matches, "paper");
  assert.equal(hits[0].prop, "--wc-paper-42");
});

test("lint: bắt stroke=\"%23rrggbb\" trong data URI (nháy kép trong url nháy đơn)", () => {
  const css = `:root { --h: url('data:image/svg+xml;utf8,<svg><path stroke="%232a1f16"/></svg>'); }`;
  const hits = lintLiteralPalette(css, { paperHex: "#efe6d4", inkHex: "#2a1f16" });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].matches, "ink");
  assert.equal(hits[0].prop, "data-uri");
});

/* ------------------------------------------------------------------ bộ lọc thuộc tính màu */

const PAL = { paperHex: "#efe6d4", inkHex: "#2a1f16" };

test("lọc: box-shadow / text-shadow / border / outline / mask không phải màu chữ-nền", () => {
  const css = [
    ".card { box-shadow: 0 8px 24px rgba(239, 230, 212, 0.4); }",
    ".t { text-shadow: 0 2px 6px rgba(42, 31, 22, 0.5); }",
    ".b { border-bottom: 4px dashed rgba(42, 31, 22, 0.3); }",
    ".o { outline: 2px solid #efe6d4; }",
    ".m { mask-image: linear-gradient(#efe6d4, transparent); }",
    ".f { filter: drop-shadow(0 0 6px #2a1f16); }",
  ].join("\n");
  assert.deepEqual(lintLiteralPalette(css, PAL), []);
});

test("lọc: màu chữ/nền thật vẫn bắt (color, background, background-color, fill, stroke, -webkit-text-fill-color)", () => {
  const css = [
    ".a { color: rgba(42, 31, 22, 0.9); }",
    ".b { background: #efe6d4; }",
    ".c { background-color: rgba(239, 230, 212, 0.8); }",
    ".d { fill: #2a1f16; }",
    ".e { stroke: #efe6d4; }",
    ".g { -webkit-text-fill-color: #2a1f16; }",
  ].join("\n");
  const hits = lintLiteralPalette(css, PAL);
  assert.equal(hits.length, 6);
  assert.deepEqual(new Set(hits.map((h) => h.declProp)), new Set(["color", "background", "background-color", "fill", "stroke", "-webkit-text-fill-color"]));
});

test("lọc: hex nằm trong chú thích CSS không tính (nhiễu 'nền giấy #FFFDF5' trong comment)", () => {
  const css = `/* nền giấy kem #efe6d4, ink #2a1f16 */\n.real { color: #123456; }`;
  assert.deepEqual(lintLiteralPalette(css, PAL), []);
});

test("lọc: token gốc palette (--paper/--ink) không tính, token phái sinh thì tính", () => {
  const css = ":root { --paper: #efe6d4; --ink: #2a1f16; --card-line: #efe6d4; }";
  const hits = lintLiteralPalette(css, PAL);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].declProp, "--card-line");
  assert.equal(ownsTextOrBackgroundPaint("--paper"), false);
  assert.equal(ownsTextOrBackgroundPaint("--card-line"), true);
  assert.equal(ownsTextOrBackgroundPaint("box-shadow"), false);
});

test("lọc: màu trong gradient/url (pattern/ảnh nền) không tính", () => {
  const css = [
    ".bg { background: radial-gradient(#efe6d4 0%, #2a1f16 100%); }",
    ".img { background-image: url('data:image/svg+xml;utf8,<svg fill=\"#efe6d4\"/></svg>'); }",
  ].join("\n");
  assert.deepEqual(lintLiteralPalette(css, PAL), []);
});

test("lọc: token chết (không var() nào dùng để vẽ) không tính khi có paintTokens", () => {
  const css = ":root { --dead: #2a1f16; --live: #efe6d4; }";
  const hits = lintLiteralPalette(css, { ...PAL, paintTokens: new Set(["--live"]) });
  assert.equal(hits.length, 1);
  assert.equal(hits[0].declProp, "--live");
  // Không truyền paintTokens thì giữ hành vi cũ (lint một chuỗi CSS đơn lẻ).
  assert.equal(lintLiteralPalette(css, PAL).length, 2);
});

test("declarationProps đọc đúng tên thuộc tính, không cắt thành '-bottom'/'-image'", () => {
  const css = ".a { border-bottom: 1px solid #efe6d4; background-image: url(x.png); color: #2a1f16; }";
  const props = declarationProps(css);
  const at = (needle) => props[css.indexOf(needle)];
  assert.equal(at("#efe6d4"), "border-bottom");
  assert.equal(at("x.png"), "background-image");
  assert.equal(at("#2a1f16"), "color");
});

/* ------------------------------------------------------------------ NO-TEXT */

test("NO-TEXT: kit không có phần tử chữ đo được → verdict NO-TEXT kèm lý do, KHÔNG phải NO-DATA", () => {
  const r = classifyKit({
    baseline: { entries: [], contrastFailures: 0 },
    styled: { entries: [], contrastFailures: 0 },
    noText: true,
  });
  assert.equal(r.verdict, NO_TEXT_VERDICT);
  assert.equal(r.verdict, "NO-TEXT");
  assert.match(r.reason, /không có phần tử chữ/);
  assert.equal(r.counts.entriesBaseline, 0);
  assert.equal(r.counts.baseline, 0);
  assert.notEqual(r.verdict, "NO-DATA");
  assert.equal(CONTRAST_VERDICTS.includes("NO-TEXT"), false, "NO-TEXT không phải kết luận đo được");
  assert.equal(ALL_VERDICTS.includes("NO-TEXT"), true);
});

test("NO-TEXT: không tính là PASS, ra khỏi mẫu số đạt/không đạt khi summarize extended", () => {
  const entries = [
    { kit: "a", styleId: "s", verdict: "PASS" },
    { kit: "b", styleId: "s", verdict: "NO-TEXT" },
    { kit: "c", styleId: "s", verdict: "STYLE-BROKEN" },
  ];
  const legacy = summarize(entries);
  assert.deepEqual(legacy, { pass: 1, styleBroken: 1, alreadyBroken: 0, noData: 0, unmeasured: 0, total: 3 });
  const full = summarize(entries, { extended: true });
  assert.equal(full.noText, 1);
  assert.equal(full.sample, 2, "NO-TEXT phải ra khỏi mẫu số");
  assert.equal(full.noData, 0, "NO-TEXT không bị gộp vào NO-DATA");
});

test("writeReports ghi NO-TEXT thành mục riêng và mẫu số đã trừ, --include-legacy thì tính vào mẫu số", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ksc-test-"));
  const jsonPath = path.join(dir, "report.json");
  const mdPath = path.join(dir, "report.md");
  const entries = [
    { kit: "kids", styleId: "midnight-launch", verdict: "PASS", counts: { baseline: 0, styled: 0 } },
    { kit: "legacy-video", styleId: "midnight-launch", verdict: "NO-TEXT", counts: { baseline: 0, styled: 0, entriesBaseline: 0 } },
  ];
  const out = writeReports(entries, { jsonPath, mdPath, command: "test" });
  assert.equal(out.summary.noText, 1);
  assert.equal(out.summary.sample, 1);
  const md = fs.readFileSync(mdPath, "utf8");
  assert.match(md, /NO-TEXT/);
  assert.match(md, /legacy-video/);
  assert.match(md, /mẫu số đạt\/không đạt: \*\*1\*\*/);
  const withLegacy = writeReports(entries, { jsonPath, mdPath, command: "test", includeLegacy: true });
  assert.equal(withLegacy.summary.sample, 2);
  fs.rmSync(dir, { recursive: true, force: true });
});

/* ------------------------------------------------------------------ BLIND-TEXT */

test("BLIND-TEXT: bắt color dùng color-mix() (Chrome serialize thành color(srgb ...) nên bị bỏ đo)", () => {
  const css = ".hook-line { color: color-mix(in srgb, var(--paper) 32%, white); }";
  const hits = detectBlindTextColor(css);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].prop, "color");
  assert.equal(hits[0].line, 1);
  assert.equal(hits[0].selector, ".hook-line");
  assert.match(hits[0].value, /color-mix/);
});

test("BLIND-TEXT: KHÔNG bắt rgb(var(--ink-rgb) / 1) hay hex/var() trần (đo được bình thường)", () => {
  const css = [
    ".a { color: rgb(var(--ink-rgb, 29 35 41) / 1); }",
    ".b { color: var(--ink); }",
    ".c { color: #2a1f16; }",
    ".d { color: rgba(42, 31, 22, 0.9); }",
  ].join("\n");
  assert.deepEqual(detectBlindTextColor(css), []);
  assert.equal(isBlindColorValue("rgb(var(--ink-rgb) / 1)"), false);
  assert.equal(isBlindColorValue("color-mix(in srgb, red, blue)"), true);
});

test("BLIND-TEXT: chỉ xét màu CHỮ (color/fill/-webkit-text-fill-color), không xét background", () => {
  const css = [
    ".bg { background-color: color-mix(in srgb, var(--ink) 10%, transparent); }",
    ".x { fill: oklch(0.7 0.1 200); }",
  ].join("\n");
  const hits = detectBlindTextColor(css);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].prop, "fill");
});

/* ------------------------------------------------------------------ VANISHED (đo mù cấp phần tử) */

const E = (selector, text, ratio = 5) => ({ selector, text, ratio, large: true, time: 1, fg: "rgb(0,0,0)", bg: "rgb(255,255,255)" });

test("VANISHED: ca thật kit farm — 25 -> 24 phần tử (-4%), 1 phần tử biến mất bị bắt", () => {
  // 24 caption lặp (multiset: cùng selector + text nhưng nhiều mốc thời gian) + `.cta` đo ĐẠT ở lần gốc,
  // rồi BIẾN MẤT sau Style. Tương phản thật của nó ~2.1 nhưng sau Style thì không đo được nữa.
  const captions = Array.from({ length: 24 }, () => E("span.cw", "chanh mật ong"));
  const cta = E(".cta", "Mua ngay", 5);
  const baseline = { entries: [...captions, cta], contrastFailures: 0 };
  const styled = { entries: [...captions], contrastFailures: 0 };

  const r = classifyKit({ baseline, styled });
  assert.equal(r.verdict, VANISHED_VERDICT);
  assert.equal(r.verdict, "VANISHED");
  assert.equal(r.counts.entriesBaseline, 25);
  assert.equal(r.counts.entriesStyled, 24);
  assert.equal(r.vanished.length, 1);
  assert.equal(r.vanished[0].selector, ".cta");
  assert.equal(r.vanished[0].text, "Mua ngay");
  assert.match(r.reason, /BIẾN MẤT/);
  // Không phải ca tụt mạnh 20%: đây đúng là lỗ hổng mà ngưỡng cũ bỏ lọt.
  assert.equal(r.measurementCollapsed, false);
  assert.equal(r.verdict === "PASS", false, "25 -> 24 không được báo PASS");
});

test("VANISHED không báo động giả khi số phần tử bằng nhau và danh tính khớp", () => {
  const baseline = { entries: [E("span.cw", "một"), E("span.cw", "hai"), E(".cta", "Mua ngay")], contrastFailures: 0 };
  const styled = { entries: [E("span.cw", "một", 7), E("span.cw", "hai", 8), E(".cta", "Mua ngay", 9)], contrastFailures: 0 };

  const r = classifyKit({ baseline, styled });
  assert.equal(r.verdict, "PASS");
  assert.equal(r.vanished.length, 0);
  assert.equal(r.appeared.length, 0);
  assert.equal(r.counts.vanished, 0);
  assert.equal(r.counts.entriesBaseline, 3);
  assert.equal(r.counts.entriesStyled, 3);
});

test("vanishedElements: so theo MULTISET, caption lặp lại là bình thường", () => {
  const baseline = [E("span.cw", "a"), E("span.cw", "a"), E("span.cw", "b")];
  const same = [E("span.cw", "b"), E("span.cw", "a"), E("span.cw", "a")]; // đổi thứ tự không tính là mất
  assert.deepEqual(vanishedElements(baseline, same), { vanished: [], appeared: [] });
  assert.deepEqual(identityCounts(baseline).get("span.cw|a"), 2);

  // Bớt 1 lần xuất hiện của "a" ⇒ đúng 1 phần tử biến mất, không phải 2.
  const fewer = [E("span.cw", "a"), E("span.cw", "b")];
  const r = vanishedElements(baseline, fewer);
  assert.equal(r.vanished.length, 1);
  assert.equal(r.vanished[0].text, "a");
  assert.equal(r.appeared.length, 0);
});

test("vanishedElements: chiều ngược lại là appeared (để chẩn đoán, không đổi verdict)", () => {
  const r = vanishedElements([E("span.cw", "a")], [E("span.cw", "a"), E(".cta", "Mới")]);
  assert.deepEqual(r.vanished, []);
  assert.equal(r.appeared.length, 1);
  assert.equal(r.appeared[0].selector, ".cta");
});

test("VANISHED: tắt bằng allowVanish thì quay lại PASS (cờ --allow-vanish)", () => {
  const captions = Array.from({ length: 24 }, () => E("span.cw", "chanh mật ong"));
  const baseline = { entries: [...captions, E(".cta", "Mua ngay", 5)], contrastFailures: 0 };
  const styled = { entries: [...captions], contrastFailures: 0 };

  const strict = classifyKit({ baseline, styled });
  assert.equal(strict.verdict, "VANISHED");
  const relaxed = classifyKit({ baseline, styled, allowVanish: true });
  assert.equal(relaxed.verdict, "PASS");
  assert.deepEqual(relaxed.vanished, []);
});

test("VANISHED: tụt mạnh >=20% vẫn ưu tiên UNMEASURED (giữ verdict cũ), không đổi thành VANISHED", () => {
  const baseline = { entries: Array.from({ length: 36 }, () => E("span.cw", "x")), contrastFailures: 0 };
  const styled = { entries: Array.from({ length: 8 }, () => E("span.cw", "y")), contrastFailures: 0 };
  const r = classifyKit({ baseline, styled });
  assert.equal(r.verdict, "UNMEASURED");
});

test("VANISHED: phần tử gốc ĐÃ dưới ngưỡng vẫn ra ALREADY-BROKEN (giữ ưu tiên cũ), bằng chứng vẫn được giữ", () => {
  const baseline = { entries: [E("span.cw", "a"), E(".cta", "Mua ngay", 2.1)], contrastFailures: 1 };
  const styled = { entries: [E("span.cw", "a")], contrastFailures: 0 };
  const r = classifyKit({ baseline, styled });
  assert.equal(r.verdict, "ALREADY-BROKEN");
  assert.equal(r.preexisting.length, 1);
  assert.equal(r.vanished.length, 1, "vẫn ghi lại phần tử biến mất");
});

test("VANISHED: STYLE-BROKEN vẫn thắng khi vừa mất phần tử vừa có vi phạm mới", () => {
  const baseline = { entries: [E("span.cw", "a"), E(".cta", "Mua ngay")], contrastFailures: 0 };
  const styled = { entries: [E("span.cw", "a", 1.4)], contrastFailures: 1 };
  const r = classifyKit({ baseline, styled });
  assert.equal(r.verdict, "STYLE-BROKEN");
  assert.equal(r.vanished.length, 1, "vẫn giữ bằng chứng phần tử biến mất để báo cáo");
});

test("summarize: VANISHED đếm riêng, không tính là đạt, không gộp UNMEASURED", () => {
  const entries = [
    { kit: "a", styleId: "s", verdict: "PASS" },
    { kit: "b", styleId: "s", verdict: "VANISHED" },
    { kit: "c", styleId: "s", verdict: "UNMEASURED" },
  ];
  const full = summarize(entries, { extended: true });
  assert.equal(full.pass, 1);
  assert.equal(full.vanished, 1);
  assert.equal(full.unmeasured, 1);
  assert.equal(full.total, 3);
  assert.equal(full.sample, 3);
  // Hợp đồng cũ (không extended) giữ nguyên 5 khoá khi không có ca VANISHED...
  assert.deepEqual(summarize([{ verdict: "PASS" }]), { pass: 1, styleBroken: 0, alreadyBroken: 0, noData: 0, unmeasured: 0, total: 1 });
  // ...và chỉ thêm khoá `vanished` khi có ca thật (để không lặng lẽ giấu nợ đo).
  assert.equal(summarize(entries).vanished, 1);
});

test("writeReports: ghi mục VANISHED riêng kèm selector + text, không đếm là PASS", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ksc-vanish-"));
  const jsonPath = path.join(dir, "report.json");
  const mdPath = path.join(dir, "report.md");
  const entries = [
    { kit: "kit-ok", styleId: "midnight-launch", verdict: "PASS", counts: { baseline: 0, styled: 0, vanished: 0 } },
    {
      kit: "demo-farm-market-v2-chanh-mat-ong",
      styleId: "midnight-launch",
      verdict: "VANISHED",
      counts: { baseline: 0, styled: 0, entriesBaseline: 25, entriesStyled: 24, vanished: 1 },
      vanished: [{ selector: ".cta", text: "Mua ngay", ratio: 2.1 }],
    },
  ];
  const out = writeReports(entries, { jsonPath, mdPath, command: "test" });
  assert.equal(out.summary.vanished, 1);
  assert.equal(out.summary.pass, 1);
  const payload = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  assert.equal(payload.allowVanish, false);
  const md = fs.readFileSync(mdPath, "utf8");
  assert.match(md, /VANISHED/);
  assert.match(md, /Phần tử đo được ở lần gốc nhưng BIẾN MẤT/);
  assert.match(md, /\.cta/);
  assert.match(md, /Mua ngay/);
  assert.doesNotMatch(md, /kit-ok.*VANISHED/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("VANISHED nằm trong ALL_VERDICTS nhưng KHÔNG trong CONTRAST_VERDICTS (giữ hợp đồng 5 nhãn cũ)", () => {
  assert.equal(ALL_VERDICTS.includes("VANISHED"), true);
  assert.equal(CONTRAST_VERDICTS.includes("VANISHED"), false);
  assert.equal(VANISHED_VERDICT, "VANISHED");
});

/* ------------------------------------------------ SURFACE-STUCK: khối nền gần trắng giữa Style tối */

const stuckSurfaceCountFor = (probe) => surfaceStuckElements(probe).length;

const darkSurfaceProbe = (blocks = [], extra = {}) => ({
  ok: true,
  bgRole: "--paper",
  bgValue: "#0a0a0b",
  bgL: 0.3,
  paperValue: "#0a0a0b",
  paperL: 0.3,
  dark: true,
  blocks,
  ...extra,
});

test("SURFACE: parseColor + relativeLuminance100 đọc đúng rgb()/rgba()/hex/color(srgb)", () => {
  assert.deepEqual(parseColor("rgb(255, 255, 255)"), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseColor("rgba(255, 255, 255, 0.08)"), { r: 255, g: 255, b: 255, a: 0.08 });
  assert.deepEqual(parseColor("#fff"), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseColor("#0a0a0b"), { r: 10, g: 10, b: 11, a: 1 });
  const srgb = parseColor("color(srgb 1 1 1)");
  assert.ok(srgb && Math.round(srgb.r) === 255 && Math.round(srgb.b) === 255);
  assert.equal(parseColor("transparent"), null);
  assert.equal(parseColor(""), null);
  assert.equal(Math.round(relativeLuminance100(parseColor("#ffffff"))), 100);
  assert.equal(Math.round(relativeLuminance100(parseColor("#000000"))), 0);
  assert.ok(relativeLuminance100(parseColor("#0a0a0b")) < SURFACE_DARK_L, "nền midnight-launch phải là nền tối");
  assert.ok(relativeLuminance100(parseColor("#f2f2f3")) > SURFACE_DARK_L, "màu chữ sáng không được coi là nền tối");
});

test("SURFACE: card #fff cứng trong Style tối bị bắt, var(--surface) nền tối thì không", () => {
  const probe = darkSurfaceProbe([
    { selector: "div.card", bg: "rgb(255, 255, 255)", area: 40000, width: 200, height: 200, text: "Gói Pro" },
    { selector: "div.surface", bg: "rgb(21, 21, 24)", area: 40000, width: 200, height: 200, text: "Gói Basic" },
    { selector: "div.small", bg: "rgb(255, 255, 255)", area: 1200, width: 40, height: 30 },
    { selector: "div.veil", bg: "rgba(255, 255, 255, 0.08)", area: 86400, width: 320, height: 270 },
    { selector: "div.near", bg: "rgb(230, 230, 230)", area: 40000, width: 200, height: 200 },
    { selector: "div.flash", bg: "rgb(255, 255, 255)", area: 2073600, width: 1080, height: 1920, opacity: 0 },
  ]);
  const stuck = surfaceStuckElements(probe);
  assert.equal(stuck.length, 1);
  assert.equal(stuck[0].selector, "div.card");
  assert.equal(stuck[0].area, 40000);
  assert.equal(stuck[0].text, "Gói Pro");
  assert.equal(isNearWhiteSurface(parseColor("rgb(234, 234, 234)")), false, "dưới 235 không tính là gần trắng");
  assert.equal(isNearWhiteSurface(parseColor("rgba(255,255,255,0.08)")), false, "lớp phủ trong suốt không phải nền trắng");
});

test("SURFACE: Style chưa tối (L >= 60) hoặc probe lỗi thì KHÔNG báo", () => {
  const card = { selector: "div.card", bg: "rgb(255, 255, 255)", area: 40000, width: 200, height: 200 };
  assert.equal(surfaceStuckElements(darkSurfaceProbe([card], { dark: false, bgL: 92 })).length, 0);
  assert.equal(surfaceStuckElements({ ok: false, dark: false, blocks: [card], error: "không mở được Chrome" }).length, 0);
  assert.equal(surfaceStuckElements(null).length, 0);
});

test("SURFACE: classifyKit ra SURFACE-STUCK (tính như lỗi), bật allowSurfaceStuck thì quay lại PASS", () => {
  const baseline = { entries: [E("span.cw", "x")], contrastFailures: 0 };
  const styled = { entries: [E("span.cw", "x")], contrastFailures: 0 };
  const probe = darkSurfaceProbe([{ selector: "div.card", bg: "rgb(255, 255, 255)", area: 40000, width: 200, height: 200 }]);
  const strict = classifyKit({ baseline, styled, surface: probe });
  assert.equal(strict.verdict, "SURFACE-STUCK");
  assert.equal(strict.counts.stuck, 1);
  assert.match(strict.reason, /gần trắng tuyệt đối/);
  assert.equal(strict.surface.stuckCount, 1);
  const relaxed = classifyKit({ baseline, styled, surface: probe, allowSurfaceStuck: true });
  assert.equal(relaxed.verdict, "PASS");
  assert.deepEqual(relaxed.stuck, []);
  // STYLE-BROKEN vẫn thắng SURFACE-STUCK khi vừa có vi phạm tương phản mới.
  const styledBroken = { entries: [E("span.cw", "x", 1.4)], contrastFailures: 1 };
  assert.equal(classifyKit({ baseline, styled: styledBroken, surface: probe }).verdict, "STYLE-BROKEN");
});

test("SURFACE: summarize đếm riêng, KHÔNG tính là PASS, giữ hợp đồng 5 khoá cũ khi không có ca", () => {
  const entries = [
    { kit: "a", styleId: "s", verdict: "PASS" },
    { kit: "b", styleId: "s", verdict: "SURFACE-STUCK" },
  ];
  const full = summarize(entries, { extended: true });
  assert.equal(full.stuck, 1);
  assert.equal(full.pass, 1);
  assert.equal(full.total, 2);
  assert.deepEqual(summarize([{ verdict: "PASS" }]), { pass: 1, styleBroken: 0, alreadyBroken: 0, noData: 0, unmeasured: 0, total: 1 });
  assert.equal(summarize(entries).stuck, 1);
  assert.equal(ALL_VERDICTS.includes("SURFACE-STUCK"), true);
  assert.equal(CONTRAST_VERDICTS.includes("SURFACE-STUCK"), false);
  assert.equal(SURFACE_STUCK_VERDICT, "SURFACE-STUCK");
});

test("SURFACE: writeSurfaceReport ghi đủ 52 dòng kit + totals.stuck + elements", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ksc-surface-"));
  const jsonPath = path.join(dir, "surface.json");
  const entries = Array.from({ length: 52 }, (_, i) => ({
    kit: `kit-${String(i).padStart(2, "0")}`,
    styleId: "midnight-launch",
    verdict: "PASS",
    surface: { ok: true, dark: true, bgL: 0.3 },
    stuck: [],
  }));
  entries[0].verdict = "SURFACE-STUCK";
  entries[0].stuck = [{ selector: "div.card", bg: "rgb(255, 255, 255)", area: 40000, width: 200, height: 200, text: "Gói Pro" }];
  entries[1].verdict = "SURFACE-STUCK";
  entries[1].stuck = [
    { selector: "div.panel", bg: "rgb(255, 255, 255)", area: 25000, width: 250, height: 100 },
    { selector: "div.tile", bg: "rgb(250, 250, 250)", area: 9000, width: 90, height: 100 },
  ];
  const out = writeSurfaceReport(entries, { jsonPath, command: "test" });
  const payload = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  assert.equal(payload.kits.length, 52);
  assert.equal(payload.styleId, "midnight-launch");
  assert.equal(payload.totals.kits, 52);
  assert.equal(payload.totals.stuck, 2, "totals.stuck là SỐ KIT có khối trắng");
  assert.equal(payload.totals.elements, 3, "elements là tổng số khối trắng");
  assert.equal(payload.kits[0].elements[0].selector, "div.card");
  assert.equal(payload.kits[0].elements[0].bg, "rgb(255, 255, 255)");
  assert.equal(payload.kits[0].elements[0].area, 40000);
  assert.equal(payload.kits[2].stuck, 0);
  assert.equal(out.totals.elements, 3);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("SURFACE: vạch lưới 1×2000px và thanh tiến trình 1080×6px KHÔNG bị bắt (không phải khối nền)", () => {
  const probe = darkSurfaceProbe([
    // ca thật kit-kinetic-type: 11 vạch lưới 1px × 2000px = đúng 2000px² (chạm ngưỡng diện tích)
    { selector: "i.v", bg: "rgb(242, 242, 243)", area: 2000, width: 1, height: 2000, opacity: 0.16 },
    // ca thật kit-whiteboard-draw: thanh tiến trình 1080×6px, fill là màu mực theo thiết kế
    { selector: "div#wb-progress-fill", bg: "rgb(242, 242, 243)", area: 6480, width: 1080, height: 6 },
  ]);
  assert.equal(stuckSurfaceCountFor(probe), 0);
  assert.equal(isBlockLike({ area: 2000, width: 1, height: 2000 }), false, "vạch 1px không phải khối");
  assert.equal(isBlockLike({ area: 6480, width: 1080, height: 6 }), false, "thanh 6px không phải khối");
  assert.equal(isBlockLike({ area: 40000, width: 200, height: 200 }), true, "khối 200×200 vẫn là khối");
  assert.equal(isBlockLike({ area: 40000 }), false, "thiếu số đo hai chiều ⇒ không kết luận được hình dạng");
});

test("SURFACE: khối 200×200 trắng vẫn bị bắt sau khi siết cạnh nhỏ nhất 16px", () => {
  const probe = darkSurfaceProbe([{ selector: "div.card", bg: "rgb(255, 255, 255)", area: 40000, width: 200, height: 200 }]);
  const stuck = stuckSurfaceCountFor(probe);
  assert.equal(stuck, 1);
  assert.equal(surfaceStuckElements(probe)[0].width, 200);
  assert.equal(surfaceStuckElements(probe)[0].height, 200);
  assert.equal(SURFACE_MIN_SIDE, 16);
  // 16×16 = 256px² vẫn dưới ngưỡng diện tích nên không bị bắt; 40×50 = 2000px² thì bắt.
  assert.equal(stuckSurfaceCountFor(darkSurfaceProbe([{ selector: "div.dot", bg: "rgb(255,255,255)", area: 256, width: 16, height: 16 }])), 0);
  assert.equal(stuckSurfaceCountFor(darkSurfaceProbe([{ selector: "div.chip", bg: "rgb(255,255,255)", area: 2000, width: 40, height: 50 }])), 1);
});

/* ---------------------------------------------- MÀU CHỮ ĐO BẰNG getComputedStyle */
// Lớp đo này đọc `color` ĐÃ TÍNH rồi ghép nền theo ĐÚNG THỨ TỰ SƠN (elementsFromPoint trả trước→sau).
// Bộ test dưới đây khoá cả hai chiều của bug audit 2026-11-08: PASS giả (nền sáng thay vì nền tối do
// sibling phủ) và FAIL giả (chữ sáng trên nền tối thật).

/** Một lớp vẽ trong stack: mặc định trong suốt, không ảnh. */
const L = (selector, color = "transparent", extra = {}) => ({
  selector,
  tag: extra.tag || "div",
  color,
  image: extra.image || "none",
  opacity: extra.opacity ?? 1,
  blend: extra.blend || "normal",
  media: extra.media === true,
  insideText: extra.insideText === true,
});

/**
 * Mẫu chữ dựng từ stack sơn: `below` là các lớp PHÍA SAU chữ (gần→xa, đúng như elementsFromPoint),
 * `above` là các lớp PHỦ LÊN chữ (index nhỏ hơn chữ). `points` > 1 để dựng ca nền không đồng nhất.
 */
function stackSample({ above = [], below, fg = "#1a1a1a", font = "84px", weight = "800", text = "MẪU", index = 7, opacity = 1, points = 1, second = null } = {}) {
  const paintPoint = (stackBelow, colorsPoints) => ({
    x: 590,
    y: 884,
    idx: above.length,
    unknownOverlay: false,
    layers: [...above, L("div.t", "transparent", { insideText: true }), ...stackBelow],
  });
  const firstPoint = paintPoint(below.paint, below);
  const paintPoints = [firstPoint];
  if (points > 1 && second) paintPoints.push(paintPoint(second.paint, second));
  return {
    selector: "div.t",
    index,
    text,
    color: fg,
    fontSize: font,
    fontWeight: weight,
    opacity,
    paintPoints,
    visible: true,
  };
}

const PAPER_BASE = [L("div#stage-bg", "rgb(250, 250, 250)"), L("body", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")];

test("TEXT: cỡ/độ đậm chữ + ngưỡng WCAG chữ lớn (>=24px hoặc >=18.66px & weight>=700)", () => {
  assert.equal(parseFontSizePx("24px"), 24);
  assert.equal(parseFontSizePx("18.66px"), 18.66);
  assert.equal(parseFontSizePx("1.2em"), null, "đơn vị lạ ⇒ không đoán");
  assert.equal(parseFontSizePx(""), null);
  assert.equal(parseFontWeight("bold"), 700);
  assert.equal(parseFontWeight("normal"), 400);
  assert.equal(parseFontWeight("650"), 650);
  assert.equal(isLargeText(24, 400), true, "24px là chữ lớn dù weight thường");
  assert.equal(isLargeText(18.66, 700), true, "18.66px + weight 700 là chữ lớn");
  assert.equal(isLargeText(18.66, 400), false, "18.66px thường KHÔNG phải chữ lớn");
  assert.equal(isLargeText(16, 700), false);
});

test("TEXT: contrastRatio đúng công thức WCAG (đen/trắng = 21, cùng màu = 1)", () => {
  const black = { r: 0, g: 0, b: 0, a: 1 };
  const white = { r: 255, g: 255, b: 255, a: 1 };
  assert.equal(Number(contrastRatio(black, white).toFixed(2)), 21);
  assert.equal(Number(contrastRatio(white, black).toFixed(2)), 21, "đối xứng");
  assert.equal(Number(contrastRatio(white, white).toFixed(2)), 1);
  const fg = { r: 128, g: 128, b: 128, a: 1 };
  assert.equal(Number(contrastRatio(fg, white).toFixed(2)), 3.95);
});

test("TEXT: alpha chữ được ghép lên nền trước khi tính (rgba 0.5 không được tính như đặc)", () => {
  const dark = { r: 0, g: 0, b: 0, a: 1 };
  const solid = compositeColorOver({ r: 255, g: 255, b: 255, a: 1 }, dark);
  const half = compositeColorOver({ r: 255, g: 255, b: 255, a: 0.5 }, dark);
  assert.equal(Math.round(half.r), 128, "trắng 50% trên đen ⇒ xám 128");
  assert.ok(contrastRatio(solid, dark) > contrastRatio(half, dark), "chữ trong suốt ⇒ tương phản thấp hơn");
});

test("TEXT: đo được màu color(srgb …) do color-mix() sinh ra (đúng ca 6 kit từng BLIND-TEXT)", () => {
  const r = resolveTextColor(
    stackSample({
      fg: "color(srgb 0.95 0.95 0.95)",
      font: "56px",
      weight: "700",
      below: { paint: [L("div.jar-label", "color(srgb 0.06 0.06 0.07)"), L("body", "rgb(10, 10, 11)"), L("html", "rgb(10, 10, 11)")] },
    })
  );
  assert.equal(r.ok, true, "phải ĐO ĐƯỢC, không còn đo mù");
  assert.equal(r.large, true);
  assert.equal(r.threshold, AA_LARGE);
  assert.ok(r.ratio > 12, `trắng trên nền gần đen phải rất cao, được ${r.ratio}`);
  assert.equal(r.passes, true);
  assert.equal(r.bgSource, "paint-stack");
});

test("TEXT: chữ thường trên nền xám nhạt dưới 4.5 ⇒ vi phạm thật (không nới ngưỡng)", () => {
  const r = resolveTextColor(
    stackSample({ fg: "rgb(150, 150, 150)", font: "16px", weight: "400", below: { paint: [L("div.card", "rgb(255, 255, 255)"), ...PAPER_BASE] } })
  );
  assert.equal(r.ok, true);
  assert.equal(r.threshold, AA_NORMAL);
  assert.ok(r.ratio < 4.5);
  assert.equal(r.passes, false);
});

test("TEXT REPRO #1 (audit): sibling TỐI phủ trên tổ tiên sáng ⇒ KHÔNG còn PASS giả, nền phải là nền tối", () => {
  // Đúng ca audit: #stage-bg paper 250, sibling tối nằm giữa nó và chữ, chữ #1a1a1a.
  const r = resolveTextColor(
    stackSample({
      fg: "#1a1a1a",
      below: {
        paint: [L("div#glow-dark", "rgb(18, 18, 20)"), L("div#stage-bg", "rgb(250, 250, 250)"), L("body", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")],
      },
    })
  );
  assert.equal(r.ok, true);
  assert.equal(Math.round(r.bg.r), 18, "nền dùng để tính phải là lớp sibling sơn trên paper");
  assert.equal(Math.round(r.bg.g), 18);
  assert.equal(Math.round(r.bg.b), 20);
  assert.ok(r.ratio < 1.5, `ratio thật ~1.09, được ${r.ratio.toFixed(2)}`);
  assert.equal(r.passes, false, "đây là PASS giả của bản cũ, giờ phải FAIL");
});

test("TEXT REPRO #2 (audit): chữ SÁNG trên sibling tối thật ⇒ hết FAIL giả, phải là PASS", () => {
  const r = resolveTextColor(
    stackSample({
      fg: "rgb(242, 242, 242)",
      below: { paint: [L("div#glow-dark", "rgb(75, 75, 76)"), L("div#stage-bg", "rgb(250, 250, 250)"), L("body", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
    })
  );
  assert.equal(r.ok, true);
  assert.equal(Math.round(r.bg.r), 75);
  assert.ok(r.ratio > 6, `ratio thật ~6.5, được ${r.ratio.toFixed(2)}`);
  assert.equal(r.passes, true);
});

test("TEXT: gradient/ảnh nằm GIỮA tổ tiên đục và chữ ⇒ UNMEASURED (không đoán màu)", () => {
  const r = resolveTextColor(
    stackSample({
      below: { paint: [L("div#glow", "rgba(0, 0, 0, 0)", { image: "radial-gradient(closest-side, #000, #fff)" }), L("div#root", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
    })
  );
  assert.equal(r.ok, false);
  assert.equal(r.skipped, undefined, "không phải 'bỏ qua': đây là mù phép đo");
  assert.match(r.reason, /gradient\/ảnh/);
  // Và ảnh/media thật (img/video/canvas) cũng phải UNMEASURED.
  const media = resolveTextColor(stackSample({ below: { paint: [L("video#bg", "rgba(0, 0, 0, 0)", { media: true, tag: "video" }), L("html", "rgb(255, 255, 255)")] } }));
  assert.equal(media.ok, false);
  assert.match(media.reason, /ảnh\/video|gradient\/ảnh/);
});

test("TEXT: ghép back-to-front đúng thứ tự sơn cho lớp bán trong suốt xếp chồng", () => {
  const r = resolveTextColor(
    stackSample({
      fg: "#1a1a1a",
      below: { paint: [L("div.shade", "rgba(0, 0, 0, 0.5)"), L("div#root", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
    })
  );
  assert.equal(r.ok, true);
  // 50% đen trên paper 250 ⇒ ~125.
  assert.ok(Math.abs(Math.round(r.bg.r) - 125) <= 2, `ghép sai thứ tự/alpha: ${r.bg.r}`);
  assert.ok(r.ratio < 4.5 && r.ratio > 2.5, `ratio quanh 3.4, được ${r.ratio.toFixed(2)}`);
});

test("TEXT: lớp phủ TRÊN chữ — bán trong suốt thì ghép vào cả chữ lẫn nền; phủ kín thì bỏ qua; gradient thì UNMEASURED", () => {
  // 60% đen phủ trên cả chữ lẫn nền: vẫn đo được, phải ghép đúng (nền 250 -> ~100, chữ #1a1a1a -> ~10).
  const veil = resolveTextColor(
    stackSample({
      above: [L("div.vignette", "rgba(0, 0, 0, 0.6)")],
      below: { paint: [L("div#stage-bg", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
    })
  );
  assert.equal(veil.ok, true, "lớp phủ bán trong suốt vẫn tính được");
  assert.ok(Math.abs(Math.round(veil.bg.r) - 100) <= 2, `nền phải bị phủ thành ~100, được ${veil.bg.r}`);
  assert.ok(Math.abs(veil.overlayCoverage - 0.6) < 0.01);
  // Lớp phủ ĐỤC: chữ không còn nhìn thấy ⇒ bỏ qua (không phải lỗi tương phản, cũng không phải PASS).
  const covered = resolveTextColor(
    stackSample({
      above: [L("div#fade", "rgb(0, 0, 0)")],
      below: { paint: [L("div#stage-bg", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
    })
  );
  assert.equal(covered.ok, false);
  assert.equal(covered.skipped, true);
  assert.match(covered.reason, /bị lớp phủ che/);
  // Lớp phủ là gradient/ảnh ⇒ không tính được.
  const gradient = resolveTextColor(
    stackSample({
      above: [L("div#grain", "rgba(0, 0, 0, 0)", { image: "repeating-conic-gradient(#000 0 1px, #fff 1px 2px)", opacity: 0.3 })],
      below: { paint: [L("div#stage-bg", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
    })
  );
  assert.equal(gradient.ok, false);
  assert.match(gradient.reason, /gradient phía trên chữ/);
  // Lớp phủ TRONG SUỐT thì không cản phép đo.
  const clear = resolveTextColor(
    stackSample({ above: [L("div.clear", "transparent")], below: { paint: [L("div#stage-bg", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] } })
  );
  assert.equal(clear.ok, true);
});

test("TEXT: lớp pointer-events:none có vẽ trong vùng chữ ⇒ UNMEASURED (elementsFromPoint không thấy)", () => {
  const sample = stackSample({ below: { paint: [L("div#stage-bg", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] } });
  sample.paintPoints[0].unknownOverlay = true;
  const r = resolveTextColor(sample);
  assert.equal(r.ok, false);
  assert.match(r.reason, /pointer-events:none/);
});

test("TEXT: nền không đồng nhất giữa 2 điểm lấy mẫu ⇒ UNMEASURED", () => {
  const diff = resolveTextColor(
    stackSample({
      below: { paint: [L("div#stage-bg", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
      points: 2,
      second: { paint: [L("div#stage-bg", "rgb(10, 10, 11)"), L("html", "rgb(10, 10, 11)")] },
    })
  );
  assert.equal(diff.ok, false);
  assert.match(diff.reason, /không đồng nhất/);
  const same = resolveTextColor(
    stackSample({
      below: { paint: [L("div#stage-bg", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
      points: 2,
      second: { paint: [L("div#stage-bg", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
    })
  );
  assert.equal(same.ok, true);
  assert.equal(same.bgPoints, 2);
});

test("TEXT: lớp ĐỤC gần chữ che lớp xa ⇒ ảnh/video phía sau lớp đục KHÔNG làm mù phép đo", () => {
  const r = resolveTextColor(
    stackSample({
      fg: "rgb(20, 20, 20)",
      below: {
        paint: [
          L("div.price-tag", "rgb(255, 210, 63)"), // lớp đục sát chữ
          L("video#bg", "rgba(0, 0, 0, 0)", { media: true, tag: "video" }), // bị che, không ảnh hưởng
          L("html", "rgb(10, 10, 11)"),
        ],
      },
    })
  );
  assert.equal(r.ok, true, "lớp đục che lớp media phía sau ⇒ vẫn đo được");
  assert.equal(Math.round(r.bg.r), 255);
  // Ngược lại: media nằm GIỮA chữ và lớp đục thì phải UNMEASURED.
  const blocked = resolveTextColor(
    stackSample({
      below: {
        paint: [L("video#bg", "rgba(0, 0, 0, 0)", { media: true, tag: "video" }), L("div.price-tag", "rgb(255, 210, 63)"), L("html", "rgb(10, 10, 11)")],
      },
    })
  );
  assert.equal(blocked.ok, false);
});

test("TEXT: lớp gradient/overlay có opacity 0 (fade/flash lúc nghỉ) không cản phép đo", () => {
  const r = resolveTextColor(
    stackSample({
      above: [L("div#fade", "rgb(150, 150, 151)", { opacity: 0 })],
      below: { paint: [L("div.price-tag", "rgb(255, 210, 63)"), L("html", "rgb(10, 10, 11)")] },
    })
  );
  assert.equal(r.ok, true, "overlay opacity 0 không vẽ gì");
  assert.equal(Math.round(r.bg.r), 255);
  const grad = resolveTextColor(
    stackSample({ below: { paint: [L("div#glow", "rgba(0, 0, 0, 0)", { image: "radial-gradient(#000, #fff)", opacity: 0 }), L("div.card", "rgb(255, 255, 255)"), L("html", "rgb(255, 255, 255)")] } })
  );
  assert.equal(grad.ok, true, "gradient opacity 0 vẽ ra trong suốt ⇒ bỏ qua");
});

test("TEXT: chữ tô bằng nền (background-clip:text) ⇒ UNMEASURED", () => {
  const sample = stackSample({ below: { paint: [L("div#stage-bg", "rgb(255, 255, 255)")] } });
  sample.backgroundClipText = true;
  const r = resolveTextColor(sample);
  assert.equal(r.ok, false);
  assert.match(r.reason, /background-clip/);
});

test("TEXT: phần tử đang mờ (opacity tổ tiên) không bị kết luận oan thành vi phạm", () => {
  const dim = stackSample({ opacity: 0.3, below: { paint: [L("div.card", "rgb(240, 240, 240)", { opacity: 0.3 }), L("html", "rgb(240, 240, 240)")] } });
  const s = summarizeTextMeasurement([dim]);
  assert.equal(s.measured, 1);
  assert.equal(s.violations.length, 0, "đang mờ thì không phải vi phạm");
  assert.equal(s.unmeasured.length, 1, "cũng không phải đạt: xếp vào chưa kết luận");
  assert.match(s.unmeasured[0].reason, /đang mờ/);
  const solid = summarizeTextMeasurement([
    stackSample({ opacity: 1, fg: "rgb(255, 255, 255)", below: { paint: [L("div.card", "rgb(240, 240, 240)"), L("html", "rgb(240, 240, 240)")] } }),
  ]);
  assert.equal(solid.violations.length, 1);
  assert.equal(solid.unmeasured.length, 0);
});

test("TEXT: ẩn/trong suốt hoàn toàn thì bỏ qua (không tính vào mẫu số)", () => {
  const hidden = summarizeTextMeasurement([
    { selector: "span.x", index: 1, text: "", color: "rgba(0, 0, 0, 0)", fontSize: "16px", fontWeight: "400", opacity: 1, visible: true },
    { selector: "span.y", index: 2, text: "abc", color: "rgb(0, 0, 0)", fontSize: "16px", fontWeight: "400", opacity: 1, visible: false },
  ]);
  assert.equal(hidden.measured, 0);
  assert.equal(hidden.skipped, 2);
  assert.equal(hidden.violations.length, 0);
  assert.equal(hidden.unmeasured.length, 0);
});

test("TEXT: nhiều frame — chọn frame ĐỤC tệ nhất; frame mờ không che mất vi phạm", () => {
  const base = { selector: "div.pt-num", index: 5, text: "60.000", color: "rgb(242, 242, 243)", fontSize: "220px", fontWeight: "800" };
  const bright = { paint: [L("div.price-tag", "rgb(255, 210, 63)"), L("html", "rgb(10, 10, 11)")] };
  const dark = { paint: [L("div.price-tag", "rgb(255, 210, 63)"), L("html", "rgb(10, 10, 11)")] };
  const frames = [
    { ...base, opacity: 0.2, paintPoints: [{ x: 1, y: 1, idx: 0, unknownOverlay: false, layers: [L("div.pt-num", "transparent", { insideText: true }), ...bright.paint] }], visible: true },
    { ...base, opacity: 1, paintPoints: [{ x: 1, y: 1, idx: 0, unknownOverlay: false, layers: [L("div.pt-num", "transparent", { insideText: true }), ...bright.paint] }], visible: true },
    { ...base, color: "rgb(23, 48, 31)", opacity: 1, paintPoints: [{ x: 1, y: 1, idx: 0, unknownOverlay: false, layers: [L("div.pt-num", "transparent", { insideText: true }), ...dark.paint] }], visible: true },
  ];
  const s = summarizeTextMeasurement(frames);
  assert.equal(s.samples, 1, "một phần tử ⇒ một mẫu đại diện");
  assert.equal(s.violations.length, 1, "lấy frame đục tệ nhất (trắng trên vàng)");
  assert.ok(s.violations[0].ratio < 3);
  assert.equal(s.violations[0].threshold, AA_LARGE);
});

test("TEXT: selector trùng nhưng khác chỉ số DOM KHÔNG bị gộp làm một phần tử", () => {
  const a = { selector: "span.w.rv", index: 11, text: "9", color: "#1a1a1a", fontSize: "60px", fontWeight: "700", opacity: 1, paintPoints: [{ x: 1, y: 1, idx: 0, unknownOverlay: false, layers: [L("span.w.rv", "transparent", { insideText: true }), L("html", "rgb(250, 250, 250)")] }], visible: true };
  const b = { ...a, index: 27 };
  assert.notEqual(textKey(a), textKey(b), "khoá danh tính phải gồm chỉ số DOM");
  const reps = selectTextRepresentatives([a, b]);
  assert.equal(reps.length, 2, "hai phần tử khác scene không được gộp");
});

test("TEXT: splitTextViolations quy trách nhiệm Style vs lỗi sẵn", () => {
  const v = { selector: "div.a", text: "A", ratio: 2 };
  const splitNew = splitTextViolations([v], [], { baselineOk: true });
  assert.equal(splitNew.introduced.length, 1, "gốc sạch ⇒ do Style");
  assert.equal(splitNew.preexisting.length, 0);
  const splitOld = splitTextViolations([v], [v], { baselineOk: true });
  assert.equal(splitOld.introduced.length, 0);
  assert.equal(splitOld.preexisting.length, 1, "gốc đã hỏng ⇒ không đổ cho Style");
  const splitUnknown = splitTextViolations([v], [], { baselineOk: false });
  assert.equal(splitUnknown.introduced.length, 1, "không đo được gốc ⇒ bảo thủ về phía Style");
});

const textSummary = (measured, violations = [], extra = {}) => ({
  samples: extra.samples ?? measured,
  measured,
  skipped: extra.skipped ?? 0,
  violations,
  unmeasured: extra.unmeasured ?? [],
  coverageMiss: extra.coverageMiss ?? 0,
  worst: violations[0] || null,
});

test("TEXT: classifyKit nâng kết luận khi lớp đo chữ tìm ra vi phạm thật", () => {
  const v = { selector: "div.pt-num", text: "60.000", ratio: 1.29, large: true, threshold: 3 };
  const broken = classifyKit({ baseline: { entries: [] }, styled: { entries: [] }, textBaseline: textSummary(10), textStyled: textSummary(10, [v]) });
  assert.equal(broken.verdict, "STYLE-BROKEN");
  assert.equal(broken.counts.textIntroduced, 1);
  const already = classifyKit({ baseline: { entries: [] }, styled: { entries: [] }, textBaseline: textSummary(10, [v]), textStyled: textSummary(10, [v]) });
  assert.equal(already.verdict, "ALREADY-BROKEN");
  assert.equal(already.counts.textPreexisting, 1);
  const clean = classifyKit({ baseline: { entries: [] }, styled: { entries: [] }, textBaseline: textSummary(10), textStyled: textSummary(10) });
  assert.equal(clean.verdict, "PASS");
  assert.equal(clean.counts.textMeasured, 10);
});

test("TEXT: mất khả năng đo chữ sau Style ⇒ UNMEASURED (không PASS)", () => {
  const r = classifyKit({ baseline: { entries: [] }, styled: { entries: [] }, textBaseline: textSummary(12), textStyled: textSummary(3) });
  assert.equal(r.verdict, "UNMEASURED");
  assert.match(r.reason, /đo bị mù sau Style/);
});

test("TEXT: phủ mẫu > 5% ⇒ chặn PASS thành UNMEASURED (sau pixel plate, ngưỡng siết từ 20% xuống 5%)", () => {
  const blocked = classifyKit({
    baseline: { entries: [] },
    styled: { entries: [] },
    textBaseline: textSummary(20),
    textStyled: textSummary(20, [], { samples: 114, coverageMiss: 0.82 }),
  });
  assert.equal(blocked.verdict, "UNMEASURED");
  assert.match(blocked.reason, /độ phủ phép đo chữ/);
  const borderline = classifyKit({
    baseline: { entries: [] },
    styled: { entries: [] },
    textBaseline: textSummary(20),
    textStyled: textSummary(20, [], { samples: 40, coverageMiss: 0.06 }),
  });
  assert.equal(borderline.verdict, "UNMEASURED", "6% > 5% ⇒ vẫn bị chặn");
  const ok = classifyKit({
    baseline: { entries: [] },
    styled: { entries: [] },
    textBaseline: textSummary(20),
    textStyled: textSummary(20, [], { samples: 40, coverageMiss: 0.02 }),
  });
  assert.equal(ok.verdict, "PASS", "phủ 98% thì PASS bình thường");
  assert.equal(TEXT_MAX_UNMEASURED_RATIO, 0.05);
});

/* ---------------------------------------------- PIXEL PLATE (đo nền thật từ ảnh chụp) */

/** PNG RGB 8-bit tối giản (filter 0) để test decoder, không cần thư viện ngoài. */
function tinyPng(width, height, pixels) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const typeBuf = Buffer.from(type, "ascii");
    const body = Buffer.concat([typeBuf, data]);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, crcBuf]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bitDepth
  ihdr[9] = 2; // colorType RGB
  const raw = [];
  for (let y = 0; y < height; y += 1) {
    raw.push(Buffer.from([0]));
    raw.push(Buffer.from(pixels.slice(y * width * 3, (y + 1) * width * 3)));
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(Buffer.concat(raw))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

test("PIXEL PLATE: decode PNG RGB đúng từng pixel", () => {
  const w = 2;
  const h = 2;
  const pixels = [255, 0, 0, 0, 255, 0, 0, 0, 255, 10, 20, 30];
  const decoded = decodePngRgb(tinyPng(w, h, pixels));
  assert.equal(decoded.width, 2);
  assert.equal(decoded.height, 2);
  assert.equal(decoded.channels, 3);
  assert.deepEqual([...decoded.data.subarray(0, 3)], [255, 0, 0]);
  assert.deepEqual([...decoded.data.subarray(9, 12)], [10, 20, 30]);
});

test("PIXEL PLATE: gom cụm màu, bỏ cụm < 2% diện tích", () => {
  // 100 pixel: 70 đỏ, 28 xanh, 2 trắng (2% đúng ngưỡng) + 0 ngoài
  const pixels = [];
  for (let i = 0; i < 70; i += 1) pixels.push(255, 0, 0);
  for (let i = 0; i < 28; i += 1) pixels.push(0, 0, 255);
  for (let i = 0; i < 2; i += 1) pixels.push(255, 255, 255);
  const decoded = decodePngRgb(tinyPng(10, 10, pixels));
  const clusters = backgroundClustersFromPixels(decoded);
  assert.ok(clusters.length >= 2);
  assert.equal(Math.round(clusters[0].share * 100), 70, "cụm lớn nhất trước");
  assert.ok(clusters.some((c) => c.r === 255 && c.g === 0 && c.b === 0));
  assert.ok(clusters.some((c) => c.b === 255 && c.r === 0));
});

test("PIXEL PLATE: nền gradient/ảnh được đo bằng cụm pixel, lấy ratio XẤU NHẤT (không trung bình)", () => {
  const sample = stackSample({
    fg: "#1a1a1a",
    below: { paint: [L("div#glow", "rgba(0, 0, 0, 0)", { image: "radial-gradient(closest-side, #000, #fff)" }), L("html", "rgb(250, 250, 250)")] },
  });
  // Chưa có pixel: vẫn UNMEASURED (không đoán trắng).
  assert.equal(resolveTextColor(sample).ok, false);
  // Có pixel plate: 2 cụm nền thật (sáng 60%, tối 40%) ⇒ lấy cụm tối (ratio xấu nhất với chữ tối).
  sample.pixelBg = [
    { r: 250, g: 250, b: 250, share: 0.6 },
    { r: 18, g: 18, b: 20, share: 0.4 },
  ];
  const r = resolveTextColor(sample);
  assert.equal(r.ok, true, "pixel plate phải đo được nền gradient");
  assert.equal(r.bgSource, "pixel-plate");
  assert.equal(Math.round(r.bg.r), 18, "phải chọn cụm cho ratio xấu nhất");
  assert.equal(r.passes, false);
  assert.ok(r.bgPixel.startsWith("rgb(18, 18, 20)"));
  assert.equal(r.bgPixelShare, 0.4);
});

test("PIXEL PLATE: texture pseudo-element (dots) đo được bằng pixel, không UNMEASURED", () => {
  const sample = stackSample({
    fg: "#ffd21f",
    below: { paint: [L("div.cover", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
  });
  // Giả lập: nền computed ghép được nhưng pixel thực tế có texture hồng (::before dots-pink) ⇒ pixel
  // plate cho cụm riêng; ở đây kiểm tra cơ chế khi computed KHÔNG ghép được (ảnh nền).
  const textured = {
    ...sample,
    paintPoints: [{ ...sample.paintPoints[0], layers: [L("div.t", "transparent", { insideText: true }), L("div.cover", "rgba(0, 0, 0, 0)", { image: "url(dots-pink.png)" }), L("html", "rgb(250, 250, 250)")] }],
    pixelBg: [{ r: 250, g: 232, b: 242, share: 0.55 }, { r: 248, g: 210, b: 228, share: 0.45 }],
  };
  const r = resolveTextColor(textured);
  assert.equal(r.ok, true, "texture phải đo được từ pixel");
  assert.equal(r.bgSource, "pixel-plate");
  assert.ok(r.ratio < 3, "chữ vàng trên nền hồng nhạt vẫn dưới ngưỡng chữ lớn 3.0");
});

test("PIXEL PLATE: ảnh nền full-bleed đo được từ pixel (ảnh chụp là sự thật)", () => {
  const sample = stackSample({
    fg: "rgb(255, 255, 255)",
    below: { paint: [L("img#bg", "rgba(0, 0, 0, 0)", { media: true, tag: "img" }), L("html", "rgb(9, 9, 9)")] },
  });
  assert.equal(resolveTextColor(sample).ok, false, "computed style không ghép được ảnh");
  sample.pixelBg = [{ r: 30, g: 90, b: 200, share: 0.7 }, { r: 240, g: 240, b: 240, share: 0.3 }];
  const r = resolveTextColor(sample);
  assert.equal(r.ok, true);
  assert.equal(r.bgSource, "pixel-plate");
  assert.equal(Math.round(r.bg.r), 240, "nền sáng (xấu nhất với chữ trắng) phải được chọn");
  assert.equal(r.passes, false);
});

test("PIXEL PLATE: chữ TRÙNG màu một cụm nền ≥2% ⇒ ratio 1.00 = FAIL (không guard thành UNMEASURED)", () => {
  // Audit v2 ca a-gradient: chữ #f2f2f2 trùng dải nền #f2f2f2 20,5% ⇒ phải là FAIL 1.00.
  const sample = stackSample({
    fg: "rgb(242, 242, 243)",
    below: { paint: [L("div#band", "rgba(0,0,0,0)", { image: "linear-gradient(#f2f2f3, #f2f2f3)" }), L("html", "rgb(10, 10, 11)")] },
  });
  sample.pixelBg = [{ r: 242, g: 242, b: 243, share: 0.205 }, { r: 20, g: 20, b: 22, share: 0.795 }];
  sample.pixelFg = [{ r: 242, g: 242, b: 243, share: 1 }];
  const r = resolveTextColor(sample);
  assert.equal(r.ok, true, "phải đo được, không được UNMEASURED");
  assert.equal(Number(r.ratio.toFixed(2)), 1);
  assert.equal(r.passes, false, "trùng màu nền = vi phạm nặng nhất, phải FAIL");
  // A–B không đổi (chữ không tách được) + KHÔNG có lớp phủ kín ⇒ vẫn là tương phản 1.00 = FAIL
  // (audit v3 repro j3: chữ trắng trên nền trắng).
  const invisible = { ...sample, pixelInvisible: true, pixelBg: sample.pixelBg, pixelFg: sample.pixelFg };
  const r2 = resolveTextColor(invisible);
  assert.equal(r2.ok, true);
  assert.equal(Number(r2.ratio.toFixed(2)), 1);
  assert.equal(r2.passes, false);
  // Còn nếu chữ bị LỚP PHỦ KÍN che thì bỏ qua (người xem không thấy chữ) — không phải lỗi tương phản.
  const covered = stackSample({
    fg: "rgb(242, 242, 243)",
    above: [L("div#fade", "rgb(0, 0, 0)")],
    below: { paint: [L("div#stage", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
  });
  covered.pixelInvisible = true;
  covered.pixelBg = [{ r: 0, g: 0, b: 0, share: 1 }];
  const r3 = resolveTextColor(covered);
  assert.equal(r3.ok, false);
  assert.equal(r3.skipped, true);
});

test("PIXEL PLATE: KHÔNG cắt cụm — 10 dải màu 10% mỗi dải, worst 1.22 phải FAIL (audit v2 ca e4)", () => {
  // Dựng ảnh 10 dải dọc, mỗi dải 10% diện tích (ảnh 100×10: mỗi dải 10 cột).
  const width = 100;
  const height = 10;
  const pixels = [];
  const bands = [
    [224, 224, 224], [200, 200, 200], [176, 176, 176], [152, 152, 152], [128, 128, 128],
    [112, 112, 112], [96, 96, 96], [72, 72, 72], [48, 48, 48], [24, 24, 24],
  ];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) pixels.push(...bands[Math.floor(x / 10)]);
  }
  const clusters = backgroundClustersFromPixels(decodePngRgb(tinyPng(width, height, pixels)));
  assert.equal(clusters.length, 10, "phải giữ ĐỦ 10 cụm ≥2%, không cắt còn 8");
  // Chữ xám sáng #cccccc: dải sáng nhất 224 cho ratio ~1,22.
  const sample = stackSample({
    fg: "rgb(204, 204, 204)",
    below: { paint: [L("div#bands", "rgba(0,0,0,0)", { image: "linear-gradient(90deg, #e0e0e0, #181818)" }), L("html", "rgb(10, 10, 11)")] },
  });
  sample.pixelBg = clusters;
  const r = resolveTextColor(sample);
  assert.equal(r.ok, true);
  assert.equal(r.passes, false, "cụm sáng nhất 10% phải được xét ⇒ FAIL, không PASS 3.08");
  assert.ok(r.ratio < 1.5, `cụm gần màu chữ nhất phải được chọn (ratio ~1,04), được ${r.ratio.toFixed(2)}`);
  assert.equal(Math.round(r.bg.r), 200, "cụm 200 gần màu chữ #cccccc nhất ⇒ ratio xấu nhất");
  assert.equal(r.pixelClustersTotal, 10);
});

test("PIXEL PLATE: texture pseudo-element — lấy ratio XẤU NHẤT giữa computed (PASS) và pixel (FAIL)", () => {
  // Audit v2 ca c-pseudo: computed thấy nền đen ⇒ PASS 17.68; texture ::before trắng 50% ⇒ thật 1.00.
  const sample = stackSample({
    fg: "rgb(242, 242, 242)",
    below: { paint: [L("div#paper", "rgb(10, 10, 10)"), L("html", "rgb(10, 10, 10)")] },
  });
  sample.pseudoRisk = true;
  // Chưa có ảnh: KHÔNG được PASS liều (computed style không thấy texture).
  const noPixel = resolveTextColor(sample);
  assert.equal(noPixel.ok, false);
  assert.match(noPixel.reason, /pseudo-element/);
  sample.pixelBg = [{ r: 242, g: 242, b: 242, share: 0.5 }, { r: 10, g: 10, b: 10, share: 0.5 }];
  const r = resolveTextColor(sample);
  assert.equal(r.ok, true);
  assert.equal(r.bgSource, "computed+pixel", "phải chấm cả 2 đường");
  assert.ok(r.ratio < 1.2, `lấy worst của 2 đường, được ${r.ratio.toFixed(2)}`);
  assert.equal(r.passes, false);
});

test("PIXEL PLATE: pseudoRisk mà KHÔNG chụp được ảnh ⇒ không được PASS liều", () => {
  const sample = stackSample({
    fg: "rgb(242, 242, 242)",
    below: { paint: [L("div#paper", "rgb(10, 10, 10)"), L("html", "rgb(10, 10, 10)")] },
  });
  sample.pseudoRisk = true;
  const r = resolveTextColor(sample);
  assert.equal(r.ok, false);
  assert.match(r.reason, /pseudo-element/);
});

test("PIXEL PLATE: overlay gradient/ảnh phía TRÊN chữ — đo bằng cặp A/B thay vì UNMEASURED", () => {
  // Audit v2 ca d2-overlaygrad: lớp phủ gradient phía trên ⇒ computed UNMEASURED, nhưng A/B đo được.
  const sample = stackSample({
    fg: "rgb(0, 0, 0)",
    above: [L("div#veil", "rgba(0,0,0,0)", { image: "linear-gradient(#000, #333)" })],
    below: { paint: [L("div#stage", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
  });
  assert.equal(resolveTextColor(sample).ok, false, "computed style không đọc được lớp phủ gradient");
  sample.pixelBg = [{ r: 10, g: 10, b: 10, share: 0.6 }, { r: 51, g: 51, b: 51, share: 0.4 }];
  sample.pixelFg = [{ r: 0, g: 0, b: 0, share: 1 }];
  const r = resolveTextColor(sample);
  assert.equal(r.ok, true, "phải đo được bằng ảnh A/B, không đẩy kit sang UNMEASURED");
  assert.equal(r.passes, false);
  assert.ok(r.ratio < 2);
});

test("PIXEL PLATE: box-shadow INSET (kể cả của tổ tiên) phải đo bằng plate, không PASS theo computed", () => {
  // Audit v3 repro j2: chữ trắng trên inset shadow trắng trong hộp #111.
  const sample = stackSample({
    fg: "rgb(255, 255, 255)",
    below: { paint: [L("div#box", "rgb(17, 17, 17)"), L("html", "rgb(17, 17, 17)")] },
  });
  sample.insetShadowRisk = true;
  const withoutPixel = resolveTextColor(sample);
  assert.equal(withoutPixel.ok, false);
  assert.match(withoutPixel.reason, /box-shadow: inset/);
  sample.pixelBg = [
    { r: 255, g: 255, b: 255, share: 0.686 },
    { r: 17, g: 17, b: 17, share: 0.206 },
  ];
  sample.fgCore = { r: 255, g: 255, b: 255, share: 0.999 };
  const r = resolveTextColor(sample);
  assert.equal(r.ok, true);
  assert.equal(r.bgSource, "computed+pixel");
  assert.equal(Number(r.ratio.toFixed(2)), 1, "trắng trên inset shadow trắng = 1.00");
  assert.equal(r.passes, false);
  assert.equal(r.fgPixel, "rgb(255, 255, 255)");
});

test("PIXEL PLATE: màu chữ lấy CORE MODE (bỏ anti-alias), không lấy cụm xấu nhất", () => {
  // Audit v3 fix 1: fgPixel từng bị 227,228,228 do viền anti-alias, computed fill đỏ 192,57,43.
  const sample = stackSample({
    fg: "rgb(192, 57, 43)",
    below: { paint: [L("div#stage", "rgba(0,0,0,0)", { image: "linear-gradient(#fafafa, #fafafa)" }), L("html", "rgb(250, 250, 250)")] },
  });
  sample.pixelBg = [{ r: 245, g: 245, b: 245, share: 1 }];
  sample.fgCore = { r: 192, g: 57, b: 43, share: 0.62 };
  sample.pixelFg = [
    { r: 227, g: 228, b: 228, share: 0.30 },
    { r: 192, g: 57, b: 43, share: 0.20 },
  ];
  sample.inkBBox = { x: 4, y: 6, w: 300, h: 60 };
  const r = resolveTextColor(sample);
  assert.equal(r.ok, true);
  assert.equal(r.fgPixel, "rgb(192, 57, 43)", "phải dùng core mode, không dùng cụm 227");
  assert.ok(r.ratio > 4.5, `đỏ trên giấy sáng phải PASS (~4,99), được ${r.ratio.toFixed(2)}`);
  assert.equal(r.passes, true);
  assert.deepEqual(r.inkBBox, { x: 4, y: 6, w: 300, h: 60 });
});

test("PIXEL PLATE: entry có cờ fgCompositedByOverlay khi có lớp phủ phía trên", () => {
  const sample = stackSample({
    fg: "rgb(0, 0, 0)",
    above: [L("div#veil", "rgba(0,0,0,0.3)")],
    below: { paint: [L("div#stage", "rgb(250, 250, 250)"), L("html", "rgb(250, 250, 250)")] },
  });
  sample.pixelBg = [{ r: 178, g: 178, b: 178, share: 1 }];
  sample.fgCore = { r: 0, g: 0, b: 0, share: 1 };
  const r = resolveTextColor(sample);
  assert.equal(r.ok, true);
  assert.equal(r.fgCompositedByOverlay, true);
  assert.equal(typeof r.fgPixel, "string");
  assert.equal(typeof r.bgPixel, "string");
});

test("PIXEL PLATE: không có pixel thì vẫn UNMEASURED kèm lý do (không im lặng PASS)", () => {
  const sample = stackSample({ below: { paint: [L("img#bg", "rgba(0, 0, 0, 0)", { media: true, tag: "img" }), L("html", "rgb(9, 9, 9)")] } });
  const r = resolveTextColor(sample);
  assert.equal(r.ok, false);
  assert.match(r.reason, /ảnh\/video|gradient/);
});

test("TEXT: summarize extended cộng số liệu lớp đo chữ, summarize cũ giữ nguyên 5 khoá", () => {
  const entries = [
    { verdict: "PASS", text: { styled: { measured: 7, unmeasuredTotal: 2, violations: [{ selector: "a", text: "b", ratio: 2 }] }, coverageBlocked: true } },
  ];
  const full = summarize(entries, { extended: true });
  assert.equal(full.textMeasured, 7);
  assert.equal(full.textUnmeasured, 2);
  assert.equal(full.textViolations, 1);
  assert.equal(full.textLowCoverage, 1);
  assert.deepEqual(summarize([{ verdict: "PASS" }]), { pass: 1, styleBroken: 0, alreadyBroken: 0, noData: 0, unmeasured: 0, total: 1 });
});

test("TEXT: BLIND-TEXT chỉ về 0 khi báo cáo quét có bằng chứng đo chữ cho kit đó", () => {
  const results = [
    { kit: "chom-chom", blindText: [{ line: 17, prop: "color", value: "color-mix(...)" }] },
    { kit: "sach", blindText: [] },
  ];
  const blindNoReport = blindTextKits(results, { reportOk: false, coverage: new Map([["chom-chom", { measured: 9 }]]) });
  assert.equal(blindNoReport.length, 1, "chưa có báo cáo ⇒ không được tuyên bố đã đo");
  const blindCovered = blindTextKits(results, { reportOk: true, coverage: new Map([["chom-chom", { measured: 9 }]]) });
  assert.equal(blindCovered.length, 0, "đã đo được mẫu chữ ⇒ hết đo mù");
  const blindMissing = blindTextKits(results, { reportOk: true, coverage: new Map([["chom-chom", { measured: 0 }]]) });
  assert.equal(blindMissing.length, 1, "khai báo mà chưa có mẫu đo ⇒ vẫn mù");
});

test("TEXT: textEvidenceForReport rút gọn danh sách nhưng giữ tổng thật + coverage", () => {
  const many = Array.from({ length: 30 }, (_, i) => ({ selector: `s${i}`, text: "t", reason: "nền gradient/ảnh" }));
  const ev = textEvidenceForReport({ samples: 40, measured: 10, skipped: 0, coverageMiss: 0.75, unmeasured: many, violations: [] });
  assert.equal(ev.unmeasuredTotal, 30);
  assert.equal(ev.unmeasured.length, 20, "chặn payload ở 20 mục");
  assert.equal(ev.measured, 10);
  assert.equal(ev.coverageMiss, 0.75);
  assert.equal(textEvidenceForReport(null), null);
});

test("TEXT: resolvePaintBackground trả UNMEASURED khi thiếu paint stack (không đoán trắng)", () => {
  const noPoints = resolveTextColor({ selector: "div.x", text: "A", color: "#000", fontSize: "20px", fontWeight: "400", opacity: 1, visible: true });
  assert.equal(noPoints.ok, false);
  assert.match(noPoints.reason, /thiếu paint stack|thứ tự sơn/);
  // Dữ liệu cũ (chỉ ancestorLayers) vẫn dùng được nếu KHÔNG có lớp sibling — ghép xa→gần.
  const legacy = resolveTextColor({
    selector: "div.x",
    text: "A",
    color: "#000",
    fontSize: "20px",
    fontWeight: "400",
    opacity: 1,
    backgroundLayers: [L("div.card", "rgb(255, 255, 255)")],
    canvas: { html: "rgb(255, 255, 255)", body: "rgb(255, 255, 255)" },
    visible: true,
  });
  assert.equal(legacy.ok, true);
  assert.ok(legacy.ratio > 15);
  const legacySibling = resolveTextColor({
    selector: "div.x",
    text: "A",
    color: "#000",
    fontSize: "20px",
    fontWeight: "400",
    opacity: 1,
    behindLayers: [L("div.overlay", "rgb(10, 10, 10)")],
    visible: true,
  });
  assert.equal(legacySibling.ok, false, "có lớp sibling mà thiếu thứ tự sơn ⇒ UNMEASURED");
});

test("BLIND-TEXT: var(--token, color-mix(...)) với token ĐANG SỐNG không phải đo mù", () => {
  const css = `:root { --mute: #8f9bab; }\n[data-style="swiss-grid"] .spec-label { color: var(--mute, color-mix(in srgb, #EFE6D2 47%, black)); }`;
  const defined = collectDefinedTokens([css]);
  assert.equal(defined.has("--mute"), true);
  assert.deepEqual(detectBlindTextColor(css, { definedTokens: defined }), [], "fallback không có hiệu lực ⇒ đo được");
  // Token KHÔNG khai ở đâu ⇒ fallback chính là màu đang dùng ⇒ vẫn phải báo.
  const noToken = detectBlindTextColor(css, { definedTokens: new Set() });
  assert.equal(noToken.length, 1);
  assert.equal(noToken[0].prop, "color");
});

test("BLIND-TEXT: varFallbackSpans đọc đúng khoảng fallback + tên token", () => {
  const spans = varFallbackSpans("var(--x, #fff)");
  assert.equal(spans.length, 1);
  assert.equal(spans[0].token, "--x");
  assert.equal(spans[0].start, 8);
  assert.equal(spans[0].end, 13);
  assert.equal("var(--x, #fff)".slice(spans[0].start, spans[0].end).trim(), "#fff");
  assert.deepEqual(varFallbackSpans("color-mix(in srgb, var(--a), var(--b, red))").map((s) => s.token), ["--b"]);
  assert.deepEqual(varFallbackSpans("rgb(var(--ink-rgb) / 1)"), [], "var() không có fallback");
});

test("BLIND-TEXT: color-mix ngoài fallback vẫn báo dù kit có token khác", () => {
  const css = `:root { --paper: #efe6d4; }\n.hook-line { color: color-mix(in srgb, var(--paper) 32%, white); }`;
  const hits = detectBlindTextColor(css, { definedTokens: collectDefinedTokens([css]) });
  assert.equal(hits.length, 1, "đây là giá trị THẬT đang dùng ⇒ phải đo, không được bỏ qua");
  assert.equal(hits[0].selector, ".hook-line");
});

test("BÁO CÁO: ghi nguyên tử (tmp + rename), không để lại file tạm", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ksc-atomic-"));
  const target = path.join(dir, "report.json");
  writeFileAtomic(target, '{"a":1}\n');
  assert.equal(fs.readFileSync(target, "utf8"), '{"a":1}\n');
  writeFileAtomic(target, '{"a":2}\n');
  assert.equal(fs.readFileSync(target, "utf8"), '{"a":2}\n', "ghi đè vẫn đọc được ngay");
  assert.deepEqual(fs.readdirSync(dir), ["report.json"], "không sót file .tmp-<pid>");
  fs.rmSync(dir, { recursive: true, force: true });
});

test("PIXEL PLATE: mask bỏ góc trong suốt của hộp transform rotate (không lấy nền ngoài hộp)", () => {
  // Ảnh 10×10: 4 góc đỏ (ngoài hộp xoay), giữa xanh. Mask hộp 6×6 xoay 0 độ ⇒ chỉ đếm vùng giữa.
  const w = 10, h = 10;
  const pixels = [];
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const center = x >= 2 && x < 8 && y >= 2 && y < 8;
    pixels.push(...(center ? [0, 128, 255] : [255, 0, 0]));
  }
  const decoded = decodePngRgb(tinyPng(w, h, pixels));
  const all = backgroundClustersFromPixels(decoded);
  assert.equal(all.length, 2, "không mask: thấy cả đỏ ngoài hộp");
  const masked = backgroundClustersFromPixels(decoded, { mask: { cx: 4.5, cy: 4.5, w: 5, h: 5, angle: 0 } });
  assert.equal(masked.length, 1, "có mask: chỉ còn vùng trong hộp");
  assert.equal(Math.round(masked[0].b), 255);
});
