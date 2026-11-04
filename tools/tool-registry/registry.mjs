#!/usr/bin/env node
/**
 * tool-registry — port ý tưởng "intent → agent mapping + tool schema" của
 * HKUDS/VideoAgent (environment/config/intents.yml + registry.json + BaseTool
 * Input/OutputSchema), viết lại JS thuần, 0 dependency.
 *
 * Mỗi bước pipeline (tách audio, dò nhịp, chuẩn hoá, ghép, poster...) là MỘT
 * tool có schema + lệnh chạy; router chọn bước từ câu nói tiếng Việt thay vì
 * if/else rải rác.
 *
 *   node registry.mjs validate
 *   node registry.mjs list
 *   node registry.mjs plan "cắt video theo nhịp nhạc, chuẩn hoá âm lượng"
 *   node registry.mjs run beatcut audio=/path/a.mp3 min_cut=1.0
 */

import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");

export function loadRegistry(file = join(HERE, "registry.json")) {
  const reg = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(reg.tools)) throw new Error("registry.json: thiếu mảng tools");
  return reg;
}

export function loadIntents(file = join(HERE, "intents.json")) {
  return JSON.parse(readFileSync(file, "utf8"));
}

const PLACEHOLDER = /\{([a-z0-9_]+)\}/gi;

/** Kiểm tra schema tối thiểu: name/description/run, placeholder có thật trong inputs. */
export function validate(reg) {
  const errors = [];
  const names = new Set();
  for (const t of reg.tools) {
    if (!t.name || typeof t.name !== "string") errors.push("tool thiếu name");
    else if (names.has(t.name)) errors.push(`trùng tên tool: ${t.name}`);
    else names.add(t.name);
    if (!t.description) errors.push(`${t.name}: thiếu description`);
    if (!t.inputs || typeof t.inputs !== "object") errors.push(`${t.name}: thiếu inputs`);
    if (!t.run || !Array.isArray(t.run.cmd) || t.run.cmd.length === 0) {
      errors.push(`${t.name}: thiếu run.cmd`);
      continue;
    }
    for (const arg of t.run.cmd) {
      for (const m of String(arg).matchAll(PLACEHOLDER)) {
        const key = m[1];
        if (!t.inputs || !(key in t.inputs)) {
          errors.push(`${t.name}: placeholder {${key}} không có trong inputs`);
        }
      }
    }
    for (const [key, spec] of Object.entries(t.inputs ?? {})) {
      if (!["string", "number", "boolean"].includes(spec.type)) {
        errors.push(`${t.name}.${key}: type không hợp lệ (${spec.type})`);
      }
    }
  }
  return errors;
}

/** Bỏ dấu tiếng Việt để so khớp câu nói tự nhiên. */
export function deburr(s) {
  return String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

/**
 * Từ câu nói -> danh sách bước. Không gọi LLM: khớp alias, giữ thứ tự registry.
 * Trả { query, intents, steps, missing }.
 */
export function plan(query, { registry = loadRegistry(), intents = loadIntents(), provided = {} } = {}) {
  const q = deburr(query);
  const matched = [];
  for (const it of intents.intents) {
    if (it.aliases.some((a) => q.includes(deburr(a)))) matched.push(it);
  }
  const order = new Map(registry.tools.map((t, i) => [t.name, i]));
  const wanted = new Set();
  for (const it of matched) for (const s of it.steps) wanted.add(s);

  const steps = [];
  const have = new Set(Object.keys(provided));
  for (const name of [...wanted].sort((a, b) => (order.get(a) ?? 99) - (order.get(b) ?? 99))) {
    const tool = registry.tools.find((t) => t.name === name);
    if (!tool) continue;
    const missing = [];
    for (const [key, spec] of Object.entries(tool.inputs ?? {})) {
      if (spec.required && !have.has(key)) missing.push(key);
    }
    steps.push({ tool: name, missing });
    for (const key of Object.keys(tool.outputs ?? {})) have.add(key);
  }
  return {
    query,
    intents: matched.map((m) => m.id),
    steps,
    ready: steps.length > 0 && steps.every((s) => s.missing.length === 0),
    unknown: matched.length === 0,
  };
}

function substitute(cmd, inputs) {
  return cmd.map((arg) =>
    String(arg).replace(PLACEHOLDER, (_, key) => {
      const v = inputs[key];
      return v === undefined ? "" : String(v);
    }),
  );
}

/** Chạy 1 tool: trả { ok, code, stdout, json } — không tin exit code một mình. */
export function runTool(name, rawInputs, { registry = loadRegistry(), cwd = ROOT } = {}) {
  const tool = registry.tools.find((t) => t.name === name);
  if (!tool) return { ok: false, code: 2, stderr: `không có tool ${name}` };
  const inputs = { ...rawInputs };
  for (const [key, spec] of Object.entries(tool.inputs ?? {})) {
    if (inputs[key] === undefined && spec.default !== undefined) inputs[key] = spec.default;
    if (spec.type === "number" && inputs[key] !== undefined) inputs[key] = Number(inputs[key]);
  }
  const missing = Object.entries(tool.inputs ?? {})
    .filter(([k, s]) => s.required && (inputs[k] === undefined || inputs[k] === ""))
    .map(([k]) => k);
  if (missing.length) return { ok: false, code: 2, stderr: `thiếu input: ${missing.join(", ")}` };

  const cmd = substitute(tool.run.cmd, inputs);
  const res = spawnSync(cmd[0], cmd.slice(1), { cwd, encoding: "utf8", timeout: 300_000 });
  let json = null;
  if (tool.run.json) {
    try {
      json = JSON.parse((res.stdout || "").trim());
    } catch {
      json = null;
    }
  }
  return {
    ok: res.status === 0 && (!tool.run.json || json !== null),
    code: res.status ?? 1,
    cmd: cmd.join(" "),
    stdout: (res.stdout || "").slice(0, 20000),
    stderr: (res.stderr || "").slice(0, 4000),
    json,
  };
}

function main(argv) {
  const [cmd, ...rest] = argv;
  const reg = loadRegistry();
  if (!cmd || cmd === "help") {
    console.log("dùng: node registry.mjs validate|list|plan <câu>|run <tool> k=v ...");
    return 0;
  }
  if (cmd === "validate") {
    const errs = validate(reg);
    errs.forEach((e) => console.log("ERR " + e));
    console.log(errs.length ? `\n${errs.length} lỗi` : `OK: ${reg.tools.length} tool hợp lệ`);
    return errs.length ? 1 : 0;
  }
  if (cmd === "list") {
    for (const t of reg.tools) {
      const ins = Object.entries(t.inputs ?? {})
        .map(([k, s]) => (s.required ? k : `${k}=${s.default ?? "?"}`))
        .join(" ");
      console.log(`${t.name.padEnd(14)} ${t.lane.padEnd(6)} ${ins}`);
    }
    return 0;
  }
  if (cmd === "plan") {
    const p = plan(rest.join(" "));
    console.log(JSON.stringify(p, null, 2));
    return p.unknown ? 3 : 0;
  }
  if (cmd === "run") {
    const name = rest[0];
    const inputs = {};
    for (const kv of rest.slice(1)) {
      const i = kv.indexOf("=");
      if (i > 0) inputs[kv.slice(0, i)] = kv.slice(i + 1);
    }
    const r = runTool(name, inputs);
    console.log(JSON.stringify({ ok: r.ok, code: r.code, cmd: r.cmd, json: r.json, stderr: r.stderr }, null, 2));
    return r.ok ? 0 : 1;
  }
  console.log(`lệnh lạ: ${cmd}`);
  return 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exit(main(process.argv.slice(2)));
}
