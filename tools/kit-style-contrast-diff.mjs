#!/usr/bin/env node
// tools/kit-style-contrast-diff.mjs — so báo cáo contrast MỚI với baseline đã chụp.
//
// Mục đích: chứng minh phép đo mới (getComputedStyle, task-1) không tạo PASS giả và
// không làm tụt ngầm kết quả. Diff thuần dữ liệu, KHÔNG chạy lại cổng, KHÔNG sửa kit.
//
// Chạy:
//   node tools/kit-style-contrast-diff.mjs
//   node tools/kit-style-contrast-diff.mjs --strict
//   node tools/kit-style-contrast-diff.mjs --baseline <json> --current <json> --blind <json> --exempt <json>
//
// Exit: 0 = sạch · 1 = --strict có hồi quy không miễn trừ · 2 = lỗi dùng/sai dữ liệu.
//
// Hợp đồng dữ liệu: báo cáo JSON do `tools/kit-style-contrast.mjs --write` sinh ra
// ({generatedAt, summary, kits:[{kit,styleId,verdict,counts,worst,introduced,...}]}).
// Dòng = khoá `kit|styleId`. Entry = phần tử trong các mảng vi phạm (introduced/…).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const WORKSPACE = path.resolve(HERE, "..");
export const DEFAULT_CURRENT = path.join(WORKSPACE, "sokinl-ai", "docs", "KIT-STYLE-CONTRAST.json");
export const DEFAULT_BASELINE = path.join(
  WORKSPACE,
  "sokinl-ai",
  "docs",
  "evidence",
  "contrast-baseline-2026-11-08",
  "KIT-STYLE-CONTRAST.json",
);
export const DEFAULT_BLIND = path.join(
  WORKSPACE,
  "sokinl-ai",
  "docs",
  "evidence",
  "contrast-baseline-2026-11-08",
  "blind-text-baseline.json",
);

/** Mọi verdict "không đạt" mà cổng dùng. PASS là verdict duy nhất được coi là đạt. */
export const VERDICTS = [
  "PASS",
  "STYLE-BROKEN",
  "ALREADY-BROKEN",
  "NO-DATA",
  "UNMEASURED",
  "VANISHED",
  "SURFACE-STUCK",
  "NO-TEXT",
];

/** Các mảng entry trong một dòng kit được đem đi so. */
export const ENTRY_LISTS = [
  "introduced",
  "styledViolations",
  "preexisting",
  "vanished",
  "appeared",
  "captionWarnings",
  "stuck",
];

export const STRICT_REASON = {
  VERDICT_REGRESSION: "VERDICT-REGRESSION",
  ROW_VANISHED: "ROW-VANISHED",
  MEASURED_DROP: "MEASURED-DROP",
  BLIND_STILL_PASS: "BLIND-STILL-PASS",
  TEXT_MEASURED_DROP: "TEXT-MEASURED-DROP",
};

const NUM = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const fixed = (n, d = 2) => (n == null ? "n/a" : n.toFixed(d));

export function kitKey(row) {
  return `${row?.kit}|${row?.styleId}`;
}

export function worstSelector(row) {
  return row?.worst?.selector || "";
}

export function worstRatio(row) {
  return NUM(row?.worst?.ratio);
}

export function entriesOf(row) {
  return {
    baseline: NUM(row?.counts?.entriesBaseline) ?? 0,
    styled: NUM(row?.counts?.entriesStyled) ?? 0,
  };
}

/**
 * Bằng chứng của LỚP ĐO CHỮ (getComputedStyle, task-1) nếu báo cáo có: `row.text`.
 * Báo cáo cũ không có trường này ⇒ null. `violations` dùng `violationsTotal` (đầy đủ), không dùng
 * `violations` đã cắt 20 mục để không đếm thiếu.
 */
