// Test nhóm G — Web / UI / A11y: đúng 80 tiêu chí, đúng 16 P0 / 44 P1 / 20 P2.
// Chạy: cd sokinl-ai && node --test app/tools/qc-criteria/g-web.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { existsSync } from "node:fs";

import { readFileSync } from "node:fs";

import { criteria, checkReport, REPO_ROOT } from "./g-web.mjs";
import { PROBE_KINDS, createProbeContext, runProbe } from "../qc-probes.mjs";

const VIETNAMESE = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;
const BROWSER_MODULE = "sokinl-ai/app/tools/qc-browser-probe.mjs";

const browserCriteria = () =>
  criteria.filter((c) => c.probe?.kind === "node" && c.probe?.module === BROWSER_MODULE);

// Số của báo cáo phải đọc từ chính file báo cáo, không ghim: ghim số là sinh FAIL giả mỗi lần
// cổng đo được vá hoặc kit được sửa (xem REPORT-GATE-FIX-V3.md).
const checkReportJson = () => {
  const file = "sokinl-ai/docs/KIT-STYLE-CONTRAST.json";
  const data = JSON.parse(readFileSync(path.resolve(REPO_ROOT, file), "utf8"));
  const tally = {};
  for (const row of data.kits) tally[row.verdict] = (tally[row.verdict] || 0) + 1;
  return { data, tally };
};

const findContrastGate = () =>
  criteria.find(
    (c) =>
      c.probe?.fn === "checkReport" &&
      c.probe?.args?.[0]?.file === "sokinl-ai/docs/KIT-STYLE-CONTRAST.json" &&
      c.probe.args[0].field === "summary.styleBroken" &&
      c.probe.args[0].mode === "equals" &&
      c.probe.args[0].value === 0,
  );

const findPixelGate = () =>
  criteria.find(
    (c) =>
      c.probe?.fn === "checkReport" &&
      c.probe?.args?.[0]?.file === "sokinl-ai/docs/KIT-STYLE-PIXELS.json" &&
      c.probe?.args?.[0]?.mode === "count" &&
      c.probe?.args?.[0]?.prop === "verdict" &&
      c.probe?.args?.[0]?.value === "NO-EFFECT" &&
      c.probe?.args?.[0]?.count === 0,
  );

test("đúng 80 tiêu chí, trong đó đúng 16 P0, 44 P1, 20 P2", () => {
  assert.equal(criteria.length, 80, "phải đúng 80 tiêu chí");
  assert.equal(criteria.filter((c) => c.prio === "P0").length, 16, "P0");
  assert.equal(criteria.filter((c) => c.prio === "P1").length, 44, "P1");
  assert.equal(criteria.filter((c) => c.prio === "P2").length, 20, "P2");
});

test("không tiêu chí nào tự khai id, để assembler gán", () => {
  for (const c of criteria) {
    assert.equal("id" in c, false, `title "${c.title}" không được có id`);
    assert.equal("group" in c, false, `title "${c.title}" không được có group`);
  }
});

test("mỗi tiêu chí có title tiếng Việt, không emoji, không em-dash, không trùng", () => {
  const seen = new Set();
  for (const c of criteria) {
    assert.equal(typeof c.title, "string");
    assert.ok(c.title.trim().length > 8, `title quá ngắn: "${c.title}"`);
    assert.match(c.title, VIETNAMESE, `title phải có dấu tiếng Việt: "${c.title}"`);
    assert.doesNotMatch(c.title, EMOJI, `title không được có emoji: "${c.title}"`);
    assert.equal(c.title.includes("—"), false, `title không em-dash: "${c.title}"`);
    assert.equal(c.title.includes("–"), false, `title không gạch ngang dài: "${c.title}"`);
    assert.equal(seen.has(c.title), false, `title trùng: "${c.title}"`);
    seen.add(c.title);
  }
});

