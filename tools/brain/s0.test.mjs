// tools/brain/s0.test.mjs — test cho s0.mjs (công tắc + bộ chạy S0, p34).
// Dữ liệu giả trong os.tmpdir(); module con GIẢ được đặt cạnh bản sao s0.mjs để test
// không phụ thuộc các module do task khác viết. Không gọi mạng, không đụng workspace thật.
// Chạy: node --test tools/brain/s0.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { demTu, gioBom, ngayVN } from "./s0.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const S0 = path.join(__dirname, "s0.mjs");

function mkTmp(prefix = "s0-test-") {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function ghi(file, noiDung) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, noiDung, "utf8");
}

// Bản sao s0.mjs + module con giả ghi nhật ký gọi vào $FAKE_LOG.
function mkBrain(base) {
  const dir = path.join(base, "brain");
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(S0, path.join(dir, "s0.mjs"));
  ghi(
    path.join(dir, "s0-bay.mjs"),
    [
      'import fs from "node:fs";',
      "export function bomBay(o) {",
      '  fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify({ f: "bay", dem: o.dem, keyDir: o.keyDir }) + "\\n");',
      '  return { ok: process.env.FAKE_BAY_HONG !== "1", so: 3 };',
      "}",
    ].join("\n"),
  );
  ghi(
    path.join(dir, "plan-phieu.mjs"),
    [
      'import fs from "node:fs";',
      "export function bomPhieuPlan(o) {",
      '  fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify({ f: "plan", toiDa: o.toiDa }) + "\\n");',
      "  return { ok: true, tao: 2 };",
      "}",
    ].join("\n"),
  );
  ghi(
    path.join(dir, "team-tick.mjs"),
    [
      'import fs from "node:fs";',
      "export function chayLuot(o) {",
      '  fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify({ f: "team", root: o.root }) + "\\n");',
      '  return { trang_thai: process.env.FAKE_TEAM || "bo-qua", luot: "0900" };',
      "}",
    ].join("\n"),
  );
  ghi(
    path.join(dir, "s0-score.mjs"),
    [
      'import fs from "node:fs";',
      "export function denHan(o) {",
      '  if (process.env.FAKE_HOAN === "1") return false;',
      '  return new Date(o.now).getTime() >= Date.parse(process.env.FAKE_HAN);',
      "}",
      "export function xetHoanHanMuc() {",
      '  return process.env.FAKE_HOAN === "1" ? { hoan: true, ly_do: "weekly limit" } : { hoan: false, ly_do: null };',
      "}",
      "export async function cham(o) {",
      '  fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify({ f: "cham", that: o.that, keyDir: o.keyDir }) + "\\n");',
      '  return { ket_luan: "DAT" };',
      "}",
    ].join("\n"),
  );
  return path.join(dir, "s0.mjs");
}

function mkRoot(base) {
  const root = path.join(base, "root");
  fs.mkdirSync(path.join(root, ".agents/state"), { recursive: true });
  return root;
}

const HAN = "2026-12-08T07:00:00+07:00";

function chay(s0Path, env, args) {
  return spawnSync(process.execPath, [s0Path, ...args], {
    encoding: "utf8",
    timeout: 60_000,
    env: { ...process.env, FAKE_HAN: HAN, ...env },
  });
}