export function textInfo(row) {
  const t = row?.text;
  if (!t || typeof t !== "object") return null;
  const side = (name) => {
    const v = t[name];
    if (!v || typeof v !== "object") return null;
    return {
      samples: NUM(v.samples) ?? 0,
      measured: NUM(v.measured) ?? 0,
      unmeasured: NUM(v.unmeasuredTotal) ?? (Array.isArray(v.unmeasured) ? v.unmeasured.length : 0),
      skipped: NUM(v.skipped) ?? 0,
      violations: NUM(v.violationsTotal) ?? (Array.isArray(v.violations) ? v.violations.length : 0),
      worst: NUM(v.worst?.ratio),
      worstSelector: v.worst?.selector || "",
    };
  };
  return {
    baseline: side("baseline"),
    styled: side("styled"),
    introduced: NUM(row?.counts?.textIntroduced) ?? (Array.isArray(t.introduced) ? t.introduced.length : 0),
    preexisting: NUM(row?.counts?.textPreexisting) ?? (Array.isArray(t.preexisting) ? t.preexisting.length : 0),
    collapsed: t.collapsed === true || NUM(row?.counts?.textMeasured) === 0 && (NUM(row?.counts?.textUnmeasured) ?? 0) === 0,
  };
}

/** Đếm kit theo verdict, độc lập với `summary` trong file (không tin số tác giả báo). */
export function countVerdicts(report) {
  const out = {};
  for (const v of VERDICTS) out[v] = 0;
  let other = 0;
  for (const row of report?.kits || []) {
    const v = row?.verdict;
    if (Object.prototype.hasOwnProperty.call(out, v)) out[v] += 1;
    else other += 1;
  }
  if (other) out.OTHER = other;
  const total = (report?.kits || []).length;
  return { ...out, total, sample: total - out["NO-TEXT"] };
}

export function indexKits(report) {
  const m = new Map();
  for (const row of report?.kits || []) {
    if (row?.kit && row?.styleId) m.set(kitKey(row), row);
  }
  return m;
}

/** Trải một dòng kit thành các entry so sánh được (giữ `list` để báo cáo). */
export function collectEntries(row) {
  const out = [];
  for (const list of ENTRY_LISTS) {
    const arr = row?.[list];
    if (!Array.isArray(arr)) continue;
    for (const e of arr) {
      if (!e || typeof e !== "object") continue;
      out.push({
        list,
        selector: e.selector || "",
        text: e.text || "",
        time: NUM(e.time),
        ratio: NUM(e.ratio),
        fg: e.fg || "",
        bg: e.bg || "",
        area: NUM(e.area),
      });
    }
  }
  return out;
}

/** Khoá entry: bỏ `time` để không nhiễu khi validate chọn mốc thời gian khác nhau. */
export function entryKey(e) {
  return `${e.list}|${e.selector}|${e.text}`;
}

export function entryLabel(e) {
  const extra = e.ratio != null ? ` ratio ${fixed(e.ratio)}` : e.area != null ? ` ${e.area}px²` : "";
  const t = e.text ? ` "${e.text}"` : "";
  return `${e.list}: ${e.selector || "(không selector)"}${t}${extra}`;
}

/**
 * Đọc danh sách miễn trừ. Nhận:
 *  - mảng [{kit, styleId, selector?, reason}]
 *  - object {exemptions:[...]}
 *  - text: mỗi dòng `kit|styleId|reason` hoặc `kit|styleId|selector|reason`, `#` mở đầu chú thích.
 * Miễn trừ thiếu `reason` bị coi là KHÔNG hợp lệ (ghi mismatch) — không được im lặng cho qua.
 */
export function parseExemptions(input) {
  const valid = [];
  const invalid = [];
  const push = (kit, styleId, selector, reason) => {
    const rec = {
      kit: String(kit || "").trim(),
      styleId: String(styleId || "").trim(),
      selector: String(selector || "").trim(),
      reason: String(reason || "").trim(),
    };
    if (!rec.kit || !rec.styleId || !rec.reason) invalid.push(rec);
    else valid.push(rec);
  };
  if (Array.isArray(input)) {
    for (const x of input) push(x?.kit, x?.styleId, x?.selector, x?.reason);
  } else if (input && Array.isArray(input.exemptions)) {
    for (const x of input.exemptions) push(x?.kit, x?.styleId, x?.selector, x?.reason);
  } else if (typeof input === "string") {
    for (const rawLine of input.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const parts = line.split("|").map((s) => s.trim());
      if (parts.length < 3) {
        invalid.push({ kit: parts[0] || "", styleId: parts[1] || "", selector: "", reason: "" });
        continue;
      }
      if (parts.length === 3) push(parts[0], parts[1], "", parts[2]);
      else push(parts[0], parts[1], parts[2], parts.slice(3).join("|"));
    }
  } else if (input != null) {
    throw new Error("file miễn trừ không đúng dạng (mảng, {exemptions:[]} hoặc text)");
  }
  return { valid, invalid };
}

