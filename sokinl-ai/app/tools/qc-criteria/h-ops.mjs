// Nhóm H: Ops / Live / Security: 70 tiêu chí (15 P0, 39 P1, 16 P2).
// Hợp đồng số lượng khoá trong sokinl-ai/app/tools/qc-criteria.mjs (CONTRACT).
// Mỗi tiêu chí: { prio, title, probe, ref, readonly? }. id do assembler gán, KHÔNG khai tay.
//
// Nguyên tắc:
// - Đa số probe chạy offline (file, node --check, bash -n, đọc máy cục bộ), chỉ 7 tiêu chí
//   chạm HTTP nên studio tắt vẫn chấm được phần lớn nhóm.
// - Tiêu chí KHÔNG được in giá trị bí mật ra report: chỉ nêu file, mode, mtime.
// - Sai thì để fail thật, không nới tiêu chí, không đổi quyền file để lấy PASS.
import os from "node:os";

const NODE = process.execPath;
const BASH = "/bin/bash";
const CLOUDFLARED = JSON.stringify(`${os.homedir()}/.cloudflared`);

// Phần đầu chung cho mọi script cli: tìm gốc workspace (có thư mục sokinl-ai),
// kể cả khi runner đứng trong sokinl-ai thay vì gốc repo.
const PRELUDE = [
  'const fs = require("node:fs");',
  'const path = require("node:path");',
  "const root = (() => {",
  '  let d = process.cwd();',
  "  for (let i = 0; i < 6; i += 1) {",
  '    if (fs.existsSync(path.join(d, "sokinl-ai"))) return d;',
  "    const up = path.dirname(d);",
  "    if (up === d) break;",
  "    d = up;",
  "  }",
  "  return process.cwd();",
  "})();",
  'const fail = (msg) => { console.error(msg); process.exit(1); };',
].join("\n");

function nodeCheck(body) {
  return { kind: "cli", cmd: NODE, args: ["-e", `${PRELUDE}\n${body}`], expectExit: 0 };
}

function bashCheck(args) {
  return { kind: "cli", cmd: BASH, args, expectExit: 0 };
}

function syntaxCheck(file) {
  return { kind: "cli", cmd: NODE, args: ["--check", file], expectExit: 0 };
}

function fileHas(file, match) {
  return { kind: "file", path: file, match };
}

function fileLacks(file, match) {
  return { kind: "file", path: file, match, count: 0 };
}

function httpOk(route, extra = {}) {
  return { kind: "http", path: route, expect: { status: 200, ...extra } };
}

const SERVER = "sokinl-ai/app/server.mjs";
const ACCESS = "sokinl-ai/app/access.mjs";
const RATE = "sokinl-ai/app/rate-limit.mjs";
const P0_GUARDS = "sokinl-ai/app/p0-guards.test.mjs";
const RESOURCE_GUARD = "sokinl-ai/app/resource-guard.mjs";
const LIVE_URLS = "sokinl-ai/LIVE-URLS.txt";
const TOKEN = "sokinl-ai/.access-token";
const GO_LIVE = "sokinl-ai/GO-LIVE.md";
const BACKUP = "tools/itops/backup.sh";
const AUDIT = "tools/itops/audit.mjs";
const HEALTH = "tools/itops/health.mjs";
const DAILY = "tools/itops/daily-brief.mjs";
const ITOPS_TEST = "tools/itops/test-itops.sh";
const DRIVE = "tools/backup-to-drive.sh";
const ENV_DOCTOR = "tools/env-doctor.sh";
const GITIGNORE = ".gitignore";
const ROUTING = ".agents/MODEL-ROUTING.md";
const SELF = "sokinl-ai/app/tools/qc-criteria/h-ops.mjs";

