// Nhóm tiêu chí a-retention — Retention & Vault (Zero Mac mini).
// Hợp đồng số học: 90 tiêu chí = 48 P0 + 30 P1 + 12 P2 (xem CONTRACT trong qc-criteria.mjs).
// Mỗi tiêu chí: { prio, title, probe, ref } — KHÔNG khai id/group, assembler gán.
// Nguyên tắc đo: "Zero Mac mini" đo bằng du -sk thư mục project sau purge = 0 KB.
// Spec đã chốt KHÔNG có trường bytesOnServerDisk, nên tiêu chí nào cần số liệu thì đo bằng du.
// Mọi probe hành vi chỉ chạm thư mục tạm hoặc project tiền tố qc1000- (không đụng project thật).
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "../../../..");

const VAULT = "sokinl-ai/app/tools/ephemeral-vault.mjs";
const SERVER = "sokinl-ai/app/server.mjs";
const MCP = "sokinl-ai/app/mcp-server.mjs";
const PROJECTS = "sokinl-ai/app/projects.mjs";
const CLIENT_VAULT = "sokinl-ai/web/client-vault.js";
const STUDIO_UI = "sokinl-ai/web/studio-3d-live.js";
const STATE = "sokinl-ai/data/ephemeral.json";

// ---------------------------------------------------------------- helpers
const file = (ref, match, count = 1) => ({ kind: "file", path: ref, match, count });

const http = (p, expect, opts = {}) => {
  const probe = { kind: "http", path: p, method: opts.method || "GET", expect };
  if (opts.body !== undefined) probe.body = opts.body;
  if (opts.pick !== undefined) probe.pick = opts.pick;
  return probe;
};

// Bản mở rộng: prelude tự tìm gốc repo rồi nạp ĐÚNG file ephemeral-vault.mjs thật,
// nên probe chạy được dù cwd là gốc workspace hay sokinl-ai.
const PRELUDE = String.raw`const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const cp = require("node:child_process");
const { pathToFileURL } = require("node:url");
function findRepo() {
  let d = process.cwd();
  for (;;) {
    if (fs.existsSync(path.join(d, "sokinl-ai/app/tools/ephemeral-vault.mjs"))) return d;
    if (fs.existsSync(path.join(d, "app/tools/ephemeral-vault.mjs")) && fs.existsSync(path.join(d, "package.json"))) return path.dirname(d);
    const up = path.dirname(d);
    if (up === d) return null;
    d = up;
  }
}
const ROOT = findRepo();
if (!ROOT) { console.error("KHONG_TIM_THAY_GOC_REPO"); process.exit(9); }
const WORKSPACE = ROOT;
const VAULT_PATH = path.join(ROOT, "sokinl-ai/app/tools/ephemeral-vault.mjs");
const STATE_PATH = path.join(ROOT, "sokinl-ai/data/ephemeral.json");
async function loadVault() { return import(pathToFileURL(VAULT_PATH).href + "?v=" + Date.now()); }
function sandbox() { return fs.mkdtempSync(path.join(os.tmpdir(), "qc1000-a-")); }
function copyVault() {
  const sb = sandbox();
  const mp = path.join(sb, "app", "tools", "ephemeral-vault.mjs");
  fs.mkdirSync(path.dirname(mp), { recursive: true });
  fs.copyFileSync(VAULT_PATH, mp);
  return { sb: sb, mp: mp };
}
async function loadCopy(mp) { return import(pathToFileURL(mp).href + "?v=" + Date.now() + Math.random()); }
function stateOf(sb) { return path.join(sb, "data", "ephemeral.json"); }
function writeState(sb, entries) {
  fs.mkdirSync(path.join(sb, "data"), { recursive: true });
  fs.writeFileSync(stateOf(sb), JSON.stringify({ updatedAt: new Date().toISOString(), ttlMs: 7200000, projects: entries }, null, 2));
}
function put(p, n) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.alloc(n || 16, 7)); }
function duKb(p) {
  const r = cp.spawnSync("du", ["-sk", p], { encoding: "utf8" });
  if (r.status !== 0) return 0;
  return Number(String(r.stdout).trim().split(/\s+/)[0]) || 0;
}
function rmrf(p) { try { fs.rmSync(p, { recursive: true, force: true }); } catch (e) {} }
function listDirs(p) { try { return fs.readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch (e) { return []; } }
`;

const script = (body) =>
  `${PRELUDE}\n(async () => {\n${body}\n})().then(() => { process.stdout.write("OK\\n"); }, (e) => { console.error("LOI: " + ((e && e.message) || e)); process.exit(1); });`;

const run = (body) => ({ kind: "cli", cmd: "node", args: ["-e", script(body)], expectExit: 0, stdoutMatch: "OK" });

const compose = (...probes) => ({ kind: "compose", probes });

