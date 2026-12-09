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

// Dựng hàng đợi + phiếu chờ + sổ run cho ảnh chụp (p42).
function mkAnhChup(root, { soRun = 7, note = null } = {}) {
  const Q = path.join(root, ".agents/night-queue");
  fs.mkdirSync(Q, { recursive: true });
  for (const f of ["README.md", "a-that.md", "_nhap.md", ".an.md"]) fs.writeFileSync(path.join(Q, f), "x\n");
  fs.mkdirSync(path.join(root, ".agents/decisions/pending"), { recursive: true });
  fs.writeFileSync(path.join(root, ".agents/decisions/pending/p1.json"), "{}\n");
  fs.writeFileSync(path.join(root, ".agents/decisions/pending/p2.json"), "{}\n");
  const dong = ["id,started,finished,sec,exit,result_status,qc_pass,qc_total,note"];
  for (let i = 1; i <= soRun; i++) {
    const n = String(i).padStart(2, "0");
    dong.push(`ledgerid-${n},2026-11-27 01:00:00,2026-11-27 01:10:00,600,0,done,3,3,${note ?? `done: rc=0`}`);
  }
  fs.writeFileSync(path.join(root, ".agents/state/run-ledger.csv"), dong.join("\n") + "\n");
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

// ---- p42: ngân sách + ảnh chụp lúc tạo ca ----

test("ngân sách: đúng thứ tự ngay sau tiêu đề, trước ## Vai", () => {
  const root = mkroot();
  const r = run(root, ["tao", "--shadow", "--now", "2026-11-27T10:00:00+07:00"]);
  assert.equal(r.code, 0);
  const text = fs.readFileSync(path.join(root, ".agents/tasks", `${r.json.id}.md`), "utf8");
  const lines = text.split("\n");
  for (const s of [
    "## Ngân sách (đọc trước, bắt buộc)",
    "- Tối đa 12 lần đọc hoặc chạy lệnh để khảo sát; quá số đó thì dừng khảo sát và viết đầu ra.",
    "- Viết mỗi đề xuất ra file ngay khi chốt, không đợi đủ bộ rồi mới viết.",
    "- Tới phút 12 mà chưa có đề xuất nào: ghi RESULT `done`, 0 đề xuất, kèm danh sách ứng viên đã thấy (mỗi cái 1 dòng).",
    '- Không quét `.agents/tasks/` (hơn 400 file) và không đọc bộ kiểm: dùng ảnh chụp bên dưới. Muốn biết bộ kiểm đầu ra đòi gì thì đọc mục "Đầu ra".',
  ]) {
    assert.ok(lines.includes(s), `thiếu dòng ngân sách: ${s}`);
  }
  const iNgan = lines.indexOf("## Ngân sách (đọc trước, bắt buộc)");
  const iAnh = lines.indexOf("## Ảnh chụp lúc tạo ca");
  const iVai = lines.indexOf("## Vai");
  assert.ok(iNgan > 0 && iAnh > iNgan && iVai > iAnh, `thứ tự sai: ${iNgan}/${iAnh}/${iVai}`);
});

test("ảnh chụp: hàng đợi bỏ README/ẩn/nháp, đếm phiếu, ID mốc, 5 dòng sổ cuối", () => {
  const root = mkroot();
  mkAnhChup(root, { soRun: 7 });
  const r = run(root, ["tao", "--shadow", "--now", "2026-11-27T10:00:00+07:00"]);
  assert.equal(r.code, 0);
  const text = fs.readFileSync(path.join(root, ".agents/tasks", `${r.json.id}.md`), "utf8");
  assert.ok(text.includes("## Ảnh chụp lúc tạo ca"));
  assert.ok(text.includes("- Hàng đợi thật: 1 task chờ"), "chỉ a-that.md là task chờ");
  assert.ok(text.includes("- Phiếu chờ: 2"));
  assert.ok(text.includes("- ID mốc: M1208-TAP1"));
  assert.ok(text.includes("M2412-NIGHT10") && text.includes("M-NEN"));
  for (const i of ["03", "04", "05", "06", "07"]) assert.ok(text.includes(`ledgerid-${i}`), `thiếu run ${i}`);
  for (const i of ["01", "02"]) assert.ok(!text.includes(`ledgerid-${i}`), `thừa run ${i}`);
  const dong = text.split("\n").filter((l) => l.startsWith("  - ledgerid-"));
  assert.equal(dong.length, 5, "đúng 5 dòng sổ");
  assert.match(dong[0], /^ {2}- ledgerid-03 · done · done: rc=0$/);
});

test("ảnh chụp: note cắt 80 ký tự", () => {
  const root = mkroot();
  mkAnhChup(root, { soRun: 1, note: "x".repeat(200) });
  const r = run(root, ["tao", "--shadow", "--now", "2026-11-27T10:00:00+07:00"]);
  assert.equal(r.code, 0);
  const text = fs.readFileSync(path.join(root, ".agents/tasks", `${r.json.id}.md`), "utf8");
  const dong = text.split("\n").find((l) => l.startsWith("  - ledgerid-01"));
  assert.ok(dong, "phải có dòng sổ");
  assert.equal(dong.endsWith("x".repeat(80)), true, `note phải cắt còn 80: ${dong.length}`);
  assert.ok(!dong.includes("x".repeat(81)));
});

test("ảnh chụp: thiếu sổ run và thiếu thư mục phiếu thì ghi (chưa có sổ) / 0", () => {
  const root = mkroot();
  const r = run(root, ["tao", "--shadow", "--now", "2026-11-27T10:00:00+07:00"]);
  assert.equal(r.code, 0);
  const text = fs.readFileSync(path.join(root, ".agents/tasks", `${r.json.id}.md`), "utf8");
  assert.ok(text.includes("  - (chưa có sổ)"), "thiếu sổ phải ghi (chưa có sổ)");
  assert.ok(text.includes("- Phiếu chờ: 0"), "thiếu thư mục pending = 0");
  assert.ok(text.includes("- Hàng đợi thật: 0 task chờ"), "thiếu hàng đợi = 0");
});

// ---- p44: 5 run MỚI NHẤT theo cột `finished`, không phải 5 dòng cuối file ----

test("ảnh chụp: sổ xáo thứ tự thì lấy 5 run có finished mới nhất, mới nhất đứng trước", () => {
  const root = mkroot();
  // Cố ý xáo: run mới nhất nằm giữa, run cũ nhất nằm cuối, có dòng finished rỗng và dòng sai dạng.
  const dong = [
    "id,started,finished,sec,exit,result_status,qc_pass,qc_total,note",
    "moi-3,2026-11-27 12:00:00,2026-11-27 12:30:00,1,0,done,1,1,",
    "moi-1,2026-11-27 14:00:00,2026-11-27 14:30:00,1,0,done,1,1,",
    "cu-a,2026-11-01 10:00:00,2026-11-01 10:30:00,1,0,done,1,1,",
    "moi-5,2026-11-26 09:00:00,2026-11-26 09:30:00,1,0,failed,0,1,",
    "moi-2,2026-11-27 13:00:00,2026-11-27 13:30:00,1,0,done,1,1,",
    "hong,2026-11-27 15:00:00,,1,0,missing,,,",
    "moi-4,2026-11-27 11:00:00,2026-11-27 11:30:00,1,0,done,1,1,",
    "cu-b,2026-10-20 10:00:00,2026-10-20 10:30:00,1,0,done,1,1,",
    "sai-dang,2026-11-27 16:00:00,27/11/2026 16:30,1,0,done,1,1,",
    "cu-c,2026-10-21 10:00:00,2026-10-21 10:30:00,1,0,done,1,1,",
  ];
  fs.writeFileSync(path.join(root, ".agents/state/run-ledger.csv"), dong.join("\n") + "\n");
  const r = run(root, ["tao", "--shadow", "--now", "2026-11-27T17:00:00+07:00"]);
  assert.equal(r.code, 0);
  const text = fs.readFileSync(path.join(root, ".agents/tasks", `${r.json.id}.md`), "utf8");
  const sec = text.split("## Ảnh chụp lúc tạo ca")[1].split("\n## ")[0];
  const got = sec
    .split("\n")
    .filter((l) => l.startsWith("  - moi-") || l.startsWith("  - cu-") || l.startsWith("  - hong") || l.startsWith("  - sai-dang"))
    .map((l) => l.slice(4).split(" · ")[0]);
  assert.deepEqual(got, ["moi-1", "moi-2", "moi-3", "moi-4", "moi-5"], `thứ tự sai: ${got.join(" ")}`);
  assert.equal(got.length, 5, "đúng 5 dòng");
  for (const x of ["cu-a", "cu-b", "cu-c", "hong", "sai-dang"]) {
    assert.ok(!text.includes(`  - ${x} ·`), `lọt dòng ${x}`);
  }
});

test("ảnh chụp: finished bằng nhau thì giữ nguyên thứ tự trong sổ (không đảo), vẫn đúng 5 dòng", () => {
  const root = mkroot();
  mkAnhChup(root, { soRun: 7 });
  const r = run(root, ["tao", "--shadow", "--now", "2026-11-27T10:00:00+07:00"]);
  assert.equal(r.code, 0);
  const text = fs.readFileSync(path.join(root, ".agents/tasks", `${r.json.id}.md`), "utf8");
  const dong = text.split("\n").filter((l) => l.startsWith("  - ledgerid-"));
  assert.deepEqual(
    dong.map((l) => l.slice(4, 15)),
    ["ledgerid-03", "ledgerid-04", "ledgerid-05", "ledgerid-06", "ledgerid-07"],
  );
});

test("task sinh ra ngắn: ≤ 90 dòng kể cả khi sổ run dài", () => {
  const root = mkroot();
  mkAnhChup(root, { soRun: 50, note: "n".repeat(300) });
  const r = run(root, ["tao", "--shadow", "--now", "2026-11-27T10:00:00+07:00"]);
  assert.equal(r.code, 0);
  const text = fs.readFileSync(path.join(root, ".agents/tasks", `${r.json.id}.md`), "utf8");
  const n = text.split("\n").length;
  assert.ok(n <= 90, `task phải ≤ 90 dòng, đang ${n}`);
});
