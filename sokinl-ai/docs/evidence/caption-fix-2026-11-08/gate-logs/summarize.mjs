// Tổng hợp số vi phạm theo selector từ log cổng (--only --both-styles) + so với triage.
import fs from "node:fs";
import path from "node:path";

const WORKSPACE = "/Users/luongthanhvanlong/VScode/Content Creater";
const gateDir = path.join(WORKSPACE, "tmp/caption-fix/gate");
const triage = JSON.parse(fs.readFileSync(path.join(WORKSPACE, "sokinl-ai/docs/evidence/contrast-baseline-2026-11-08/gatefix/triage.json"), "utf8"));
const SELECTORS = ["span.cw", "span.w.rv", "span.w.rv.em", "div.oc-chip.rgb.fill", "div.pt-per", "div.pt-num", "div.scene-credit", "div.fc-label", "div.fc-text", "div.hl", "span.hl"];

const files = fs.readdirSync(gateDir).filter((f) => /^(before|after)__.*\.log$/.test(f));
const rows = [];
for (const f of files.sort()) {
  const tag = f.startsWith("after") ? "after" : "before";
  const kit = f.replace(/^(before|after)__/, "").replace(/\.log$/, "");
  const text = fs.readFileSync(path.join(gateDir, f), "utf8");
  // log có 2 khối style; mỗi khối in "STYLE-BROKEN <kit> <style> ..." ngay trước danh sách vi phạm
  const blocks = text.split(/\n(?=(?:STYLE-BROKEN|ALREADY-BROKEN|OK|NO-TEXT|NO-DATA|UNMEASURED)\s)/);
  for (const b of blocks) {
    const m = /^(?:STYLE-BROKEN|ALREADY-BROKEN|OK|NO-TEXT|NO-DATA|UNMEASURED)\s+\S+\s+(\S+)/.exec(b.trim());
    if (!m) continue;
    const style = m[1];
    const per = {};
    for (const line of b.split("\n")) {
      const v = /chữ dưới ngưỡng:\s+(\S+)\s+/.exec(line);
      if (!v) continue;
      per[v[1]] = (per[v[1]] || 0) + 1;
    }
    rows.push({ tag, kit, style, per, total: Object.values(per).reduce((a, b) => a + b, 0) });
  }
}

const kits = [...new Set(rows.map((r) => r.kit))].sort();
const out = [];
for (const kit of kits) {
  for (const style of ["midnight-launch", "mono-changelog"]) {
    const before = rows.filter((r) => r.kit === kit && r.style === style && r.tag === "before");
    const after = rows.filter((r) => r.kit === kit && r.style === style && r.tag === "after");
    const tri = triage.items.filter((i) => i.kit === kit && i.style === style);
    const triSel = {};
    for (const i of tri) triSel[i.selector] = (triSel[i.selector] || 0) + 1;
    const bPer = before[0]?.per || {};
    const aPer = after[0]?.per || {};
    const sels = [...new Set([...Object.keys(bPer), ...Object.keys(aPer), ...Object.keys(triSel)])].filter((s) => SELECTORS.includes(s));
    for (const s of sels) {
      const b = bPer[s] || 0;
      const a = aPer[s] || 0;
      if (!b && !a && !triSel[s]) continue;
      out.push({ kit, style, sel: s, before: b, after: a, triage: triSel[s] || 0 });
    }
    const totB = before.reduce((n, r) => n + r.total, 0);
    const totA = after.reduce((n, r) => n + r.total, 0);
    out.push({ kit, style, sel: "(tổng mọi selector)", before: totB, after: totA, triage: tri.length });
  }
}
console.log(["kit", "style", "selector", "trước(fresh)", "sau(fresh)", "triage(08/11 21:20)"].join(" | "));
for (const r of out) {
  if (!r.before && !r.after && !r.triage) continue;
  console.log([r.kit, r.style, r.sel, r.before, r.after, r.triage].join(" | "));
}