test("probe.kind hợp lệ và đúng trường bắt buộc của từng kiểu", () => {
  const kinds = new Set(PROBE_KINDS);
  for (const c of criteria) {
    const p = c.probe;
    assert.ok(p && typeof p === "object", `"${c.title}" thiếu probe`);
    assert.ok(kinds.has(p.kind), `"${c.title}" probe.kind lạ: ${p.kind}`);
    if (p.kind === "file") assert.equal(typeof p.path, "string", `"${c.title}" file cần path`);
    if (p.kind === "cli") assert.equal(typeof p.cmd, "string", `"${c.title}" cli cần cmd`);
    if (p.kind === "http") assert.equal(typeof p.path, "string", `"${c.title}" http cần path`);
    if (p.kind === "node") {
      assert.equal(typeof p.module, "string", `"${c.title}" node cần module`);
      assert.equal(typeof p.fn, "string", `"${c.title}" node cần fn`);
      assert.ok(Array.isArray(p.args), `"${c.title}" node cần args dạng mảng`);
    }
    if (p.kind === "compose") {
      assert.ok(Array.isArray(p.probes) && p.probes.length >= 2, `"${c.title}" compose cần >=2 probe con`);
      for (const child of p.probes) assert.ok(kinds.has(child.kind), `"${c.title}" probe con lạ ${child.kind}`);
    }
    if (p.kind === "test") assert.equal(typeof p.file, "string", `"${c.title}" test cần file`);
    if ("heavy" in p) assert.equal(p.heavy, false, `"${c.title}" không được đánh dấu heavy (mặc định phải chấm được)`);
  }
});

test("ref là đường dẫn tương đối và tồn tại thật trong repo", () => {
  for (const c of criteria) {
    assert.equal(typeof c.ref, "string", `"${c.title}" thiếu ref`);
    assert.equal(path.isAbsolute(c.ref), false, `"${c.title}" ref phải tương đối: ${c.ref}`);
    assert.equal(c.ref.startsWith("~"), false, `"${c.title}" ref không trỏ ngoài repo`);
    assert.ok(existsSync(path.resolve(REPO_ROOT, c.ref)), `"${c.title}" ref không tồn tại: ${c.ref}`);
  }
});

test("mọi probe node trỏ module có thật, riêng browser trỏ qc-browser-probe.mjs", () => {
  for (const c of criteria) {
    if (c.probe?.kind !== "node") continue;
    assert.ok(existsSync(path.resolve(REPO_ROOT, c.probe.module)), `"${c.title}" module không tồn tại: ${c.probe.module}`);
  }
  const browser = browserCriteria();
  assert.ok(browser.length >= 6, `cần ít nhất 6 tiêu chí browser, đang có ${browser.length}`);
  for (const c of browser) {
    assert.equal(c.probe.fn, "checkViewport", `"${c.title}" phải gọi checkViewport`);
    const arg = c.probe.args[0];
    assert.equal(typeof arg.url, "string", `"${c.title}" thiếu url`);
    assert.ok([360, 768, 1440].includes(arg.width), `"${c.title}" width phải 360/768/1440`);
    assert.ok(Number.isFinite(arg.height) && arg.height >= 600, `"${c.title}" thiếu height`);
  }
});

test("phủ đủ cả hai trang intake ở cả ba bề rộng 360, 768, 1440", () => {
  const pages = new Set(["http://127.0.0.1:4317/index.html", "http://127.0.0.1:4317/"]);
  const seen = new Set();
  for (const c of browserCriteria()) {
    const { url, width } = c.probe.args[0];
    assert.ok(pages.has(url), `url lạ trong tiêu chí browser: ${url}`);
    seen.add(`${url}@${width}`);
  }
  for (const url of pages) {
    for (const width of [360, 768, 1440]) {
      assert.ok(seen.has(`${url}@${width}`), `thiếu phép đo ${url} ở ${width}px`);
    }
  }
});

test("có đúng một cổng contrast và một cổng pixel, đều là P0 và còn đỏ hôm nay", async () => {
  const gates = criteria.filter((c) => c.prio === "P0" && c.probe?.fn === "checkReport");
  assert.equal(gates.length, 2, "phải đúng 2 cổng P0 đọc báo cáo JSON");
  const contrastGate = findContrastGate();
  const pixelGate = findPixelGate();
  assert.ok(contrastGate, "thiếu cổng P0 khẳng định 0 kit STYLE-BROKEN");
  assert.ok(pixelGate, "thiếu cổng P0 khẳng định 0 kit NO-EFFECT");
  assert.equal(contrastGate.prio, "P0");
  assert.equal(pixelGate.prio, "P0");

  const ctx = createProbeContext({ workspace: REPO_ROOT, tmpDir: "tmp/qc-1000-test", timeoutMs: 20000 });
  const { tally } = checkReportJson();
  const a = await runProbe({ id: "TC-G-CONTRAST-GATE", probe: contrastGate.probe }, ctx);
  assert.equal(a.ok, false, `cổng contrast phải ĐỎ khi báo cáo còn ${tally["STYLE-BROKEN"] || 0} kit STYLE-BROKEN`);
  assert.match(a.evidence, /STYLE|styleBroken/i);

  const b = await runProbe({ id: "TC-G-PIXEL-GATE", probe: pixelGate.probe }, ctx);
  assert.equal(b.ok, false, "cổng pixel phải ĐỎ vì có 3 kit NO-EFFECT");
  assert.match(b.evidence, /NO-EFFECT|3/i);
});

