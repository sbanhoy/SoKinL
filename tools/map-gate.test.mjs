#!/usr/bin/env node
// map-gate.test.mjs — ca kiểm cho tools/map-gate.mjs (spec 2026-11-26 cổng bản đồ, plan Task 1 Step 1).
// Chạy: node --test tools/map-gate.test.mjs
// Mọi repo dùng ở đây là repo git TẠM trong os.tmpdir(); không đụng repo thật.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { classify } from "./map-gate.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MAP_GATE = path.join(HERE, "map-gate.mjs");
const dirs = [];

function tmpdir() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "map-gate-test-"));
  dirs.push(d);
  return d;
}

function git(cwd, args, opts = {}) {
  const r = spawnSync("git", ["-C", cwd, ...args], { encoding: "utf8", ...opts });
  if (r.status !== 0 && !opts.allowFail) {
    throw new Error(`git ${args.join(" ")} lỗi: ${r.stderr || r.stdout}`);
  }
  return r;
}

function write(cwd, rel, body) {
  const p = path.join(cwd, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, body);
}

function commit(cwd, msg, date) {
  git(cwd, ["add", "-A"]);
  const env = date
    ? { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }
    : process.env;
  git(cwd, ["commit", "-qm", msg], { env });
}

function newRepo(files = {}, date = null) {
  const d = tmpdir();
  git(d, ["init", "-q"]);
  git(d, ["config", "user.email", "test@local"]);
  git(d, ["config", "user.name", "test"]);
  for (const [rel, body] of Object.entries(files)) write(d, rel, body);
  if (Object.keys(files).length) commit(d, "init", date);
  return d;
}

