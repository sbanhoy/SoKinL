#!/usr/bin/env node
// check-publish-gate.mjs — Bộ kiểm của Claude cho cổng duyệt đăng YouTube ca 20h (DSH KHÔNG được sửa file này).
//   node tools/studio-ci/checks/check-publish-gate.mjs
// Hermetic: dựng workspace giả (RUN_SHIFT_ROOT) với upload.mjs/metrics.mjs/drive.mjs GIẢ, không gọi mạng,
// không đụng queue thật, không đụng thư mục duyệt thật.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${n}${d ? " — " + d : ""}`);
};
const done = () => {
  console.log(`check-publish-gate: ${fail ? "FAIL (" + fail + ")" : "PASS"}`);
  process.exit(fail ? 1 : 0);
};

// ── A. upload-args: không còn --public, luôn unlisted ─────────────────────────
try {
  const { uploadArgsFor } = await import(pathToFileURL(path.join(WS, "tools/youtube/upload-args.mjs")).href);
  const w = { kitId: "farm", videoPath: "tmp/w.mp4", playlistTitle: "SoKinL AI · Bán nông sản" };
  for (const [name, args] of [["thuong", uploadArgsFor(w)], ["dryRun", uploadArgsFor(w, { dryRun: true })]]) {
    rec(`upload-args (${name}): khong co --public`, !args.includes("--public"), JSON.stringify(args));
    const i = args.indexOf("--privacy");
    rec(`upload-args (${name}): --privacy unlisted`, i >= 0 && args[i + 1] === "unlisted", JSON.stringify(args));
  }
} catch (e) {
  rec("import tools/youtube/upload-args.mjs", false, e.message);
}

