// baton.test.mjs — test "gậy chỉ huy" tools/brain/baton.mjs.
// Mọi file gậy là file tạm trong os.tmpdir() (--file / BATON_FILE); không đụng .agents/state thật.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { take, renew, release, status } from "./baton.mjs";

const MJS = path.join(path.dirname(fileURLToPath(import.meta.url)), "baton.mjs");

function tmpFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "baton-t-"));
  return path.join(dir, "s", "baton.json");
}

function run(file, args, env = {}) {
  const r = spawnSync(process.execPath, [MJS, ...args, "--file", file], {
    encoding: "utf8",
    env: { ...process.env, BATON_NOW: "", BATON_FILE: "", ...env },
  });
  return { rc: r.status, out: `${r.stdout}${r.stderr}` };
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const iso = (ms) => new Date(ms).toISOString();
const T0 = Date.parse("2026-12-01T10:00:00Z");

test("status khi chưa có file: trống, exit 0, --json đúng dạng", () => {
  const f = tmpFile();
  const r = run(f, ["status", "--now", iso(T0)]);
  assert.equal(r.rc, 0);
  assert.match(r.out, /trống/);
  const j = run(f, ["status", "--json", "--now", iso(T0)]);
  assert.equal(j.rc, 0);
  const o = JSON.parse(j.out);
  assert.deepEqual(o, { holder: null, until: null, live: false, con_phut: null });
});

test("take 30 phút mặc định, ghi since/until đúng hợp đồng", () => {
  const f = tmpFile();
  const r = run(f, ["take", "--as", "chi-huy", "--now", iso(T0)]);
  assert.equal(r.rc, 0);
  assert.match(r.out, /gậy: chi-huy giữ tới 2026-12-01T10:30:00\.000Z/);
  const j = readJson(f);
  assert.equal(j.holder, "chi-huy");
  assert.equal(j.until, iso(T0 + 30 * 60_000));
  assert.equal(j.since, iso(T0));
});

test("take khi người khác đang giữ: exit 1, không đổi file", () => {
  const f = tmpFile();
  run(f, ["take", "--as", "chi-huy", "--now", iso(T0)]);
  const before = fs.readFileSync(f, "utf8");
  const r = run(f, ["take", "--as", "truc-ca", "--now", iso(T0 + 60_000)]);
  assert.equal(r.rc, 1);
  assert.match(r.out, /BỊ GIỮ: chi-huy/);
  assert.equal(fs.readFileSync(f, "utf8"), before);
});

test("take lại cùng người thì gia hạn và giữ since gốc", () => {
  const f = tmpFile();
  run(f, ["take", "--as", "chi-huy", "--now", iso(T0)]);
  const r = run(f, ["take", "--as", "chi-huy", "--now", iso(T0 + 10 * 60_000)]);
  assert.equal(r.rc, 0);
  const j = readJson(f);
  assert.equal(j.until, iso(T0 + 40 * 60_000));
  assert.equal(j.since, iso(T0));
});

test("renew chỉ khi mình đang giữ còn hạn; người khác thì exit 1", () => {
  const f = tmpFile();
  run(f, ["take", "--as", "chi-huy", "--now", iso(T0)]);
  const okRun = run(f, ["renew", "--as", "chi-huy", "--now", iso(T0 + 20 * 60_000)]);
  assert.equal(okRun.rc, 0);
  assert.equal(readJson(f).until, iso(T0 + 50 * 60_000));
  const bad = run(f, ["renew", "--as", "truc-ca", "--now", iso(T0 + 25 * 60_000)]);
  assert.equal(bad.rc, 1);
  assert.equal(readJson(f).holder, "chi-huy");
  assert.equal(readJson(f).until, iso(T0 + 50 * 60_000));
});

test("im 30 phút thì tự nhả: status coi là trống, người khác take được, chủ cũ renew bị chặn", () => {
  const f = tmpFile();
  run(f, ["take", "--as", "chi-huy", "--now", iso(T0)]);
  const before = run(f, ["status", "--json", "--now", iso(T0 + 29 * 60_000)]);
  assert.deepEqual(JSON.parse(before.out), { holder: "chi-huy", until: iso(T0 + 30 * 60_000), live: true, con_phut: 1 });
  const after = JSON.parse(run(f, ["status", "--json", "--now", iso(T0 + 30 * 60_000)]).out);
  assert.deepEqual(after, { holder: null, until: null, live: false, con_phut: null });
  const t = run(f, ["take", "--as", "truc-ca", "--now", iso(T0 + 31 * 60_000)]);
  assert.equal(t.rc, 0);
  assert.equal(readJson(f).holder, "truc-ca");
  assert.equal(readJson(f).until, iso(T0 + 61 * 60_000));
  const re = run(f, ["renew", "--as", "chi-huy", "--now", iso(T0 + 32 * 60_000)]);
  assert.equal(re.rc, 1);
});

test("release: chủ gậy nhả được kể cả đã hết hạn; không bao giờ nhả hộ người khác", () => {
  const f = tmpFile();
  run(f, ["take", "--as", "truc-ca", "--now", iso(T0)]);
  const before = fs.readFileSync(f, "utf8");
  const other = run(f, ["release", "--as", "chi-huy", "--now", iso(T0 + 5 * 60_000)]);
  assert.equal(other.rc, 0);
  assert.match(other.out, /không giữ gậy, bỏ qua/);
  assert.equal(fs.readFileSync(f, "utf8"), before);

  const own = run(f, ["release", "--as", "truc-ca", "--now", iso(T0 + 6 * 60_000)]);
  assert.equal(own.rc, 0);
  const j = readJson(f);
  assert.equal(j.holder, null);
  assert.equal(j.until, null);
  assert.equal(run(f, ["release", "--as", "truc-ca"]).rc, 0); // lặp lại vẫn exit 0

  // đã hết hạn nhưng vẫn mang tên mình → vẫn nhả được
  run(f, ["take", "--as", "chi-huy", "--now", iso(T0)]);
  const late = run(f, ["release", "--as", "chi-huy", "--now", iso(T0 + 999 * 60_000)]);
  assert.equal(late.rc, 0);
  assert.equal(readJson(f).holder, null);
});

test("file hỏng: coi như trống, giữ bản hỏng .hong-<ms>, không chết", () => {
  const f = tmpFile();
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, "{hong");
  const s = run(f, ["status", "--now", iso(T0)]);
  assert.equal(s.rc, 0);
  assert.match(s.out, /trống/);
  assert.match(s.out, /file hỏng/);
  const t = run(f, ["take", "--as", "chi-huy", "--now", iso(T0)]);
  assert.equal(t.rc, 0);
  assert.equal(readJson(f).holder, "chi-huy");
  const hong = fs.readdirSync(path.dirname(f)).filter((n) => n.startsWith("baton.json.hong-"));
  assert.equal(hong.length, 1);
  assert.equal(fs.readFileSync(path.join(path.dirname(f), hong[0]), "utf8"), "{hong");
});