export function loadExemptions(file) {
  if (!file) return { valid: [], invalid: [] };
  if (!fs.existsSync(file)) throw new Error(`không thấy file miễn trừ: ${file}`);
  const raw = fs.readFileSync(file, "utf8");
  const trimmed = raw.trim();
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    return parseExemptions(JSON.parse(trimmed));
  }
  return parseExemptions(raw);
}

/** Đọc danh sách kit từng BLIND-TEXT: {kits:[{kit}]} hoặc mảng tên kit hoặc mảng chuỗi. */
export function loadBlindKits(file) {
  if (!file || !fs.existsSync(file)) return [];
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const raw = Array.isArray(data)
    ? data
    : Array.isArray(data?.kits)
      ? data.kits
      : Array.isArray(data?.blindTextKits)
        ? data.blindTextKits
        : [];
  const names = new Set();
  for (const x of raw) {
    const name = typeof x === "string" ? x : x?.kit;
    if (name) names.add(String(name));
  }
  return [...names].sort();
}

function findExemption(exemptions, { kit, styleId, selector }) {
  return exemptions.find(
    (ex) => ex.kit === kit && ex.styleId === styleId && (!ex.selector || ex.selector === selector),
  );
}

/**
 * So 2 báo cáo. Trả object thuần dữ liệu (test được), không in.
 * opts: { blindKits: string[], exemptions: [{kit,styleId,selector?,reason}], ratioDropThreshold=0.5 }
 */
