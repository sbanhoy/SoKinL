// plan-phieu.test.mjs — test nguồn phiếu "don-plan" (tools/brain/plan-phieu.mjs).
// Mọi root đều trong os.tmpdir(); không tạo phiếu thật trong $WS.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { docMoc, timPlanBoDo, bomPhieuPlan } from "./plan-phieu.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS = path.resolve(HERE, "..", "..");
const SCHEMA = path.join(WS, ".agents", "decisions", "schema.json");
const LO_TRINH = path.join(WS, "map", "kenh", "lo-trinh.md");
const NOW = "2026-12-05T20:00:00+07:00";
const NGAY = 24 * 3600 * 1000;

function root() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "plan-phieu-t-"));
  fs.mkdirSync(path.join(d, ".agents", "decisions"), { recursive: true });
  fs.mkdirSync(path.join(d, ".agents", "state"), { recursive: true });
  fs.mkdirSync(path.join(d, "map", "kenh"), { recursive: true });
  fs.mkdirSync(path.join(d, "docs", "superpowers", "plans", "briefs"), { recursive: true });
  fs.copyFileSync(SCHEMA, path.join(d, ".agents", "decisions", "schema.json"));
  fs.copyFileSync(LO_TRINH, path.join(d, "map", "kenh", "lo-trinh.md"));
  // Fixture phải tự chứa: options của schema đồng bộ theo bảng mốc của lo-trinh vừa copy.
  // Không đồng bộ thì test đỏ mỗi lần map/kenh/lo-trinh.md thật có mốc mới nhanh hơn schema
  // đã commit (đúng luật bảo vệ "schema lệch lộ trình", xem test ngay dưới).
  const sf = path.join(d, ".agents", "decisions", "schema.json");
  const s = JSON.parse(fs.readFileSync(sf, "utf8"));
  s.loai["don-plan"].options = ["dong", ...docMoc(d).map((i) => `noi-${i}`), "hoan", "chuyen-anh"];
  fs.writeFileSync(sf, JSON.stringify(s, null, 2));
  return d;
}

// Ghi plan + đặt mtime lùi về trước NOW một số ngày (để luật 7 ngày đo được, không phụ thuộc đồng hồ)
function plan(r, ten, noiDung, luiNgay = 10, progress = null, luiProgressNgay = null) {
  const p = path.join(r, "docs", "superpowers", "plans", `${ten}.md`);
  fs.writeFileSync(p, noiDung);
  const ms = Date.parse(NOW) - luiNgay * NGAY;
  fs.utimesSync(p, new Date(ms), new Date(ms));
  if (progress !== null) {
    const pp = path.join(r, "docs", "superpowers", "plans", `${ten}.progress.md`);
    fs.writeFileSync(pp, progress);
    const pms = Date.parse(NOW) - (luiProgressNgay ?? luiNgay) * NGAY;
    fs.utimesSync(pp, new Date(pms), new Date(pms));
  }
  return p;
}

function pend(r) {
  const d = path.join(r, ".agents", "decisions", "pending");
  try {
    return fs.readdirSync(d).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(d, f), "utf8")));
  } catch {
    return [];
  }
}

test("docMoc: lấy đúng ID mốc theo thứ tự bảng lộ trình", () => {
  const r = root();
  const ids = docMoc(r);
  assert.ok(ids.length >= 5, `phải có >=5 mốc, đang ${ids.length}`);
  assert.equal(ids[0], "M1208-TAP1");
  assert.equal(ids[ids.length - 1], "M-NEN");
  assert.deepEqual(new Set(ids).size, ids.length);
});

