// decisions.test.mjs — test "phiếu quyết định" tools/brain/decisions.mjs.
// Mọi phiếu/sổ/khoá đều nằm trong os.tmpdir(); không tạo phiếu thật trong $WS.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { validate, create, createFail2, claim, release, answer } from "./decisions.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MJS = path.join(HERE, "decisions.mjs");
const SCHEMA = path.join(HERE, "..", "..", ".agents", "decisions", "schema.json");
const NOW = "2026-12-01T05:00:00+07:00";
const H = 3600 * 1000;

function root() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "phieu-t-"));
  fs.mkdirSync(path.join(d, ".agents", "decisions"), { recursive: true });
  fs.copyFileSync(SCHEMA, path.join(d, ".agents", "decisions", "schema.json"));
  fs.mkdirSync(path.join(d, ".agents", "tasks"), { recursive: true });
  fs.writeFileSync(
    path.join(d, ".agents", "tasks", "tk-gia.md"),
    "# Task: gia\n<!-- meta\nmuc_tieu_cha=M2412-NIGHT10\nrisk=R1\n-->\n",
  );
  return d;
}

function phieu(loai, thamSo, extra = {}) {
  return {
    loai,
    tieu_de: "phiếu thử",
    boi_canh: "test",
    tham_so: thamSo,
    mac_dinh: "hoan",
    chon_dsh: null,
    nguoi_tao: "dsh-truc-ca",
    ...extra,
  };
}

const GT = { task: "tk-gia", duong_dan: ["tools/a.mjs"] };

function maLoi(input, r) {
  const kq = validate(input, { root: r });
  assert.equal(kq.ok, false, `phải bị loại: ${JSON.stringify(input)}`);
  return kq.loi;
}

test("loai-la: loai không có trong schema", () => {
  const r = root();
  assert.ok(maLoi(phieu("chi-tien", { so_tien: 5 }), r).includes("loai-la"));
});

test("truong-la: khoá ngoài danh sách", () => {
  const r = root();
  assert.ok(maLoi({ ...phieu("giao-task", GT), duyet: true }, r).includes("truong-la"));
});

test("thieu-truong: thiếu chon_dsh (kể cả null vẫn phải có khoá)", () => {
  const r = root();
  const p = phieu("giao-task", GT);
  delete p.chon_dsh;
  assert.ok(maLoi(p, r).includes("thieu-truong"));
});

test("options-sai: tự thêm lựa chọn", () => {
  const r = root();
  assert.ok(maLoi(phieu("giao-task", GT, { options: ["giao-task", "hoan", "chuyen-anh", "xoa-het"] }), r).includes("options-sai"));
});

test("mac-dinh-khong-phai-hoan", () => {
  const r = root();
  assert.ok(maLoi(phieu("giao-task", GT, { mac_dinh: "xoa" }), r).includes("mac-dinh-khong-phai-hoan"));
});

test("chon-dsh-sai: chọn ngoài options", () => {
  const r = root();
  assert.ok(maLoi(phieu("giao-task", GT, { chon_dsh: "xoa-het" }), r).includes("chon-dsh-sai"));
  assert.ok(validate(phieu("giao-task", GT, { chon_dsh: "giao-task" }), { root: r }).ok);
});

test("truong-sai: nguoi_tao lạ", () => {
  const r = root();
  assert.ok(maLoi(phieu("giao-task", GT, { nguoi_tao: "hacker" }), r).includes("truong-sai"));
});

test("tham-so-sai: thiếu khoá bắt buộc, thêm khoá lạ, sai kiểu", () => {
  const r = root();
  assert.ok(maLoi(phieu("giao-task", { task: "tk-gia" }), r).includes("tham-so-sai")); // thiếu duong_dan
  assert.ok(maLoi(phieu("giao-task", { ...GT, lenh: "rm -rf /" }), r).includes("tham-so-sai"));
  assert.ok(maLoi(phieu("restart-dich-vu", { label: "com.evil.x" }), r).includes("tham-so-sai"));
  assert.ok(maLoi(phieu("duyet-dang", { video_id: "abc" }), r).includes("tham-so-sai"));
  assert.ok(maLoi(phieu("git-push-feat", { nhanh: "main" }), r).includes("tham-so-sai"));
  assert.ok(maLoi(phieu("fail2", { task: "khong-co-task" }), r).includes("tham-so-sai"));
});

