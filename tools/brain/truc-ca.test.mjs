// truc-ca.test.mjs — test tools/brain/truc-ca.mjs (máy sinh task DSH trực ca, shadow).
// Mọi test chạy trên root tạm; KHÔNG ghi .agents/tasks của repo thật, không gọi mạng/LLM.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MJS = path.join(HERE, "truc-ca.mjs");
const WS = path.resolve(HERE, "..", "..");
const SO = ".agents/state/truc-ca.jsonl";

function mkroot() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "truc-ca-t-"));
  const root = path.join(base, "ws");
  fs.mkdirSync(path.join(root, ".agents/tasks"), { recursive: true });
  fs.mkdirSync(path.join(root, ".agents/state"), { recursive: true });
  fs.mkdirSync(path.join(root, "map/kenh"), { recursive: true });
  fs.copyFileSync(path.join(WS, "map/kenh/lo-trinh.md"), path.join(root, "map/kenh/lo-trinh.md"));
  return root;
}

function run(root, args, env = {}) {
  const r = spawnSync(process.execPath, [MJS, ...args, "--root", root], {
    encoding: "utf8",
    env: { ...process.env, TZ: "Asia/Ho_Chi_Minh", ...env },
  });
  const out = (r.stdout || "").trim().split("\n").filter(Boolean);
  let json = null;
  try {
    json = JSON.parse(out.at(-1));
  } catch {
    /* để null, test tự thấy */
  }
  return { code: r.status, out, json, stderr: r.stderr };
}

function tasks(root) {
  try {
    return fs.readdirSync(path.join(root, ".agents/tasks")).filter((f) => f.startsWith("truc-ca-")).sort();
  } catch {
    return [];
  }
}

function soDong(root) {
  try {
    return fs.readFileSync(path.join(root, SO), "utf8").trim().split("\n").filter(Boolean).length;
  } catch {
    return 0;
  }
}

test("tạo ca đầu: đúng id, đúng file, task qua bộ kiểm đầu ra", () => {
  const root = mkroot();
  const r = run(root, ["tao", "--shadow", "--now", "2026-11-27T10:00:00+07:00"]);
  const id = "truc-ca-20261127-1000";
  assert.equal(r.code, 0);
  assert.deepEqual(r.json, { ok: true, id, task: `.agents/tasks/${id}.md`, shadow: true });
  assert.equal(r.out.length, 1, "stdout chỉ một dòng");
  assert.deepEqual(tasks(root), [`${id}.md`]);

  const text = fs.readFileSync(path.join(root, ".agents/tasks", `${id}.md`), "utf8");
  assert.ok(text.startsWith(`# Task: DSH trực ca (shadow) ${id}\n`));
  for (const l of [
    "risk=R1",
    "approved_by=tick",
    "muc_tieu_cha=M-NEN",
    `write_scope=.agents/night-queue-shadow/${id}/**`,
    `write_scope=.agents/decisions/shadow-truc-ca/${id}/**`,
    `write_scope=.agents/runs/${id}/**`,
  ]) {
    assert.ok(text.split("\n").includes(l), `meta thiếu: ${l}`);
  }
  assert.ok(text.includes("approved_at=2026-11-27T03:00:00.000Z"));
  assert.ok(text.includes(".agents/roles/truc-ca/CARD.md"));
  assert.ok(text.includes("Hôm nay không có kế hoạch ngày"), "không có kế hoạch ngày");
  assert.ok(!text.includes("<id>") && !text.includes("<ngay>") && !text.includes("<DÒNG KẾ HOẠCH>"));

  const so = fs.readFileSync(path.join(root, SO), "utf8").trim().split("\n").map(JSON.parse);
  assert.equal(so.length, 1);
  assert.equal(so[0].ngay, "2026-11-27");
  assert.equal(so[0].id, id);
  assert.equal(so[0].shadow, true);
  assert.equal(typeof so[0].at, "string");
});

test("có kế hoạch ngày thì trỏ vào file, không có cụm 'không có kế hoạch ngày'", () => {
  const root = mkroot();
  fs.mkdirSync(path.join(root, ".agents/state/team"), { recursive: true });
  fs.writeFileSync(path.join(root, ".agents/state/team/ke-hoach-2026-11-27.json"), '{"ngay":"2026-11-27"}\n');
  const r = run(root, ["tao", "--shadow", "--now", "2026-11-27T10:05:00+07:00"]);
  assert.equal(r.code, 0);
  const text = fs.readFileSync(path.join(root, ".agents/tasks/truc-ca-20261127-1005.md"), "utf8");
  assert.ok(text.includes("`.agents/state/team/ke-hoach-2026-11-27.json`"));
  assert.ok(!text.includes("không có kế hoạch ngày"));
});