// ---------------------------------------------------------------- F1. purgeProjectFromServerDisk (source)
const F1 = [
  { prio: "P0", title: "ephemeral-vault.mjs xuất hàm purgeProjectFromServerDisk để xoá project khỏi ổ đĩa Mac mini", probe: file(VAULT, String.raw`export function purgeProjectFromServerDisk`), ref: VAULT },
  { prio: "P0", title: "purge lọc projectId qua whitelist chữ số chữ cái gạch dưới gạch ngang trước khi ghép đường dẫn", probe: file(VAULT, String.raw`replace\(/\[\^a-zA-Z0-9_-\]/g, ""\)`, 4), ref: VAULT },
  { prio: "P1", title: "purge ghép thư mục đích bằng path.join giữa workspaceDir và id đã lọc", probe: file(VAULT, String.raw`const targetDir = path\.join\(workspaceDir, safeId\);`), ref: VAULT },
  { prio: "P0", title: "purge gỡ project khỏi sổ ephemeral trong bộ nhớ rồi ghi lại sổ xuống đĩa ngay", probe: file(VAULT, String.raw`ephemeralRegistry\.delete\(safeId\);\s*persistRegistryToDisk\(\);`), ref: VAULT },
  { prio: "P0", title: "purge xoá thư mục project bằng fs.rmSync đệ quy và force, không chỉ xoá một tệp", probe: file(VAULT, String.raw`fs\.rmSync\(targetDir, \{ recursive: true, force: true \}\);`), ref: VAULT },
  { prio: "P0", title: "purge trả purged true khi đã xoá thật thư mục trên Mac mini", probe: file(VAULT, String.raw`purged: true`), ref: VAULT },
  { prio: "P0", title: "purge trả purged false khi project vốn không còn trên Mac mini", probe: file(VAULT, String.raw`purged: false`), ref: VAULT },
  { prio: "P1", title: "purge từ chối projectId rỗng bằng lỗi Invalid projectId thay vì xoá bừa", probe: file(VAULT, String.raw`error: "Invalid projectId"`), ref: VAULT },
  { prio: "P1", title: "purge trả ok false kèm error thay vì ném lỗi ra ngoài khi xoá thất bại", probe: file(VAULT, String.raw`return \{ ok: false, error: err\.message \};`), ref: VAULT },
  { prio: "P1", title: "purge chỉ xoá khi fs.existsSync thấy thư mục project trong khối try", probe: file(VAULT, String.raw`try \{\s*if \(fs\.existsSync\(targetDir\)\)`), ref: VAULT },
  { prio: "P2", title: "thông điệp purge nói rõ đã giải phóng 100% dung lượng project trên Mac mini", probe: file(VAULT, String.raw`Đã giải phóng 100% dung lượng project trên Mac mini`), ref: VAULT },
  { prio: "P2", title: "thông điệp purge khi không còn bản tạm ghi Project không còn lưu trên Mac mini", probe: file(VAULT, String.raw`Project không còn lưu trên Mac mini`), ref: VAULT },
];

