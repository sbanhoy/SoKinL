#!/usr/bin/env node
// tools/ref-scan/skills.mjs — đo cấu trúc SKILL.md của 3 hãng, gồm mục Examples.
//
//   node tools/ref-scan/skills.mjs [--vendor X] [--examples] [--json]
//
// Khác scan.mjs --topic skills: quét theo MẪU CÂU và đếm file; ở đây phân tích từng
// file thật: frontmatter, các mục heading, khuôn của mục Examples.
//
// Exit: 0 xong · 2 sai tham số / không thấy repo.
//
// Chỉ module có sẵn của Node.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { lietKeFile } from "./tools.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(HERE, "..", "..", "tmp", "ref", "system_prompts_leaks");
const VENDORS = ["Anthropic", "OpenAI", "Google"];

/** Tách frontmatter `---...---`; trả {fm, than} hoặc null nếu không có. */
export function tachFrontmatter(txt) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(txt);
  if (!m) return null;
  return { fm: m[1], than: txt.slice(m[0].length) };
}

/**
 * Lấy giá trị một trường frontmatter, xử lý cả block scalar (>, |, >-, >+).
 * Trả chuỗi đã gộp, hoặc null nếu không có trường.
 */
export function truongFm(fm, ten) {
  const lines = String(fm || "").split("\n");
  const k = lines.findIndex((l) => new RegExp(`^${ten}\\s*:`).test(l));
  if (k < 0) return null;
  const dau = lines[k].replace(new RegExp(`^${ten}\\s*:`), "").trim();
  if (dau && !/^[>|][+-]?$/.test(dau)) return dau;
  const buf = [];
  for (let i = k + 1; i < lines.length; i += 1) {
    if (/^[a-zA-Z][\w-]*\s*:/.test(lines[i])) break;
    buf.push(lines[i].trim());
  }
  return buf.filter(Boolean).join(" ");
}

/** Danh sách heading `## ...` của thân bài. */
export function lietKeMuc(than) {
  const out = [];
  for (const l of String(than || "").split("\n")) {
    const m = /^##\s+(.+?)\s*$/.exec(l);
    if (m) out.push(m[1]);
  }
  return out;
}

/** Cắt thân của một mục heading, tới heading `##` kế tiếp. */
export function thanMuc(than, tenMuc) {
  const lines = String(than || "").split("\n");
  const re = new RegExp(`^##\\s+${tenMuc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i");
  const k = lines.findIndex((l) => re.test(l));
  if (k < 0) return null;
  const buf = [];
  for (let i = k + 1; i < lines.length; i += 1) {
    if (/^##\s+/.test(lines[i])) break;
    buf.push(lines[i]);
  }
  return buf.join("\n");
}

/**
 * Khuôn của mục Examples. Ba khuôn đo được:
 *   "cap-user-action"  — mỗi ví dụ có User:/Action:/Guidance: (kiểu OpenAI dots)
 *   "code"             — có khối ``` chạy được
 *   "bullet"           — chỉ bullet tình huống
 */
export function khuonExamples(thanExamples) {
  if (thanExamples === null) return null;
  const s = thanExamples;
  const coUserAction = /(\*\*)?User:(\*\*)?/.test(s) && /(\*\*)?Action:(\*\*)?/.test(s);
  const coGuidance = /(\*\*)?Guidance:(\*\*)?/.test(s);
  const coOutput = /(\*\*)?dot:(\*\*)?|(\*\*)?Output:(\*\*)?/.test(s);
  const coCode = /```/.test(s);
  const coBullet = /^\s*[-*]\s+\S/m.test(s);
  let kieu = "khac";
  if (coUserAction) kieu = "cap-user-action";
  else if (coCode) kieu = "code";
  else if (coBullet) kieu = "bullet";
  return { kieu, coUserAction, coGuidance, coOutput, coCode, coBullet, dai: s.length };
}

/** Phân tích một file SKILL.md. */
export function phanTichSkill(txt) {
  const fr = tachFrontmatter(txt);
  const than = fr ? fr.than : txt;
  const fm = fr ? fr.fm : "";
  const desc = truongFm(fm, "description") || "";
  const ten = truongFm(fm, "name");
  const muc = lietKeMuc(than);
  // Heading có thể là "Examples", "## 8b. Examples", "Example usage". Chỉ cần chứa chữ đó.
  const ex = muc.find((m) => /(^|\d[.\s]|\s)(examples?|example usage|usage examples)\b/i.test(m));
  const thanEx = ex ? thanMuc(than, ex) : null;
  return {
    coFrontmatter: !!fr,
    name: ten,
    desc,
    descLen: desc.length,
    muc,
    soMuc: muc.length,
    coExamples: !!ex,
    examples: khuonExamples(thanEx),
  };
}

/** Quét cả repo cho 3 hãng. */
export function quetSkill({ root = DEFAULT_ROOT, vendors = VENDORS } = {}) {
  const out = [];
  for (const v of vendors) {
    const dir = path.join(root, v);
    for (const f of lietKeFile(dir).filter((x) => x.endsWith("SKILL.md"))) {
      let txt;
      try {
        txt = fs.readFileSync(f, "utf8");
      } catch {
        continue;
      }
      out.push({ vendor: v, file: path.relative(root, f), ...phanTichSkill(txt) });
    }
  }
  return out;
}

function main() {
  const a = process.argv.slice(2);
  let vendor = null;
  let chiExamples = false;
  let json = false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] === "--vendor") vendor = a[++i];
    else if (a[i] === "--examples") chiExamples = true;
    else if (a[i] === "--json") json = true;
    else {
      console.error("dung: node tools/ref-scan/skills.mjs [--vendor X] [--examples] [--json]");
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
  let ds = quetSkill({ vendors: vendor ? [vendor] : VENDORS });
  if (chiExamples) ds = ds.filter((s) => s.coExamples);

  if (json) {
    process.stdout.write(JSON.stringify({ tong: ds.length, skills: ds }, null, 1) + "\n");
    return;
  }

  const theo = {};
  for (const s of ds) {
    const t = (theo[s.vendor] = theo[s.vendor] || { n: 0, fm: 0, ex: 0, desc: [] });
    t.n += 1;
    if (s.coFrontmatter) t.fm += 1;
    if (s.coExamples) t.ex += 1;
    if (s.descLen) t.desc.push(s.descLen);
  }
  console.log(`SKILL.md: ${ds.length}`);
  for (const v of VENDORS) {
    const t = theo[v];
    if (!t) continue;
    t.desc.sort((x, y) => x - y);
    const med = t.desc.length ? t.desc[Math.floor(t.desc.length / 2)] : 0;
    const p90 = t.desc.length ? t.desc[Math.floor(t.desc.length * 0.9)] : 0;
    console.log(
      `  ${v.padEnd(10)} ${String(t.n).padStart(3)} file · frontmatter ${t.fm} · có Examples ${t.ex} · desc trung vị ${med} p90 ${p90}`,
    );
  }
  const kieu = {};
  for (const s of ds) if (s.examples) kieu[s.examples.kieu] = (kieu[s.examples.kieu] || 0) + 1;
  console.log("\nkhuôn Examples:", Object.entries(kieu).map(([k, n]) => `${k} ${n}`).join(" · "));
  if (chiExamples) {
    console.log("\ndanh sách:");
    for (const s of ds) console.log(`  ${s.vendor.padEnd(10)} ${s.examples.kieu.padEnd(16)} ${s.file}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
