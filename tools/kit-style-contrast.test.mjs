#!/usr/bin/env node
// tools/kit-style-contrast.test.mjs — test cho cổng tương phản chữ/nền (plan 2026-11-07-kit-style-contrast).
//
// Chạy: node --test tools/kit-style-contrast.test.mjs
// Phần chậm (gọi hyperframes thật) chỉ chạy khi đặt KSC_SLOW=1.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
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
