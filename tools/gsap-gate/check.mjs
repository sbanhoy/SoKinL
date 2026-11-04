#!/usr/bin/env node
// check.mjs — CLI kiểm tra tĩnh tuân thủ GSAP-CONTRACT cho engine studio
import { readFileSync, writeFileSync, statSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { RULES } from "./rules.mjs";

const args = process.argv.slice(2);

// Phân tích tham số CLI
let paths = [];
let isJson = false;
let isStrict = false;
let baselinePath = null;
let writeBaselinePath = null;

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--json") {
    isJson = true;
  } else if (arg === "--strict") {
    isStrict = true;
  } else if (arg === "--baseline") {
    if (i + 1 < args.length) baselinePath = args[++i];
  } else if (arg === "--write-baseline") {
    if (i + 1 < args.length) writeBaselinePath = args[++i];
  } else if (arg === "--path") {
    if (i + 1 < args.length && !args[i + 1].startsWith("--")) {
      paths.push(args[++i]);
    }
  } else if (!arg.startsWith("--")) {
    paths.push(arg);
  }
}

if (paths.length === 0) {
  paths = ["."];
}

const IGNORED_DIR_NAMES = new Set([
  "node_modules",
  ".git",
  "writings",
  "backup",
  "frames",
  "renders",
  "snapshots",
  "patches",
  "staging",
  "agentvid-kits-2026-10",
  "calibration",
  "examples",
  "fixtures",
  ".studio",
]);

const ALLOWED_EXTS = new Set([".html", ".htm", ".js", ".mjs", ".cjs"]);

function shouldIgnorePath(relPath) {
  const parts = relPath.split(path.sep);
  for (const p of parts) {
    if (IGNORED_DIR_NAMES.has(p)) return true;
    if (p.includes(".bak")) return true;
    // thư mục ẩn (.agents, .tmp-*, .cache…) không phải engine; ".." thì vẫn đi tiếp
    if (p.length > 1 && p.startsWith(".") && p !== "..") return true;
  }
  if (relPath.endsWith(".min.js")) return true;
  // chính bộ gate không tự soi mình (chuỗi regex trong rules.mjs trông giống code engine)
  if (relPath.startsWith("tools/gsap-gate")) return true;
  if (relPath.includes("out") && parts.includes("renders")) return true;
  return false;
}

// Engine = file thật sự GỌI API GSAP (không chỉ nhắc chữ "gsap"). Nhờ vậy loại được:
// script build Node (Date.now để đo thời gian), bundle React đã minify, scene phụ chỉ dùng window.CP…
const GSAP_CALL = /\bgsap\s*\.\s*(timeline|to|from|fromTo|set|registerPlugin|utils|quickTo|context|matchMedia|ticker|killTweensOf)\s*\(/;
function usesGsap(content) {
  if (content.length > 400_000) return false; // bundle/minified → không phải engine viết tay
  return GSAP_CALL.test(content) || /\bwindow\.__timelines\b/.test(content);
}

function collectFiles(targetPath, isExplicitFile = false) {
  if (!existsSync(targetPath)) {
    console.error(`Không tìm thấy đường dẫn: ${targetPath}`);
    process.exit(2);
  }

  const stat = statSync(targetPath);
  if (stat.isFile()) {
    return [path.resolve(targetPath)];
  }

  const files = [];
  function walk(dir) {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relPath = path.relative(process.cwd(), fullPath);

      if (shouldIgnorePath(relPath)) continue;

      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (ALLOWED_EXTS.has(ext)) {
          // Bỏ qua file script CLI Node (shebang) khi duyệt thư mục
          try {
            const head = readFileSync(fullPath, { encoding: "utf8", flag: "r" }).slice(0, 30);
            if (head.startsWith("#!/usr/bin/env node") || head.startsWith("#!/usr/bin/node")) {
              continue;
            }
          } catch {}
          files.push(fullPath);
        }
      }
    }
  }

  walk(targetPath);
  return files;
}

function getLineExemptions(lines) {
  const exemptMap = new Map();
  const allowRegex = /\/\/\s*gsap-gate:\s*allow\s+([A-Z0-9-]+)(?:\s+(.*))?$/;

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const line = lines[i];
    const match = line.match(allowRegex);
    if (match) {
      const code = match[1];
      const reason = (match[2] || "").trim();
      if (reason.length > 0) {
        // Miễn trừ hợp lệ: cho phép cùng dòng và dòng tiếp theo
        if (!exemptMap.has(lineNum)) exemptMap.set(lineNum, new Set());
        exemptMap.get(lineNum).add(code);

        const nextLine = lineNum + 1;
        if (!exemptMap.has(nextLine)) exemptMap.set(nextLine, new Set());
        exemptMap.get(nextLine).add(code);
      }
    }
  }
  return exemptMap;
}

function checkFile(filePath, content, dirHasRenderAt) {
  const relPath = path.relative(process.cwd(), filePath);
  const lines = content.split("\n");
  if (!usesGsap(content)) return null; // không phải engine → không soi
  const exemptions = getLineExemptions(lines);
  const findings = [];

  for (const rule of RULES) {
    if (rule.re) {
      for (let i = 0; i < lines.length; i++) {
        const lineNum = i + 1;
        const lineText = lines[i];
        if (exemptions.has(lineNum) && exemptions.get(lineNum).has(rule.id)) {
          continue;
        }
        if (rule.re.test(lineText)) {
          findings.push({
            file: relPath,
            line: lineNum,
            code: rule.id,
            severity: rule.severity,
            message: rule.message,
            snippet: lineText.trim(),
          });
        }
      }
    }

    if (rule.test) {
      const results = rule.test(content, lines, filePath) || [];
      for (const res of results) {
        const lineNum = res.line || 1;
        if (exemptions.has(lineNum) && exemptions.get(lineNum).has(rule.id)) {
          continue;
        }
        findings.push({
          file: relPath,
          line: lineNum,
          code: rule.id,
          severity: rule.severity,
          message: res.message || rule.message,
          snippet: res.snippet || (lines[lineNum - 1] || "").trim(),
        });
      }
    }
  }

  return findings;
}