export function diffReports(baseline, current, opts = {}) {
  const blindKits = opts.blindKits || [];
  const exemptions = opts.exemptions || [];
  const ratioDropThreshold = Number.isFinite(opts.ratioDropThreshold) ? opts.ratioDropThreshold : 0.5;

  const b = indexKits(baseline);
  const c = indexKits(current);
  const keys = [...new Set([...b.keys(), ...c.keys()])].sort();

  const result = {
    baselineGeneratedAt: baseline?.generatedAt || "",
    currentGeneratedAt: current?.generatedAt || "",
    counts: {
      baseline: countVerdicts(baseline),
      current: countVerdicts(current),
    },
    verdictChanges: [],
    newRows: [],
    vanishedRows: [],
    ratioDrops: [],
    measuredDrops: [],
    entriesAdded: [],
    entriesRemoved: [],
    blindRows: [],
    blindStill: [],
    text: null,
    textViolationRows: [],
    textCoverage: [],
    exempted: [],
    invalidExemptions: [],
    strictFailures: [],
    summaryMismatch: [],
  };

  for (const key of keys) {
    const oldRow = b.get(key);
    const curRow = c.get(key);
    const kit = curRow?.kit || oldRow?.kit;
    const styleId = curRow?.styleId || oldRow?.styleId;

    if (oldRow && !curRow) {
      result.vanishedRows.push({ key, kit, styleId, verdict: oldRow.verdict, ratio: worstRatio(oldRow) });
      continue;
    }
    if (!oldRow && curRow) {
      result.newRows.push({
        key,
        kit,
        styleId,
        verdict: curRow.verdict,
        selector: worstSelector(curRow),
        ratio: worstRatio(curRow),
      });
    }

    if (oldRow && curRow) {
      const from = oldRow.verdict;
      const to = curRow.verdict;
      if (from !== to) {
        result.verdictChanges.push({
          key,
          kit,
          styleId,
          selector: worstSelector(curRow) || worstSelector(oldRow),
          from,
          to,
          ratioFrom: worstRatio(oldRow),
          ratioTo: worstRatio(curRow),
          regression: from === "PASS" && to !== "PASS",
          improvement: from !== "PASS" && to === "PASS",
        });
      }

      const oldR = worstRatio(oldRow);
      const newR = worstRatio(curRow);
      if (oldR != null && newR != null && oldR - newR >= ratioDropThreshold) {
        result.ratioDrops.push({
          key,
          kit,
          styleId,
          selector: worstSelector(curRow),
          ratioFrom: oldR,
          ratioTo: newR,
          verdict: curRow.verdict,
          delta: newR - oldR,
        });
      }

      const oldE = entriesOf(oldRow);
      const newE = entriesOf(curRow);
      if (oldE.styled > newE.styled || oldE.baseline > newE.baseline) {
        result.measuredDrops.push({
          key,
          kit,
          styleId,
          entriesBaselineFrom: oldE.baseline,
          entriesBaselineTo: newE.baseline,
          entriesStyledFrom: oldE.styled,
          entriesStyledTo: newE.styled,
          verdict: curRow.verdict,
        });
      }

      const ti = textInfo(curRow);
      if (ti) {
        if ((ti.introduced || 0) > 0 || (ti.styled?.violations || 0) > 0) {
          result.textViolationRows.push({
            key, kit, styleId, verdict: curRow.verdict,
            introduced: ti.introduced, preexisting: ti.preexisting,
            measured: ti.styled?.measured ?? 0, samples: ti.styled?.samples ?? 0,
            unmeasured: ti.styled?.unmeasured ?? 0,
            worst: ti.styled?.worst ?? null, worstSelector: ti.styled?.worstSelector || "",
          });
        }
        if (ti.baseline && ti.styled && ti.styled.measured < ti.baseline.measured) {
          result.textCoverage.push({ key, kit, styleId, kind: "drop", baselineMeasured: ti.baseline.measured, styledMeasured: ti.styled.measured, unmeasured: ti.styled.unmeasured ?? 0 });
        }
      }

      const oldEntries = new Map(collectEntries(oldRow).map((e) => [entryKey(e), e]));
      const newEntries = new Map(collectEntries(curRow).map((e) => [entryKey(e), e]));
      for (const [k, e] of newEntries) {
        if (!oldEntries.has(k)) result.entriesAdded.push({ key, kit, styleId, ...e });
      }
      for (const [k, e] of oldEntries) {
        if (!newEntries.has(k)) result.entriesRemoved.push({ key, kit, styleId, ...e });
      }
    }

    // Kit từng BLIND-TEXT: báo cáo cũ mù, báo cáo mới phải có ratio thật.
    if (blindKits.includes(kit)) {
      const oldVerdict = oldRow?.verdict ?? null;
      const curVerdict = curRow?.verdict ?? null;
      const oldE = entriesOf(oldRow);
      const newE = entriesOf(curRow);
      const ti = textInfo(curRow);
      const rec = {
        key,
        kit,
        styleId,
        oldVerdict,
        newVerdict: curVerdict,
        oldEntries: oldE,
        newEntries: newE,
        ratioFrom: worstRatio(oldRow),
        ratioTo: worstRatio(curRow),
        oldSelector: worstSelector(oldRow),
        newSelector: worstSelector(curRow),
        textMeasured: ti?.styled?.measured ?? 0,
        textSamples: ti?.styled?.samples ?? 0,
        textViolations: ti?.styled?.violations ?? 0,
      };
      // "Đo được" = có mẫu chữ đo được ở lớp getComputedStyle, kể cả khi `worst` (đường validate cũ)
      // không đổi. Báo cáo cũ không có lớp text ⇒ dựa vào `worst` như trước.
      const measuredNow = (ti?.styled?.measured ?? 0) > 0;
      const measuredBefore = (textInfo(oldRow)?.styled?.measured ?? 0) > 0 || worstRatio(oldRow) != null;
      if (measuredNow || worstRatio(curRow) != null) {
        const status = measuredBefore ? "ALREADY-MEASURED" : "MEASURED";
        result.blindRows.push({ ...rec, status });
      } else if (curVerdict === "PASS") {
        // PASS mà không có ratio đo được = PASS giả, đúng thứ cần chặn.
        result.blindStill.push({ ...rec, status: "PASS-NO-RATIO" });
      } else {
        result.blindRows.push({ ...rec, status: "NOT-MEASURED" });
      }
    }
  }

  // Tổng hợp lớp đo chữ (chỉ có ở báo cáo mới).
  let tTotal = null;
  for (const row of current?.kits || []) {
    const ti = textInfo(row);
    if (!ti) continue;
    if (!tTotal) tTotal = { rowsWithText: 0, samples: 0, measured: 0, unmeasured: 0, skipped: 0, violations: 0, introduced: 0, preexisting: 0 };
    tTotal.rowsWithText += 1;
    tTotal.samples += ti.styled?.samples || 0;
    tTotal.measured += ti.styled?.measured || 0;
    tTotal.unmeasured += ti.styled?.unmeasured || 0;
    tTotal.skipped += ti.styled?.skipped || 0;
    tTotal.violations += ti.styled?.violations || 0;
    tTotal.introduced += ti.introduced || 0;
    tTotal.preexisting += ti.preexisting || 0;
  }
  result.text = tTotal;
  // Kiểm phủ: dòng PASS mà còn phần tử chưa đo được (nền ảnh/gradient) — không phải vi phạm,
  // nhưng phải hiện ra để không đọc "PASS" là phủ 100%.
  if (tTotal) {
    for (const row of current?.kits || []) {
      const ti = textInfo(row);
      if (!ti || row.verdict !== "PASS") continue;
      if ((ti.styled?.unmeasured || 0) > 0) {
        result.textCoverage.push({
          key: kitKey(row), kit: row.kit, styleId: row.styleId, kind: "unmeasured",
          baselineMeasured: ti.baseline?.measured ?? 0, styledMeasured: ti.styled?.measured ?? 0,
          measured: ti.styled?.measured ?? 0, unmeasured: ti.styled?.unmeasured ?? 0,
        });
      }
    }
  }

  // Hồi quy strict (chưa miễn trừ).
  const addFailure = (rec, reason) => {
    const ex = findExemption(exemptions, rec);
    if (ex) result.exempted.push({ ...rec, reason, exemption: ex });
    else result.strictFailures.push({ ...rec, reason });
  };

  for (const ch of result.verdictChanges) {
    if (!ch.regression) continue;
    addFailure({ key: ch.key, kit: ch.kit, styleId: ch.styleId, selector: ch.selector }, STRICT_REASON.VERDICT_REGRESSION);
  }
  for (const row of result.vanishedRows) {
    addFailure({ key: row.key, kit: row.kit, styleId: row.styleId, selector: "" }, STRICT_REASON.ROW_VANISHED);
  }
  for (const drop of result.measuredDrops) {
    addFailure(
      { key: drop.key, kit: drop.kit, styleId: drop.styleId, selector: "" },
      STRICT_REASON.MEASURED_DROP,
    );
  }
  for (const cov of result.textCoverage) {
    if (cov.kind !== "drop") continue;
    if (!cov.baselineMeasured || cov.styledMeasured >= cov.baselineMeasured) continue;
    addFailure({ key: cov.key, kit: cov.kit, styleId: cov.styleId, selector: "" }, STRICT_REASON.TEXT_MEASURED_DROP);
  }
  for (const blind of result.blindStill) {
    addFailure({ key: blind.key, kit: blind.kit, styleId: blind.styleId, selector: "" }, STRICT_REASON.BLIND_STILL_PASS);
  }

  // Số `summary` do cổng tự ghi có thể lệch với dữ liệu kits: báo để không tin số làm sẵn.
  for (const [side, report, counted] of [
    ["baseline", baseline, result.counts.baseline],
    ["current", current, result.counts.current],
  ]) {
    const s = report?.summary;
    if (!s) continue;
    const checks = [
      ["pass", "PASS"],
      ["styleBroken", "STYLE-BROKEN"],
      ["alreadyBroken", "ALREADY-BROKEN"],
      ["noData", "NO-DATA"],
      ["unmeasured", "UNMEASURED"],
      ["total", "total"],
    ];
    for (const [field, vk] of checks) {
      if (NUM(s[field]) == null) continue;
      if (Number(s[field]) !== counted[vk]) {
        result.summaryMismatch.push({ side, field, summary: Number(s[field]), counted: counted[vk] });
      }
    }
  }

  result.clean = result.strictFailures.length === 0;
  return result;
}