// ---------------------------------------------------------------- F2. purge behavior (sandbox qc1000-)
const F2 = [
  {
    prio: "P0",
    title: "purge xoá thật thư mục qc1000 trong vùng đệm thử, existsSync trả false sau khi gọi",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const dir = path.join(sb, "qc1000-purge-that");
put(path.join(dir, "data", "intake.json"), 2048);
v.purgeProjectFromServerDisk("qc1000-purge-that", sb);
if (fs.existsSync(dir)) throw new Error("thu muc project van con sau purge");
`),
    ref: VAULT,
  },
  {
    prio: "P0",
    title: "purge trả ok true và purged true khi xoá được project thật trong vùng đệm thử",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const dir = path.join(sb, "qc1000-purge-co-dl");
put(path.join(dir, "data", "plan.json"), 4096);
const res = v.purgeProjectFromServerDisk("qc1000-purge-co-dl", sb);
if (!res || res.ok !== true || res.purged !== true) throw new Error("ket qua purge khong dung: " + JSON.stringify(res));
`),
    ref: VAULT,
  },
  {
    prio: "P0",
    title: "purge gọi lần hai vẫn ok true nhưng purged false, tức là idempotent không ném lỗi",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const dir = path.join(sb, "qc1000-purge-lan-hai");
put(path.join(dir, "data", "plan.json"), 512);
const first = v.purgeProjectFromServerDisk("qc1000-purge-lan-hai", sb);
const second = v.purgeProjectFromServerDisk("qc1000-purge-lan-hai", sb);
if (first.purged !== true) throw new Error("lan dau phai purged true");
if (second.ok !== true || second.purged !== false) throw new Error("lan hai phai ok true va purged false");
`),
    ref: VAULT,
  },
  {
    prio: "P1",
    title: "purge với projectId rỗng trả ok false và error Invalid projectId, không xoá gì",
    probe: run(String.raw`
const v = await loadVault();
const res = v.purgeProjectFromServerDisk("", sandbox());
if (!res || res.ok !== false || res.error !== "Invalid projectId") throw new Error("id rong phai bi tu choi: " + JSON.stringify(res));
`),
    ref: VAULT,
  },
  {
    prio: "P0",
    title: "purge với projectId toàn ký tự lạ bị lọc thành rỗng nên trả ok false, không xoá nhầm thư mục",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const res = v.purgeProjectFromServerDisk("///", sb);
if (!res || res.ok !== false) throw new Error("id toan ky tu la phai bi tu choi: " + JSON.stringify(res));
if (listDirs(sb).length !== 0) throw new Error("khong duoc tao hoac xoa thu muc nao");
`),
    ref: VAULT,
  },
  {
    prio: "P0",
    title: "purge với projectId chứa hai chấm và gạch chéo không xoá thư mục nằm ngoài sandbox",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const sentinel = path.join(path.dirname(sb), "qc1000-sentinel-" + process.pid);
put(path.join(sentinel, "data", "giu-lai.json"), 128);
try {
  v.purgeProjectFromServerDisk("../" + path.basename(sentinel), sb);
  if (!fs.existsSync(sentinel)) throw new Error("purge da xoa thu muc ngoai sandbox");
} finally { rmrf(sentinel); }
`),
    ref: VAULT,
  },
  {
    prio: "P1",
    title: "purge một project qc1000 không làm mất thư mục project qc1000 khác cùng vùng đệm",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const keep = path.join(sb, "qc1000-giu-lai");
put(path.join(keep, "data", "plan.json"), 1024);
put(path.join(sb, "qc1000-xoa-di", "data", "plan.json"), 1024);
v.purgeProjectFromServerDisk("qc1000-xoa-di", sb);
if (!fs.existsSync(keep)) throw new Error("purge xoa nham project khac");
if (fs.existsSync(path.join(sb, "qc1000-xoa-di"))) throw new Error("project can xoa van con");
`),
    ref: VAULT,
  },
  {
    prio: "P0",
    title: "du -sk thư mục project sau purge trả 0 KB, đúng định nghĩa Zero Mac mini đã chốt",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const dir = path.join(sb, "qc1000-do-dung");
put(path.join(dir, "out", "versions", "v1.mp4"), 131072);
const before = duKb(dir);
if (before <= 0) throw new Error("truoc purge du -sk phai lon hon 0");
v.purgeProjectFromServerDisk("qc1000-do-dung", sb);
const after = duKb(dir);
if (after !== 0) throw new Error("sau purge du -sk phai bang 0 KB, dang la " + after);
`),
    ref: VAULT,
  },
  {
    prio: "P1",
    title: "purge xoá được tệp lớn nằm sâu trong thư mục con của project qc1000",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const dir = path.join(sb, "qc1000-tep-lon");
put(path.join(dir, "assets", "raw", "clip.bin"), 2 * 1024 * 1024);
v.purgeProjectFromServerDisk("qc1000-tep-lon", sb);
if (fs.existsSync(dir)) throw new Error("xoa khong het tep lon trong thu muc con");
`),
    ref: VAULT,
  },
  {
    prio: "P1",
    title: "purge trả projectId đã lọc ký tự lạ chứ không trả lại id gốc của người gọi",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
put(path.join(sb, "qc1000abc", "data", "plan.json"), 256);
const res = v.purgeProjectFromServerDisk("qc1000 abc!", sb);
if (!res || res.projectId !== "qc1000abc") throw new Error("projectId tra ve phai la safeId: " + JSON.stringify(res));
if (fs.existsSync(path.join(sb, "qc1000abc"))) throw new Error("thu muc safeId van con");
`),
    ref: VAULT,
  },
  {
    prio: "P2",
    title: "purge thiếu workspaceDir trả ok false có kiểm soát thay vì ném TypeError ra ngoài",
    probe: run(String.raw`
const v = await loadVault();
let thrown = null;
let res = null;
try { res = v.purgeProjectFromServerDisk("qc1000-thieu-workspace"); } catch (e) { thrown = e; }
if (thrown) throw new Error("nem loi khong kiem soat: " + thrown.message);
if (!res || res.ok !== false) throw new Error("phai tra ok false");
`),
    ref: VAULT,
  },
  {
    prio: "P2",
    title: "purge thư mục project rỗng vẫn báo purged true và xoá thư mục",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const dir = path.join(sb, "qc1000-rong");
fs.mkdirSync(dir, { recursive: true });
const res = v.purgeProjectFromServerDisk("qc1000-rong", sb);
if (!res || res.purged !== true) throw new Error("thu muc rong van phai purged true");
if (fs.existsSync(dir)) throw new Error("thu muc rong van con");
`),
    ref: VAULT,
  },
];