test("các tiêu chí tự nhất quán của báo cáo contrast phải xanh", async () => {
  const ctx = createProbeContext({ workspace: REPO_ROOT, tmpDir: "tmp/qc-1000-test", timeoutMs: 20000 });
  const consistency = criteria.filter(
    (c) => c.probe?.fn === "checkReport" && c.probe.args[0].file === "sokinl-ai/docs/KIT-STYLE-CONTRAST.json" &&
      ["countMatches", "sumMatches"].includes(c.probe.args[0].mode),
  );
  assert.equal(consistency.length, 4, `cần đúng 4 tiêu chí tự nhất quán, đang có ${consistency.length}`);
  for (const c of consistency) {
    const r = await runProbe({ id: `TC-G-CONSISTENCY-${c.probe.args[0].mode}`, probe: c.probe }, ctx);
    assert.equal(r.ok, true, `phần tóm tắt phải khớp dòng chi tiết: ${r.evidence}`);
  }
});

test("checkReport đo đúng các chế độ equals, count, unique, every, ageHours, countMatches, sumMatches", async () => {
  const contrast = "sokinl-ai/docs/KIT-STYLE-CONTRAST.json";
  const pixels = "sokinl-ai/docs/KIT-STYLE-PIXELS.json";

  const { data: contrastData, tally } = checkReportJson();
  const passCount = Number(contrastData.summary.pass);
  const brokenCount = Number(tally["STYLE-BROKEN"] || 0);

  const eq = await checkReport({ file: contrast, field: "summary.pass", mode: "equals", value: passCount });
  assert.equal(eq.ok, true, eq.evidence);

  const bad = await checkReport({ file: contrast, field: "summary.styleBroken", mode: "equals", value: 0 });
  assert.equal(bad.ok, brokenCount === 0, `styleBroken thật là ${contrastData.summary.styleBroken}`);

  const counted = await checkReport({ file: contrast, field: "kits", mode: "count", prop: "verdict", value: "STYLE-BROKEN", count: brokenCount });
  assert.equal(counted.ok, true, counted.evidence);

  const countedMatch = await checkReport({ file: contrast, field: "summary.styleBroken", mode: "countMatches", arrayField: "kits", prop: "verdict", value: "STYLE-BROKEN" });
  assert.equal(countedMatch.ok, true, countedMatch.evidence);

  const sumMatch = await checkReport({ file: contrast, field: "summary.textViolations", mode: "sumMatches", arrayField: "kits", prop: "counts.textViolations" });
  assert.equal(sumMatch.ok, true, sumMatch.evidence);

  const sumWrong = await checkReport({ file: contrast, field: "summary.total", mode: "sumMatches", arrayField: "kits", prop: "counts.textViolations" });
  assert.equal(sumWrong.ok, false);

  const unique = await checkReport({ file: pixels, field: "kits", mode: "unique", prop: "kit", count: 52 });
  assert.equal(unique.ok, true, unique.evidence);

  const every = await checkReport({ file: pixels, field: "kits", mode: "every", prop: "reason" });
  assert.equal(every.ok, true, every.evidence);

  const aged = await checkReport({ file: pixels, field: "generatedAt", mode: "ageHours", value: 24 });
  assert.equal(aged.ok, true, aged.evidence);

  const missing = await checkReport({ file: contrast, field: "summary.khongCo", mode: "equals", value: 1 });
  assert.equal(missing.ok, false);
  assert.match(missing.evidence, /không có trường|thiếu/i);
});

test("browser probe chạy thật hoặc skip có lý do, không ném lỗi", async () => {
  const { checkViewport } = await import("./../qc-browser-probe.mjs");
  assert.equal(typeof checkViewport, "function");
  const out = await checkViewport({ url: "http://127.0.0.1:4317/", width: 360, height: 800 });
  assert.equal(typeof out, "object");
  assert.equal(typeof out.evidence, "string");
  assert.ok(out.evidence.length > 0 && out.evidence.length <= 300, "evidence ngắn gọn");
  if (out.skipped) {
    assert.equal(out.ok, false);
    assert.match(out.evidence, /Chrome/i);
  } else {
    assert.equal(out.ok, true, `trang studio ở 360px phải không tràn ngang: ${out.evidence}`);
  }
});