test("trần 6 ca/ngày, sang ngày mới mở lại", () => {
  const root = mkroot();
  for (const m of ["10:00", "10:05", "10:10", "10:15", "10:20", "10:25"]) {
    assert.equal(run(root, ["tao", "--shadow", "--now", `2026-11-27T${m}:00+07:00`]).code, 0, `ca ${m}`);
  }
  assert.equal(tasks(root).length, 6);
  assert.equal(soDong(root), 6);

  const chan = run(root, ["tao", "--shadow", "--now", "2026-11-27T10:35:00+07:00"]);
  assert.equal(chan.code, 3);
  assert.deepEqual(chan.json, { ok: false, ly_do: "tran-ngay" });
  assert.equal(tasks(root).length, 6, "không tạo file khi chạm trần");
  assert.equal(soDong(root), 6, "không ghi sổ khi chạm trần");

  const mai = run(root, ["tao", "--shadow", "--now", "2026-11-28T09:00:00+07:00"]);
  assert.equal(mai.code, 0);
  assert.ok(tasks(root).includes("truc-ca-20261128-0900.md"));
  assert.equal(soDong(root), 7);
});

test("trùng id: từ chối, không ghi sổ, không đè file", () => {
  const root = mkroot();
  assert.equal(run(root, ["tao", "--shadow", "--now", "2026-11-28T09:00:00+07:00"]).code, 0);
  const f = path.join(root, ".agents/tasks/truc-ca-20261128-0900.md");
  const truoc = fs.readFileSync(f, "utf8");
  const r = run(root, ["tao", "--shadow", "--now", "2026-11-28T09:00:30+07:00"]);
  assert.equal(r.code, 1);
  assert.deepEqual(r.json, { ok: false, ly_do: "trung-id" });
  assert.equal(soDong(root), 1);
  assert.equal(fs.readFileSync(f, "utf8"), truoc);
});

test("thiếu --shadow: chưa bật L1, exit 2, không tạo file", () => {
  const root = mkroot();
  const r = run(root, ["tao", "--now", "2026-11-28T11:00:00+07:00"]);
  assert.equal(r.code, 2);
  assert.deepEqual(r.json, { ok: false, ly_do: "chua-bat-L1" });
  assert.deepEqual(tasks(root), []);
  assert.equal(fs.existsSync(path.join(root, SO)), false);
});

test("STOP và BRAIN_OFF: không làm gì, exit 0, không ghi file/sổ", () => {
  for (const k of ["STOP", "BRAIN_OFF"]) {
    const root = mkroot();
    fs.writeFileSync(path.join(root, ".agents", k), "");
    const r = run(root, ["tao", "--shadow", "--now", "2026-11-28T12:00:00+07:00"]);
    assert.equal(r.code, 0, k);
    assert.deepEqual(r.json, { ok: false, ly_do: k });
    assert.deepEqual(tasks(root), []);
    assert.equal(fs.existsSync(path.join(root, SO)), false);
  }
});

test("lệnh/cờ lạ: sai-tham-so, exit 2", () => {
  const root = mkroot();
  const a = run(root, ["xoa", "--shadow", "--now", "2026-11-28T12:00:00+07:00"]);
  assert.equal(a.code, 2);
  assert.deepEqual(a.json, { ok: false, ly_do: "sai-tham-so" });
  const b = run(root, ["tao", "--shadow", "--la", "--now", "2026-11-28T12:00:00+07:00"]);
  assert.equal(b.code, 2);
  assert.deepEqual(b.json, { ok: false, ly_do: "sai-tham-so" });
  assert.deepEqual(tasks(root), []);
});

test("--now hỏng: sai-tham-so, không tạo file", () => {
  const root = mkroot();
  const r = run(root, ["tao", "--shadow", "--now", "hom-qua"]);
  assert.equal(r.code, 2);
  assert.deepEqual(r.json, { ok: false, ly_do: "sai-tham-so" });
  assert.deepEqual(tasks(root), []);
});

test("task sinh ra qua được check-truc-ca-output.mjs (ca rỗng vẫn hợp lệ)", () => {
  const root = mkroot();
  const r = run(root, ["tao", "--shadow", "--now", "2026-11-27T10:00:00+07:00"]);
  assert.equal(r.code, 0);
  const id = r.json.id;
  const kiem = spawnSync(
    process.execPath,
    [
      path.join(WS, "tools/night/checks/check-truc-ca-output.mjs"),
      "--root", root,
      "--queue", `.agents/night-queue-shadow/${id}`,
      "--phieu", `.agents/decisions/shadow-truc-ca/${id}`,
    ],
    { encoding: "utf8" },
  );
  assert.equal(kiem.status, 0, kiem.stdout);
  assert.ok(kiem.stdout.includes("KẾT LUẬN: PASS"));
});