// Thu thập toàn bộ file
const allFilesSet = new Set();
for (const p of paths) {
  const resolvedFiles = collectFiles(p);
  for (const f of resolvedFiles) allFilesSet.add(f);
}
const allFiles = Array.from(allFilesSet).sort();

// Chạy kiểm tra
const contentCache = new Map();
for (const file of allFiles) {
  try {
    contentCache.set(file, readFileSync(file, "utf8"));
  } catch (err) {
    console.error(`Không thể đọc file ${file}: ${err.message}`);
    process.exit(2);
  }
}
// renderAt/__timelines thường nằm ở file khác trong cùng project → xét theo thư mục
const dirHasRenderAt = new Set();
for (const [file, content] of contentCache) {
  if (/\bwindow\.renderAt\b|\bwindow\.__timelines\b|\b__timelines\s*=/.test(content)) {
    dirHasRenderAt.add(path.dirname(file));
  }
}

const allFindings = [];
let engineCount = 0;
for (const [file, content] of contentCache) {
  const fileFindings = checkFile(file, content, dirHasRenderAt);
  if (fileFindings === null) continue; // không dùng GSAP → bỏ qua
  engineCount++;
  const dir = path.dirname(file);
  for (const f of fileFindings) {
    if (f.code === "G-SEEK-04" && dirHasRenderAt.has(dir)) continue;
    allFindings.push(f);
  }
}

// ---- baseline ratchet: vi phạm cũ = "đã biết", chỉ vi phạm MỚI mới đáng chặn ----
const keyOf = (f) => `${f.file}|${f.code}`;

if (writeBaselinePath) {
  const base = {};
  for (const f of allFindings) base[keyOf(f)] = (base[keyOf(f)] || 0) + 1;
  writeFileSync(writeBaselinePath, JSON.stringify({ savedAt: new Date().toISOString(), counts: base }, null, 2) + "\n");
  console.log(`Đã ghi baseline: ${writeBaselinePath} (${Object.keys(base).length} mục)`);
}

let newErrors = 0;
let knownErrors = 0;
if (baselinePath) {
  if (!existsSync(baselinePath)) {
    console.error(`Không thấy baseline: ${baselinePath} — chạy --write-baseline trước`);
    process.exit(2);
  }
  const base = JSON.parse(readFileSync(baselinePath, "utf8")).counts || {};
  for (const f of allFindings) {
    const k = keyOf(f);
    if (base[k] > 0) {
      base[k] -= 1;
      f.known = true;
    } else {
      f.isNew = true;
      if (f.severity === "error") newErrors++;
    }
  }
  knownErrors = allFindings.filter((f) => f.known && f.severity === "error").length;
}

// Tổng kết
let errorCount = 0;
let warnCount = 0;
let infoCount = 0;
const byCode = {};

for (const f of allFindings) {
  if (f.severity === "error") errorCount++;
  else if (f.severity === "warn") warnCount++;
  else if (f.severity === "info") infoCount++;

  byCode[f.code] = (byCode[f.code] || 0) + 1;
}

const summary = {
  files: allFiles.length,
  engines: engineCount,
  errors: errorCount,
  newErrors,
  knownErrors,
  warns: warnCount,
  infos: infoCount,
  byCode,
};

if (isJson) {
  console.log(JSON.stringify({ summary, findings: allFindings }, null, 2));
} else {
  if (allFindings.length === 0) {
    console.log(`PASS: Đã kiểm tra ${allFiles.length} file. Không phát hiện vi phạm nào.`);
  } else {
    for (const f of allFindings) {
      const tag = `[${f.severity.toUpperCase()}]`;
      console.log(`${f.file}:${f.line}  ${tag} ${f.code}  ${f.message}`);
    }
  }

  console.log("\nBảng tổng kết vi phạm:");
  console.log("--------------------------------------------------------------------------------");
  console.log("Mã         Mức     Số lượng");
  console.log("--------------------------------------------------------------------------------");
  if (Object.keys(byCode).length === 0) {
    console.log("(Không có vi phạm nào)");
  } else {
    for (const [code, count] of Object.entries(byCode)) {
      const rule = RULES.find((r) => r.id === code);
      const sev = rule ? rule.severity.toUpperCase().padEnd(7) : "UNKNOWN";
      console.log(`${code.padEnd(10)} ${sev} ${String(count).padStart(5)}`);
    }
  }
  console.log("--------------------------------------------------------------------------------");
  console.log(
    (baselinePath ? `Mới: ${summary.newErrors} error (cũ đã biết: ${summary.knownErrors})\n` : "") +
    `Files: ${summary.files} (engine: ${summary.engines})  Errors: ${summary.errors}  Warns: ${summary.warns}  Infos: ${summary.infos}`
  );
}

if (isStrict && (baselinePath ? newErrors > 0 : errorCount > 0)) {
  process.exit(1);
}
process.exit(0);