function gate(cwd, ...args) {
  return spawnSync(process.execPath, [MAP_GATE, ...args, "--root", cwd], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
}

function json(out) {
  return JSON.parse(out);
}

const NOTE = (capNhat, body = "") =>
  `---\nloai: cong-cu\ncap_nhat: ${capNhat}\nnguon: kiem tay\nchu_so_huu: chi-huy\n---\n# Ghi chú\n${body}\n`;

test("classify lọc đúng hệ thống và map", () => {
  const { system, map } = classify([
    "tools/a.mjs",
    "tools/a.test.mjs",
    "tools/x/fixtures/f.json",
    "tools/night/checks/c.sh",
    "work/b.md",
    "map/n.md",
    "AGENTS.md",
  ]);
  assert.deepEqual(system, ["tools/a.mjs", "AGENTS.md"]);
  assert.deepEqual(map, ["map/n.md"]);
});

test("check thiếu map → exit 1, in tên file", () => {
  const d = newRepo({ "map/cong-cu/foo.md": NOTE("2026-11-01") }, "2026-11-20T10:00:00+07:00");
  write(d, "tools/foo/a.mjs", "// v1\n");
  commit(d, "doi tools");
  const r = gate(d, "check");
  assert.equal(r.status, 1);
  assert.match(r.stdout, /tools\/foo\/a\.mjs/);
});

test("check có map → exit 0", () => {
  const d = newRepo({ "map/cong-cu/foo.md": NOTE("2026-11-01") }, "2026-11-20T10:00:00+07:00");
  write(d, "tools/foo/a.mjs", "// v1\n");
  commit(d, "doi tools");
  write(d, "map/cong-cu/foo.md", NOTE("2026-11-26", "Thêm dòng."));
  commit(d, "doi map");
  const r = gate(d, "check");
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("check file chưa commit → exit 1", () => {
  const d = newRepo({ "map/cong-cu/foo.md": NOTE("2026-11-01") }, "2026-11-20T10:00:00+07:00");
  write(d, "tools/bar.mjs", "// chua add\n");
  const r = gate(d, "check");
  assert.equal(r.status, 1);
  assert.match(r.stdout, /tools\/bar\.mjs/);
});

test("check --since bỏ qua commit cũ, cây sạch → exit 0", () => {
  const d = newRepo({ "tools/old.mjs": "// cu\n" }, "2026-01-01T10:00:00+07:00");
  const r = gate(d, "check", "--since", "2026-06-01T00:00:00Z");
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("check gợi ý ghi chú theo thư mục cha", () => {
  const d = newRepo(
    { "map/cong-cu/foo.md": NOTE("2026-11-01", "Lệnh: `tools/foo/` và `$WS/tools/foo/a.mjs`.") },
    "2026-11-20T10:00:00+07:00",
  );
  write(d, "tools/foo/a.mjs", "// v2\n");
  commit(d, "doi tools");
  const r = gate(d, "check", "--json");
  const j = json(r.stdout);
  assert.equal(j.ok, false);
  assert.ok(j.suggest.includes("map/cong-cu/foo.md"), JSON.stringify(j.suggest));
});

test("porcelain unicode: tên tiếng Việt có khoảng trắng vẫn đúng", () => {
  const d = newRepo({ "map/cong-cu/foo.md": NOTE("2026-11-01") }, "2026-11-20T10:00:00+07:00");
  write(d, "tools/tiếng việt/a.mjs", "// x\n");
  const r = gate(d, "check", "--json");
  const j = json(r.stdout);
  assert.ok(
    j.system.includes("tools/tiếng việt/a.mjs"),
    JSON.stringify(j.system),
  );
});

test("porcelain cũ: file chưa commit sửa trước cửa sổ không tính", () => {
  const d = newRepo({ "map/cong-cu/foo.md": NOTE("2026-11-01") }, "2026-11-20T10:00:00+07:00");
  write(d, "tools/do-cu.mjs", "// do do cua chat khac\n");
  const old = new Date("2026-01-01T00:00:00Z");
  fs.utimesSync(path.join(d, "tools/do-cu.mjs"), old, old);
  write(d, "tools/moi.mjs", "// moi\n");
  const j = json(gate(d, "check", "--json").stdout);
  assert.ok(!j.system.includes("tools/do-cu.mjs"), JSON.stringify(j.system));
  assert.ok(j.system.includes("tools/moi.mjs"), JSON.stringify(j.system));
});

test("porcelain rename: đổi tên trong tools/ vẫn là đổi hệ thống", () => {
  const d = newRepo(
    { "map/cong-cu/foo.md": NOTE("2026-11-01"), "tools/a.mjs": "// a\n" },
    "2026-11-20T10:00:00+07:00",
  );
  git(d, ["mv", "tools/a.mjs", "tools/b.mjs"]);
  const r = gate(d, "check", "--json");
  const j = json(r.stdout);
  assert.equal(j.ok, false);
  assert.ok(j.system.includes("tools/b.mjs"), JSON.stringify(j.system));
});

test("graph-due: log thiếu → due, log mới hơn commit → fresh, commit mới → due", () => {
  const d = newRepo({}, null);
  write(d, "tools/x.mjs", "// x\n");
  commit(d, "x"); // commit "bây giờ"
  const log = path.join(d, "build.log");
  fs.writeFileSync(log, "xong\n");
  const fresh = gate(d, "graph-due", "--log", log);
  assert.equal(fresh.status, 1, fresh.stdout + fresh.stderr);
  assert.match(fresh.stdout, /fresh/);

  const missing = gate(d, "graph-due", "--log", path.join(d, "khong-co.log"));
  assert.equal(missing.status, 0);
  assert.match(missing.stdout, /due/);

  write(d, "tools/x.mjs", "// x2\n");
  const past = new Date(Date.now() - 60_000);
  fs.utimesSync(log, past, past); // log cũ hơn commit mới (tránh trùng giây)
  commit(d, "x2");
  const due = gate(d, "graph-due", "--log", log);
  assert.equal(due.status, 0, due.stdout + due.stderr);
  assert.match(due.stdout, /due/);
});

test("stale: ghi chú cũ hơn commit của đường dẫn được nhắc", () => {
  const d = newRepo(
    {
      "map/x.md": NOTE("2026-11-01", "Nhắc: `$WS/tools/foo/a.mjs`"),
      "tools/foo/a.mjs": "// v1\n",
    },
    "2026-11-20T10:00:00+07:00",
  );
  const r = gate(d, "stale", "--json");
  const rows = json(r.stdout);
  const hit = rows.find((x) => x.note === "map/x.md" && x.path === "tools/foo/a.mjs");
  assert.ok(hit, JSON.stringify(rows));
  assert.equal(hit.date, "2026-11-20");
  assert.ok(hit.cap_nhat === "2026-11-01");
  assert.ok(hit.commit);

  write(d, "map/x.md", NOTE("2026-11-21", "Nhắc: `$WS/tools/foo/a.mjs`"));
  const after = json(gate(d, "stale", "--json").stdout);
  assert.deepEqual(after, []);
});

test("stale lọc: đường dẫn không tồn tại và .agents/state bị bỏ", () => {
  const d = newRepo(
    {
      "map/x.md": NOTE("2026-11-01", "Nhắc: `tools/khong-ton-tai.mjs` và `.agents/state/x.json`"),
      "tools/foo/a.mjs": "// v1\n",
    },
    "2026-11-20T10:00:00+07:00",
  );
  const rows = json(gate(d, "stale", "--json").stdout);
  assert.equal(rows.filter((x) => /khong-ton-tai|\.agents\/state/.test(x.path)).length, 0);
});

test("stale --out: dòng đầu đúng, có bảng, 0 ghi chú khi sạch", () => {
  const d = newRepo(
    {
      "map/x.md": NOTE("2026-11-01", "Nhắc: `$WS/tools/foo/a.mjs`"),
      "tools/foo/a.mjs": "// v1\n",
    },
    "2026-11-20T10:00:00+07:00",
  );
  const out = path.join(d, "tmp", "s.md");
  const r = gate(d, "stale", "--out", out);
  assert.equal(r.status, 0);
  const s = fs.readFileSync(out, "utf8");
  assert.equal(s.split("\n")[0], "# Bản đồ cũ: 1 ghi chú");
  assert.match(s, /map\/x\.md/);
  assert.match(s, /\| ghi chú \|/);

  write(d, "map/x.md", NOTE("2026-12-01", "Nhắc: `$WS/tools/foo/a.mjs`"));
  gate(d, "stale", "--out", out);
  assert.equal(fs.readFileSync(out, "utf8").split("\n")[0], "# Bản đồ cũ: 0 ghi chú");
});

test("stale frontmatter hỏng: thiếu cap_nhat thì bỏ qua, không crash", () => {
  const d = newRepo(
    {
      "map/x.md": "# không frontmatter\nNhắc `tools/foo/a.mjs`\n",
      "map/y.md": "---\nloai: cong-cu\n---\nNhắc `tools/foo/a.mjs`\n",
      "tools/foo/a.mjs": "// v1\n",
    },
    "2026-11-20T10:00:00+07:00",
  );
  const r = gate(d, "stale", "--json");
  assert.equal(r.status, 0);
  assert.deepEqual(json(r.stdout), []);
});

test("không phải git → exit 2; thiếu map/ → check 0, stale []", () => {
  const empty = tmpdir();
  assert.equal(gate(empty, "check").status, 2);

  const d = newRepo({}, null);
  write(d, "tools/a.mjs", "// a\n");
  commit(d, "co tools");
  const c = gate(d, "check");
  assert.equal(c.status, 0, c.stdout + c.stderr);
  const s = gate(d, "stale", "--json");
  assert.equal(s.status, 0);
  assert.deepEqual(json(s.stdout), []);
});

test.after(() => {
  for (const d of dirs) {
    try {
      fs.rmSync(d, { recursive: true, force: true });
    } catch {
      /* bỏ qua */
    }
  }
});