export function formatDiff(diff, opts = {}) {
  const L = [];
  const p = (s = "") => L.push(s);
  const showEntries = opts.showEntries !== false;

  p("# kit-style-contrast diff: baseline vs báo cáo hiện tại");
  p("");
  p(`- baseline: ${opts.baselinePath || "(không rõ)"}  ·  generatedAt ${diff.baselineGeneratedAt || "?"}`);
  p(`- hiện tại: ${opts.currentPath || "(không rõ)"}  ·  generatedAt ${diff.currentGeneratedAt || "?"}`);
  p("");

  const sameStamp =
    diff.baselineGeneratedAt === diff.currentGeneratedAt &&
    diff.counts.baseline.total === diff.counts.current.total;
  const totalDiff =
    diff.verdictChanges.length + diff.newRows.length + diff.vanishedRows.length +
    diff.ratioDrops.length + diff.measuredDrops.length + diff.entriesAdded.length +
    diff.entriesRemoved.length;

  p("## 1. Đếm theo verdict (tự đếm từ kits, không tin summary)");
  p("");
  p("| verdict | baseline | current | Δ |");
  p("|---|---|---|---|");
  for (const v of VERDICTS) {
    const a = diff.counts.baseline[v] || 0;
    const b = diff.counts.current[v] || 0;
    if (a === 0 && b === 0 && v !== "PASS") continue;
    p(`| ${v} | ${a} | ${b} | ${b - a >= 0 ? "+" : ""}${b - a} |`);
  }
  const tb = diff.counts.baseline.total;
  const tc = diff.counts.current.total;
  const sb = diff.counts.baseline.sample;
  const sc = diff.counts.current.sample;
  p(`| TOTAL | ${tb} | ${tc} | ${tc - tb >= 0 ? "+" : ""}${tc - tb} |`);
  p(`| sample (bỏ NO-TEXT) | ${sb} | ${sc} | ${sc - sb >= 0 ? "+" : ""}${sc - sb} |`);
  p("");

  p(`## 2. Dòng đổi verdict (${diff.verdictChanges.length})`);
  if (!diff.verdictChanges.length) p("(không có)");
  for (const ch of diff.verdictChanges) {
    const tag = ch.regression ? "HỒI QUY" : ch.improvement ? "cải thiện" : "đổi";
    p(
      `- [${tag}] ${ch.kit} / ${ch.styleId} / ${ch.selector || "(không selector)"}: ` +
        `${ch.from} → ${ch.to} (ratio ${fixed(ch.ratioFrom)} → ${fixed(ch.ratioTo)})`,
    );
  }
  p("");

  p(`## 3. Dòng mất (${diff.vanishedRows.length}) / dòng mới (${diff.newRows.length})`);
  for (const r of diff.vanishedRows) p(`- MẤT: ${r.kit} / ${r.styleId} (verdict cũ ${r.verdict}, ratio ${fixed(r.ratio)})`);
  for (const r of diff.newRows) p(`- MỚI: ${r.kit} / ${r.styleId} (verdict ${r.verdict}, ratio ${fixed(r.ratio)})`);
  if (!diff.vanishedRows.length && !diff.newRows.length) p("(không có)");
  p("");

  p(`## 4. Kit từng BLIND-TEXT (${diff.blindRows.length + diff.blindStill.length})`);
  if (!diff.blindRows.length && !diff.blindStill.length) p("(không khai blind-list, hoặc không có dòng nào)");
  for (const r of diff.blindRows) {
    const status =
      r.status === "MEASURED"
        ? `MỚI ĐO ĐƯỢC: ratio ${fixed(r.ratioTo)} (selector ${r.newSelector || "?"})`
        : r.status === "ALREADY-MEASURED"
          ? `baseline cũng đã đo được (ratio ${fixed(r.ratioFrom)}), không phải ca blind thật`
          : `vẫn không đo được nhưng verdict ${r.newVerdict} (không phải PASS, không tính là đạt)`;
    const textBit = r.textMeasured != null
      ? ` · đo chữ ${r.textMeasured}/${r.textSamples} mẫu, ${r.textViolations} vi phạm`
      : "";
    p(
      `- ${r.kit} / ${r.styleId}: ${r.oldVerdict ?? "?"} → ${r.newVerdict ?? "?"} · ` +
        `ratio ${fixed(r.ratioFrom)} → ${fixed(r.ratioTo)} · entries ${r.oldEntries.styled} → ${r.newEntries.styled}${textBit} · ${status}`,
    );
  }
  for (const r of diff.blindStill) {
    p(
      `- PASS GIẢ: ${r.kit} / ${r.styleId}: verdict ${r.newVerdict} nhưng KHÔNG có ratio đo được ` +
        `(entries ${r.oldEntries.styled} → ${r.newEntries.styled})`,
    );
  }
  p("");

  if (diff.text) {
    const t = diff.text;
    p(`## 4b. Lớp đo chữ getComputedStyle (chỉ có ở báo cáo mới)`);
    p(
      `- ${t.rowsWithText} dòng kit · ${t.samples} mẫu chữ · đo được ${t.measured} · chưa đo được ${t.unmeasured} · ` +
        `bỏ qua (ẩn/chuyển cảnh) ${t.skipped} · vi phạm ${t.violations} (mới ${t.introduced} / có từ gốc ${t.preexisting})`,
    );
    if (diff.textViolationRows.length) {
      p(`- dòng có chữ dưới ngưỡng (${diff.textViolationRows.length}):`);
      for (const row of diff.textViolationRows.slice(0, 20)) {
        p(
          `  · ${row.kit} / ${row.styleId} · ${row.verdict}: ${row.introduced} vi phạm mới, ${row.preexisting} có từ gốc · ` +
            `worst ${fixed(row.worst)} @ ${row.worstSelector || "?"} · đo ${row.measured}/${row.samples}, chưa đo ${row.unmeasured}`,
        );
      }
    }
    const cov = diff.textCoverage.filter((c) => c.unmeasured > 0);
    if (cov.length) {
      p(`- PASS nhưng còn mẫu chưa đo được (nền ảnh/gradient) ở ${cov.length} dòng — không phải lỗi, nhưng PASS không phủ 100%:`);
      for (const c of cov.slice(0, 10)) {
        p(`  · ${c.kit} / ${c.styleId}: đo ${c.measured ?? c.styledMeasured}/${(c.measured ?? c.styledMeasured) + c.unmeasured} mẫu, ${c.unmeasured} chưa đo được`);
      }
    }
    p("");
  }

  p(`## 5. Tụt mẫu số đo (${diff.measuredDrops.length}) — nguy cơ PASS giả do bỏ sót phần tử`);
  if (!diff.measuredDrops.length) p("(không có)");
  for (const d of diff.measuredDrops) {
    p(
      `- ${d.kit} / ${d.styleId}: entries baseline ${d.entriesBaselineFrom} → ${d.entriesBaselineTo}, ` +
        `styled ${d.entriesStyledFrom} → ${d.entriesStyledTo}, verdict ${d.verdict}`,
    );
  }
  p("");

  p(`## 6. Tụt ratio cùng verdict (${diff.ratioDrops.length})`);
  if (!diff.ratioDrops.length) p("(không có)");
  for (const d of diff.ratioDrops) {
    p(
      `- ${d.kit} / ${d.styleId} / ${d.selector || "(không selector)"}: ${fixed(d.ratioFrom)} → ${fixed(d.ratioTo)} ` +
        `(Δ ${d.delta.toFixed(2)}, verdict ${d.verdict})`,
    );
  }
  p("");

  if (showEntries) {
    p(`## 7. Entry thêm (${diff.entriesAdded.length}) / mất (${diff.entriesRemoved.length})`);
    for (const e of diff.entriesAdded) p(`- THÊM: ${e.kit} / ${e.styleId} · ${entryLabel(e)}`);
    for (const e of diff.entriesRemoved) p(`- MẤT: ${e.kit} / ${e.styleId} · ${entryLabel(e)}`);
    if (!diff.entriesAdded.length && !diff.entriesRemoved.length) p("(không có)");
    p("");
  }

  p(`## 8. Miễn trừ / cảnh báo dữ liệu`);
  if (diff.exempted.length) {
    for (const ex of diff.exempted) {
      p(`- miễn trừ: ${ex.kit} / ${ex.styleId} · ${ex.reason} ← "${ex.exemption.reason}"`);
    }
  } else {
    p("- miễn trừ: không dùng");
  }
  if (diff.invalidExemptions.length) {
    for (const bad of diff.invalidExemptions) {
      p(`- CẢNH BÁO miễn trừ thiếu kit/styleId/reason: ${JSON.stringify(bad)}`);
    }
  }
  for (const m of diff.summaryMismatch) {
    p(`- CẢNH BÁO summary ${m.side} lệch dữ liệu: ${m.field}=${m.summary} nhưng đếm được ${m.counted}`);
  }
  p("");

  p("## KẾT LUẬN");
  if (diff.clean) {
    p(
      sameStamp
        ? `SẠCH: 0 khác biệt đáng kể — baseline và báo cáo hiện tại trùng nội dung (${totalDiff} mục khác biệt).`
        : `SẠCH: 0 hồi quy không miễn trừ (${totalDiff} mục khác biệt đã liệt kê ở trên).`,
    );
  } else {
    p(`KHÔNG SẠCH: ${diff.strictFailures.length} hồi quy không miễn trừ:`);
    for (const f of diff.strictFailures) {
      p(`- ${f.reason}: ${f.kit} / ${f.styleId}${f.selector ? ` / ${f.selector}` : ""}`);
    }
  }
  return L.join("\n");
}