test("bỏ dở: còn ô [ ] và quá 7 ngày; plan xong hoặc mới đổi thì bỏ", () => {
  const r = root();
  plan(r, "2026-10-01-a-bo-do", "# Plan A\n\n**Goal:** làm A\n\n- [ ] b1\n- [x] b2\n", 10);
  plan(r, "2026-10-02-b-xong", "# Plan B\n- [x] a\n- [x] b\n", 10);
  plan(r, "2026-10-03-c-moi", "# Plan C\n- [ ] a\n", 2);
  plan(r, "2026-10-04-d-khong-o", "# Plan D\nkhông có ô nào\n", 10);

  const ds = timPlanBoDo({ root: r, now: NOW });
  assert.deepEqual(ds.map((x) => x.plan), ["2026-10-01-a-bo-do"]);

  const a = ds[0];
  assert.equal(a.path, "docs/superpowers/plans/2026-10-01-a-bo-do.md");
  assert.equal(a.mo, 1);
  assert.equal(a.xong, 1);
  assert.equal(a.tieu_de, "Plan A");
  assert.equal(a.muc_tieu, "làm A");
  assert.equal(a.ngay_doi, new Date(Date.parse(NOW) - 10 * NGAY).toISOString());
});

test("ngưỡng ngày: ngay=7 mặc định, ngay=30 thì bỏ plan mới hơn", () => {
  const r = root();
  plan(r, "2026-10-01-a", "# A\n- [ ] a\n", 10);
  plan(r, "2026-10-02-b", "# B\n- [ ] b\n", 20);
  // cũ nhất trước: b lùi 20 ngày, a lùi 10 ngày
  assert.deepEqual(timPlanBoDo({ root: r, now: NOW }).map((x) => x.plan), ["2026-10-02-b", "2026-10-01-a"]);
  assert.deepEqual(timPlanBoDo({ root: r, now: NOW, ngay: 15 }).map((x) => x.plan), ["2026-10-02-b"]);
  assert.deepEqual(timPlanBoDo({ root: r, now: NOW, ngay: 30 }).map((x) => x.plan), []);
});

test("progress.md: có ô [ ] và mtime mới hơn vẫn tính là bỏ dở; mtime progress làm mốc ngày đổi", () => {
  const r = root();
  // plan xong hết nhưng progress còn ô trống, progress mới đổi 2 ngày → chưa quá 7 ngày
  plan(r, "2026-10-04-d-progress", "# Plan D\n- [x] a\n- [x] b\n", 10, "# progress D\n- [ ] còn lại\n", 2);
  // plan xong hết, progress cũ → bỏ dở (đếm ô của cả hai file)
  plan(r, "2026-10-05-e-progress", "# Plan E\n- [x] a\n", 10, "tiến độ\n- [ ] thêm\n", 10);

  const ds = timPlanBoDo({ root: r, now: NOW });
  assert.deepEqual(ds.map((x) => x.plan), ["2026-10-05-e-progress"]);
  // d-progress: progress mới (2 ngày) nên bị loại khỏi danh sách dù plan cũ
  assert.ok(!ds.some((x) => x.plan === "2026-10-04-d-progress"));

  const e = ds[0];
  assert.equal(e.xong, 1);
  assert.equal(e.mo, 1);
  // ngay_doi = max(mtime plan, mtime progress) = mtime progress
  assert.equal(e.ngay_doi, new Date(Date.parse(NOW) - 10 * NGAY).toISOString());
});

test("progress mới kéo plan cũ ra khỏi danh sách, progress cũ không cứu plan mới", () => {
  const r = root();
  plan(r, "2026-10-01-a", "# A\n- [ ] a\n", 10);
  plan(r, "2026-10-01-a", "# A\n- [ ] a\n", 10, "- [ ] con\n", 1);
  const ds = timPlanBoDo({ root: r, now: NOW });
  assert.deepEqual(ds.map((x) => x.plan), []);
});

test("thứ tự: ngay_doi tăng dần rồi theo tên", () => {
  const r = root();
  plan(r, "2026-10-01-cung-ngay-z", "# Z\n- [ ] a\n", 10);
  plan(r, "2026-10-01-cung-ngay-a", "# A\n- [ ] a\n", 10);
  plan(r, "2026-10-02-moi-hon", "# M\n- [ ] a\n", 8);
  plan(r, "2026-10-03-cu-nhat", "# C\n- [ ] a\n", 20);
  const ds = timPlanBoDo({ root: r, now: NOW });
  assert.deepEqual(ds.map((x) => x.plan), [
    "2026-10-03-cu-nhat",
    "2026-10-01-cung-ngay-a",
    "2026-10-01-cung-ngay-z",
    "2026-10-02-moi-hon",
  ]);
});

