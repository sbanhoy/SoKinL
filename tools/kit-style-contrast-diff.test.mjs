#!/usr/bin/env node
// tools/kit-style-contrast-diff.test.mjs — test cho harness so baseline contrast (task-2).
//
// Chạy: node --test tools/kit-style-contrast-diff.test.mjs
// Dữ liệu giả 100%, không chạm cổng thật, không chạy Chrome.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  VERDICTS,
  countVerdicts,
  collectEntries,
  entryKey,
  diffReports,
  formatDiff,
  parseExemptions,
  kitKey,
  textInfo,
  run,
} from "./kit-style-contrast-diff.mjs";

/* ---------------------------------------------------------------- factories */

function row(kit, styleId, verdict, opts = {}) {
  const {
    ratio = verdict === "PASS" ? 5 : null,
    entriesBaseline = 10,
    entriesStyled = 10,
    selector = "span.t",
    introduced = [],
    vanished = [],
    appeared = [],
    preexisting = [],
    styledViolations = [],
    stuck = [],
    captionWarnings = [],
    countsExtra = {},
  } = opts;
  return {
    kit,
    styleId,
    verdict,
    counts: {
      baseline: introduced.length,
      styled: introduced.length,
      entriesBaseline,
      entriesStyled,
      stuck: 0,
      vanished: 0,
      ...countsExtra,
    },
    worst: ratio == null ? null : { selector, ratio, time: 1, text: "X", fg: "rgb(0,0,0)", bg: "rgb(255,255,255)" },
    introduced,
    preexisting,
    styledViolations,
    vanished,
    appeared,
    captionWarnings,
    stuck,
    surface: { ok: true },
    styleRoles: {},
    errors: [],
  };
}

function report(kits, extra = {}) {
  return { generatedAt: "2026-11-08T00:00:00.000Z", summary: {}, kits, ...extra };
}

function violation(selector, text, ratio = 2.1, time = 1) {
  return { selector, text, ratio, time, fg: "rgb(1,1,1)", bg: "rgb(2,2,2)" };
}

const noop = { write() {} };

function runCli(argv, io = {}) {
  const out = [];
  const err = [];
  const code = run(argv, {
    stdout: { write: (s) => out.push(String(s)) },
    stderr: { write: (s) => err.push(String(s)) },
    ...io,
  });
  return { code, out: out.join(""), err: err.join("") };
}

function tmpdir() {
  const base = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "tmp");
  fs.mkdirSync(base, { recursive: true });
  return fs.mkdtempSync(path.join(base, "ksc-diff-test-"));
}

function writeJson(dir, name, obj) {
  const p = path.join(dir, name);
  fs.writeFileSync(p, JSON.stringify(obj, null, 2));
  return p;
}

/* ---------------------------------------------------------------- tests */

test("countVerdicts tự đếm từ kits, không tin summary tác giả ghi", () => {
  const fake = report(
    [
      row("a", "dark", "PASS"),
      row("b", "dark", "NO-TEXT", { ratio: null, entriesBaseline: 0, entriesStyled: 0 }),
      row("c", "dark", "UNMEASURED"),
    ],
    { summary: { pass: 999, total: 999, unmeasured: 0 } },
  );
  const c = countVerdicts(fake);
  assert.equal(c.PASS, 1);
  assert.equal(c["NO-TEXT"], 1);
  assert.equal(c.UNMEASURED, 1);
  assert.equal(c.total, 3);
  assert.equal(c.sample, 2, "sample = total - NO-TEXT");
});

test("baseline trùng current: 0 khác biệt, SẠCH (đúng ca chụp baseline ngay sau khi viết)", () => {
  const r = report([row("a", "dark", "PASS"), row("b", "light", "PASS", { ratio: 4.6 })]);
  const d = diffReports(r, r);
  assert.equal(d.clean, true);
  assert.equal(d.verdictChanges.length, 0);
  assert.equal(d.newRows.length, 0);
  assert.equal(d.vanishedRows.length, 0);
  assert.equal(d.entriesAdded.length, 0);
  assert.equal(d.entriesRemoved.length, 0);
  const text = formatDiff(d, { baselinePath: "b.json", currentPath: "c.json" });
  assert.match(text, /SẠCH: 0 khác biệt/);
});