// ---------------------------------------------------------------- F3. sweep
const F3 = [
  { prio: "P0", title: "ephemeral-vault.mjs xuất hàm sweepExpiredEphemeralProjects nhận workspaceDir", probe: file(VAULT, String.raw`export function sweepExpiredEphemeralProjects\(workspaceDir\)`), ref: VAULT },
  { prio: "P0", title: "sweep chỉ chọn project có now lớn hơn hoặc bằng expiresAt để dọn", probe: file(VAULT, String.raw`if \(now >= info\.expiresAt\)`), ref: VAULT },
  { prio: "P1", title: "sweep trả danh sách purgedIds để biết project nào vừa bị dọn", probe: file(VAULT, String.raw`const purgedIds = \[\];`), ref: VAULT },
  { prio: "P1", title: "sweep trả purgedCount đếm đúng số project vừa dọn", probe: file(VAULT, String.raw`purgedCount: purgedIds\.length`), ref: VAULT },
  { prio: "P1", title: "sweep trả sweptAt dạng ISO để ghi biên bản lần quét", probe: file(VAULT, String.raw`sweptAt: new Date\(now\)\.toISOString\(\)`), ref: VAULT },
  {
    prio: "P0",
    title: "sweep dọn thật project qc1000 đã hết hạn TTL trong vùng đệm thử",
    probe: run(String.raw`
const { sb, mp } = copyVault();
const ws = path.join(sb, "projects");
put(path.join(ws, "qc1000-het-han", "data", "plan.json"), 2048);
writeState(sb, [{ projectId: "qc1000-het-han", projectDir: path.join(ws, "qc1000-het-han"), touchedAt: 1, expiresAt: Date.now() - 1000 }]);
const v = await loadCopy(mp);
const out = v.sweepExpiredEphemeralProjects(ws);
if (!out || out.purgedCount !== 1) throw new Error("phai don 1 project het han: " + JSON.stringify(out));
if (fs.existsSync(path.join(ws, "qc1000-het-han"))) throw new Error("project het han van con");
`),
    ref: VAULT,
  },
  {
    prio: "P0",
    title: "sweep không đụng project qc1000 còn hạn TTL",
    probe: run(String.raw`
const { sb, mp } = copyVault();
const ws = path.join(sb, "projects");
put(path.join(ws, "qc1000-con-han", "data", "plan.json"), 1024);
writeState(sb, [{ projectId: "qc1000-con-han", projectDir: path.join(ws, "qc1000-con-han"), touchedAt: Date.now(), expiresAt: Date.now() + 3600000 }]);
const v = await loadCopy(mp);
const out = v.sweepExpiredEphemeralProjects(ws);
if (out.purgedCount !== 0) throw new Error("khong duoc don project con han: " + JSON.stringify(out));
if (!fs.existsSync(path.join(ws, "qc1000-con-han"))) throw new Error("project con han bi xoa nham");
`),
    ref: VAULT,
  },
  {
    prio: "P0",
    title: "sweep gỡ project đã dọn khỏi sổ ephemeral.json trên đĩa",
    probe: run(String.raw`
const { sb, mp } = copyVault();
const ws = path.join(sb, "projects");
put(path.join(ws, "qc1000-sweep-so", "data", "plan.json"), 1024);
writeState(sb, [{ projectId: "qc1000-sweep-so", projectDir: path.join(ws, "qc1000-sweep-so"), touchedAt: 1, expiresAt: Date.now() - 1000 }]);
const v = await loadCopy(mp);
v.sweepExpiredEphemeralProjects(ws);
const raw = JSON.parse(fs.readFileSync(stateOf(sb), "utf8"));
if ((raw.projects || []).some((p) => String(p.projectId || "").indexOf("qc1000-") === 0)) throw new Error("so van con id qc1000- sau khi sweep");
`),
    ref: VAULT,
  },
  { prio: "P0", title: "server.mjs hẹn giờ quét sweep mỗi 5 phút bằng setInterval unref", probe: file(SERVER, String.raw`5 \* 60 \* 1000\)\.unref\(\);`), ref: SERVER },
  {
    prio: "P2",
    title: "sweep không ném lỗi khi thư mục project đã bị xoá tay trước đó",
    probe: run(String.raw`
const { sb, mp } = copyVault();
const ws = path.join(sb, "projects");
writeState(sb, [{ projectId: "qc1000-da-mat", projectDir: path.join(ws, "qc1000-da-mat"), touchedAt: 1, expiresAt: Date.now() - 1000 }]);
const v = await loadCopy(mp);
const out = v.sweepExpiredEphemeralProjects(ws);
if (!out || typeof out.purgedCount !== "number") throw new Error("sweep phai tra ket qua hop le");
`),
    ref: VAULT,
  },
];