test("--ttl-min: 1..30 nhận, 0/31/45/số lẻ/chữ bị từ chối exit 2", () => {
  const f = tmpFile();
  for (const ttl of [1, 10, 30]) {
    assert.equal(run(f, ["take", "--as", "chi-huy", "--ttl-min", String(ttl), "--now", iso(T0)]).rc, 0);
    assert.equal(readJson(f).until, iso(T0 + ttl * 60_000));
    run(f, ["release", "--as", "chi-huy"]);
  }
  for (const ttl of ["0", "31", "45", "-5", "1.5", "abc"]) {
    const r = run(f, ["take", "--as", "chi-huy", "--ttl-min", ttl, "--now", iso(T0)]);
    assert.equal(r.rc, 2, `ttl=${ttl} phải exit 2`);
  }
});

test("--as sai/thiếu và lệnh lạ: exit 2", () => {
  const f = tmpFile();
  for (const name of ["Chi Huy!", "", "có-dấu", "-abc", "a".repeat(65)]) {
    assert.equal(run(f, ["take", "--as", name, "--now", iso(T0)]).rc, 2, `as=${name}`);
  }
  assert.equal(run(f, ["take", "--now", iso(T0)]).rc, 2);
  assert.equal(run(f, ["lam-bay", "--as", "chi-huy"]).rc, 2);
  assert.equal(run(f, [], {}).rc, 2);
});

