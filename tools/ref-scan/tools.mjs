#!/usr/bin/env node
// tools/ref-scan/tools.mjs — trích ĐỊNH NGHĨA TOOL của 3 hãng để đọc, không chỉ đếm.
//
// Ba hãng ba định dạng, phải trích riêng từng kiểu:
//   Anthropic: `<function>{"description": ..., "name": ..., "parameters": {...}}</function>`
//   OpenAI:    `### \`namespace.tool\` (defer_loading: ...)` + mô tả + khối ```json schema
//   Google:    heading `### Title` + mô tả (không có JSON schema đầy đủ)
//
//   node tools/ref-scan/tools.mjs [--vendor X] [--min-desc N] [--json]
//
// Exit: 0 xong · 2 sai tham số / không thấy repo.
//
// Chỉ module có sẵn của Node.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(HERE, "..", "..", "tmp", "ref", "system_prompts_leaks");
const VENDORS = ["Anthropic", "OpenAI", "Google"];

/** Liệt kê file .md dưới một thư mục, sắp xếp để hai lần chạy ra y hệt. */
export function lietKeFile(root) {
  const out = [];
  const di = (d) => {
    let tens = [];
    try {
      tens = fs.readdirSync(d).sort();
    } catch {
      return;
    }
    for (const t of tens) {
      const full = path.join(d, t);
      let st;
      try {
        st = fs.statSync(full);
      } catch {
        continue;
      }
      if (st.isDirectory()) di(full);
      else if (t.endsWith(".md")) out.push(full);
    }
  };
  di(root);
  return out.sort();
}

/** Trích khối `<function>{json}</function>` của Anthropic. */
export function trichAnthropic(txt) {
  const out = [];
  const re = /<function>(\{[\s\S]*?\})<\/function>/g;
  let m;
  while ((m = re.exec(txt)) !== null) {
    let o;
    try {
      o = JSON.parse(m[1]);
    } catch {
      continue;
    }
    if (!o || typeof o !== "object" || typeof o.name !== "string") continue;
    out.push({
      vendor: "Anthropic",
      name: o.name,
      desc: typeof o.description === "string" ? o.description : "",
      params: o.parameters && typeof o.parameters === "object" ? o.parameters : null,
    });
  }
  return out;
}

/** Trích `### \`name\`` + mô tả + khối json schema của OpenAI. */
export function trichOpenAI(txt) {
  const lines = txt.split("\n");
  const out = [];
  const dauRe = /^###\s+`([a-zA-Z0-9_.\-]+)`/;
  for (let i = 0; i < lines.length; i += 1) {
    const m = dauRe.exec(lines[i]);
    if (!m) continue;
    // Mô tả: các dòng tới khối ``` hoặc heading kế tiếp.
    const buf = [];
    let j = i + 1;
    for (; j < lines.length; j += 1) {
      if (/^```/.test(lines[j]) || /^###\s+`/.test(lines[j]) || /^##\s/.test(lines[j])) break;
      buf.push(lines[j]);
    }
    let params = null;
    if (j < lines.length && /^```json/.test(lines[j])) {
      let k = j + 1;
      const jb = [];
      for (; k < lines.length && !/^```/.test(lines[k]); k += 1) jb.push(lines[k]);
      try {
        params = JSON.parse(jb.join("\n"));
      } catch {
        params = null;
      }
    }
    out.push({ vendor: "OpenAI", name: m[1], desc: buf.join("\n").trim(), params });
  }
  return out;
}

/** Trích heading `### Title` + mô tả của Google (không có schema JSON). */
export function trichGoogle(txt) {
  const lines = txt.split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    const m = /^###\s+(.+)$/.exec(lines[i]);
    if (!m) continue;
    const buf = [];
    for (let j = i + 1; j < lines.length; j += 1) {
      if (/^#{2,3}\s/.test(lines[j])) break;
      buf.push(lines[j]);
    }
    out.push({
      vendor: "Google",
      name: m[1].replace(/`/g, "").trim(),
      desc: buf.join("\n").trim(),
      params: null,
    });
  }
  return out;
}

/** Quét cả repo, chỉ 3 hãng. */
export function quetTool({ root = DEFAULT_ROOT, vendors = VENDORS } = {}) {
  const ds = [];
  for (const v of vendors) {
    const dir = path.join(root, v);
    for (const f of lietKeFile(dir)) {
      let txt;
      try {
        txt = fs.readFileSync(f, "utf8");
      } catch {
        continue;
      }
      const rel = path.relative(root, f);
      const trich = v === "Anthropic" ? trichAnthropic : v === "OpenAI" ? trichOpenAI : trichGoogle;
      for (const t of trich(txt)) ds.push({ ...t, file: rel, len: t.desc.length });
    }
  }
  return ds;
}

/** Đếm tham số có description (chỉ số "mô tả tham số" mới đo được). */
export function demThamSoCoMoTa(ds) {
  let tong = 0;
  let coMoTa = 0;
  for (const t of ds) {
    const p = t.params && t.params.properties ? t.params.properties : null;
    if (!p) continue;
    for (const [, v] of Object.entries(p)) {
      tong += 1;
      if (v && typeof v === "object" && typeof v.description === "string" && v.description.trim()) coMoTa += 1;
    }
  }
  return { tong, coMoTa };
}

function main() {
  const a = process.argv.slice(2);
  let vendor = null;
  let minDesc = 0;
  let json = false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] === "--vendor") vendor = a[++i];
    else if (a[i] === "--min-desc") minDesc = Number(a[++i]) || 0;
    else if (a[i] === "--json") json = true;
    else {
      console.error("dung: node tools/ref-scan/tools.mjs [--vendor X] [--min-desc N] [--json]");
      process.exit(2);
    }
  }
  if (vendor && !VENDORS.includes(vendor)) {
    console.error(`vendor lạ: ${vendor}. Có: ${VENDORS.join(", ")}`);
    process.exit(2);
  }
  if (!fs.existsSync(DEFAULT_ROOT)) {
    console.error(`không thấy repo: ${DEFAULT_ROOT}`);
    process.exit(2);
  }
  const ds = quetTool({ vendors: vendor ? [vendor] : VENDORS }).filter((t) => t.len >= minDesc);
  const { tong, coMoTa } = demThamSoCoMoTa(ds);
  if (json) {
    process.stdout.write(JSON.stringify({ tong: ds.length, tham_so: { tong, co_mo_ta: coMoTa }, tools: ds }, null, 1) + "\n");
    return;
  }
  const theoHang = {};
  for (const t of ds) theoHang[t.vendor] = (theoHang[t.vendor] || 0) + 1;
  console.log(`định nghĩa tool: ${ds.length}`);
  for (const v of VENDORS) if (theoHang[v]) console.log(`  ${v.padEnd(10)} ${theoHang[v]}`);
  console.log(`tham số có description: ${coMoTa}/${tong}${tong ? ` (${Math.round((coMoTa / tong) * 100)}%)` : ""}`);
  const dai = ds
    .slice()
    .sort((x, y) => y.len - x.len)
    .slice(0, 10);
  console.log("\n10 mô tả dài nhất:");
  for (const t of dai) console.log(`  ${String(t.len).padStart(5)}  ${t.vendor}  ${t.name}  (${t.file})`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