test("lọc tên: chỉ file ngay trong thư mục, đúng regex, bỏ *.progress.md", () => {
  const r = root();
  plan(r, "2026-10-01-hop-le", "# H\n- [ ] a\n", 10);
  fs.writeFileSync(path.join(r, "docs", "superpowers", "plans", "README.md"), "# README\n- [ ] a\n");
  // Phải lùi mtime: hàm lọc theo "đã bỏ dở > 7 ngày" so với mốc cố định NOW.
  // Ghi bằng đồng hồ thật thì file luôn "mới", test đỏ vĩnh viễn từ 2026-11-28.
  const cu = new Date(Date.parse(NOW) - 10 * NGAY);
  const briefs = path.join(r, "docs", "superpowers", "plans", "2026-10-07-briefs.md");
  fs.writeFileSync(briefs, "# B\n- [ ] a\n");
  fs.utimesSync(briefs, cu, cu);
  fs.writeFileSync(path.join(r, "docs", "superpowers", "plans", "briefs", "2026-10-07-g.md"), "# G\n- [ ] a\n");
  fs.mkdirSync(path.join(r, "docs", "superpowers", "plans", "2026-10-07-thu-muc"));
  fs.writeFileSync(path.join(r, "docs", "superpowers", "plans", "2026-10-07-thu-muc", "2026-10-07-trong.md"), "# T\n- [ ] a\n");

  const ds = timPlanBoDo({ root: r, now: NOW });
  assert.deepEqual(ds.map((x) => x.plan), ["2026-10-01-hop-le", "2026-10-07-briefs"]);
  assert.ok(!ds.some((x) => x.plan.includes("README")));
});

test("bomPhieuPlan: tôn trọng toiDa, cũ nhất trước, phiếu đúng chuẩn don-plan", () => {
  const r = root();
  plan(r, "2026-10-01-a", "# Plan A\n\n**Goal:** mục tiêu A\n\n- [ ] b1\n- [x] b2\n", 10);
  plan(r, "2026-10-02-b", "# Plan B\n- [ ] b\n", 9);
  plan(r, "2026-10-03-c", "# Plan C\n- [ ] c\n", 8);

  const kq = bomPhieuPlan({ root: r, now: NOW, toiDa: 2 });
  assert.equal(kq.ok, true);
  assert.equal(kq.tao, 2);
  assert.equal(kq.con_lai, 1);
  assert.equal(kq.ids.length, 2);

  const ps = pend(r);
  assert.deepEqual(ps.map((x) => x.tham_so.plan).sort(), ["2026-10-01-a", "2026-10-02-b"]);
  const schema = JSON.parse(fs.readFileSync(path.join(r, ".agents", "decisions", "schema.json"), "utf8"));
  for (const x of ps) {
    assert.equal(x.loai, "don-plan");
    assert.equal(x.risk, "R2");
    assert.equal(x.mac_dinh, "hoan");
    assert.equal(x.chon_dsh, null);
    assert.equal(x.nguoi_tao, "tick");
    assert.equal(x.risk_khai, null);
    assert.deepEqual(x.options, schema.loai["don-plan"].options);
    assert.ok(x.bang_chung.includes(`docs/superpowers/plans/${x.tham_so.plan}.md`));
    assert.ok(typeof x.boi_canh === "string" && x.boi_canh.length > 0 && x.boi_canh.length <= 800);
    assert.match(x.tieu_de, /^Plan bỏ dở: /);
  }
  const a = ps.find((x) => x.tham_so.plan === "2026-10-01-a");
  assert.match(a.boi_canh, /1 ô chưa xong \/ 1 ô đã xong/);
  assert.match(a.boi_canh, /mục tiêu: mục tiêu A/);
});