function parseArgs(argv) {
  const args = {
    baseline: DEFAULT_BASELINE,
    current: DEFAULT_CURRENT,
    blind: DEFAULT_BLIND,
    exempt: "",
    strict: false,
    json: "",
    showEntries: true,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const next = () => {
      const v = argv[i + 1];
      if (v == null) throw new Error(`${a} cần giá trị`);
      i += 1;
      return v;
    };
    if (a === "--strict") args.strict = true;
    else if (a === "--baseline") args.baseline = next();
    else if (a === "--current") args.current = next();
    else if (a === "--blind") args.blind = next();
    else if (a === "--exempt") args.exempt = next();
    else if (a === "--json") args.json = next();
    else if (a === "--no-entries") args.showEntries = false;
    else if (a === "-h" || a === "--help") args.help = true;
    else throw new Error(`tham số lạ: ${a}`);
  }
  return args;
}

const HELP = `kit-style-contrast-diff — so báo cáo contrast mới với baseline

  node tools/kit-style-contrast-diff.mjs [--strict] [tuỳ chọn]

  --baseline <file>   JSON baseline (mặc định: sokinl-ai/docs/evidence/contrast-baseline-2026-11-08/KIT-STYLE-CONTRAST.json)
  --current  <file>   JSON báo cáo hiện tại (mặc định: sokinl-ai/docs/KIT-STYLE-CONTRAST.json)
  --blind    <file>   JSON danh sách kit từng BLIND-TEXT (mặc định: blind-text-baseline.json cùng thư mục evidence)
  --exempt   <file>   file miễn trừ: JSON mảng [{kit,styleId,selector?,reason}] hoặc text "kit|styleId[|selector]|reason"
  --json     <file>   ghi kết quả diff dạng JSON ra file
  --no-entries        ẩn mục entry thêm/mất
  --strict            exit 1 khi có PASS→không-PASS, dòng mất, tụt mẫu số đo, hoặc kit blind vẫn PASS mà
                      không có ratio, mà không nằm trong file miễn trừ
`;