// ---------------------------------------------------------------- F4. registry ephemeral
const F4 = [
  { prio: "P0", title: "sổ ephemeral được ghi xuống data/ephemeral.json để sống sót qua lần restart", probe: file(VAULT, String.raw`"data", "ephemeral\.json"`), ref: VAULT },
  { prio: "P0", title: "sổ ephemeral được nạp lại từ đĩa ngay khi module được import", probe: file(VAULT, "\nloadRegistryFromDisk\\(\\);\n"), ref: VAULT },
  { prio: "P1", title: "ephemeral-vault.mjs xuất registerEphemeralProject để đánh dấu project tạm", probe: file(VAULT, String.raw`export function registerEphemeralProject`), ref: VAULT },
  { prio: "P1", title: "ephemeral-vault.mjs xuất touchEphemeralProject để gia hạn TTL khi đang sửa", probe: file(VAULT, String.raw`export function touchEphemeralProject`), ref: VAULT },
  { prio: "P0", title: "TTL mặc định của project tạm là 2 giờ theo Luật Bất Biến v12", probe: file(VAULT, String.raw`DEFAULT_EPHEMERAL_TTL_MS = 2 \* 60 \* 60 \* 1000`), ref: VAULT },
  { prio: "P1", title: "TTL đăng ký không được thấp hơn 60 giây, chặn giá trị 0 hoặc âm", probe: file(VAULT, String.raw`Math\.max\(60_000`, 2), ref: VAULT },
  {
    prio: "P0",
    title: "sổ ephemeral thật trên Mac mini không trỏ tới thư mục project đã biến mất",
    probe: run(String.raw`
const raw = JSON.parse(fs.readFileSync(STATE_PATH, "utf8"));
const bad = (raw.projects || []).filter((p) => p && p.projectDir && !fs.existsSync(p.projectDir));
if (bad.length) throw new Error("so con tro toi thu muc da mat: " + JSON.stringify(bad.map((p) => p.projectId)));
`),
    ref: STATE,
  },
  {
    prio: "P0",
    title: "purge gỡ id qc1000 khỏi sổ ephemeral.json trên đĩa chứ không chỉ xoá thư mục",
    probe: run(String.raw`
const { sb, mp } = copyVault();
const ws = path.join(sb, "projects");
put(path.join(ws, "qc1000-so-purge", "data", "plan.json"), 512);
const v = await loadCopy(mp);
v.registerEphemeralProject("qc1000-so-purge", path.join(ws, "qc1000-so-purge"), 60000);
const before = JSON.parse(fs.readFileSync(stateOf(sb), "utf8"));
if (!(before.projects || []).some((p) => p.projectId === "qc1000-so-purge")) throw new Error("chua ghi duoc vao so truoc khi purge");
v.purgeProjectFromServerDisk("qc1000-so-purge", ws);
const after = JSON.parse(fs.readFileSync(stateOf(sb), "utf8"));
if ((after.projects || []).some((p) => p.projectId === "qc1000-so-purge")) throw new Error("so van con id sau purge");
`),
    ref: VAULT,
  },
  {
    prio: "P1",
    title: "sổ ephemeral thật trên Mac mini không còn id project qc1000 sau khi chạy kiểm định",
    probe: run(String.raw`
const raw = JSON.parse(fs.readFileSync(STATE_PATH, "utf8"));
const left = (raw.projects || []).filter((p) => String(p.projectId || "").indexOf("qc1000-") === 0);
if (left.length) throw new Error("so con id qc1000-: " + JSON.stringify(left.map((p) => p.projectId)));
`),
    ref: STATE,
  },
  { prio: "P2", title: "sổ ephemeral ghi kèm updatedAt và ttlMs để kiểm toán thời điểm dọn", probe: file(VAULT, String.raw`updatedAt: new Date\(\)\.toISOString\(\),\s*ttlMs: DEFAULT_EPHEMERAL_TTL_MS`), ref: VAULT },
];

// ---------------------------------------------------------------- F5. route POST /api/vault/purge/:id
const F5 = [
  { prio: "P0", title: "server đăng ký route POST /api/vault/purge/:id với id whitelist chữ số chữ cái", probe: file(SERVER, String.raw`vault\\/purge`), ref: SERVER },
  { prio: "P0", title: "route purge gọi purgeProjectFromServerDisk với đúng id và WORKSPACE", probe: file(SERVER, String.raw`purgeProjectFromServerDisk\(id, WORKSPACE\)`), ref: SERVER },
  { prio: "P0", title: "route purge làm mới cache danh sách project để sidebar không còn project vừa xoá", probe: file(SERVER, String.raw`purgeProjectFromServerDisk\(id, WORKSPACE\);\s*invalidateProjectList\?\.\(\);`), ref: SERVER },
  { prio: "P0", title: "route purge trả 200 khi ok và 400 khi purge thất bại", probe: file(SERVER, String.raw`json\(res, out\.ok \? 200 : 400, out\)`), ref: SERVER },
  { prio: "P0", title: "POST /api/vault/purge id không tồn tại trả 200 kèm ok true, không phải lỗi", probe: http("/api/vault/purge/qc1000-khong-ton-tai", { status: 200, equals: true }, { method: "POST", pick: "ok" }), ref: SERVER },
  { prio: "P0", title: "POST /api/vault/purge với id chứa hai chấm trả 404, chặn thoát thư mục", probe: http("/api/vault/purge/qc1000..x", { status: 404 }, { method: "POST" }), ref: SERVER },
  { prio: "P1", title: "POST /api/vault/purge với id chứa ký tự lạ bị route regex chặn và trả 404", probe: http("/api/vault/purge/qc1000%20co%20dau%20cach", { status: 404 }, { method: "POST" }), ref: SERVER },
  { prio: "P1", title: "POST /api/vault/purge trả projectId đã lọc trong JSON để client đối chiếu", probe: http("/api/vault/purge/qc1000-khong-ton-tai", { status: 200, equals: "qc1000-khong-ton-tai" }, { method: "POST", pick: "projectId" }), ref: SERVER },
  { prio: "P2", title: "POST /api/vault/purge trả message tiếng Việt nói rõ Mac mini", probe: http("/api/vault/purge/qc1000-khong-ton-tai", { status: 200, includes: "Mac mini" }, { method: "POST", pick: "message" }), ref: SERVER },
  { prio: "P2", title: "GET /api/vault/purge/:id bị từ chối 404 vì chỉ nhận POST", probe: http("/api/vault/purge/qc1000-khong-ton-tai", { status: 404 }), ref: SERVER },
];

