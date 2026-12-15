// tools/brain/tick.test.mjs — test cho tick.mjs (shadow P2.6).
// Dữ liệu giả trong os.tmpdir(); không gọi mạng, không đụng workspace thật.
// now.mjs giả được đặt cạnh bản sao tick.mjs trong thư mục tạm để test không phụ thuộc now.mjs thật.
// Chạy: node --test tools/brain/tick.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { docTrangThai, keHoach } from "./tick.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TICK = path.join(__dirname, "tick.mjs");

function mkTmp(prefix = "tick-test-") {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function ghi(file, noiDung) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, noiDung, "utf8");
}

// Bản sao tick.mjs + now.mjs giả (ghi đúng NOW.md trong --root, không gọi lệnh ngoài).
function mkBrain(base) {
  const dir = path.join(base, "brain");
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(TICK, path.join(dir, "tick.mjs"));
  ghi(
    path.join(dir, "now.mjs"),
    [
      'import fs from "node:fs";',
      'import path from "node:path";',
      'const i = process.argv.indexOf("--root");',
      'const root = i > 0 ? process.argv[i + 1] : process.cwd();',
      'fs.writeFileSync(path.join(root, "NOW.md"), "# NOW gia\\nSTOP: khong\\n");',
    ].join("\n"),
  );
  return path.join(dir, "tick.mjs");
}

// Workspace giả tối thiểu: đủ thư mục tick đọc.
function mkRoot(base, { queue = [], running = [], failed = [], blocked = [], ledger, spend, pending = [], baton } = {}) {
  const root = path.join(base, "root");
  for (const d of [
    ".agents/state",
    ".agents/night-queue/.running",
    ".agents/night-queue/.failed",
    ".agents/night-queue/.blocked",
    ".agents/runs",
    ".agents/decisions/pending",
  ]) {
    fs.mkdirSync(path.join(root, d), { recursive: true });
  }
  for (const f of queue) ghi(path.join(root, ".agents/night-queue", f), "# Task: gia\n<!-- meta\nrisk=R1\n-->\n");
  for (const f of running) ghi(path.join(root, ".agents/night-queue/.running", f), "x\n");
  for (const f of failed) ghi(path.join(root, ".agents/night-queue/.failed", f), "x\n");
  for (const f of blocked) ghi(path.join(root, ".agents/night-queue/.blocked", f), "x\n");
  ghi(path.join(root, ".agents/night-queue/README.md"), "# README\n");
  for (const f of pending) ghi(path.join(root, ".agents/decisions/pending", f), "{}\n");
  if (ledger !== undefined) ghi(path.join(root, ".agents/state/run-ledger.csv"), ledger);
  if (spend !== undefined) ghi(path.join(root, ".agents/state/fable-spend.jsonl"), spend);
  if (baton !== undefined) ghi(path.join(root, ".agents/state/baton.json"), JSON.stringify(baton));
  return root;
}

const LEDGER =
  "id,started,finished,sec,exit,result_status,qc_pass,qc_total,note\n" +
  "tk-cu,2026-11-26T20:00:00+07:00,2026-11-26T20:10:00+07:00,600,0,done,3,3,\n";

function chay(tickPath, args, env = process.env) {
  return spawnSync(process.execPath, [tickPath, ...args], { encoding: "utf8", timeout: 60_000, env });
}

function docJsonl(root) {
  const file = path.join(root, ".agents/state/tick-shadow.jsonl");
  if (!fs.existsSync(file)) return [];
  return fs
    .readFileSync(file, "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l) => JSON.parse(l));
}

function snapFiles(dir) {
  const out = {};
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const q = path.join(d, e.name);
      if (e.isDirectory()) walk(q);
      else if (e.isFile()) out[path.relative(dir, q)] = crypto.createHash("sha1").update(fs.readFileSync(q)).digest("hex");
    }
  };
  if (fs.existsSync(dir)) walk(dir);
  return out;
}

function diffSnap(a, b) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].filter((k) => a[k] !== b[k]).sort();
}

// Trạng thái mẫu cho test keHoach (thuần, không đụng file).
function tt(over = {}) {
  return {
    root: "/tmp/khong-co-that",
    stop: false,
    brain_off: false,
    baton: null,
    hang_doi: { cho: 0, running: 0, failed: 0, blocked: 0, dau: null },
    running_ids: [],
    verify_du: [],
    run_gan_nhat: null,
    dia_gb: 100,
    ngan_sach: { thang_usd: 0, ngay_usd: 0, van_hanh: 15, tran_ngay: 1.5, phan_tram: 0 },
    phieu_cho: 0,
    ...over,
  };
}