test("BATON_FILE và BATON_NOW thay cho --file/--now", () => {
  const f = tmpFile();
  const r = run(f, ["take", "--as", "tick"], { BATON_NOW: iso(T0), BATON_FILE: f });
  assert.equal(r.rc, 0);
  assert.equal(readJson(f).until, iso(T0 + 30 * 60_000));
  const j = JSON.parse(run(f, ["status", "--json"], { BATON_NOW: iso(T0 + 60_000) }).out);
  assert.equal(j.holder, "tick");
  assert.equal(j.live, true);
});

test("API export: take/renew/release/status trả object {ok,holder,until,live,msg}", () => {
  const f = tmpFile();
  const t = take("chi-huy", { file: f, now: iso(T0) });
  assert.deepEqual([t.ok, t.holder, t.until, t.live], [true, "chi-huy", iso(T0 + 30 * 60_000), true]);
  assert.equal(typeof t.msg, "string");

  const blocked = take("truc-ca", { file: f, now: iso(T0) });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.holder, "chi-huy");

  const r = renew("chi-huy", { file: f, now: iso(T0 + 10 * 60_000), ttlMin: 5 });
  assert.equal(r.ok, true);
  assert.equal(r.until, iso(T0 + 15 * 60_000));

  const s = status({ file: f, now: iso(T0 + 14 * 60_000) });
  assert.equal(s.con_phut, 1);
  assert.equal(status({ file: f, now: iso(T0 + 16 * 60_000) }).live, false);

  const rel = release("chi-huy", { file: f, now: iso(T0 + 20 * 60_000) });
  assert.equal(rel.ok, true);
  assert.equal(rel.holder, null);
  assert.equal(status({ file: f, now: iso(T0 + 20 * 60_000) }).live, false);
});

test("giành đôi: 8 tiến trình cùng take gậy trống → đúng 1 thắng", async () => {
  const f = tmpFile();
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const runs = Array.from({ length: 8 }, (_, i) => new Promise((resolve) => {
    const c = spawn(process.execPath, [MJS, "take", "--as", `w${i + 1}`, "--file", f], { stdio: "ignore" });
    c.on("exit", (code) => resolve(code));
  }));
  const codes = await Promise.all(runs);
  assert.equal(codes.filter((c) => c === 0).length, 1, `codes=${codes.join(",")}`);
  assert.equal(codes.filter((c) => c !== 0).length, 7);
  assert.match(readJson(f).holder, /^w[1-8]$/);
});

test("khoá bận: khoá còn mới thì exit 3, khoá cũ hơn 10s bị coi là chết", () => {
  const f = tmpFile();
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(`${f}.lock`, "999999");
  const busy = run(f, ["take", "--as", "chi-huy", "--now", iso(T0)]);
  assert.equal(busy.rc, 3);
  assert.match(busy.out, /khoá bận/);
  assert.equal(fs.existsSync(f), false, "không được ghi gậy khi khoá bận");

  const old = new Date(Date.now() - 20_000);
  fs.utimesSync(`${f}.lock`, old, old);
  const ok = run(f, ["take", "--as", "chi-huy", "--now", iso(T0)]);
  assert.equal(ok.rc, 0);
  assert.equal(fs.existsSync(`${f}.lock`), false, "phải trả khoá sau khi xong");
});
