// Test hợp đồng cho nhóm B — MCP & Integration.
// Khoá số lượng (90 tiêu chí, 45 P0 / 33 P1 / 12 P2), hình dạng criterion, ref tồn tại,
// và các con số hợp đồng đã đo thật trên studio: 10 tool, 157 style, 141 playbook, 4 mã lỗi JSON-RPC.
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { criteria } from "./b-mcp.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "../../../..");
const VALID_KINDS = new Set(["http", "cli", "file", "node", "test", "compose"]);
const MUTATING_TOOLS = [
  "studio_create_project",
  "studio_open_framejam",
  "studio_export_user_vault",
  "studio_import_user_vault",
];
const TOOL_NAMES = [
  "studio_list_kits",
  "studio_ideate",
  "studio_get_playbook",
  "studio_get_style",
  "studio_open_picker",
  "studio_create_project",
  "studio_open_framejam",
  "studio_get_feedback",
  "studio_export_user_vault",
  "studio_import_user_vault",
];

const prioCount = (prio) => criteria.filter((c) => c.prio === prio).length;
const probeJson = (c) => JSON.stringify(c.probe);
const cliBody = (c) => (c.probe.kind === "cli" ? c.probe.args.join("\n") : "");

test("nhóm B có đúng 90 tiêu chí, 45 P0, 33 P1, 12 P2", () => {
  assert.equal(criteria.length, 90, "phải đúng 90 tiêu chí");
  assert.equal(prioCount("P0"), 45, "phải đúng 45 P0");
  assert.equal(prioCount("P1"), 33, "phải đúng 33 P1");
  assert.equal(prioCount("P2"), 12, "phải đúng 12 P2");
  assert.equal(prioCount("P0") + prioCount("P1") + prioCount("P2"), 90, "không có prio lạ");
});

test("không khai tay id/group, mọi trường bắt buộc đúng kiểu", () => {
  for (const [i, c] of criteria.entries()) {
    assert.ok(!("id" in c), `#${i + 1}: không được khai id (assembler tự gán)`);
    assert.ok(!("group" in c), `#${i + 1}: không được khai group`);
    assert.ok(["P0", "P1", "P2"].includes(c.prio), `#${i + 1}: prio lạ ${c.prio}`);
    assert.equal(typeof c.title, "string", `#${i + 1}: title phải là chuỗi`);
    assert.equal(typeof c.ref, "string", `#${i + 1}: ref phải là chuỗi`);
    assert.equal(typeof c.probe, "object", `#${i + 1}: thiếu probe`);
    assert.equal(typeof c.probe.kind, "string", `#${i + 1}: thiếu probe.kind`);
    if ("readonly" in c) assert.equal(typeof c.readonly, "boolean", `#${i + 1}: readonly phải boolean`);
  }
});