const loai = (hd) => hd.map((h) => h.loai);

// ---------- CLI: từ chối ngoài shadow ----------

test("không --shadow: exit 2, không ghi file nào", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"], ledger: LEDGER });
    const before = snapFiles(root);
    const r = chay(tick, ["--once", "--root", root]);
    assert.equal(r.status, 2);
    assert.match(r.stdout + r.stderr, /chỉ có chế độ --shadow/);
    assert.equal(fs.existsSync(path.join(root, "NOW.md")), false);
    assert.deepEqual(docJsonl(root), []);
    assert.deepEqual(diffSnap(before, snapFiles(root)), []);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

// ---------- CLI: một lượt shadow bình thường ----------

test("shadow: sinh NOW.md + đúng 1 dòng jsonl, lẽ ra chạy task, không chuyển hàng đợi", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const root = mkRoot(base, {
      queue: ["01-tk-gia.md", "05-tk-sau.md"],
      ledger: LEDGER,
      spend: `{"at":"${new Date().toISOString()}","usd":0.5,"quy":"van_hanh"}\n`,
      pending: ["20261201-050000-fail2-abcdef.json"],
    });
    const before = snapFiles(root);
    const r = chay(tick, ["--shadow", "--once", "--root", root]);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(diffSnap(before, snapFiles(root)).sort(), [".agents/state/tick-shadow.jsonl", "NOW.md"].sort());
    assert.equal(fs.existsSync(path.join(root, ".agents/state/tick.lock")), false);

    const ds = docJsonl(root);
    assert.equal(ds.length, 1);
    const d = ds[0];
    assert.equal(d.mode, "shadow");
    assert.equal(Number.isNaN(Date.parse(d.at)), false);
    assert.equal(d.stop, false);
    assert.equal(d.baton, null);
    assert.equal(d.hang_doi.cho, 2);
    assert.equal(d.hang_doi.running, 0);
    assert.equal(d.hang_doi.dau, "01-tk-gia.md");
    assert.equal(d.run_gan_nhat.id, "tk-cu");
    assert.equal(d.run_gan_nhat.result_status, "done");
    assert.equal(typeof d.dia_gb, "number");
    assert.equal(Math.abs(d.ngan_sach.thang_usd - 0.5) < 1e-9, true);
    assert.equal(d.ngan_sach.van_hanh, 15);
    assert.equal(d.ngan_sach.tran_ngay, 1.5);
    assert.equal(d.phieu_cho, 1);
    assert.equal(d.now_md, "ok");
    assert.equal(typeof d.ms, "number");
    assert.deepEqual(d.hanh_dong.find((h) => h.loai === "chay-task"), { loai: "chay-task", task: "01-tk-gia" });
    assert.equal(d.hanh_dong[d.hanh_dong.length - 1].loai, "sinh-now");
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("STOP: chỉ dung + sinh-now, không chay-task, NOW.md vẫn sinh lại", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"], ledger: LEDGER });
    ghi(path.join(root, ".agents/STOP"), "");
    const r = chay(tick, ["--shadow", "--root", root]);
    assert.equal(r.status, 0, r.stderr);
    const [d] = docJsonl(root);
    assert.equal(d.stop, true);
    assert.deepEqual(loai(d.hanh_dong), ["dung", "sinh-now"]);
    assert.equal(d.hanh_dong[0].ly_do, "STOP");
    assert.equal(fs.existsSync(path.join(root, "NOW.md")), true);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("BRAIN_OFF: dung với lý do BRAIN_OFF + cờ brain_off trong dòng jsonl", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"] });
    ghi(path.join(root, ".agents/BRAIN_OFF"), "");
    assert.equal(chay(tick, ["--shadow", "--root", root]).status, 0);
    const [d] = docJsonl(root);
    assert.equal(d.brain_off, true);
    assert.deepEqual(loai(d.hanh_dong), ["dung", "sinh-now"]);
    assert.equal(d.hanh_dong[0].ly_do, "BRAIN_OFF");
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

// ---------- CLI: khoá chạy ----------

test("khoá trẻ: thoát 0, không ghi gì; khoá chết: tiếp quản rồi xoá", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"] });
    const lock = path.join(root, ".agents/state/tick.lock");
    ghi(lock, "");
    const r1 = chay(tick, ["--shadow", "--root", root]);
    assert.equal(r1.status, 0);
    assert.deepEqual(docJsonl(root), []);
    assert.equal(fs.existsSync(path.join(root, "NOW.md")), false);

    const cu = new Date(Date.now() - 11 * 60 * 1000);
    fs.utimesSync(lock, cu, cu);
    const r2 = chay(tick, ["--shadow", "--root", root]);
    assert.equal(r2.status, 0, r2.stderr);
    assert.equal(docJsonl(root).length, 1);
    assert.equal(fs.existsSync(lock), false);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

// ---------- docTrangThai ----------

test("docTrangThai: thiếu hết file thì mặc định an toàn, không ném lỗi", () => {
  const base = mkTmp();
  try {
    const root = mkRoot(base, {});
    const t = docTrangThai({ root, now: new Date("2026-11-26T16:00:00Z") });
    assert.equal(t.stop, false);
    assert.equal(t.brain_off, false);
    assert.equal(t.baton, null);
    assert.deepEqual(t.hang_doi, { cho: 0, running: 0, failed: 0, blocked: 0, dau: null });
    assert.equal(t.run_gan_nhat, null);
    assert.equal(typeof t.dia_gb, "number");
    assert.equal(t.phieu_cho, 0);
    assert.deepEqual({ v: t.ngan_sach.van_hanh, tr: t.ngan_sach.tran_ngay }, { v: 15, tr: 1.5 });
    assert.equal(t.ngan_sach.thang_usd, 0);
    assert.equal(t.ngan_sach.phan_tram, 0);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("docTrangThai: đếm hàng đợi/phiếu/gậy/sổ chi đúng, bỏ file lạ và quỹ dự phòng", () => {
  const base = mkTmp();
  try {
    const now = new Date();
    const root = mkRoot(base, {
      queue: ["02-b.md", "01-a.md"],
      running: ["07-dang-chay.md"],
      failed: ["03-x.md"],
      blocked: ["04-y.md"],
      pending: ["p1.json", "p2.json"],
      ledger: LEDGER,
      baton: { holder: "chi-huy", until: new Date(now.getTime() + 20 * 60e3).toISOString(), since: now.toISOString() },
      spend:
        JSON.stringify({ at: now.toISOString(), usd: 1.2 }) +
        "\n" +
        JSON.stringify({ at: now.toISOString(), usd: 9, quy: "du_phong" }) +
        "\n" +
        "khong-phai-json\n",
    });
    ghi(path.join(root, ".agents/night-queue/khong-khop.md"), "x\n");
    ghi(path.join(root, ".agents/night-queue/1-mot.md"), "x\n");
    const t = docTrangThai({ root, now });
    assert.equal(t.hang_doi.cho, 2); // khong-khop.md (không số) và 1-mot.md (một chữ số) không tính
    assert.equal(t.hang_doi.dau, "01-a.md");
    assert.equal(t.hang_doi.running, 1);
    assert.equal(t.hang_doi.failed, 1);
    assert.equal(t.hang_doi.blocked, 1);
    assert.equal(t.phieu_cho, 2);
    assert.equal(t.baton.holder, "chi-huy");
    assert.equal(t.baton.con_han, true);
    assert.equal(t.run_gan_nhat.id, "tk-cu");
    assert.equal(t.ngan_sach.thang_usd, 1.2); // dòng thiếu quy = van_hanh; du_phong bị bỏ
    assert.equal(t.ngan_sach.ngay_usd, 1.2);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

// ---------- keHoach: từng luật ----------

test("keHoach: gậy người khác còn hạn thì không giành việc", () => {
  const hd = keHoach(tt({ baton: { holder: "chi-huy", until: "x", con_han: true }, hang_doi: { cho: 1, running: 0, failed: 0, blocked: 0, dau: "01-a.md" } }));
  assert.deepEqual(loai(hd), ["cho-gay", "sinh-now"]);
  assert.equal(hd[0].holder, "chi-huy");
});

test("keHoach: gậy hết hạn hoặc gậy của chính tick thì lại giao việc", () => {
  const hang = { cho: 1, running: 0, failed: 0, blocked: 0, dau: "01-a.md" };
  const hetHan = keHoach(tt({ baton: { holder: "chi-huy", until: "x", con_han: false }, hang_doi: hang }));
  assert.deepEqual(hetHan[0], { loai: "chay-task", task: "01-a" });
  const cuaTick = keHoach(tt({ baton: { holder: "tick", until: "x", con_han: true }, hang_doi: hang }));
  assert.deepEqual(cuaTick[0], { loai: "chay-task", task: "01-a" });
});

test("keHoach: hàng đợi rỗng gọi trực ca; có task đang chạy thì không giao thêm", () => {
  assert.deepEqual(loai(keHoach(tt())), ["goi-truc-ca", "sinh-now"]);
  const dangChay = keHoach(tt({ hang_doi: { cho: 2, running: 1, failed: 0, blocked: 0, dau: "01-a.md" } }));
  assert.deepEqual(loai(dangChay), ["sinh-now"]);
});

test("keHoach: task đang chạy mà RESULT.json đã có thì verify", () => {
  const hd = keHoach(tt({ hang_doi: { cho: 0, running: 2, failed: 0, blocked: 0, dau: null }, verify_du: ["07-xong"] }));
  assert.deepEqual(loai(hd), ["goi-truc-ca", "verify", "sinh-now"]);
  assert.deepEqual(hd[1], { loai: "verify", task: "07-xong" });
});

test("keHoach: cảnh báo đĩa dưới 40 GB, Fable chạm 80%, phiếu chờ", () => {
  const hd = keHoach(
    tt({ dia_gb: 12.5, ngan_sach: { thang_usd: 12, ngay_usd: 0.4, van_hanh: 15, tran_ngay: 1.5, phan_tram: 80 }, phieu_cho: 3 }),
  );
  assert.deepEqual(loai(hd), ["goi-truc-ca", "canh-bao-dia", "fable-nghi", "goi-team", "sinh-now"]);
  assert.equal(hd[1].dia_gb, 12.5);
  assert.deepEqual(hd[3], { loai: "goi-team", ly_do: "phieu-cho", so: 3 });

  const sach = keHoach(tt({ dia_gb: 120, ngan_sach: { thang_usd: 3, ngay_usd: 0.1, van_hanh: 15, tran_ngay: 1.5, phan_tram: 20 } }));
  assert.deepEqual(loai(sach), ["goi-truc-ca", "sinh-now"]);
});

test("keHoach: STOP/BRAIN_OFF chặn mọi việc khác, kể cả cảnh báo", () => {
  const hd = keHoach(tt({ stop: true, dia_gb: 1, phieu_cho: 5, hang_doi: { cho: 3, running: 0, failed: 0, blocked: 0, dau: "01-a.md" } }));
  assert.deepEqual(loai(hd), ["dung", "sinh-now"]);
  const off = keHoach(tt({ brain_off: true }));
  assert.deepEqual(off, [
    { loai: "dung", ly_do: "BRAIN_OFF" },
    { loai: "sinh-now" },
  ]);
});

// ---------- móc S0 (p34): tách tiến trình, không chờ ----------

// s0.mjs giả: ghi tham số rồi ngủ, để chứng minh tick không chờ tiến trình con.
function mkS0Gia(base) {
  const dir = path.join(base, "brain");
  const out = path.join(base, "s0-calls.log");
  ghi(
    path.join(dir, "s0.mjs"),
    [
      'import fs from "node:fs";',
      `fs.appendFileSync(${JSON.stringify(out)}, process.argv.slice(2).join(" ") + "\\n");`,
      "await new Promise((r) => setTimeout(r, 2500));",
      `fs.appendFileSync(${JSON.stringify(out)} + ".xong", "1\\n");`,
    ].join("\n"),
  );
  return out;
}

function choFile(file, ms = 15_000) {
  const het = Date.now() + ms;
  while (Date.now() < het) {
    if (fs.existsSync(file)) return true;
    spawnSync(process.execPath, ["-e", "setTimeout(()=>{},100)"]);
  }
  return false;
}

test("S0: có s0.json → tách s0.mjs tick, tick đi tiếp ngay, ghi hành động s0:ok", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const calls = mkS0Gia(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"], ledger: LEDGER });
    ghi(
      path.join(root, ".agents/state/s0.json"),
      JSON.stringify({ bat_dau: "2026-12-05", so_dem: 3, ket_thuc: null }),
    );

    const t0 = Date.now();
    const r = chay(tick, ["--shadow", "--once", "--root", root]);
    const ms = Date.now() - t0;
    assert.equal(r.status, 0, r.stderr);
    assert.ok(ms < 2400, `tick phải đi tiếp ngay, không chờ (${ms}ms)`);

    assert.ok(choFile(calls, 15_000), "s0.mjs giả phải được gọi");
    assert.match(fs.readFileSync(calls, "utf8"), new RegExp(`^tick --root ${root}$`, "m"));

    const [d] = docJsonl(root);
    const mocs0 = d.hanh_dong.find((h) => h.loai === "s0");
    assert.deepEqual(mocs0, { loai: "s0", spawn: "ok" });
    // Trước sinh-now, sau các hành động khác
    assert.equal(d.hanh_dong[d.hanh_dong.length - 1].loai, "sinh-now");
    assert.ok(d.hanh_dong.indexOf(mocs0) === d.hanh_dong.length - 2);
    assert.equal(d.hanh_dong[0].loai, "chay-task");
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("S0: không có s0.json thì tick y như cũ, không gọi s0.mjs", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const calls = mkS0Gia(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"], ledger: LEDGER });
    const r = chay(tick, ["--shadow", "--once", "--root", root]);
    assert.equal(r.status, 0, r.stderr);
    const [d] = docJsonl(root);
    assert.equal(d.hanh_dong.some((h) => h.loai === "s0"), false);
    // canh-bao-dia phụ thuộc dung lượng đĩa thật của máy chạy test (ngưỡng 40 GB), không liên
    // quan S0; luật đĩa đã có test riêng qua keHoach(tt({dia_gb})). Bỏ ra để test không đỏ theo máy.
    assert.deepEqual(
      d.hanh_dong.map((h) => h.loai).filter((x) => x !== "canh-bao-dia"),
      ["chay-task", "sinh-now"],
    );
    assert.equal(fs.existsSync(calls), false);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("S0: STOP / BRAIN_OFF / ket_thuc / s0.json hỏng → không tách tiến trình", () => {
  const base = mkTmp();
  try {
    const calls = mkS0Gia(base);
    const tick = mkBrain(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"], ledger: LEDGER });
    const s0f = path.join(root, ".agents/state/s0.json");

    for (const noiDung of [
      JSON.stringify({ bat_dau: "2026-12-05", so_dem: 3, ket_thuc: "2026-12-08T00:30:00.000Z" }),
      "{ hong",
    ]) {
      // ket_thuc: S0 xong thì không gọi s0.mjs nữa (team-tick do móc riêng, test bên dưới).
      ghi(s0f, noiDung);
      assert.equal(chay(tick, ["--shadow", "--once", "--root", root]).status, 0);
      const d = docJsonl(root).pop();
      assert.equal(d.hanh_dong.some((h) => h.loai === "s0"), false);
    }

    ghi(s0f, JSON.stringify({ bat_dau: "2026-12-05", so_dem: 3, ket_thuc: null }));
    ghi(path.join(root, ".agents/STOP"), "");
    assert.equal(chay(tick, ["--shadow", "--once", "--root", root]).status, 0);
    assert.equal(docJsonl(root).pop().hanh_dong.some((h) => h.loai === "s0"), false);
    fs.rmSync(path.join(root, ".agents/STOP"));

    ghi(path.join(root, ".agents/BRAIN_OFF"), "");
    assert.equal(chay(tick, ["--shadow", "--once", "--root", root]).status, 0);
    assert.equal(docJsonl(root).pop().hanh_dong.some((h) => h.loai === "s0"), false);

    assert.equal(fs.existsSync(calls), false);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("S0: s0.json bật nhưng thiếu s0.mjs → ghi s0:thieu, không lỗi", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"], ledger: LEDGER });
    ghi(path.join(root, ".agents/state/s0.json"), JSON.stringify({ bat_dau: "2026-12-05", so_dem: 3 }));
    const r = chay(tick, ["--shadow", "--once", "--root", root]);
    assert.equal(r.status, 0, r.stderr);
    const [d] = docJsonl(root);
    assert.deepEqual(
      d.hanh_dong.find((h) => h.loai === "s0"),
      { loai: "s0", spawn: "thieu" },
    );
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

// ---------- móc team-tick sau S0 (anh Long duyệt 06/12 "Nối team nền") ----------

// team-tick.mjs giả: ghi tham số rồi ngủ, để chứng minh tick không chờ tiến trình con.
function mkTeamGia(base) {
  const dir = path.join(base, "brain");
  const out = path.join(base, "team-calls.log");
  ghi(
    path.join(dir, "team-tick.mjs"),
    [
      'import fs from "node:fs";',
      `fs.appendFileSync(${JSON.stringify(out)}, process.argv.slice(2).join(" ") + "\\n");`,
      "await new Promise((r) => setTimeout(r, 2500));",
    ].join("\n"),
  );
  return out;
}

const S0_XONG = JSON.stringify({ bat_dau: "2026-11-27", so_dem: 6, ket_thuc: "2026-12-03T00:00:26.290Z" });

test("team-tick: S0 đã kết thúc → tách team-tick.mjs tick, không gọi s0.mjs, không chờ", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const s0Calls = mkS0Gia(base);
    const teamCalls = mkTeamGia(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"], ledger: LEDGER });
    ghi(path.join(root, ".agents/state/s0.json"), S0_XONG);

    const t0 = Date.now();
    const r = chay(tick, ["--shadow", "--once", "--root", root]);
    const ms = Date.now() - t0;
    assert.equal(r.status, 0, r.stderr);
    assert.ok(ms < 2400, `tick phải đi tiếp ngay, không chờ (${ms}ms)`);

    assert.ok(choFile(teamCalls, 15_000), "team-tick.mjs giả phải được gọi");
    assert.match(fs.readFileSync(teamCalls, "utf8"), new RegExp(`^tick --root ${root}$`, "m"));
    assert.equal(fs.existsSync(s0Calls), false, "S0 xong thì không gọi s0.mjs");

    const [d] = docJsonl(root);
    const moc = d.hanh_dong.find((h) => h.loai === "team-tick");
    assert.deepEqual(moc, { loai: "team-tick", spawn: "ok" });
    assert.equal(d.hanh_dong[d.hanh_dong.length - 1].loai, "sinh-now");
    assert.equal(d.hanh_dong.indexOf(moc), d.hanh_dong.length - 2);
    assert.equal(d.hanh_dong.some((h) => h.loai === "s0"), false);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("team-tick: S0 đang chạy thì KHÔNG gọi team-tick trực tiếp (s0.mjs đã gọi, tránh gọi đôi)", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const s0Calls = mkS0Gia(base);
    const teamCalls = mkTeamGia(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"], ledger: LEDGER });
    ghi(path.join(root, ".agents/state/s0.json"), JSON.stringify({ bat_dau: "2026-12-05", so_dem: 3, ket_thuc: null }));
    assert.equal(chay(tick, ["--shadow", "--once", "--root", root]).status, 0);
    assert.ok(choFile(s0Calls, 15_000));
    const [d] = docJsonl(root);
    assert.equal(d.hanh_dong.some((h) => h.loai === "team-tick"), false);
    assert.equal(fs.existsSync(teamCalls), false);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("team-tick: STOP / BRAIN_OFF / không có s0.json / s0.json hỏng → không tách", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const teamCalls = mkTeamGia(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"], ledger: LEDGER });
    const s0f = path.join(root, ".agents/state/s0.json");
    const coTeam = () => docJsonl(root).pop().hanh_dong.some((h) => h.loai === "team-tick");

    assert.equal(chay(tick, ["--shadow", "--once", "--root", root]).status, 0);
    assert.equal(coTeam(), false);

    ghi(s0f, "{ hong");
    assert.equal(chay(tick, ["--shadow", "--once", "--root", root]).status, 0);
    assert.equal(coTeam(), false);

    ghi(s0f, S0_XONG);
    ghi(path.join(root, ".agents/STOP"), "");
    assert.equal(chay(tick, ["--shadow", "--once", "--root", root]).status, 0);
    assert.equal(coTeam(), false);
    fs.rmSync(path.join(root, ".agents/STOP"));

    ghi(path.join(root, ".agents/BRAIN_OFF"), "");
    assert.equal(chay(tick, ["--shadow", "--once", "--root", root]).status, 0);
    assert.equal(coTeam(), false);

    assert.equal(fs.existsSync(teamCalls), false);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("team-tick: S0 đã kết thúc nhưng thiếu team-tick.mjs → ghi team-tick:thieu, không lỗi", () => {
  const base = mkTmp();
  try {
    const tick = mkBrain(base);
    const root = mkRoot(base, { queue: ["01-tk-gia.md"], ledger: LEDGER });
    ghi(path.join(root, ".agents/state/s0.json"), S0_XONG);
    const r = chay(tick, ["--shadow", "--once", "--root", root]);
    assert.equal(r.status, 0, r.stderr);
    const [d] = docJsonl(root);
    assert.deepEqual(d.hanh_dong.find((h) => h.loai === "team-tick"), { loai: "team-tick", spawn: "thieu" });
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});