// ---------------------------------------------------------------- F6. export / import vault
const F6 = [
  { prio: "P0", title: "server đăng ký route GET /api/vault/snapshot/:id để đóng gói dữ liệu project", probe: file(SERVER, String.raw`vault\\/snapshot`), ref: SERVER },
  { prio: "P0", title: "route snapshot gọi buildClientVaultSnapshot với id và WORKSPACE", probe: file(SERVER, String.raw`buildClientVaultSnapshot\(id, WORKSPACE\)`), ref: SERVER },
  { prio: "P0", title: "GET /api/vault/snapshot id không tồn tại trả 404 để client re-hydrate từ máy họ", probe: http("/api/vault/snapshot/qc1000-khong-ton-tai", { status: 404 }), ref: SERVER },
  { prio: "P0", title: "GET /api/vault/snapshot id không tồn tại trả ok false trong JSON lỗi", probe: http("/api/vault/snapshot/qc1000-khong-ton-tai", { status: 404, equals: false }, { pick: "ok" }), ref: SERVER },
  { prio: "P0", title: "server đăng ký route GET /api/vault/export/:id.zip để tải gói project đầy đủ", probe: file(SERVER, String.raw`vault\\/export`), ref: SERVER },
  { prio: "P0", title: "route export gọi createPortableProjectZip với id và WORKSPACE", probe: file(SERVER, String.raw`createPortableProjectZip\(id, WORKSPACE\)`), ref: SERVER },
  { prio: "P0", title: "server đăng ký route POST /api/vault/import để khôi phục gói project từ máy khách", probe: file(SERVER, String.raw`vault\\/import`), ref: SERVER },
  { prio: "P0", title: "route import gọi restoreProjectFromClientSnapshot với snapshot và WORKSPACE", probe: file(SERVER, String.raw`restoreProjectFromClientSnapshot\(snapshot, WORKSPACE\)`), ref: SERVER },
  { prio: "P0", title: "route import trả 201 kèm kết quả khôi phục cho client", probe: file(SERVER, String.raw`json\(res, 201, restored\)`), ref: SERVER },
  {
    prio: "P0",
    title: "import rồi purge qua HTTP để lại 0 tệp và 0 dòng sổ cho project qc1000 thử nghiệm",
    probe: compose(
      http("/api/vault/import", { status: 201, equals: true }, {
        method: "POST",
        pick: "ok",
        body: { snapshot: { projectId: "qc1000-import-probe", intake: { prompt: "qc1000 kiem tra import" }, plan: { title: "qc1000 import" } } },
      }),
      http("/api/vault/purge/qc1000-import-probe", { status: 200, equals: true }, { method: "POST", pick: "purged" }),
      run(String.raw`
const v = await loadVault();
v.purgeProjectFromServerDisk("qc1000-import-probe", WORKSPACE);
if (fs.existsSync(path.join(WORKSPACE, "qc1000-import-probe"))) throw new Error("thu muc import con lai tren Mac mini");
const raw = JSON.parse(fs.readFileSync(STATE_PATH, "utf8"));
if ((raw.projects || []).some((p) => String(p.projectId || "").indexOf("qc1000-") === 0)) throw new Error("so ephemeral van con id qc1000-");
`),
    ),
    ref: SERVER,
  },
  { prio: "P0", title: "restore ghi lại data/intake.json khi khôi phục project từ gói của người dùng", probe: file(VAULT, String.raw`"data", "intake\.json"`), ref: VAULT },
  { prio: "P0", title: "restore đăng ký lại project tạm để sweep dọn đúng hạn sau khi khôi phục", probe: file(VAULT, String.raw`registerEphemeralProject\(safeId, projectDir\)`), ref: VAULT },
  {
    prio: "P0",
    title: "restore từ chối gói dữ liệu không hợp lệ bằng lỗi tiếng Việt rõ ràng",
    probe: run(String.raw`
const v = await loadVault();
let thrown = null;
try { v.restoreProjectFromClientSnapshot(null, sandbox()); } catch (e) { thrown = e; }
if (!thrown) throw new Error("goi khong hop le phai bi tu choi");
if (!/không hợp lệ/i.test(thrown.message)) throw new Error("thong diep loi khong dung: " + thrown.message);
`),
    ref: VAULT,
  },
  { prio: "P0", title: "snapshot client vault khai schema sokinl.client-vault.v2 để trình duyệt phân biệt phiên bản", probe: file(VAULT, String.raw`sokinl\.client-vault\.v2`), ref: VAULT },
  { prio: "P1", title: "snapshot khai storagePolicy client-owned-ephemeral-compute đúng triết lý lưu phía người dùng", probe: file(VAULT, String.raw`client-owned-ephemeral-compute`), ref: VAULT },
  { prio: "P1", title: "MCP tool studio_export_user_vault purge Mac mini khi purgeServerAfterExport bật", probe: file(MCP, String.raw`purgeResult = purgeProjectFromServerDisk\(projectId, WORKSPACE\)`), ref: MCP },
  { prio: "P1", title: "MCP tool studio_import_user_vault gọi restoreProjectFromClientSnapshot để re-hydrate", probe: file(MCP, String.raw`restoreProjectFromClientSnapshot\(args\.snapshot, WORKSPACE\)`), ref: MCP },
  { prio: "P1", title: "client-vault.js gọi POST /api/vault/purge ngay sau khi lưu project về máy người dùng", probe: file(CLIENT_VAULT, String.raw`vault/purge/\$\{encodeURIComponent`), ref: CLIENT_VAULT },
  { prio: "P1", title: "client-vault.js có hàm syncProjectFromServerToClient để kéo gói project từ Mac mini", probe: file(CLIENT_VAULT, String.raw`async function syncProjectFromServerToClient`), ref: CLIENT_VAULT },
  { prio: "P1", title: "ephemeral-vault.mjs xuất buildClientVaultSnapshot để đóng gói dữ liệu project", probe: file(VAULT, String.raw`export function buildClientVaultSnapshot`), ref: VAULT },
  { prio: "P1", title: "ephemeral-vault.mjs xuất createPortableProjectZip để tạo gói .sokinl-project.zip", probe: file(VAULT, String.raw`export function createPortableProjectZip`), ref: VAULT },
  { prio: "P1", title: "route export gửi tệp zip kèm tên tải về lấy từ zipInfo.filename", probe: file(SERVER, String.raw`zipInfo\.filename`), ref: SERVER },
  { prio: "P2", title: "GET /api/vault/export của project không tồn tại trả 404 thay vì 500 kèm stack", probe: http("/api/vault/export/qc1000-khong-ton-tai.zip", { status: 404 }), ref: SERVER },
  { prio: "P2", title: "gói zip xuất vault được ghi vào /tmp của máy chủ, cần dọn để giữ Zero Mac mini", probe: file(VAULT, String.raw`path\.join\("\/tmp"`), ref: VAULT },
];