export function run(argv = process.argv.slice(2), io = {}) {
  const out = io.stdout || process.stdout;
  const err = io.stderr || process.stderr;
  const args = parseArgs(argv);
  if (args.help) {
    out.write(HELP);
    return 0;
  }
  if (!fs.existsSync(args.baseline)) {
    err.write(`không thấy baseline: ${args.baseline}\nchụp baseline trước (xem sokinl-ai/docs/evidence/contrast-baseline-2026-11-08/)\n`);
    return 2;
  }
  if (!fs.existsSync(args.current)) {
    err.write(`không thấy báo cáo hiện tại: ${args.current}\n`);
    return 2;
  }
  const baseline = JSON.parse(fs.readFileSync(args.baseline, "utf8"));
  const current = JSON.parse(fs.readFileSync(args.current, "utf8"));
  if (!Array.isArray(current.kits) || !current.kits.length) {
    err.write(`báo cáo hiện tại không có dòng kit nào: ${args.current}\n`);
    return 2;
  }
  const { valid, invalid } = loadExemptions(args.exempt);
  const blindKits = loadBlindKits(args.blind);
  const diff = diffReports(baseline, current, { blindKits, exemptions: valid });
  diff.invalidExemptions.push(...invalid);
  const text = formatDiff(diff, {
    baselinePath: args.baseline,
    currentPath: args.current,
    showEntries: args.showEntries,
  });
  out.write(text + "\n");
  if (args.json) {
    fs.mkdirSync(path.dirname(path.resolve(args.json)), { recursive: true });
    fs.writeFileSync(args.json, JSON.stringify(diff, null, 2) + "\n");
    out.write(`\nđã ghi diff JSON: ${args.json}\n`);
  }
  if (!args.strict) return 0;
  if (diff.clean) return 0;
  err.write(`\n--strict: ${diff.strictFailures.length} hồi quy không miễn trừ → exit 1\n`);
  return 1;
}

const invokedDirectly =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (invokedDirectly) {
  try {
    process.exitCode = run();
  } catch (e) {
    process.stderr.write(`lỗi: ${e?.message || e}\n`);
    process.exitCode = 2;
  }
}

export { parseArgs, HELP };