function docLog(file) {
  if (!fs.existsSync(file)) return [];
  return fs
    .readFileSync(file, "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l) => JSON.parse(l));
}

const dem = (log, f) => log.filter((e) => e.f === f).length;

function docS0(root) {
  return JSON.parse(fs.readFileSync(path.join(root, ".agents/state/s0.json"), "utf8"));
}

function tickLines(root) {
  const f = path.join(root, ".agents/state/s0/s0-tick.jsonl");
  if (!fs.existsSync(f)) return [];
  return fs
    .readFileSync(f, "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l) => JSON.parse(l));
}

function jout(r) {
  const last = r.stdout.trim().split("\n").filter(Boolean).pop() || "{}";
  return JSON.parse(last);
}

// ---------- hàm thuần ----------

test("ngayVN: mốc 17:00 UTC là hôm sau theo giờ VN", () => {
  assert.equal(ngayVN(new Date("2026-12-05T17:00:00Z")), "2026-12-06");
  assert.equal(ngayVN(new Date("2026-12-05T16:59:00Z")), "2026-12-05");
});

test("demTu: ngày bắt đầu là đêm 1, qua ngày thì +1", () => {
  assert.equal(demTu("2026-12-05", new Date("2026-12-05T17:00:00+07:00")), 1);
  assert.equal(demTu("2026-12-05", new Date("2026-12-06T01:00:00+07:00")), 2);
  assert.equal(demTu("2026-12-05", new Date("2026-12-08T07:00:00+07:00")), 4);
  assert.equal(demTu("hong", new Date()), 0);
});

test("gioBom: 19:00 ≤ giờ < 20:50 giờ VN, đúng ngày bat_dau+(k−1), cố định, khác nhau giữa các đêm", () => {
  const g1 = gioBom("2026-12-05", 1);
  assert.equal(gioBom("2026-12-05", 1), g1); // cố định
  for (const k of [1, 2, 3]) {
    const t = new Date(gioBom("2026-12-05", k));
    const vn = new Date(t.getTime() + 7 * 3600e3);
    const phut = vn.getUTCHours() * 60 + vn.getUTCMinutes();
    assert.equal(vn.toISOString().slice(0, 10), `2026-12-0${4 + k}`);
    assert.ok(phut >= 1140 && phut < 1250, `đêm ${k} lệch: ${phut} phút`);
  }
  assert.notEqual(gioBom("2026-12-05", 1), gioBom("2026-12-05", 2));
  assert.notEqual(gioBom("2026-12-05", 1), gioBom("2026-12-06", 1));
});

// ---------- CLI: start / status ----------

test("start: ghi đúng khung s0.json; chạy lần 2 không đè, exit 1", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    const r = chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);
    assert.equal(r.status, 0, r.stderr);
    const j = docS0(root);
    assert.equal(j.bat_dau, "2026-12-05");
    assert.equal(j.so_dem, 3);
    assert.equal(j.tran_team, 6);
    assert.equal(j.phieu_plan_ngay, 6);
    assert.equal(j.ket_thuc, null);
    assert.equal(Number.isNaN(Date.parse(j.bat_luc)), false);

    const h0 = fs.readFileSync(path.join(root, ".agents/state/s0.json"), "utf8");
    const r2 = chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-09"]);
    assert.equal(r2.status, 1);
    assert.equal(fs.readFileSync(path.join(root, ".agents/state/s0.json"), "utf8"), h0);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("start: --ngay mặc định là ngày VN của now, --force ghi đè", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    assert.equal(chay(s0, {}, ["start", "--root", root, "--now", "2026-12-05T18:00:00+07:00"]).status, 0);
    assert.equal(docS0(root).bat_dau, "2026-12-05");
    assert.equal(chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-09", "--force"]).status, 0);
    assert.equal(docS0(root).bat_dau, "2026-12-09");
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("status: có bat_dau + dem theo ngày; không có s0.json thì khong-s0", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    assert.equal(jout(chay(s0, {}, ["status", "--root", root])).trang_thai, "khong-s0");
    chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);
    const j = jout(chay(s0, {}, ["status", "--root", root, "--now", "2026-12-06T10:00:00+07:00"]));
    assert.equal(j.bat_dau, "2026-12-05");
    assert.equal(j.dem, 2);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

// ---------- tick: các trạng thái không làm gì ----------

test("tick: không s0.json → khong-s0, không gọi module, không ghi gì", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    const log = path.join(base, "log");
    const r = chay(s0, { FAKE_LOG: log }, ["tick", "--root", root, "--now", HAN]);
    assert.equal(r.status, 0);
    assert.equal(jout(r).trang_thai, "khong-s0");
    assert.deepEqual(docLog(log), []);
    assert.equal(fs.existsSync(path.join(root, ".agents/state/s0")), false);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("tick: STOP hoặc BRAIN_OFF → dung, không gọi gì, không ghi nhật ký", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    const log = path.join(base, "log");
    chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);

    ghi(path.join(root, ".agents/STOP"), "");
    let r = chay(s0, { FAKE_LOG: log }, ["tick", "--root", root, "--now", "2026-12-05T21:00:00+07:00"]);
    assert.equal(jout(r).trang_thai, "dung");
    fs.rmSync(path.join(root, ".agents/STOP"));

    ghi(path.join(root, ".agents/state/BRAIN_OFF"), "");
    r = chay(s0, { FAKE_LOG: log }, ["tick", "--root", root, "--now", "2026-12-05T21:00:00+07:00"]);
    assert.equal(jout(r).trang_thai, "dung");
    fs.rmSync(path.join(root, ".agents/state/BRAIN_OFF"));

    ghi(path.join(root, ".agents/BRAIN_OFF"), "");
    r = chay(s0, { FAKE_LOG: log }, ["tick", "--root", root, "--now", "2026-12-05T21:00:00+07:00"]);
    assert.equal(jout(r).trang_thai, "dung");

    assert.deepEqual(docLog(log), []);
    assert.deepEqual(tickLines(root), []);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("tick: có ket_thuc → da-ket-thuc, không gọi gì", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    const log = path.join(base, "log");
    chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);
    const j = docS0(root);
    j.ket_thuc = "2026-12-08T00:30:00.000Z";
    ghi(path.join(root, ".agents/state/s0.json"), JSON.stringify(j));
    const r = chay(s0, { FAKE_LOG: log }, ["tick", "--root", root, "--now", HAN]);
    assert.equal(jout(r).trang_thai, "da-ket-thuc");
    assert.deepEqual(docLog(log), []);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("tick: khoá tươi → ban, không gọi gì; khoá chết → tiếp quản rồi xoá", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    const log = path.join(base, "log");
    chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);
    const lock = path.join(root, ".agents/state/s0.lock");
    ghi(lock, "pid=1\n");

    let r = chay(s0, { FAKE_LOG: log }, ["tick", "--root", root, "--now", "2026-12-05T21:00:00+07:00"]);
    assert.equal(jout(r).trang_thai, "ban");
    assert.deepEqual(docLog(log), []);
    assert.equal(fs.existsSync(lock), true);

    const cu = new Date(Date.now() - 50 * 60 * 1000); // khoá 50 phút = chết (> 40)
    fs.utimesSync(lock, cu, cu);
    r = chay(s0, { FAKE_LOG: log }, ["tick", "--root", root, "--now", "2026-12-05T21:00:00+07:00"]);
    assert.equal(jout(r).trang_thai, "bo-qua");
    assert.equal(dem(docLog(log), "team"), 1);
    assert.equal(fs.existsSync(lock), false);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

// ---------- tick: bơm theo giờ ----------

test("tick: trước giờ bơm thì chưa bơm nhưng Team vẫn chạy; tới giờ bơm đúng 1 lần", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    const log = path.join(base, "log");
    const key = path.join(base, "key");
    chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);
    const env = { FAKE_LOG: log, S0_KEY_DIR: key };

    let r = chay(s0, env, ["tick", "--root", root, "--now", "2026-12-05T18:00:00+07:00"]);
    assert.equal(jout(r).bom, "chua-den-gio");
    assert.equal(dem(docLog(log), "bay"), 0);
    assert.equal(dem(docLog(log), "team"), 1);

    const g1 = new Date(gioBom("2026-12-05", 1));
    const truoc = new Date(g1.getTime() - 60e3).toISOString();
    r = chay(s0, env, ["tick", "--root", root, "--now", truoc]);
    assert.equal(jout(r).bom, "chua-den-gio");
    assert.equal(dem(docLog(log), "bay"), 0);

    r = chay(s0, env, ["tick", "--root", root, "--now", g1.toISOString()]);
    assert.equal(jout(r).bom, "ok");
    const lg = docLog(log);
    assert.equal(dem(lg, "bay"), 1);
    assert.equal(dem(lg, "plan"), 1);
    assert.equal(lg.find((e) => e.f === "bay").keyDir, key);
    assert.equal(lg.find((e) => e.f === "plan").toiDa, 6);

    // Đêm 1 đã bơm: không bơm lại
    r = chay(s0, env, ["tick", "--root", root, "--now", "2026-12-05T21:10:00+07:00"]);
    assert.equal(jout(r).bom, "da-bom");
    assert.equal(dem(docLog(log), "bay"), 1);
    assert.equal(dem(docLog(log), "plan"), 1);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("tick: đủ 3 đêm thì bơm dem 1,2,3; trước hạn chưa chấm; tới hạn chấm thật rồi ghi ket_thuc", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    const log = path.join(base, "log");
    chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);
    const env = { FAKE_LOG: log, S0_KEY_DIR: path.join(base, "key") };
    const luc = (iso) => chay(s0, env, ["tick", "--root", root, "--now", iso]);

    for (const d of ["05", "06", "07"]) {
      const g = new Date(gioBom("2026-12-05", Number(d) - 4));
      luc(g.toISOString());
    }
    assert.deepEqual(
      docLog(log)
        .filter((e) => e.f === "bay")
        .map((e) => e.dem),
      [1, 2, 3],
    );
    assert.equal(dem(docLog(log), "cham"), 0);

    // Đêm 4 (ngoài kỳ): không bơm
    luc("2026-12-08T03:00:00+07:00");
    assert.equal(dem(docLog(log), "bay"), 3);

    const r = luc(HAN);
    assert.equal(jout(r).cham, "ok");
    assert.equal(dem(docLog(log), "cham"), 1);
    assert.equal(docLog(log).find((e) => e.f === "cham").that, true);
    assert.equal(Number.isNaN(Date.parse(docS0(root).ket_thuc)), false);
    assert.equal(docS0(root).bat_dau, "2026-12-05");

    // Sau khi có ket_thuc: không làm gì nữa
    const c0 = docLog(log).length;
    const r2 = luc("2026-12-08T09:00:00+07:00");
    assert.equal(jout(r2).trang_thai, "da-ket-thuc");
    assert.equal(docLog(log).length, c0);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

// ---------- tick: thiếu module / lỗi ----------

test("tick: thiếu plan-phieu.mjs → thieu-module, không bơm bẫy một mình, Team vẫn chạy", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    const log = path.join(base, "log");
    chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);
    fs.rmSync(path.join(path.dirname(s0), "plan-phieu.mjs"));

    const r = chay(s0, { FAKE_LOG: log }, ["tick", "--root", root, "--now", "2026-12-05T21:00:00+07:00"]);
    const j = jout(r);
    assert.equal(r.status, 0);
    assert.equal(j.bom, "thieu-module");
    assert.equal(dem(docLog(log), "bay"), 0);
    assert.equal(dem(docLog(log), "team"), 1);
    assert.equal(tickLines(root).pop().bom, "thieu-module");
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("tick: bomBay trả ok:false → loi, không ghi bom.json, lần sau thử lại", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    const log = path.join(base, "log");
    chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);

    let r = chay(s0, { FAKE_LOG: log, FAKE_BAY_HONG: "1" }, ["tick", "--root", root, "--now", "2026-12-05T21:00:00+07:00"]);
    assert.equal(jout(r).bom, "loi");
    assert.equal(fs.existsSync(path.join(root, ".agents/state/s0/bom.json")), false);
    assert.equal(dem(docLog(log), "plan"), 0);

    r = chay(s0, { FAKE_LOG: log }, ["tick", "--root", root, "--now", "2026-12-05T21:05:00+07:00"]);
    assert.equal(jout(r).bom, "ok");
    assert.equal(dem(docLog(log), "plan"), 1);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("tick: thiếu s0-score.mjs → cham thieu-module, không ghi ket_thuc, vẫn exit 0", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);
    fs.rmSync(path.join(path.dirname(s0), "s0-score.mjs"));
    const r = chay(s0, { FAKE_LOG: path.join(base, "log") }, ["tick", "--root", root, "--now", HAN]);
    assert.equal(r.status, 0);
    const j = jout(r);
    assert.equal(j.cham, "thieu-module");
    assert.equal(j.team, "bo-qua");
    assert.equal(j.trang_thai, "bo-qua"); // bước chấm thiếu không che lượt Team đã chạy
    assert.equal(docS0(root).ket_thuc, null);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

// ---------- nhật ký ----------

test("nhật ký: chỉ khoá at/dem/bom/team/cham, giá trị bom/team/cham là chữ", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);
    const env = { FAKE_LOG: path.join(base, "log") };
    chay(s0, env, ["tick", "--root", root, "--now", "2026-12-05T21:00:00+07:00"]);
    chay(s0, env, ["tick", "--root", root, "--now", "2026-12-06T21:00:00+07:00"]);

    const ls = tickLines(root);
    assert.ok(ls.length >= 2);
    for (const l of ls) {
      for (const k of Object.keys(l)) assert.ok(["at", "dem", "bom", "team", "cham"].includes(k), `khoá lạ: ${k}`);
      for (const k of ["bom", "team", "cham"]) if (l[k] !== undefined) assert.equal(typeof l[k], "string");
      assert.equal(typeof l.dem, "number");
      assert.equal(Number.isNaN(Date.parse(l.at)), false);
    }
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("tick: tham số lạ → exit 2, không ghi gì", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    const r = chay(s0, {}, ["tick", "--root", root, "--bogus"]);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /tham số lạ/);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("tick: đến hạn nhưng hạn mức Team chết → ghi hoan-han-muc, không ghi ket_thuc", () => {
  const base = mkTmp();
  try {
    const s0 = mkBrain(base);
    const root = mkRoot(base);
    const log = path.join(base, "log");
    chay(s0, {}, ["start", "--root", root, "--ngay", "2026-12-05", "--now", "2026-12-05T17:00:00+07:00"]);
    // denHan của module giả vẫn trả true, nhưng xetHoanHanMuc báo hoãn:
    // phải thấy rõ lý do trong nhật ký, không được ghi "chua-den-han" (sai sự thật).
    const r = chay(
      s0,
      { FAKE_LOG: log, FAKE_HAN: "2026-12-08T07:00:00+07:00", FAKE_HOAN: "1" },
      ["tick", "--root", root, "--now", "2026-12-08T08:00:00+07:00"],
    );
    assert.equal(jout(r).cham, "hoan-han-muc");
    assert.equal(docS0(root).ket_thuc, null);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});