// ---------------------------------------------------------------- F7. Zero bytes bằng du -sk
const F7 = [
  {
    prio: "P0",
    title: "du -sk thư mục project có dữ liệu trước purge lớn hơn 0 và bằng 0 sau purge",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const dir = path.join(sb, "qc1000-do-truoc-sau");
put(path.join(dir, "data", "plan.json"), 65536);
const before = duKb(dir);
if (before <= 0) throw new Error("du -sk truoc purge phai > 0");
v.purgeProjectFromServerDisk("qc1000-do-truoc-sau", sb);
const after = duKb(dir);
if (after !== 0) throw new Error("du -sk sau purge phai = 0, dang la " + after);
`),
    ref: VAULT,
  },
  { prio: "P0", title: "mã nguồn không bịa trường bytesOnServerDisk vì spec đã chốt đo bằng du -sk", probe: file(VAULT, String.raw`bytesOnServerDisk`, 0), ref: VAULT },
  {
    prio: "P0",
    title: "du -sk thư mục project 256 KB trước purge phải ít nhất 250 KB để phép đo có nghĩa",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const dir = path.join(sb, "qc1000-256kb");
put(path.join(dir, "out", "versions", "v1.mp4"), 256 * 1024);
const before = duKb(dir);
if (before < 250) throw new Error("du -sk truoc purge qua nho: " + before);
v.purgeProjectFromServerDisk("qc1000-256kb", sb);
if (duKb(dir) !== 0) throw new Error("du -sk sau purge phai bang 0");
`),
    ref: VAULT,
  },
  {
    prio: "P1",
    title: "du -sk giảm đúng khi purge project qc1000 có ba tệp con mỗi tệp 100 KB",
    probe: run(String.raw`
const v = await loadVault();
const sb = sandbox();
const dir = path.join(sb, "qc1000-ba-tep");
put(path.join(dir, "assets", "raw", "a.bin"), 100 * 1024);
put(path.join(dir, "assets", "raw", "b.bin"), 100 * 1024);
put(path.join(dir, "assets", "raw", "c.bin"), 100 * 1024);
const before = duKb(dir);
if (before < 300) throw new Error("du -sk truoc purge phai >= 300 KB, dang " + before);
v.purgeProjectFromServerDisk("qc1000-ba-tep", sb);
if (duKb(dir) !== 0) throw new Error("du -sk sau purge phai 0 KB");
`),
    ref: VAULT,
  },
  {
    prio: "P1",
    title: "thư mục /tmp của máy chủ không còn gói zip qc1000 sót lại từ lần xuất vault trước",
    probe: run(String.raw`
let names = [];
try { names = fs.readdirSync("/tmp"); } catch (e) { names = []; }
const left = names.filter((n) => /^qc1000-.*\.sokinl-project\.zip$/.test(n));
if (left.length) throw new Error("con goi zip qc1000 trong /tmp: " + JSON.stringify(left));
`),
    ref: VAULT,
  },
  {
    prio: "P2",
    title: "createPortableProjectZip tự dọn gói zip trong /tmp sau khi xuất xong",
    probe: run(String.raw`
const { sb, mp } = copyVault();
const ws = path.join(sb, "projects");
const id = "qc1000-zip-tmp";
put(path.join(ws, id, "data", "plan.json"), 1024);
const v = await loadCopy(mp);
const tmpZip = path.join("/tmp", id + ".sokinl-project.zip");
try {
  v.createPortableProjectZip(id, ws);
  if (fs.existsSync(tmpZip)) throw new Error("con goi zip trong /tmp sau khi xuat: " + tmpZip);
} finally { rmrf(tmpZip); }
`),
    ref: VAULT,
  },
];