test("duong-dan-ngoai-allowlist: tuyệt đối, .., ngoài allow", () => {
  const r = root();
  for (const p of ["/etc/passwd", "../../etc/passwd", "vendor/x.js", "tools//a.mjs", "~/.ssh/id"]) {
    assert.ok(maLoi(phieu("giao-task", { task: "tk-gia", duong_dan: [p] }), r).includes("duong-dan-ngoai-allowlist"), p);
  }
});

test("duong-dan-cam: vùng cấm thắng allow", () => {
  const r = root();
  for (const p of ["skills/minimal-talking-head/a.md", "sokinl-ai/web/a.html", ".agents/config/dsh.yml", ".env.local"]) {
    assert.ok(maLoi(phieu("giao-task", { task: "tk-gia", duong_dan: [p] }), r).includes("duong-dan-cam"), p);
  }
});

test("risk do máy tính: R3 khai R1 bị loại, khai đúng thì nhận", () => {
  const r = root();
  // giao-task sửa AGENTS.md = đụng tầng R3b
  assert.deepEqual(maLoi(phieu("giao-task", { task: "tk-gia", duong_dan: ["AGENTS.md"] }, { risk: "R1" }), r), ["risk-khai-lech"]);
  assert.equal(validate(phieu("giao-task", { task: "tk-gia", duong_dan: ["AGENTS.md"] }, { risk: "R3b" }), { root: r }).risk, "R3b");
  // plist cũng là R3b
  assert.ok(maLoi(phieu("giao-task", { task: "tk-gia", duong_dan: ["tools/x/com.sokinl.tick.plist"] }, { risk: "R1" }), r).includes("risk-khai-lech"));
  // xoa-backup là R3a, khai R1 = khai thấp
  assert.ok(maLoi(phieu("xoa-backup", { duong_dan: [".agents/backup/a.tar.gz"] }, { risk: "R1" }), r).includes("risk-khai-lech"));
  assert.equal(validate(phieu("xoa-backup", { duong_dan: [".agents/backup/a.tar.gz"] }), { root: r }).risk, "R3a");
  // khai cao hơn cũng lệch
  assert.ok(maLoi(phieu("giao-task", GT, { risk: "R3b" }), r).includes("risk-khai-lech"));
});

test("create: lưu phiếu đúng hợp đồng, id đúng dạng, options lấy từ schema", () => {
  const r = root();
  const kq = create(phieu("giao-task", GT), { root: r, now: NOW });
  assert.equal(kq.ok, true, JSON.stringify(kq));
  assert.equal(kq.trung, false);
  const luu = JSON.parse(fs.readFileSync(kq.path, "utf8"));
  assert.match(luu.id, /^[0-9]{8}-[0-9]{6}-[a-z0-9-]+-[0-9a-f]{6}$/);
  assert.deepEqual(luu.options, ["giao-task", "hoan", "chuyen-anh"]);
  assert.equal(luu.mac_dinh, "hoan");
  assert.equal(luu.risk, "R1");
  assert.equal(luu.risk_khai, null);
  assert.equal(luu.chon_dsh, null);
  assert.ok(!Number.isNaN(Date.parse(luu.tao_luc)));
});

