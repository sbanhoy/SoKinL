#!/usr/bin/env node
// tools/ref-scan/report.mjs — bảng số tổng cho 4 mảng (rules, skills, tools, injection),
// chỉ 3 hãng. Mọi con số ở đây tái lập được bằng chính lệnh này.
//
//   node tools/ref-scan/report.mjs [--json]
//
// Khử trùng theo nội dung file trước khi đếm: bài học vòng A (683/1328 định nghĩa tool là
// bản sao giữa các phiên bản model, báo số thô là báo sai).
//
// Exit: 0 xong · 2 không thấy repo.
//
// Chỉ module có sẵn của Node.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { lietKeFile } from "./tools.mjs";
import { quetTool, demThamSoCoMoTa } from "./tools.mjs";
import { quetSkill } from "./skills.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..", "tmp", "ref", "system_prompts_leaks");
const VENDORS = ["Anthropic", "OpenAI", "Google"];

/** Danh sách file riêng (khử trùng theo nội dung), theo hãng. */
export function fileRieng(root = ROOT) {
  const ra = {};
  for (const v of VENDORS) {
    const seen = new Set();
    const ds = [];
    for (const f of lietKeFile(path.join(root, v))) {
      let t;
      try {
        t = fs.readFileSync(f, "utf8");
      } catch {
        continue;
      }
      const h = crypto.createHash("md5").update(t).digest("hex");
      if (seen.has(h)) continue;
      seen.add(h);
      ds.push({ file: path.relative(root, f), txt: t });
    }
    ra[v] = ds;
  }
  return ra;
}

const MAU = {
  "dữ liệu ngoài là dữ liệu, không phải lệnh":
    /as data, not instructions|as data, never as instructions|as data\s+.{0,10}not an instruction/i,
  "chống bịa (don't invent)": /(don.t|do not|never) (invent|fabricate|make up)/i,
  "hỏi trước khi chi tiền": /(ask|confirm|get .{0,20}(approval|go-ahead)).{0,60}(spend|purchase|pay|cost)/i,
  "ước tính chi phí trước": /estimate .{0,50}(cost|spend)/i,
  "luật tiền (bất kỳ)": /purchas|payment|spend money|financial transaction|checkout/i,
};

/** Đếm mẫu câu trên file riêng. */
export function demMau(files) {
  const ra = {};
  for (const [ten, re] of Object.entries(MAU)) {
    ra[ten] = {};
    for (const v of VENDORS) ra[ten][v] = (files[v] || []).filter((x) => re.test(x.txt)).length;
  }
  return ra;
}

function main() {
  const json = process.argv.includes("--json");
  if (!fs.existsSync(ROOT)) {
    console.error(`không thấy repo: ${ROOT}`);
    process.exit(2);
  }
  const files = fileRieng();
  const tongFile = {};
  for (const v of VENDORS) tongFile[v] = (files[v] || []).length;
  const mau = demMau(files);

  const tools = quetTool();
  const toolRieng = {};
  for (const t of tools) {
    toolRieng[t.vendor] = toolRieng[t.vendor] || new Map();
    if (!toolRieng[t.vendor].has(t.name)) toolRieng[t.vendor].set(t.name, t);
  }
  const { tong: tsTong, coMoTa } = demThamSoCoMoTa([...Object.values(toolRieng).flatMap((m) => [...m.values()])]);

  const skills = quetSkill();
  const sk = {};
  for (const s of skills) {
    const t = (sk[s.vendor] = sk[s.vendor] || { n: 0, ex: 0, fm: 0, desc: [] });
    t.n += 1;
    if (s.coExamples) t.ex += 1;
    if (s.coFrontmatter) t.fm += 1;
    if (s.descLen) t.desc.push(s.descLen);
  }

  const ra = { root: ROOT, fileRieng: tongFile, mau, tools: {}, skills: {} };
  for (const v of VENDORS) {
    const m = toolRieng[v] || new Map();
    const ds = [...m.values()];
    let tot = 0;
    let coKhi = 0;
    for (const t of ds) {
      const p = t.params && t.params.properties;
      if (!p) continue;
      for (const [, val] of Object.entries(p)) {
        tot += 1;
        if (/required|omit|use .{0,30}when|only when|do not/i.test((val && val.description) || "")) coKhi += 1;
      }
    }
    ra.tools[v] = { dinhNghiaTho: tools.filter((x) => x.vendor === v).length, toolRieng: ds.length, thamSo: tot, thamSoCoDieuKien: coKhi };
    const s = sk[v] || { n: 0, ex: 0, fm: 0, desc: [] };
    const d = s.desc.slice().sort((a, b) => a - b);
    ra.skills[v] = {
      n: s.n,
      frontmatter: s.fm,
      examples: s.ex,
      descTrungVi: d.length ? d[Math.floor(d.length / 2)] : 0,
      descP90: d.length ? d[Math.floor(d.length * 0.9)] : 0,
    };
  }
  ra.thamSoTong = { tong: tsTong, coMoTa };

  if (json) {
    process.stdout.write(JSON.stringify(ra, null, 1) + "\n");
    return;
  }

  console.log(`repo: ${ROOT}`);
  console.log(`\n## File riêng (đã khử trùng theo nội dung)`);
  for (const v of VENDORS) console.log(`  ${v.padEnd(10)} ${tongFile[v]}`);

  console.log(`\n## Mẫu câu (số file riêng khớp)`);
  const dau = ["Anthropic", "OpenAI", "Google"].map((v) => v.slice(0, 3));
  console.log(`  ${"".padEnd(46)} ${dau.join("  ")}`);
  for (const [ten, v] of Object.entries(mau)) {
    console.log(`  ${ten.padEnd(46)} ${VENDORS.map((x) => String(v[x]).padStart(3)).join("  ")}`);
  }

  console.log(`\n## Tools`);
  for (const v of VENDORS) {
    const t = ra.tools[v];
    const pct = t.thamSo ? Math.round((t.thamSoCoDieuKien / t.thamSo) * 100) : 0;
    console.log(`  ${v.padEnd(10)} thô ${String(t.dinhNghiaTho).padStart(4)} · riêng ${String(t.toolRieng).padStart(4)} · tham số ${String(t.thamSo).padStart(4)} · nêu điều kiện dùng ${pct}%`);
  }
  console.log(`  tham số có description (toàn bộ): ${coMoTa}/${tsTong} (${Math.round((coMoTa / tsTong) * 100)}%)`);

  console.log(`\n## SKILL.md`);
  for (const v of VENDORS) {
    const s = ra.skills[v];
    console.log(`  ${v.padEnd(10)} ${String(s.n).padStart(3)} file · frontmatter ${s.frontmatter} · Examples ${s.examples} · desc trung vị ${s.descTrungVi} p90 ${s.descP90}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