// ---------------------------------------------------------------- F8. Zero Mac mini: không còn dấu vết qc1000-
const F8 = [
  {
    prio: "P0",
    title: "gốc workspace không còn thư mục project nào mang tiền tố qc1000 sau khi chạy kiểm định",
    probe: run(String.raw`
const left = listDirs(WORKSPACE).filter((n) => n.indexOf("qc1000-") === 0);
if (left.length) throw new Error("con thu muc qc1000- o goc workspace: " + JSON.stringify(left));
`),
    ref: PROJECTS,
  },
  {
    prio: "P0",
    title: "thư mục kits không còn thư mục project nào mang tiền tố qc1000",
    probe: run(String.raw`
const kits = path.join(WORKSPACE, "kits");
const left = listDirs(kits).filter((n) => n.indexOf("qc1000-") === 0);
if (left.length) throw new Error("con thu muc qc1000- trong kits: " + JSON.stringify(left));
`),
    ref: PROJECTS,
  },
  { prio: "P1", title: "GET /api/vault/snapshot 404 trả hint hướng dẫn mở lại project đã lưu trên máy", probe: http("/api/vault/snapshot/qc1000-khong-ton-tai", { status: 404, includes: "mở lại" }, { pick: "hint" }), ref: SERVER },
  { prio: "P1", title: "gói zip ghi kèm sokinl-project-manifest.json trước khi nén để khôi phục được", probe: file(VAULT, String.raw`sokinl-project-manifest\.json`, 2), ref: VAULT },
  {
    prio: "P1",
    title: "POST /api/vault/purge gọi hai lần liên tiếp đều trả 200, giữ tính idempotent qua HTTP",
    probe: compose(
      http("/api/vault/purge/qc1000-goi-hai-lan", { status: 200, equals: true }, { method: "POST", pick: "ok" }),
      http("/api/vault/purge/qc1000-goi-hai-lan", { status: 200, equals: true }, { method: "POST", pick: "ok" }),
    ),
    ref: SERVER,
  },
  {
    prio: "P2",
    title: "purge project qc1000 tự dọn luôn gói zip /tmp của chính project đó",
    probe: run(String.raw`
const { sb, mp } = copyVault();
const ws = path.join(sb, "projects");
const id = "qc1000-purge-zip-tmp";
put(path.join(ws, id, "data", "plan.json"), 1024);
const v = await loadCopy(mp);
const tmpZip = path.join("/tmp", id + ".sokinl-project.zip");
try {
  v.createPortableProjectZip(id, ws);
  v.purgeProjectFromServerDisk(id, ws);
  if (fs.existsSync(tmpZip)) throw new Error("purge khong don goi zip /tmp cua project");
} finally { rmrf(tmpZip); }
`),
    ref: VAULT,
  },
];

export const criteria = [...F1, ...F2, ...F3, ...F4, ...F5, ...F6, ...F7, ...F8];