export const criteria = [
  // ---------- Health/Live (7: 3 P0, 2 P1, 2 P2) ----------
  {
    prio: "P0",
    title: "/health trả HTTP 200 khi studio đang chạy",
    probe: httpOk("/health"),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "/api/health trả HTTP 200 cho probe tự động",
    probe: httpOk("/api/health"),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "/health trả body ok:true để máy đọc được",
    probe: httpOk("/health", { pick: "ok", equals: true }),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "/health trả JSON parse được và có trường version",
    probe: nodeCheck(
      [
        "(async () => {",
        '  const res = await fetch("http://127.0.0.1:4317/health", { signal: AbortSignal.timeout(5000) });',
        "  if (res.status !== 200) fail(`status ${res.status}`);",
        '  let body;',
        '  try { body = await res.json(); } catch { fail("body không phải JSON"); }',
        '  if (typeof body.version !== "string" || body.version.length < 3) fail("thiếu version");',
        "})().catch((e) => fail(e.message));",
      ].join("\n"),
    ),
    ref: SERVER,
  },
  {
    prio: "P2",
    title: "/health không lộ stack trace hay đường dẫn node_modules",
    probe: nodeCheck(
      [
        "(async () => {",
        '  const text = await (await fetch("http://127.0.0.1:4317/health", { signal: AbortSignal.timeout(5000) })).text();',
        "  const bad = [/node_modules/, /\\n\\s+at\\s+\\S+/, /\\bError:/].find((re) => re.test(text));",
        '  if (bad) fail(`lộ chi tiết nội bộ: ${bad}`);',
        "})().catch((e) => fail(e.message));",
      ].join("\n"),
    ),
    ref: SERVER,
  },
  {
    prio: "P2",
    title: "/health không lộ đường dẫn tuyệt đối của máy chủ",
    probe: nodeCheck(
      [
        "(async () => {",
        '  const text = await (await fetch("http://127.0.0.1:4317/health", { signal: AbortSignal.timeout(5000) })).text();',
        '  const home = require("node:os").homedir();',
        "  if (text.includes(home)) fail(`lộ home: ${home.split(/[\\\\/]/).pop()}`);",
        '  if (/[A-Za-z]:\\\\\\\\Users|\\/Users\\/|\\/home\\//.test(text)) fail("lộ đường dẫn tuyệt đối");',
        "})().catch((e) => fail(e.message));",
      ].join("\n"),
    ),
    ref: SERVER,
  },
  {
    prio: "P0",
    title: "Passcode không xuất hiện trong response công khai",
    probe: nodeCheck(
      [
        '(async () => {',
        '  const token = fs.readFileSync(path.join(root, "sokinl-ai/.access-token"), "utf8").trim();',
        '  if (token.length < 8) fail("token rỗng hoặc quá ngắn");',
        '  for (const route of ["/health", "/api/health", "/api/kits"]) {',
        '    const res = await fetch("http://127.0.0.1:4317" + route, { signal: AbortSignal.timeout(8000) });',
        "    const text = await res.text();",
        '    if (text.includes(token)) fail(`lộ passcode ở ${route}`);',
        "  }",
        "})().catch((e) => fail(e.message));",
      ].join("\n"),
    ),
    ref: ACCESS,
  },

  // ---------- Tunnel và LIVE-URLS (10: 3 P0, 5 P1, 2 P2) ----------
  {
    prio: "P0",
    title: "Tunnel cloudflared tên sokinl-ai đang chạy",
    probe: nodeCheck(
      [
        'const { spawnSync } = require("node:child_process");',
        'const run = spawnSync("pgrep", ["-fl", "cloudflared.*sokinl-ai"], { encoding: "utf8" });',
        'if (run.status !== 0 || !/cloudflared/.test(run.stdout)) fail("tunnel sokinl-ai không chạy");',
      ].join("\n"),
    ),
    ref: LIVE_URLS,
  },
  {
    prio: "P0",
    title: "config.yml đưa studio.sokinl.io.vn về 127.0.0.1:4317",
    probe: nodeCheck(
      [
        `const dir = ${CLOUDFLARED};`,
        'const file = path.join(dir, "config.yml");',
        'if (!fs.existsSync(file)) fail("không có ~/.cloudflared/config.yml");',
        'const text = fs.readFileSync(file, "utf8");',
        'const block = text.split(/\\n\\s*-\\s*hostname:/).map((part) => part.trim()).find((part) => part.startsWith("studio.sokinl.io.vn"));',
        'if (!block) fail("thiếu hostname studio.sokinl.io.vn");',
        'if (!/service:\\s*http:\\/\\/127\\.0\\.0\\.1:4317/.test(block)) fail("studio.sokinl.io.vn không trỏ 127.0.0.1:4317");',
      ].join("\n"),
    ),
    ref: LIVE_URLS,
  },
  {
    prio: "P1",
    title: "config.yml có hostname editor.kimminso.com",
    probe: nodeCheck(
      [
        `const file = path.join(${CLOUDFLARED}, "config.yml");`,
        'const text = fs.readFileSync(file, "utf8");',
        'if (!/-\\s*hostname:\\s*editor\\.kimminso\\.com/.test(text)) fail("thiếu hostname editor.kimminso.com");',
      ].join("\n"),
    ),
    ref: LIVE_URLS,
  },
  {
    prio: "P1",
    title: "config.yml có nhánh dự phòng http_status 404",
    probe: nodeCheck(
      [
        `const text = fs.readFileSync(path.join(${CLOUDFLARED}, "config.yml"), "utf8");`,
        'if (!/http_status:\\s*404/.test(text)) fail("thiếu nhánh dự phòng http_status:404");',
      ].join("\n"),
    ),
    ref: LIVE_URLS,
  },
  {
    prio: "P1",
    title: "config.yml khai tunnel dạng UUID định danh",
    probe: nodeCheck(
      [
        `const text = fs.readFileSync(path.join(${CLOUDFLARED}, "config.yml"), "utf8");`,
        'if (!/^\\s*tunnel:\\s*[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/m.test(text)) fail("tunnel không phải UUID có tên");',
      ].join("\n"),
    ),
    ref: LIVE_URLS,
  },
  {
    prio: "P2",
    title: "config.yml chỉ có service cổng 4317 hoặc http_status",
    probe: nodeCheck(
      [
        `const text = fs.readFileSync(path.join(${CLOUDFLARED}, "config.yml"), "utf8");`,
        'const services = text.split("\\n").filter((line) => /^\\s*service:/.test(line)).map((line) => line.split(":").slice(1).join(":").trim());',
        'const bad = services.filter((value) => value !== "http://127.0.0.1:4317" && !value.startsWith("http_status:"));',
        'if (bad.length > 0) fail(`service lạ: ${bad.length} mục`);',
      ].join("\n"),
    ),
    ref: LIVE_URLS,
  },
  {
    prio: "P2",
    title: "config.yml không cho group và world ghi",
    probe: nodeCheck(
      [
        `const file = path.join(${CLOUDFLARED}, "config.yml");`,
        "const mode = fs.statSync(file).mode & 0o777;",
        'if ((mode & 0o022) !== 0) fail(`mode ${mode.toString(8)} cho người khác ghi`);',
      ].join("\n"),
    ),
    ref: GO_LIVE,
  },
  {
    prio: "P0",
    title: "LIVE-URLS.txt ghi đúng tên miền studio.sokinl.io.vn",
    probe: fileHas(LIVE_URLS, "studio\\.sokinl\\.io\\.vn"),
    ref: LIVE_URLS,
  },
  {
    prio: "P1",
    title: "LIVE-URLS.txt ghi địa chỉ local 127.0.0.1:4317",
    probe: fileHas(LIVE_URLS, "127\\.0\\.0\\.1:4317"),
    ref: LIVE_URLS,
  },
  {
    prio: "P1",
    title: "LIVE-URLS.txt nêu rõ tunnel Cloudflare",
    probe: fileHas(LIVE_URLS, "Cloudflare"),
    ref: LIVE_URLS,
  },

  // ---------- Passcode, quyền file và bí mật (14: 4 P0, 8 P1, 2 P2) ----------
  {
    prio: "P0",
    title: "File .access-token có quyền 600",
    probe: nodeCheck(
      [
        'const file = path.join(root, "sokinl-ai/.access-token");',
        'if (!fs.existsSync(file)) fail("không có .access-token");',
        "const mode = fs.statSync(file).mode & 0o777;",
        'if (mode !== 0o600) fail(`mode ${mode.toString(8)}, cần 600`);',
      ].join("\n"),
    ),
    ref: TOKEN,
  },
  {
    prio: "P0",
    title: "File .access-token không bị git theo dõi",
    probe: nodeCheck(
      [
        'const { spawnSync } = require("node:child_process");',
        'const run = spawnSync("git", ["ls-files", "--error-unmatch", "sokinl-ai/.access-token"], { cwd: root, encoding: "utf8" });',
        'if (run.status === 0) fail("file passcode đang bị git track");',
      ].join("\n"),
    ),
    ref: TOKEN,
  },
  {
    prio: "P1",
    title: "File .access-token có nội dung đã cấu hình",
    probe: nodeCheck(
      [
        'const file = path.join(root, "sokinl-ai/.access-token");',
        'const size = fs.statSync(file).size;',
        'if (size < 8) fail(`độ dài ${size} byte, cần ít nhất 8`);',
      ].join("\n"),
    ),
    ref: TOKEN,
  },
  {
    prio: "P1",
    title: ".gitignore chặn file passcode .access-token",
    probe: fileHas(GITIGNORE, "access-token"),
    ref: GITIGNORE,
  },
  {
    prio: "P0",
    title: "server.mjs không nội suy giá trị token vào log",
    probe: nodeCheck(
      [
        'const source = fs.readFileSync(path.join(root, "sokinl-ai/app/server.mjs"), "utf8").split("\\n");',
        'const bad = source.filter((line) => /console\\.(log|error|warn)/.test(line) && /\\$\\{\\s*ACCESS_TOKEN\\s*\\}/.test(line));',
        'if (bad.length > 0) fail("có dòng log in thẳng giá trị token");',
      ].join("\n"),
    ),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "LIVE-URLS.txt không chứa passcode hay token",
    probe: fileLacks(LIVE_URLS, "/token|passcode|password/i"),
    ref: LIVE_URLS,
  },
  {
    prio: "P1",
    title: "Chứng thư cert.pem của cloudflared có quyền 600",
    probe: nodeCheck(
      [
        `const file = path.join(${CLOUDFLARED}, "cert.pem");`,
        'if (!fs.existsSync(file)) fail("không có cert.pem");',
        "const mode = fs.statSync(file).mode & 0o777;",
        'if (mode !== 0o600) fail(`mode ${mode.toString(8)}, cần 600`);',
      ].join("\n"),
    ),
    ref: GO_LIVE,
  },
  {
    prio: "P1",
    title: "File credentials các tunnel không cho group và world đọc",
    probe: nodeCheck(
      [
        `const dir = ${CLOUDFLARED};`,
        'const files = fs.readdirSync(dir).filter((name) => /^[0-9a-f-]{36}\\.json$/.test(name));',
        'if (files.length === 0) fail("không có file credentials tunnel");',
        "const bad = files.filter((name) => ((fs.statSync(path.join(dir, name)).mode & 0o777) & 0o077) !== 0);",
        'if (bad.length > 0) fail(`${bad.length} file credentials còn cho người khác đọc`);',
      ].join("\n"),
    ),
    ref: GO_LIVE,
  },
  {
    prio: "P2",
    title: ".gitignore chặn file biến môi trường .env",
    probe: { kind: "file", path: GITIGNORE, match: "/^\\*\\.env$/m", count: 1 },
    ref: GITIGNORE,
  },
  {
    prio: "P1",
    title: "Không có file .env nào bị git theo dõi",
    probe: nodeCheck(
      [
        'const { spawnSync } = require("node:child_process");',
        'const run = spawnSync("git", ["ls-files"], { cwd: root, encoding: "utf8" });',
        'const bad = String(run.stdout || "").split("\\n").filter((file) => file && (/(^|\\/)\\.env(\\.|$)/.test(file) || file.endsWith(".env")));',
        'if (bad.length > 0) fail(`${bad.length} file .env đang bị track`);',
      ].join("\n"),
    ),
    ref: GITIGNORE,
  },
  {
    prio: "P1",
    title: "Không có file khoá .pem hay .key bị git theo dõi",
    probe: nodeCheck(
      [
        'const { spawnSync } = require("node:child_process");',
        'const run = spawnSync("git", ["ls-files"], { cwd: root, encoding: "utf8" });',
        'const bad = String(run.stdout || "").split("\\n").filter((file) => /\\.(pem|key|p12)$/.test(file));',
        'if (bad.length > 0) fail(`${bad.length} file khoá đang bị track`);',
      ].join("\n"),
    ),
    ref: GITIGNORE,
  },
  {
    prio: "P2",
    title: "MODEL-ROUTING.md không chứa API key dạng plaintext",
    probe: fileLacks(ROUTING, "/sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}/"),
    ref: ROUTING,
  },
  {
    prio: "P0",
    title: "Log vận hành không chứa API key hay bearer token",
    probe: nodeCheck(
      [
        "const files = [];",
        'const dir = path.join(root, ".agents/logs");',
        'if (fs.existsSync(dir)) for (const name of fs.readdirSync(dir)) if (name.endsWith(".log")) files.push(path.join(dir, name));',
        'if (fs.existsSync("/tmp/tunnel-named.log")) files.push("/tmp/tunnel-named.log");',
        'if (files.length === 0) fail("không thấy log vận hành để kiểm");',
        "const pattern = /sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|KEY=[A-Za-z0-9]{16,}|Bearer\\s+[A-Za-z0-9._-]{20,}/;",
        "const cap = 2 * 1024 * 1024;",
        'const bad = [];',
        "for (const file of files) {",
        "  const stat = fs.statSync(file);",
        "  if (stat.size > 64 * 1024 * 1024) continue;",
        '  let text = fs.readFileSync(file, "utf8");',
        "  if (text.length > 2 * cap) text = text.slice(0, cap) + text.slice(-cap);",
        '  if (pattern.test(text)) bad.push(path.basename(file));',
        "}",
        'if (bad.length > 0) fail(`log nghi lộ key: ${bad.join(", ")}`);',
      ].join("\n"),
    ),
    ref: AUDIT,
  },
  {
    prio: "P1",
    title: "access.mjs so sánh passcode bằng timingSafeEqual",
    probe: fileHas(ACCESS, "timingSafeEqual"),
    ref: ACCESS,
  },

  // ---------- Rate limit theo IP (8: 2 P0, 4 P1, 2 P2) ----------
  {
    prio: "P0",
    title: "rate-limit.mjs export hàm createRateLimiter",
    probe: { kind: "file", path: RATE, match: "export function createRateLimiter", count: 1 },
    ref: RATE,
  },
  {
    prio: "P1",
    title: "clientIp ưu tiên header cf-connecting-ip",
    probe: fileHas(RATE, "cf-connecting-ip"),
    ref: RATE,
  },
  {
    prio: "P2",
    title: "clientIp có fallback x-forwarded-for",
    probe: fileHas(RATE, "x-forwarded-for"),
    ref: RATE,
  },
  {
    prio: "P1",
    title: "Hạn mức tính theo từng IP, không chặn oan IP khác",
    probe: nodeCheck(
      [
        "(async () => {",
        '  const { createRateLimiter, clientIp } = await import(require("node:url").pathToFileURL(path.join(root, "sokinl-ai/app/rate-limit.mjs")).href);',
        '  const limiter = createRateLimiter({ windowMs: 60000, max: 2 });',
        '  const first = limiter.check("1.1.1.1");',
        '  const second = limiter.check("1.1.1.1");',
        '  const third = limiter.check("1.1.1.1");',
        '  const other = limiter.check("2.2.2.2");',
        '  if (!first.ok || !second.ok) fail("chặn sớm trước khi hết hạn mức");',
        '  if (third.ok) fail("không chặn khi vượt hạn mức");',
        '  if (!(third.retryAfterSec >= 1)) fail("thiếu retryAfterSec");',
        '  if (!other.ok) fail("xô IP khác bị chặn oan");',
        '  const fake = { headers: { "cf-connecting-ip": "9.9.9.9", "x-forwarded-for": "8.8.8.8" }, socket: { remoteAddress: "7.7.7.7" } };',
        '  if (clientIp(fake) !== "9.9.9.9") fail("clientIp không ưu tiên cf-connecting-ip");',
        "})().catch((e) => fail(e.message));",
      ].join("\n"),
    ),
    ref: RATE,
  },
  {
    prio: "P1",
    title: "rate-limit.mjs có trần maxKeys chống phình bộ nhớ",
    probe: fileHas(RATE, "maxKeys"),
    ref: RATE,
  },
  {
    prio: "P0",
    title: "Bộ test p0-guards về rate limit chạy PASS",
    probe: { kind: "test", file: P0_GUARDS },
    ref: P0_GUARDS,
  },
  {
    prio: "P1",
    title: "server.mjs trả 429 kèm header Retry-After",
    probe: fileHas(SERVER, "Retry-After"),
    ref: SERVER,
  },
  {
    prio: "P2",
    title: "rate-limit.mjs thuần Node, không import fs hay net",
    probe: fileLacks(RATE, "/^import\\s.*node:(fs|net|http|https)/m"),
    ref: RATE,
  },

  // ---------- Backup và audit (12: 2 P0, 6 P1, 4 P2) ----------
  {
    prio: "P0",
    title: "Có bản backup mới nhất trong vòng 24 giờ",
    probe: nodeCheck(
      [
        'const dir = path.join(root, ".agents/backups");',
        'if (!fs.existsSync(dir)) fail("không có thư mục .agents/backups");',
        "const dirs = fs.readdirSync(dir, { withFileTypes: true }).filter((item) => item.isDirectory() && /^\\d{4}-\\d{2}-\\d{2}-\\d{4}$/.test(item.name)).map((item) => ({ name: item.name, at: fs.statSync(path.join(dir, item.name)).mtimeMs })).sort((a, b) => b.at - a.at);",
        'if (dirs.length === 0) fail("chưa có bản backup nào");',
        "const hours = (Date.now() - dirs[0].at) / 3600000;",
        'if (hours > 24) fail(`backup mới nhất đã ${hours.toFixed(1)} giờ`);',
      ].join("\n"),
    ),
    ref: BACKUP,
  },
  {
    prio: "P0",
    title: "backup.sh loại trừ file passcode khỏi gói nén",
    probe: { kind: "file", path: BACKUP, match: "--exclude=\"\\.access-token\"", count: 1 },
    ref: BACKUP,
  },
  {
    prio: "P1",
    title: "Bản backup mới nhất có manifest.txt",
    probe: nodeCheck(
      [
        'const dir = path.join(root, ".agents/backups");',
        "const dirs = fs.readdirSync(dir, { withFileTypes: true }).filter((item) => item.isDirectory() && /^\\d{4}-\\d{2}-\\d{2}-\\d{4}$/.test(item.name)).map((item) => ({ name: item.name, at: fs.statSync(path.join(dir, item.name)).mtimeMs })).sort((a, b) => b.at - a.at);",
        'if (dirs.length === 0) fail("chưa có bản backup nào");',
        'if (!fs.existsSync(path.join(dir, dirs[0].name, "manifest.txt"))) fail("bản mới nhất thiếu manifest.txt");',
      ].join("\n"),
    ),
    ref: BACKUP,
  },
  {
    prio: "P1",
    title: "Bản backup mới nhất có sha256.txt đúng định dạng",
    probe: nodeCheck(
      [
        'const dir = path.join(root, ".agents/backups");',
        "const dirs = fs.readdirSync(dir, { withFileTypes: true }).filter((item) => item.isDirectory() && /^\\d{4}-\\d{2}-\\d{2}-\\d{4}$/.test(item.name)).map((item) => ({ name: item.name, at: fs.statSync(path.join(dir, item.name)).mtimeMs })).sort((a, b) => b.at - a.at);",
        'if (dirs.length === 0) fail("chưa có bản backup nào");',
        'const file = path.join(dir, dirs[0].name, "sha256.txt");',
        'if (!fs.existsSync(file)) fail("bản mới nhất thiếu sha256.txt");',
        'if (!/^[0-9a-f]{64}\\b/.test(fs.readFileSync(file, "utf8").trim())) fail("sha256.txt không có mã băm 64 ký tự");',
      ].join("\n"),
    ),
    ref: BACKUP,
  },
  {
    prio: "P1",
    title: "backup.sh có chế độ kiểm thử khôi phục",
    probe: fileHas(BACKUP, "--restore-test"),
    ref: BACKUP,
  },
  {
    prio: "P1",
    title: "backup.sh quét bí mật khi kiểm thử khôi phục",
    probe: fileHas(BACKUP, "SUSPICIOUS"),
    ref: BACKUP,
  },
  {
    prio: "P1",
    title: "backup.sh bật set -euo pipefail",
    probe: { kind: "file", path: BACKUP, match: "set -euo pipefail", count: 1 },
    ref: BACKUP,
  },
  {
    prio: "P2",
    title: "backup.sh có vòng xoay bản backup cũ",
    probe: fileHas(BACKUP, "OLD_DIR"),
    ref: BACKUP,
  },
  {
    prio: "P1",
    title: "backup.sh qua được kiểm tra cú pháp bash",
    probe: bashCheck(["-n", BACKUP]),
    ref: BACKUP,
  },
  {
    prio: "P2",
    title: "backup-to-drive.sh đối chiếu sha256 giữa máy và Drive",
    probe: fileHas(DRIVE, "SHA2"),
    ref: DRIVE,
  },
  {
    prio: "P2",
    title: "audit.mjs nối chuỗi hash bằng prev_hash",
    probe: fileHas(AUDIT, "prev_hash"),
    ref: AUDIT,
  },
  {
    prio: "P2",
    title: "audit.mjs export hàm verifyAuditLog",
    probe: { kind: "file", path: AUDIT, match: "export function verifyAuditLog", count: 1 },
    ref: AUDIT,
  },

  // ---------- SRE daemon và script itops (8: 0 P0, 5 P1, 3 P2) ----------
  {
    prio: "P1",
    title: "health.mjs gọi endpoint /api/health",
    probe: fileHas(HEALTH, "api/health"),
    ref: HEALTH,
  },
  {
    prio: "P1",
    title: "health.mjs kiểm tra tiến trình tunnel",
    probe: fileHas(HEALTH, "process_tunnel"),
    ref: HEALTH,
  },
  {
    prio: "P2",
    title: "health.mjs ghi thời điểm tạo báo cáo",
    probe: fileHas(HEALTH, "generated_at"),
    ref: HEALTH,
  },
  {
    prio: "P1",
    title: "Trạng thái SRE được cập nhật trong 30 phút",
    probe: nodeCheck(
      [
        'const file = path.join(root, ".agents/state/sre-status.json");',
        'if (!fs.existsSync(file)) fail("không có sre-status.json");',
        "const minutes = (Date.now() - fs.statSync(file).mtimeMs) / 60000;",
        'if (minutes > 30) fail(`sre-status cũ ${minutes.toFixed(0)} phút`);',
      ].join("\n"),
    ),
    ref: HEALTH,
  },
  {
    prio: "P1",
    title: "LaunchAgent sre-daemon đã được nạp",
    probe: nodeCheck(
      [
        'const { spawnSync } = require("node:child_process");',
        'const run = spawnSync("launchctl", ["print", `gui/${process.getuid()}/com.sokinl.sre-daemon`], { encoding: "utf8" });',
        'if (run.status !== 0) fail("LaunchAgent com.sokinl.sre-daemon chưa nạp");',
      ].join("\n"),
    ),
    ref: HEALTH,
  },
  {
    prio: "P1",
    title: "test-itops.sh qua được kiểm tra cú pháp bash",
    probe: bashCheck(["-n", ITOPS_TEST]),
    ref: ITOPS_TEST,
  },
  {
    prio: "P2",
    title: "Hộp thư bàn giao SRE cho DSH tồn tại",
    probe: { kind: "file", path: ".agents/inbox/sre/sre-to-dsh.md" },
    ref: HEALTH,
  },
  {
    prio: "P2",
    title: "env-doctor.sh có quyền thực thi",
    probe: nodeCheck(
      [
        'const file = path.join(root, "tools/env-doctor.sh");',
        "const mode = fs.statSync(file).mode & 0o777;",
        'if ((mode & 0o100) === 0) fail(`mode ${mode.toString(8)} thiếu quyền chủ sở hữu chạy`);',
      ].join("\n"),
    ),
    ref: ENV_DOCTOR,
  },

  // ---------- Gia cố server và sức khoẻ mã offline (11: 1 P0, 9 P1, 1 P2) ----------
  {
    prio: "P0",
    title: "server.mjs chặn đọc file ngoài thư mục web",
    probe: { kind: "file", path: SERVER, match: "startsWith\\(WEB_DIR", count: 1 },
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "server.mjs mặc định chỉ nghe 127.0.0.1",
    probe: { kind: "file", path: SERVER, match: "process\\.env\\.HOST \\|\\| \"127\\.0\\.0\\.1\"", count: 1 },
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "server.mjs không bind địa chỉ 0.0.0.0",
    probe: fileLacks(SERVER, "0\\.0\\.0\\.0"),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "server.mjs qua kiểm tra cú pháp node",
    probe: syntaxCheck(SERVER),
    ref: SERVER,
  },
  {
    prio: "P1",
    title: "access.mjs qua kiểm tra cú pháp node",
    probe: syntaxCheck(ACCESS),
    ref: ACCESS,
  },
  {
    prio: "P1",
    title: "rate-limit.mjs qua kiểm tra cú pháp node",
    probe: syntaxCheck(RATE),
    ref: RATE,
  },
  {
    prio: "P1",
    title: "health.mjs qua kiểm tra cú pháp node",
    probe: syntaxCheck(HEALTH),
    ref: HEALTH,
  },
  {
    prio: "P1",
    title: "audit.mjs qua kiểm tra cú pháp node",
    probe: syntaxCheck(AUDIT),
    ref: AUDIT,
  },
  {
    prio: "P1",
    title: "resource-guard.mjs qua kiểm tra cú pháp node",
    probe: syntaxCheck(RESOURCE_GUARD),
    ref: RESOURCE_GUARD,
  },
  {
    prio: "P2",
    title: "daily-brief.mjs qua kiểm tra cú pháp node",
    probe: syntaxCheck(DAILY),
    ref: DAILY,
  },
  {
    prio: "P1",
    title: "Phần lớn tiêu chí nhóm H chấm được khi offline",
    probe: nodeCheck(
      [
        "(async () => {",
        '  const mod = await import(require("node:url").pathToFileURL(path.join(root, "sokinl-ai/app/tools/qc-criteria/h-ops.mjs")).href);',
        "  const list = mod.criteria || [];",
        '  if (list.length !== 70) fail(`nhóm H có ${list.length} tiêu chí, cần 70`);',
        '  const online = list.filter((item) => { const probe = item.probe || {}; return probe.kind === "http" || (probe.kind === "cli" && (probe.args || []).join(" ").includes("fetch(")); }).length;',
        '  if (online / list.length > 0.25) fail(`quá nhiều probe cần mạng: ${online}/${list.length}`);',
        "})().catch((e) => fail(e.message));",
      ].join("\n"),
    ),
    ref: SELF,
  },
];

export default criteria;