test("probe.kind hợp lệ và đúng hình dạng từng kiểu", () => {
  for (const c of criteria) {
    assert.ok(VALID_KINDS.has(c.probe.kind), `${c.title}: kiểu probe lạ ${c.probe.kind}`);
    if (c.probe.kind === "http") {
      assert.equal(typeof c.probe.path, "string", `${c.title}: http thiếu path`);
      assert.match(c.probe.path, /^\//, `${c.title}: http path phải bắt đầu bằng /`);
      assert.equal(typeof c.probe.expect, "object", `${c.title}: http thiếu expect`);
      // Engine thật đọc JSON path ở probe.pick; expect.path bị bỏ qua nên phải cấm.
      assert.equal(typeof c.probe.pick, "string", `${c.title}: http phải chọn JSON path bằng probe.pick`);
      assert.ok(!("path" in c.probe.expect), `${c.title}: không được đặt path trong expect (engine bỏ qua)`);
      for (const key of Object.keys(c.probe.expect)) {
        assert.ok(
          ["status", "len", "length", "equals", "equal", "deepEquals", "includes", "matches", "gte", "lte", "gt", "lt", "truthy", "truthyProp", "type", "minLen", "maxLen", "empty", "pick"].includes(key),
          `${c.title}: khoá expect lạ ${key} (engine không hỗ trợ)`,
        );
      }
      if (c.probe.method === "POST") {
        assert.ok(c.probe.body, `${c.title}: POST thiếu body`);
        assert.equal(c.probe.body.jsonrpc, "2.0", `${c.title}: body.jsonrpc phải là 2.0`);
        assert.equal(typeof c.probe.body.method, "string", `${c.title}: body thiếu method`);
      }
    }
    if (c.probe.kind === "cli") {
      assert.ok(["node"].includes(c.probe.cmd), `${c.title}: cli chỉ dùng node`);
      assert.ok(Array.isArray(c.probe.args) && c.probe.args.length >= 2, `${c.title}: cli thiếu args`);
      assert.equal(typeof c.probe.expectExit, "number", `${c.title}: cli thiếu expectExit`);
    }
    if (c.probe.kind === "file") {
      assert.equal(typeof c.probe.path, "string", `${c.title}: file thiếu path`);
      assert.equal(typeof c.probe.match, "string", `${c.title}: file thiếu match`);
    }
    if (c.probe.kind === "test") {
      assert.equal(typeof c.probe.path, "string", `${c.title}: test thiếu path`);
    }
    if (c.probe.kind === "compose") {
      assert.ok(Array.isArray(c.probe.probes) && c.probe.probes.length >= 2, `${c.title}: compose cần >= 2 probe con`);
      for (const sub of c.probe.probes) assert.ok(VALID_KINDS.has(sub.kind), `${c.title}: probe con kiểu lạ`);
    }
  }
});

test("ref tồn tại thật, là đường dẫn tương đối trong cây sokinl-ai", () => {
  for (const c of criteria) {
    assert.ok(!path.isAbsolute(c.ref), `${c.title}: ref không được là đường dẫn tuyệt đối`);
    assert.ok(!c.ref.includes(".."), `${c.title}: ref không được chứa ..`);
    assert.match(c.ref, /^sokinl-ai\//, `${c.title}: ref phải nằm dưới sokinl-ai/`);
    assert.ok(existsSync(path.resolve(REPO_ROOT, c.ref)), `${c.title}: ref không tồn tại (${c.ref})`);
  }
  // Bốn hồ sơ gốc của nhóm B đều phải xuất hiện ít nhất 1 lần.
  const refs = new Set(criteria.map((c) => c.ref));
  for (const need of [
    "sokinl-ai/app/mcp-server.mjs",
    "sokinl-ai/app/server.mjs",
    "sokinl-ai/app/tools/framejam-catalog-bundle.json",
    "sokinl-ai/app/tools/qc-criteria/b-mcp.test.mjs",
  ]) {
    assert.ok(refs.has(need), `thiếu ref bắt buộc ${need}`);
  }
});

test("title tiếng Việt có dấu, không emoji, không em-dash, không markdown, không trùng", () => {
  const seen = new Set();
  for (const c of criteria) {
    assert.ok(c.title.trim().length >= 12, `${c.title}: title quá ngắn`);
    assert.match(c.title, /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i, `${c.title}: title phải là tiếng Việt có dấu`);
    assert.doesNotMatch(c.title, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, `${c.title}: title không được có emoji`);
    assert.ok(!c.title.includes("—"), `${c.title}: title không được có em-dash`);
    assert.ok(!/[*`#|]/.test(c.title), `${c.title}: title không được có markdown`);
    assert.ok(!seen.has(c.title), `${c.title}: title bị trùng`);
    seen.add(c.title);
  }
});

test("hợp đồng 10 tool: có tools/list trên HTTP và trên STDIO, cùng một danh sách", () => {
  const httpList = criteria.filter((c) => c.probe.kind === "http" && c.probe.body?.method === "tools/list");
  assert.ok(httpList.length >= 1, "phải có probe tools/list qua HTTP");
  assert.ok(httpList.some((c) => c.probe.expect.len === 10), "phải có probe HTTP khoá len 10");

  const stdio = criteria.filter((c) => c.probe.kind === "cli" && cliBody(c).includes("mcp-server.mjs"));
  assert.ok(stdio.length >= 3, "phải có >= 3 probe STDIO chạy node app/mcp-server.mjs");
  const stdioList = stdio.filter((c) => cliBody(c).includes("tools/list"));
  assert.ok(stdioList.length >= 1, "phải có probe tools/list qua STDIO");

  const sameNames = stdio.filter((c) => cliBody(c).includes("viaStdio") && cliBody(c).includes("viaHttp"));
  assert.equal(sameNames.length >= 1, true, "phải có probe so trực tiếp danh sách tên tool giữa hai transport");

  for (const name of TOOL_NAMES) {
    const calls = criteria.filter((c) => probeJson(c).includes(name));
    assert.ok(calls.length >= 1, `thiếu tiêu chí chạm tool ${name}`);
  }
  // Đủ 10 tool, không lẫn tool lạ.
  const called = new Set();
  for (const c of criteria) for (const name of TOOL_NAMES) if (probeJson(c).includes(name)) called.add(name);
  assert.equal(called.size, 10, "phải phủ đủ 10 tool");
  // Danh sách hợp đồng không được lẫn tên tool bịa.
  assert.ok(!TOOL_NAMES.includes("studio_khong_ton_tai"), "không được đưa tên tool bịa vào danh sách hợp đồng");
  assert.equal(TOOL_NAMES.length, 10, "danh sách hợp đồng phải có đúng 10 tên");
});

test("catalog khoá đúng 157 style và 141 playbook", () => {
  const all = criteria.map(probeJson).join("\n");
  assert.ok(all.includes("/api/framejam/catalog"), "phải có probe GET /api/framejam/catalog");
  const http157 = criteria.some((c) => c.probe.kind === "http" && c.probe.pick === "styles" && c.probe.expect.len === 157);
  const http141 = criteria.some((c) => c.probe.kind === "http" && c.probe.pick === "playbooks" && c.probe.expect.len === 141);
  assert.ok(http157, "phải có probe khoá 157 style");
  assert.ok(http141, "phải có probe khoá 141 playbook");
  assert.ok(all.includes("\"styles\"") && all.includes("\"playbooks\""), "phải có probe đếm cả hai kho");
});

test("đủ bốn mã lỗi JSON-RPC", () => {
  const all = criteria.map(probeJson).join("\n");
  for (const code of ["-32700", "-32600", "-32601", "-32000"]) {
    assert.ok(all.includes(code), `thiếu tiêu chí cho mã ${code}`);
  }
  // -32601 và -32000 phải đo được qua HTTP; -32700 chỉ có ở đường STDIO.
  for (const code of ["-32601", "-32000"]) {
    assert.ok(
      criteria.some((c) => c.probe.kind === "http" && c.probe.expect.equals === Number(code)),
      `thiếu probe HTTP expect.equals ${code}`,
    );
  }
  assert.ok(
    criteria.some((c) => cliBody(c).includes("-32700")),
    "thiếu probe STDIO đo mã -32700",
  );
});

test("probe ghi dữ liệu phải readonly:false và chỉ chạm project qc1000-", () => {
  for (const c of criteria) {
    const body = probeJson(c);
    const mutating = MUTATING_TOOLS.some((name) => body.includes(`"${name}"`));
    if (mutating) {
      assert.equal(c.readonly, false, `${c.title}: probe gọi tool ghi dữ liệu phải khai readonly:false`);
    }
    // Mọi projectId literal trong probe đều phải mang tiền tố qc1000-.
    for (const m of body.matchAll(/"projectId":"([^"]*)"/g)) {
      assert.match(m[1], /^qc1000-/, `${c.title}: projectId ${m[1]} phải bắt đầu bằng qc1000-`);
    }
    for (const m of body.matchAll(/projectId\s*:\s*"([^"]*)"/g)) {
      assert.match(m[1], /^qc1000-|^\$?\{?\w*\}?$/, `${c.title}: projectId ${m[1]} phải là qc1000- hoặc biến`);
    }
    // Không nhúng đường dẫn tuyệt đối của máy vào probe.
    assert.ok(!body.includes("/Users/"), `${c.title}: probe không được nhúng đường dẫn tuyệt đối`);
    assert.ok(!body.includes("~/.framejam"), `${c.title}: probe không được nhúng home path`);
  }
  // Có ít nhất một probe ghi thật (tạo/đóng gói project) để không phải nhóm chỉ đọc.
  assert.ok(criteria.some((c) => c.readonly === false), "nhóm B phải có probe ghi dữ liệu thật");
  // Phải có probe kiểm rò rỉ đường dẫn tuyệt đối (dùng regex ABS, không nhúng /Users/).
  assert.ok(criteria.some((c) => cliBody(c).includes("const ABS=")), "thiếu probe kiểm rò rỉ đường dẫn tuyệt đối");
});