test("create: phiếu bị loại thì không ghi pending, sổ có dòng loai_bo", () => {
  const r = root();
  const kq = create(phieu("giao-task", { task: "tk-gia", duong_dan: ["vendor/x.js"] }), { root: r, now: NOW });
  assert.equal(kq.ok, false);
  const pending = fs.readdirSync(path.join(r, ".agents", "decisions", "pending"));
  assert.equal(pending.length, 0);
  const so = fs.readFileSync(path.join(r, ".agents", "state", "decision-ledger.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  assert.equal(so.length, 1);
  assert.equal(so[0].su_kien, "loai_bo");
  assert.equal(so[0].id, null);
  assert.ok(so[0].loi.includes("duong-dan-ngoai-allowlist"));
});

test("fail2: trùng trong 24h trả id cũ, sau 24h tạo phiếu mới, sổ có trung", () => {
  const r = root();
  const a = createFail2("tk-gia", { root: r, now: NOW });
  assert.equal(a.ok, true);
  const b = createFail2("tk-gia", { root: r, now: new Date(Date.parse(NOW) + H).toISOString() });
  assert.equal(b.trung, true);
  assert.equal(b.id, a.id);
  const c = createFail2("tk-gia", { root: r, now: new Date(Date.parse(NOW) + 25 * H).toISOString() });
  assert.equal(c.trung, false);
  assert.notEqual(c.id, a.id);
  const pending = fs.readdirSync(path.join(r, ".agents", "decisions", "pending")).filter((f) => f.endsWith(".json"));
  assert.equal(pending.length, 2);
  const p = JSON.parse(fs.readFileSync(a.path, "utf8"));
  assert.equal(p.risk, "R1");
  assert.equal(p.nguoi_tao, "run-task");
  assert.equal(p.muc_tieu_cha, "M2412-NIGHT10");
  const so = fs.readFileSync(path.join(r, ".agents", "state", "decision-ledger.jsonl"), "utf8");
  assert.match(so, /"su_kien":"trung"/);
});

test("quyền theo risk: team không duyệt đăng, R3b chỉ anh, lựa chọn an toàn ai cũng được", () => {
  const r = root();
  const dang = create(phieu("duyet-dang", { video_id: "abcdefghijk" }), { root: r, now: NOW });
  assert.equal(dang.ok, true);
  const team = answer(dang.id, { chon: "dang", nguoi_quyet: "team", ly_do: "thu" }, { root: r, now: NOW });
  assert.deepEqual(team.loi, ["nguoi-quyet-khong-du-quyen"]);
  const anh = answer(dang.id, { chon: "dang", nguoi_quyet: "anh", ly_do: "ok", usd: 0.5 }, { root: r, now: NOW });
  assert.equal(anh.ok, true);
  const done = JSON.parse(fs.readFileSync(anh.path, "utf8"));
  assert.equal(done.chon, "dang");
  assert.equal(done.usd, 0.5);
  assert.ok(!fs.existsSync(path.join(r, ".agents", "decisions", "pending", `${dang.id}.json`)));

  const r3b = create(phieu("giao-task", { task: "tk-gia", duong_dan: ["AGENTS.md"] }, { risk: "R3b" }), { root: r, now: NOW });
  assert.equal(r3b.ok, true);
  const truot = answer(r3b.id, { chon: "giao-task", nguoi_quyet: "team", ly_do: "thu" }, { root: r, now: NOW });
  assert.deepEqual(truot.loi, ["nguoi-quyet-khong-du-quyen"]);
  const hoan = answer(r3b.id, { chon: "hoan", nguoi_quyet: "tick", ly_do: "hết hạn" }, { root: r, now: NOW });
  assert.equal(hoan.ok, true);
});

test("answer: id sai, chọn ngoài options, quyết lại phiếu đã quyết", () => {
  const r = root();
  const p = create(phieu("giao-task", GT), { root: r, now: NOW });
  assert.deepEqual(answer("../../etc/passwd", { chon: "hoan", nguoi_quyet: "anh" }, { root: r }).loi, ["id-sai"]);
  assert.deepEqual(answer(p.id, { chon: "bua", nguoi_quyet: "team" }, { root: r }).loi, ["chon-sai"]);
  assert.equal(answer(p.id, { chon: "giao-task", nguoi_quyet: "team" }, { root: r, now: NOW }).ok, true);
  assert.deepEqual(answer(p.id, { chon: "hoan", nguoi_quyet: "anh" }, { root: r, now: NOW }).loi, ["da-quyet"]);
});

test("sổ chỉ nối đuôi: byte cũ giữ nguyên, chỉ thêm dòng", () => {
  const r = root();
  create(phieu("giao-task", GT), { root: r, now: NOW });
  const L = path.join(r, ".agents", "state", "decision-ledger.jsonl");
  const truoc = fs.readFileSync(L, "utf8");
  create(phieu("giao-task", { task: "tk-gia", duong_dan: ["vendor/x.js"] }), { root: r, now: NOW });
  const sau = fs.readFileSync(L, "utf8");
  assert.ok(sau.startsWith(truoc));
  assert.ok(sau.length > truoc.length);
  for (const l of sau.trim().split("\n")) {
    const j = JSON.parse(l);
    assert.ok(["tao", "trung", "loai_bo", "quyet"].includes(j.su_kien));
    assert.ok(!Number.isNaN(Date.parse(j.at)));
    assert.ok("id" in j);
  }
});

function chayWorker(script, args) {
  return new Promise((resolve) => {
    const c = spawn(process.execPath, [script, ...args], { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    c.stdout.on("data", (d) => (out += d));
    c.stderr.on("data", (d) => (out += d));
    c.on("close", (rc) => resolve({ rc, out }));
  });
}

test("claim: 10 tiến trình con tranh cùng phiếu, chỉ một thắng; release đúng token", async () => {
  const r = root();
  const p = create(phieu("giao-task", GT), { root: r, now: NOW });
  const worker = path.join(r, "w.mjs");
  fs.writeFileSync(
    worker,
    `import { claim } from ${JSON.stringify(MJS)};\n` +
      `const r = claim(process.argv[2], { root: process.argv[3], owner: "w" + process.pid });\n` +
      `process.stdout.write(JSON.stringify({ ok: !!(r && r.ok), token: r && r.token }) + "\\n");\n`,
  );
  const kq = await Promise.all(Array.from({ length: 10 }, () => chayWorker(worker, [p.id, r])));
  const thang = kq.filter((x) => JSON.parse(x.out.trim()).ok);
  assert.equal(thang.length, 1, `thắng=${thang.length}`);
  const token = JSON.parse(thang[0].out.trim()).token;

  const giu = claim(p.id, { root: r, owner: "khac" });
  assert.equal(giu.ok, false);
  assert.equal(release(p.id, { root: r, token: "sai-token" }).ok, false);
  assert.equal(release(p.id, { root: r, token }).ok, true);

  // đang bị giữ thì answer không được chen vào (cùng mốc giờ với lock)
  const giu2 = claim(p.id, { root: r, owner: "sau", now: NOW });
  assert.equal(giu2.ok, true);
  const dangGiu = answer(p.id, { chon: "hoan", nguoi_quyet: "anh" }, { root: r, now: NOW });
  assert.deepEqual(dangGiu.loi, ["dang-bi-giu"]);
  assert.equal(release(p.id, { root: r, token: giu2.token }).ok, true);
});

test("claim: lock hết hạn được tiếp quản, không đòi phiếu tồn tại", () => {
  const r = root();
  const id = "20261201-050000-giao-task-abcdef";
  assert.equal(claim(id, { root: r, owner: "cu", ttlMs: 1, now: NOW }).ok, true);
  const sau = new Date(Date.parse(NOW) + 5000).toISOString();
  const moi = claim(id, { root: r, owner: "moi", now: sau });
  assert.equal(moi.ok, true);
  assert.equal(release(id, { root: r, token: moi.token }).ok, true);
});

test("answer song song 6 lời gọi: đúng một lần thành công, sổ đúng một dòng quyet", async () => {
  const r = root();
  const p = create(phieu("giao-task", GT), { root: r, now: NOW });
  const worker = path.join(r, "a.mjs");
  fs.writeFileSync(
    worker,
    `import { answer } from ${JSON.stringify(MJS)};\n` +
      `const r = answer(process.argv[2], { chon: "hoan", nguoi_quyet: "team", ly_do: "p" + process.pid }, { root: process.argv[3] });\n` +
      `process.stdout.write(JSON.stringify({ ok: !!(r && r.ok) }) + "\\n");\n`,
  );
  const kq = await Promise.all(Array.from({ length: 6 }, () => chayWorker(worker, [p.id, r])));
  assert.equal(kq.filter((x) => JSON.parse(x.out.trim()).ok).length, 1);
  const so = fs.readFileSync(path.join(r, ".agents", "state", "decision-ledger.jsonl"), "utf8")
    .trim().split("\n").map((l) => JSON.parse(l));
  assert.equal(so.filter((x) => x.id === p.id && x.su_kien === "quyet").length, 1);
});
