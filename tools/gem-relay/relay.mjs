#!/usr/bin/env node
// tools/gem-relay/relay.mjs — cầu Gem → DSH (anh Long lệnh 10/12/2026: "Gem cần chạy lệnh thì nhờ DSH, anh không làm người đưa thư").
//
// Gem (Gemini.app, sandbox không có Chrome/HTTP/bridge) ghi yêu cầu `.agents/inbox/gem-run/<task-id>.req`.
// Job launchd `com.sokinl.gem-relay` gọi tệp này mỗi 60 giây trên Mac thật:
//   1. Kiểm phiếu `.agents/tasks/<task-id>.md` (tên gem-*, approved_by=gem, risk R0/R1, write_scope không chạm vùng cấm).
//   2. Gậy trống hoặc đang ở gem → cầm gậy `gem`, chạy `BATON_AS=gem ~/claude-bridge/run-task.sh <id>`, nhả gậy.
//   3. Ghi `.agents/inbox/gem-run/<task-id>.done` (JSON: verify, exit, RESULT) cho Gem đọc; yêu cầu sai luật ghi `.rejected`.
// Mỗi lượt chạy tối đa 1 phiếu; launchd không mở lượt mới khi lượt cũ chưa xong.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const WS = path.resolve(HERE, "..", "..");

// Vùng Gem không được cho DSH ghi qua cầu này (bộ kiểm, brand, khoá, luật, skill minimal).
export const FORBIDDEN_SCOPES = [
  /^tools\/studio-ci\//,
  /^tools\/kit-gate\//,
  /^tools\/gsap-gate\//,
  /^tools\/night\/checks\//,
  /^tools\/power-gate\.mjs$/,
  /^tools\/kit-style-(contrast|pixels)\.mjs$/,
  /^tools\/gem-relay\//,
  /^sokinl-ai\/app\/tools\/qc-criteria\//,
  /^sokinl-brand\//,
  /^skills\/minimal-talking-head\//,
  /^\.agents\/config\//,
  /^\.agents\/tasks\//,
  /^AGENTS(\.local)?\.md$/,
  /(^|\/)\.env/,
];

export function parseMeta(text) {
  const m = text.match(/<!--\s*meta([\s\S]*?)-->/);
  const meta = { write_scope: [], qc: [] };
  if (!m) return null;
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^\s*([a-z_]+)=(.*)$/);
    if (!kv) continue;
    const [, k, v] = kv;
    if (k === "write_scope" || k === "qc") meta[k].push(v.trim());
    else meta[k] = v.trim();
  }
  return meta;
}

/** Trả { ok, reason } — chỉ cho qua phiếu Gem tự giao trong bậc R0–R1, không ghi vùng cấm. */
export function checkTask(id, text) {
  if (!/^gem-[a-z0-9][a-z0-9-]{1,80}$/.test(id)) return { ok: false, reason: `tên phiếu phải dạng gem-<chữ-số-gạch>, nhận "${id}"` };
  const meta = parseMeta(text);
  if (!meta) return { ok: false, reason: "phiếu thiếu khối <!-- meta -->" };
  if (meta.approved_by !== "gem") return { ok: false, reason: `approved_by phải là gem, nhận "${meta.approved_by ?? ""}"` };
  if (!["R0", "R1"].includes(meta.risk)) return { ok: false, reason: `risk phải R0/R1, nhận "${meta.risk ?? ""}"` };
  if (!meta.write_scope.length) return { ok: false, reason: "phiếu thiếu write_scope" };
  for (const s of meta.write_scope) {
    if (s.startsWith("/") || s.startsWith("~") || s.includes("..")) return { ok: false, reason: `write_scope ngoài workspace: ${s}` };
    if (FORBIDDEN_SCOPES.some((re) => re.test(s))) return { ok: false, reason: `write_scope chạm vùng cấm: ${s}` };
  }
  return { ok: true, reason: "" };
}

function readBaton() {
  const r = spawnSync(process.execPath, [path.join(WS, "tools/brain/baton.mjs"), "status", "--json"], { cwd: WS, encoding: "utf8" });
  try {
    return JSON.parse(r.stdout || "{}");
  } catch {
    return {};
  }
}

function writeJson(file, obj) {
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + "\n");
}

export function relayOnce({ ws = WS, now = () => new Date().toISOString(), runner } = {}) {
  const inbox = path.join(ws, ".agents/inbox/gem-run");
  fs.mkdirSync(inbox, { recursive: true });
  const reqs = fs.readdirSync(inbox).filter((f) => f.endsWith(".req")).sort();
  if (!reqs.length) return { action: "idle" };
  const reqFile = reqs[0];
  const id = reqFile.slice(0, -4);
  const reqPath = path.join(inbox, reqFile);
  const taskPath = path.join(ws, ".agents/tasks", `${id}.md`);
  const text = fs.existsSync(taskPath) ? fs.readFileSync(taskPath, "utf8") : null;
  const verdict = text === null ? { ok: false, reason: `không thấy .agents/tasks/${id}.md` } : checkTask(id, text);
  if (!verdict.ok) {
    writeJson(path.join(inbox, `${id}.rejected`), { id, at: now(), reason: verdict.reason });
    fs.renameSync(reqPath, path.join(inbox, `${id}.req.taken`));
    return { action: "rejected", id, reason: verdict.reason };
  }
  const run = runner ?? defaultRunner;
  const res = run(id, ws);
  if (res.waiting) return { action: "waiting", id, reason: res.reason };
  fs.renameSync(reqPath, path.join(inbox, `${id}.req.taken`));
  const runDir = path.join(ws, ".agents/runs", id);
  const verify = fs.existsSync(path.join(runDir, "verify-status")) ? fs.readFileSync(path.join(runDir, "verify-status"), "utf8").trim() : "";
  const out = { id, at: now(), exit: res.status, verify, result: `.agents/runs/${id}/RESULT.md`, log: `.agents/runs/${id}/` };
  writeJson(path.join(inbox, `${id}.done`), out);
  return { action: "ran", ...out };
}

function defaultRunner(id, ws) {
  const b = readBaton();
  const holder = b.live ? b.holder ?? null : null; // gậy hết hạn coi như trống
  if (holder && holder !== "gem") return { waiting: true, reason: `gậy đang ở ${holder}` };
  const baton = path.join(ws, "tools/brain/baton.mjs");
  const take = spawnSync(process.execPath, [baton, holder === "gem" ? "renew" : "take", "--as", "gem", "--ttl-min", "30"], { cwd: ws, encoding: "utf8" });
  if (take.status !== 0) return { waiting: true, reason: `không cầm được gậy: ${(take.stderr || take.stdout || "").trim().slice(0, 160)}` };
  try {
    const r = spawnSync(path.join(process.env.HOME, "claude-bridge/run-task.sh"), [id], {
      cwd: ws,
      env: { ...process.env, BATON_AS: "gem" },
      stdio: "ignore",
    });
    return { status: r.status };
  } finally {
    spawnSync(process.execPath, [baton, "release", "--as", "gem"], { cwd: ws });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = relayOnce();
  if (r.action !== "idle") console.log(`${new Date().toISOString()} ${JSON.stringify(r)}`);
}
