#!/usr/bin/env node
// tools/kit-style-contrast.test.mjs — test cho cổng tương phản chữ/nền (plan 2026-11-07-kit-style-contrast).
//
// Chạy: node --test tools/kit-style-contrast.test.mjs
// Phần chậm (gọi hyperframes thật) chỉ chạy khi đặt KSC_SLOW=1.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  CONTRAST_VERDICTS,
  DEFAULT_STYLES,
  captionThreshold,
  captionWarnings,
  parseValidateJson,
  classifyKit,
  formatRow,
  summarize,
  lintLiteralPalette,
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
  assert.ok(r.countsEntries.styled > 10, `chỉ đo được ${r.countsEntries.styled} phần tử, nghi validate hỏng`);
  assert.deepEqual(r.errors, []);
  assert.ok(r.worst && r.worst.ratio > 4.5);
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