test("bomPhieuPlan: bỏ plan đã có phiếu ở pending, done hoặc shadow", () => {
  const r = root();
  plan(r, "2026-10-01-a", "# A\n- [ ] a\n", 10);
  plan(r, "2026-10-02-b", "# B\n- [ ] b\n", 10);
  plan(r, "2026-10-03-c", "# C\n- [ ] c\n", 10);

  assert.equal(bomPhieuPlan({ root: r, now: NOW, toiDa: 3 }).tao, 3);
  const ps = pend(r);
  assert.equal(ps.length, 3);

  const base = path.join(r, ".agents", "decisions");
  fs.mkdirSync(path.join(base, "shadow"), { recursive: true });
  // chuyển 2 phiếu: một sang shadow, một sang done → seed lại không được tạo lại
  const theoTen = (n) => ps.find((x) => x.tham_so.plan === n);
  const a = theoTen("2026-10-01-a");
  const b = theoTen("2026-10-02-b");
  fs.renameSync(path.join(base, "pending", `${a.id}.json`), path.join(base, "shadow", `${a.id}.json`));
  fs.mkdirSync(path.join(base, "done"), { recursive: true });
  fs.renameSync(path.join(base, "pending", `${b.id}.json`), path.join(base, "done", `${b.id}.json`));

  const kq = bomPhieuPlan({ root: r, now: NOW, toiDa: 5 });
  assert.equal(kq.ok, true);
  assert.equal(kq.tao, 0);
  assert.equal(pend(r).length, 1);
  assert.deepEqual(pend(r).map((x) => x.tham_so.plan), ["2026-10-03-c"]);
});

test("bomPhieuPlan: lần 2, 3 không tạo trùng", () => {
  const r = root();
  plan(r, "2026-10-01-a", "# A\n- [ ] a\n", 10);
  plan(r, "2026-10-02-b", "# B\n- [ ] b\n", 10);
  assert.equal(bomPhieuPlan({ root: r, now: NOW, toiDa: 1 }).tao, 1);
  const l2 = bomPhieuPlan({ root: r, now: NOW, toiDa: 1 });
  assert.equal(l2.tao, 1);
  assert.equal(l2.con_lai, 0);
  const l3 = bomPhieuPlan({ root: r, now: NOW, toiDa: 5 });
  assert.equal(l3.tao, 0);
  assert.equal(l3.ids.length, 0);
  assert.equal(pend(r).length, 2);
});

test("bomPhieuPlan: lộ trình có mốc mới mà schema chưa có → từ chối, không tạo, không ghi sổ", () => {
  const r = root();
  plan(r, "2026-10-01-a", "# A\n- [ ] a\n", 10);
  const f = path.join(r, "map", "kenh", "lo-trinh.md");
  const txt = fs.readFileSync(f, "utf8");
  fs.writeFileSync(f, txt.replace(/(\|\s*`M-NEN`[^\n]*\n)/, "$1| `M3112-MOI` | **31/12** | mốc thử | — |\n"));

  const kq = bomPhieuPlan({ root: r, now: NOW });
  assert.equal(kq.ok, false);
  assert.equal(kq.loi, "schema-lech-lo-trinh");
  assert.equal(pend(r).length, 0);
  assert.equal(fs.existsSync(path.join(r, ".agents", "state", "decision-ledger.jsonl")), false);
});

test("bomPhieuPlan: schema thiếu loai don-plan → từ chối", () => {
  const r = root();
  plan(r, "2026-10-01-a", "# A\n- [ ] a\n", 10);
  const f = path.join(r, ".agents", "decisions", "schema.json");
  const s = JSON.parse(fs.readFileSync(f, "utf8"));
  delete s.loai["don-plan"];
  fs.writeFileSync(f, JSON.stringify(s, null, 2));
  const kq = bomPhieuPlan({ root: r, now: NOW });
  assert.equal(kq.ok, false);
  assert.equal(kq.loi, "schema-thieu-don-plan");
  assert.equal(pend(r).length, 0);
});

test("timPlanBoDo: thư mục plans không tồn tại → mảng rỗng", () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "plan-phieu-rong-"));
  assert.deepEqual(timPlanBoDo({ root: d, now: NOW }), []);
});
