// secrets.mjs — quét chuỗi giống khoá trong file git theo dõi + file mới ở sokinl-ai/, tools/, .agents/.
// CHỈ in file:dòng + tên mẫu, KHÔNG in giá trị. Có phát hiện (ngoài nợ cũ) → FAIL.
import fs from "node:fs";
import path from "node:path";
import { ROOT, loadDebt, run } from "./common.mjs";

const SCAN_DIRS = ["sokinl-ai/", "tools/", ".agents/"];
const EXCLUDE = [/^\.agents\/state\//, /^\.agents\/config\//, /^\.agents\/accounts\//, /^\.agents\/runs\//, /(^|\/)node_modules\//, /\.log$/, /(^|\/)\.git\//, /(^|\/)tmp\//];
const BIN_EXT = /\.(png|jpe?g|gif|webp|avif|ico|mp4|mov|m4v|webm|mp3|wav|m4a|aac|zip|gz|tgz|bz2|7z|pdf|woff2?|ttf|otf|der|p12|wasm)$/i;
const PATTERNS = [
  ["bearer-token", /\bBearer\s+[A-Za-z0-9._\-]{20,}/],
  ["sk-key", /\bsk-[A-Za-z0-9_\-]{20,}/],
  ["google-api-key", /\bAIza[0-9A-Za-z_\-]{30,}/],
  ["github-token", /\bghp_[0-9A-Za-z]{30,}/],
  ["slack-token", /\bxox[bp]-[0-9A-Za-z-]{10,}/],
  ["private-key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];
const DEBT = loadDebt("secrets");

function files() {
  const tracked = run("git ls-files -z").out.split("\0");
  const untracked = run("git ls-files -o --exclude-standard -z").out.split("\0");
  return [...new Set([...tracked, ...untracked])].filter(
    (f) => f && SCAN_DIRS.some((d) => f.startsWith(d)) && !EXCLUDE.some((re) => re.test(f)) && !BIN_EXT.test(f),
  );
}

const hits = [];
let scanned = 0;
for (const rel of files()) {
  const abs = path.join(ROOT, rel);
  let st;
  try {
    st = fs.statSync(abs);
  } catch {
    continue;
  }
  if (!st.isFile() || st.size > 2 * 1024 * 1024) continue;
  const buf = fs.readFileSync(abs);
  if (buf.includes(0)) continue;
  scanned++;
  const lines = buf.toString("utf8").split("\n");
  for (let i = 0; i < lines.length; i++) {
    for (const [name, re] of PATTERNS) {
      if (!re.test(lines[i])) continue;
      const id = `${rel}:${name}`;
      hits.push({ id, where: `${rel}:${i + 1}`, name, known: DEBT.some((d) => d.id === id) });
    }
  }
}

const unknown = hits.filter((h) => !h.known);
const known = hits.filter((h) => h.known);
if (unknown.length) {
  console.log(`FAIL ${unknown.length} chuỗi giống khoá (đã quét ${scanned} file)`);
  for (const h of unknown.slice(0, 10)) console.log(`  ${h.where}  [${h.name}]`);
  process.exit(1);
}
if (known.length) {
  console.log(`WARN ${known.length} chuỗi giống khoá thuộc nợ cũ (đã quét ${scanned} file)`);
  process.exit(2);
}
console.log(`ok ${scanned} file, không thấy chuỗi khoá`);