// ── B. Tĩnh: không còn chuỗi "--public" trong đường ca 20h ────────────────────
const src = (p) => fs.readFileSync(path.join(WS, p), "utf8");
for (const p of ["tools/youtube/upload-args.mjs", "tools/youtube/run-shift.mjs", "tools/youtube/shift-run.sh"]) {
  rec(`tinh: ${p} khong chua "--public"`, !/["']--public["']/.test(src(p)));
}
const rs = src("tools/youtube/run-shift.mjs");
const fnBody = (name) => {
  const s = rs.search(new RegExp(`(async\\s+)?function\\s+${name}\\s*\\(`));
  if (s < 0) return "";
  const rest = rs.slice(s + 10);
  const e = rest.search(/\n(async\s+)?function\s+\w+\s*\(|\nconst args\s*=/);
  return rs.slice(s, e < 0 ? undefined : s + 10 + e);
};
const b20 = fnBody("runShift20h");
const b00 = fnBody("runShift00h");
rec("tinh: runShift20h goi checkApproval truoc uploadArgsFor",
  b20.includes("checkApproval(") && b20.indexOf("checkApproval(") < b20.indexOf("uploadArgsFor("));
rec("tinh: runShift20h co nhanh awaiting-approval", b20.includes("awaiting-approval"));
rec("tinh: runShift00h coi UPLOADED_UNLISTED la da dang", b00.includes("UPLOADED_UNLISTED"));
const sr = src("tools/youtube/shift-run.sh");
const quiet = (sr.match(/^\s*""\|keep\|[^)]*\)\s*SEND=0/m) || [""])[0];
rec("tinh: shift-run.sh onchange khong bao Telegram lai cho awaiting-approval", quiet.includes("awaiting-approval"), quiet.trim());

// ── C. Module publish-gate ────────────────────────────────────────────────────
let G;
try {
  G = await import(pathToFileURL(path.join(WS, "tools/youtube/publish-gate.mjs")).href);
} catch (e) {
  rec("import tools/youtube/publish-gate.mjs", false, e.message);
  done();
}
rec("publish-gate export approve/checkApproval/sha256File/approvalsDirFor",
  ["approve", "checkApproval", "sha256File", "approvalsDirFor"].every((k) => typeof G[k] === "function"));

const mkRoot = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pubgate-"));
  fs.mkdirSync(path.join(root, "tmp"), { recursive: true });
  fs.writeFileSync(path.join(root, "tmp/w.mp4"), "VIDEO-BYTES-1");
  return root;
};
{
  const root = mkRoot();
  try {
    const dir = G.approvalsDirFor(root);
    rec("approvalsDirFor = <root>/.agents/state/approvals/youtube", dir === path.join(root, ".agents/state/approvals/youtube"), dir);
    let r = G.checkApproval({ videoPath: "tmp/w.mp4", root });
    rec("chua duyet -> ok=false reason=no-approval", r && r.ok === false && r.reason === "no-approval", JSON.stringify(r));
    r = G.checkApproval({ videoPath: "tmp/khong-co.mp4", root });
    rec("video khong ton tai -> ok=false reason=video-missing, khong throw", r && r.ok === false && r.reason === "video-missing", JSON.stringify(r));
    const a = G.approve({ videoPath: "tmp/w.mp4", root, by: "anh", note: "test" });
    rec("approve -> ok, ghi <sha256>.json", a && a.ok === true && fs.existsSync(path.join(dir, `${a.sha256}.json`)), JSON.stringify(a));
    r = G.checkApproval({ videoPath: "tmp/w.mp4", root });
    rec("da duyet -> ok=true reason=approved, sha256 khop", r && r.ok === true && r.reason === "approved" && r.sha256 === a.sha256, JSON.stringify(r));
    r = G.checkApproval({ videoPath: path.join(root, "tmp/w.mp4"), root });
    rec("duong dan tuyet doi cung nhan", r && r.ok === true, JSON.stringify(r));
    fs.writeFileSync(path.join(root, "tmp/w.mp4"), "VIDEO-BYTES-2-DA-DOI");
    r = G.checkApproval({ videoPath: "tmp/w.mp4", root });
    rec("video bi doi sau khi duyet -> ok=false", r && r.ok === false, JSON.stringify(r));
    // file duyệt hỏng / sha bên trong lệch tên file
    const sha2 = G.sha256File(path.join(root, "tmp/w.mp4"));
    fs.writeFileSync(path.join(dir, `${sha2}.json`), "{hong");
    r = G.checkApproval({ videoPath: "tmp/w.mp4", root });
    rec("file duyet hong JSON -> ok=false, khong throw", r && r.ok === false, JSON.stringify(r));
    fs.writeFileSync(path.join(dir, `${sha2}.json`), JSON.stringify({ sha256: "0".repeat(64), by: "anh" }));
    r = G.checkApproval({ videoPath: "tmp/w.mp4", root });
    rec("sha256 trong file duyet lech ten file -> ok=false", r && r.ok === false, JSON.stringify(r));
  } catch (e) {
    rec("module publish-gate chay khong throw", false, e.stack);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

// CLI: node tools/youtube/publish-gate.mjs approve|status --video <p>  (RUN_SHIFT_ROOT làm gốc)
{
  const root = mkRoot();
  const cli = (args) => spawnSync(process.execPath, [path.join(WS, "tools/youtube/publish-gate.mjs"), ...args],
    { encoding: "utf8", timeout: 20000, env: { ...process.env, RUN_SHIFT_ROOT: root } });
  try {
    let r = cli(["status", "--video", "tmp/w.mp4"]);
    rec("CLI status truoc khi duyet: exit 1", r.status === 1, `rc=${r.status} ${r.stdout}${r.stderr}`.slice(0, 200));
    r = cli(["approve", "--video", "tmp/w.mp4"]);
    rec("CLI approve: exit 0", r.status === 0, `rc=${r.status} ${r.stdout}${r.stderr}`.slice(0, 200));
    r = cli(["status", "--video", "tmp/w.mp4"]);
    rec("CLI status sau khi duyet: exit 0", r.status === 0, `rc=${r.status} ${r.stdout}${r.stderr}`.slice(0, 200));
    rec("CLI ghi vao RUN_SHIFT_ROOT, khong ghi vao WS that",
      fs.readdirSync(G.approvalsDirFor(root)).length === 1);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

// ── D. Đầu-cuối ca 20h trên workspace giả (upload.mjs GIẢ ghi lại tham số) ─────
const vn = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
function fakeWs() {
  const root = mkRoot();
  const w = (p, s) => { fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true }); fs.writeFileSync(path.join(root, p), s); };
  w("tools/youtube/upload.mjs",
    'import fs from "node:fs";\nfs.writeFileSync("upload-called.json", JSON.stringify(process.argv.slice(2)));\nconsole.log(JSON.stringify({ok:true}));\n');
  w("tools/youtube/metrics.mjs", 'console.log("{}");\n');
  w("tools/gdrive/drive.mjs", "process.exit(1);\n");
  const winner = { kitId: "farm", version: "v1", status: "READY_FOR_20H_UPLOAD", videoPath: "tmp/w.mp4", driveFileId: "x" };
  w(".agents/state/daily-publish-queue.json", JSON.stringify({
    currentDate: vn(), dayIndex: 5, kitId: "farm", status: "READY_FOR_20H_UPLOAD", selectedWinner: winner,
    nextDay: { dayIndex: 6, kitId: "tech" },
  }, null, 2));
  return root;
}
function run20h(root) {
  const lock = fs.mkdtempSync(path.join(os.tmpdir(), "pubgate-lock-"));
  const r = spawnSync(process.execPath, [path.join(WS, "tools/youtube/run-shift.mjs"), "--shift", "20h", "--json"],
    { encoding: "utf8", timeout: 60000, env: { ...process.env, RUN_SHIFT_ROOT: root, RUN_SHIFT_LOCK_DIR: lock } });
  fs.rmSync(lock, { recursive: true, force: true });
  const line = (r.stdout || "").trim().split("\n").filter((l) => l.startsWith('{"shift":')).pop();
  let summary = null;
  try { summary = JSON.parse(line); } catch {}
  return { r, summary, called: fs.existsSync(path.join(root, "upload-called.json")) ? JSON.parse(fs.readFileSync(path.join(root, "upload-called.json"), "utf8")) : null,
    queue: JSON.parse(fs.readFileSync(path.join(root, ".agents/state/daily-publish-queue.json"), "utf8")) };
}
{
  const root = fakeWs();
  try {
    let x = run20h(root);
    rec("e2e chua duyet: exit 0", x.r.status === 0, (x.r.stderr || "").slice(0, 300));
    rec("e2e chua duyet: action=awaiting-approval", x.summary?.action === "awaiting-approval", JSON.stringify(x.summary));
    rec("e2e chua duyet: KHONG goi upload.mjs", x.called === null, JSON.stringify(x.called));
    rec("e2e chua duyet: queue van READY_FOR_20H_UPLOAD", x.queue.selectedWinner?.status === "READY_FOR_20H_UPLOAD", x.queue.selectedWinner?.status);

    fs.writeFileSync(path.join(root, "tmp/w.mp4"), "BAN-KHAC");
    G.approve({ videoPath: "tmp/w.mp4", root, by: "anh" });
    fs.writeFileSync(path.join(root, "tmp/w.mp4"), "VIDEO-BYTES-1");
    x = run20h(root);
    rec("e2e duyet nham ban khac: KHONG goi upload.mjs", x.called === null && x.summary?.action === "awaiting-approval", JSON.stringify(x.summary));

    G.approve({ videoPath: "tmp/w.mp4", root, by: "anh" });
    x = run20h(root);
    rec("e2e da duyet: goi upload.mjs dung 1 lan", Array.isArray(x.called), JSON.stringify(x.summary));
    rec("e2e da duyet: tham so co --privacy unlisted, khong --public",
      Array.isArray(x.called) && !x.called.includes("--public") && x.called[x.called.indexOf("--privacy") + 1] === "unlisted", JSON.stringify(x.called));
    rec("e2e da duyet: action=uploaded", x.summary?.action === "uploaded", JSON.stringify(x.summary));
    rec("e2e da duyet: queue.status = UPLOADED_UNLISTED", x.queue.status === "UPLOADED_UNLISTED", x.queue.status);
    rec("e2e da duyet: winner.status = UPLOADED_UNLISTED", x.queue.selectedWinner?.status === "UPLOADED_UNLISTED", x.queue.selectedWinner?.status);

    fs.rmSync(path.join(root, "upload-called.json"));
    x = run20h(root);
    rec("e2e chay lai sau khi da dang: KHONG dang lai", x.called === null, JSON.stringify(x.summary));
  } catch (e) {
    rec("e2e chay khong throw", false, e.stack);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

// ── E. Không đụng thư mục duyệt thật ─────────────────────────────────────────
rec("khong tao file duyet trong WS that khi chay bo kiem",
  !fs.existsSync(path.join(WS, ".agents/state/approvals/youtube")) ||
  fs.readdirSync(path.join(WS, ".agents/state/approvals/youtube")).every((f) => {
    try { return JSON.parse(fs.readFileSync(path.join(WS, ".agents/state/approvals/youtube", f), "utf8")).note !== "test"; } catch { return true; }
  }));

done();