test("PASS → UNMEASURED là hồi quy strict, không miễn trừ thì exit 1", () => {
  const dir = tmpdir();
  try {
    const base = writeJson(dir, "base.json", report([row("a", "dark", "PASS")]));
    const cur = writeJson(dir, "cur.json", report([row("a", "dark", "UNMEASURED", { ratio: null })]));
    const { code, out } = runCli(["--baseline", base, "--current", cur, "--strict"]);
    assert.equal(code, 1);
    assert.match(out, /HỒI QUY/);
    assert.match(out, /PASS → UNMEASURED/);
    assert.match(out, /VERDICT-REGRESSION: a \/ dark/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("miễn trừ có lý do thì không fail; thiếu reason là miễn trừ không hợp lệ", () => {
  const base = report([row("a", "dark", "PASS")]);
  const cur = report([row("a", "dark", "UNMEASURED", { ratio: null })]);
  const withReason = diffReports(base, cur, {
    exemptions: [{ kit: "a", styleId: "dark", reason: "đo lại sau khi sửa probe" }],
  });
  assert.equal(withReason.clean, true);
  assert.equal(withReason.strictFailures.length, 0);
  assert.equal(withReason.exempted.length, 1);
  assert.match(withReason.exempted[0].exemption.reason, /probe/);

  const noReason = parseExemptions([{ kit: "a", styleId: "dark", reason: "   " }]);
  assert.equal(noReason.valid.length, 0);
  assert.equal(noReason.invalid.length, 1);
  const stillFail = diffReports(base, cur, { exemptions: noReason.valid });
  assert.equal(stillFail.clean, false);
});

test("dòng mất khỏi báo cáo là ROW-VANISHED (không im lặng bỏ qua), dòng mới chỉ để báo", () => {
  const base = report([row("a", "dark", "PASS"), row("b", "dark", "PASS")]);
  const cur = report([row("a", "dark", "PASS"), row("c", "dark", "PASS")]);
  const d = diffReports(base, cur);
  assert.equal(d.vanishedRows.length, 1);
  assert.equal(d.vanishedRows[0].kit, "b");
  assert.equal(d.newRows.length, 1);
  assert.equal(d.newRows[0].kit, "c");
  assert.equal(d.strictFailures.length, 1);
  assert.equal(d.strictFailures[0].reason, "ROW-VANISHED");
});

test("tụt mẫu số đo (entries giảm) là hồi quy; entries tăng thì không", () => {
  const base = report([row("a", "dark", "PASS", { entriesStyled: 30 }), row("b", "dark", "PASS", { entriesStyled: 5 })]);
  const cur = report([row("a", "dark", "PASS", { entriesStyled: 12 }), row("b", "dark", "PASS", { entriesStyled: 9 })]);
  const d = diffReports(base, cur);
  assert.equal(d.measuredDrops.length, 1);
  assert.equal(d.measuredDrops[0].kit, "a");
  assert.equal(d.measuredDrops[0].entriesStyledFrom, 30);
  assert.equal(d.measuredDrops[0].entriesStyledTo, 12);
  assert.equal(d.strictFailures.length, 1);
  assert.equal(d.strictFailures[0].reason, "MEASURED-DROP");
});

test("kit từng BLIND-TEXT: PASS mà không có ratio là PASS giả; có ratio thì ghi MỚI ĐO ĐƯỢC", () => {
  const base = report([row("blind", "dark", "PASS", { ratio: null }), row("other", "dark", "PASS")]);
  const fakeCur = report([row("blind", "dark", "PASS", { ratio: null })]);
  const bad = diffReports(base, fakeCur, { blindKits: ["blind"] });
  assert.equal(bad.blindStill.length, 1);
  assert.equal(bad.blindStill[0].status, "PASS-NO-RATIO");
  assert.ok(bad.strictFailures.some((f) => f.reason === "BLIND-STILL-PASS"));
  assert.equal(bad.clean, false);

  const goodCur = report([row("blind", "dark", "PASS", { ratio: 4.72, selector: "span.blind" })]);
  const good = diffReports(base, goodCur, { blindKits: ["blind"] });
  assert.equal(good.blindStill.length, 0);
  assert.equal(good.blindRows.length, 1);
  assert.equal(good.blindRows[0].status, "MEASURED");
  assert.equal(good.blindRows[0].ratioTo, 4.72);
  const text = formatDiff(good, { baselinePath: "b", currentPath: "c" });
  assert.match(text, /MỚI ĐO ĐƯỢC: ratio 4.72/);
});

test("kit từng BLIND nay đo được nhưng dưới ngưỡng: KHÔNG phải PASS giả, vẫn báo đổi verdict", () => {
  const base = report([row("blind", "dark", "PASS", { ratio: null })]);
  const cur = report([
    row("blind", "dark", "STYLE-BROKEN", {
      ratio: 2.4,
      introduced: [violation("span.blind", "SALE", 2.4)],
    }),
  ]);
  const d = diffReports(base, cur, { blindKits: ["blind"] });
  assert.equal(d.verdictChanges.length, 1);
  assert.equal(d.verdictChanges[0].regression, true);
  assert.equal(d.blindStill.length, 0, "đo được ratio thật nên không phải pass giả");
  assert.equal(d.blindRows[0].status, "MEASURED");
  assert.equal(d.strictFailures[0].reason, "VERDICT-REGRESSION");
});

test("entry thêm/mất so theo selector+text, bỏ qua time (validate đổi mốc đo)", () => {
  const base = report([row("a", "dark", "STYLE-BROKEN", { ratio: 2.4, introduced: [violation("span.x", "LOI", 2.4, 3)] })]);
  const cur = report([row("a", "dark", "STYLE-BROKEN", { ratio: 2.4, introduced: [violation("span.x", "LOI", 2.4, 11)] })]);
  const same = diffReports(base, cur);
  assert.equal(same.entriesAdded.length, 0, "cùng selector+text, khác time → coi là một");
  assert.equal(same.entriesRemoved.length, 0);

  const cur2 = report([row("a", "dark", "STYLE-BROKEN", { ratio: 2.4, introduced: [] })]);
  const gone = diffReports(base, cur2);
  assert.equal(gone.entriesRemoved.length, 1);
  assert.match(formatDiff(gone, {}), /MẤT: a \/ dark · introduced: span\.x "LOI"/);
});

test("parseExemptions đọc được text kit|style|selector|reason và bỏ dòng chú thích", () => {
  const { valid, invalid } = parseExemptions(
    ["# ghi chú", "a|dark|span.t|probe cũ đọc sai", "b|light|nền gradient chưa đo được", "thieu|reason"].join("\n"),
  );
  assert.equal(valid.length, 2);
  assert.equal(valid[0].selector, "span.t");
  assert.equal(valid[0].reason, "probe cũ đọc sai");
  assert.equal(valid[1].selector, "");
  assert.equal(invalid.length, 1);
  assert.equal(invalid[0].kit, "thieu");
});

test("run: exit 2 khi thiếu baseline hoặc báo cáo rỗng; exit 0 khi sạch; --json ghi file", () => {
  const dir = tmpdir();
  try {
    const cur = writeJson(dir, "cur.json", report([row("a", "dark", "PASS")]));
    const missing = runCli(["--baseline", path.join(dir, "khong-co.json"), "--current", cur]);
    assert.equal(missing.code, 2);
    assert.match(missing.err, /không thấy baseline/);

    const empty = writeJson(dir, "empty.json", report([]));
    const emptyRes = runCli(["--baseline", cur, "--current", empty]);
    assert.equal(emptyRes.code, 2, "báo cáo rỗng không được đọc là sạch");
    assert.match(emptyRes.err, /không có dòng kit nào/);

    const outJson = path.join(dir, "diff.json");
    const ok = runCli(["--baseline", cur, "--current", cur, "--strict", "--json", outJson]);
    assert.equal(ok.code, 0);
    const saved = JSON.parse(fs.readFileSync(outJson, "utf8"));
    assert.equal(saved.clean, true);
    assert.equal(saved.counts.current.total, 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("cảnh báo khi summary tự khai lệch dữ liệu kits", () => {
  const base = report([row("a", "dark", "PASS")], { summary: { pass: 94, total: 104 } });
  const same = diffReports(base, base);
  const text = formatDiff(same, {});
  assert.match(text, /CẢNH BÁO summary baseline lệch/);
  assert.ok(same.summaryMismatch.some((m) => m.field === "pass" && m.summary === 94 && m.counted === 1));
});

test("hợp đồng nội bộ: collectEntries/entryKey gom đủ 7 mảng, kitKey ổn định", () => {
  const r = row("a", "dark", "SURFACE-STUCK", {
    ratio: null,
    introduced: [violation("s1", "T1")],
    preexisting: [violation("s2", "T2")],
    styledViolations: [violation("s3", "T3")],
    vanished: [{ selector: "s4", text: "T4" }],
    appeared: [{ selector: "s5", text: "T5" }],
    captionWarnings: [{ selector: "s6", text: "T6", ratio: 3.9 }],
    stuck: [{ selector: "s7", bg: "rgb(255,255,255)", area: 5000 }],
  });
  const list = collectEntries(r).map((e) => e.list);
  assert.deepEqual(list.sort(), [
    "appeared",
    "captionWarnings",
    "introduced",
    "preexisting",
    "stuck",
    "styledViolations",
    "vanished",
  ]);
  assert.equal(new Set(collectEntries(r).map(entryKey)).size, 7);
  assert.ok(VERDICTS.includes("SURFACE-STUCK"));
  assert.equal(kitKey({ kit: "a", styleId: "dark" }), "a|dark");
});

/* ---------------------------------------------------------------- lớp đo chữ (task-1) */

function textRow(kit, styleId, verdict, opts = {}) {
  const out = row(kit, styleId, verdict, opts);
  out.text = {
    baseline: { samples: 20, measured: 20, unmeasuredTotal: 0, violationsTotal: 0, violations: [], worst: null, ...(opts.textBaseline || {}) },
    styled: { samples: 20, measured: 20, unmeasuredTotal: 0, violationsTotal: 0, violations: [], worst: null, ...(opts.textStyled || {}) },
    introduced: opts.textIntroduced || [],
    preexisting: opts.textPreexisting || [],
    collapsed: !!opts.textCollapsed,
  };
  return out;
}

test("textInfo đọc đủ số đo chữ, không bị cắt 20 mục", () => {
  const r = textRow("a", "dark", "STYLE-BROKEN", {
    textStyled: { measured: 18, samples: 32, unmeasuredTotal: 14, violationsTotal: 39, violations: new Array(20).fill({}), worst: { selector: "div.no.rv", ratio: 1.29 } },
    textIntroduced: new Array(3).fill({}),
  });
  const ti = textInfo(r);
  assert.equal(ti.styled.measured, 18);
  assert.equal(ti.styled.samples, 32);
  assert.equal(ti.styled.unmeasured, 14);
  assert.equal(ti.styled.violations, 39, "dùng violationsTotal, không phải mảng đã cắt");
  assert.equal(ti.styled.worst, 1.29);
  assert.equal(ti.introduced, 3);
  assert.equal(textInfo(row("b", "dark", "PASS")), null, "báo cáo cũ không có text ⇒ null");
});

test("kit từng BLIND nay đo được bằng lớp text: báo MEASURED dù worst cũ không đổi", () => {
  const base = report([row("blind", "dark", "STYLE-BROKEN")]); // báo cáo CŨ: không có lớp text
  const cur = report([
    textRow("blind", "dark", "STYLE-BROKEN", {
      textBaseline: { measured: 3, samples: 32 },
      textStyled: { measured: 18, samples: 32, violationsTotal: 3, worst: { selector: "div.no.rv", ratio: 1.29 } },
      textIntroduced: new Array(3).fill({}),
    }),
  ]);
  const d = diffReports(base, cur, { blindKits: ["blind"] });
  assert.equal(d.blindRows.length, 1);
  assert.equal(d.blindRows[0].status, "MEASURED");
  assert.equal(d.blindRows[0].textMeasured, 18);
  assert.equal(d.blindStill.length, 0);
  assert.ok(d.textViolationRows.some((r) => r.kit === "blind" && r.introduced === 3));
  const text = formatDiff(d, {});
  assert.match(text, /đo chữ 18\/32 mẫu, 3 vi phạm/);
  assert.match(text, /Lớp đo chữ getComputedStyle/);
});

test("PASS nhưng còn mẫu chưa đo được thì hiện ra, và tụt mẫu số là TEXT-MEASURED-DROP", () => {
  const base = report([textRow("p", "dark", "PASS")]);
  const same = report([textRow("p", "dark", "PASS", { textStyled: { measured: 20, samples: 40, unmeasuredTotal: 20 } })]);
  const d1 = diffReports(base, same);
  assert.equal(d1.clean, true, "còn unmeasured nhưng không tụt số đo: không fail strict");
  assert.ok(d1.textCoverage.some((c) => c.kit === "p" && c.unmeasured === 20));
  assert.match(formatDiff(d1, {}), /PASS nhưng còn mẫu chưa đo được/);

  const dropped = report([textRow("p", "dark", "PASS", { textStyled: { measured: 9, samples: 20 } })]);
  const d2 = diffReports(base, dropped);
  assert.equal(d2.strictFailures.some((f) => f.reason === "TEXT-MEASURED-DROP"), true);
  assert.equal(d2.clean, false);
});
