// tools/brain/truc-ca-l1.test.mjs — test cho truc-ca-l1.mjs (P3 L1). Thư mục tạm, run-task/verify giả.
// Chạy: node --test tools/brain/truc-ca-l1.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { buoc, nhan, CONG_TAC, KHOANG_PHUT, HET_GIO_PHUT } from "./truc-ca-l1.mjs";

function ws() {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), "l1-"));
  fs.mkdirSync(path.join(r, ".agents/state"), { recursive: true });
  fs.mkdirSync(path.join(r, ".agents/tasks"), { recursive: true });
  return r;
}
function ghi(f, s) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, s);
}
function script(r, ten, rc, them = "") {
  const f = path.join(r, `${ten}.sh`);
  ghi(f, `#!/bin/bash\n${them}\nexit ${rc}\n`);
  return f;
}
const bat = (r) => ghi(path.join(r, CONG_TAC), "");
const tt = (r) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(r, ".agents/state/truc-ca-l1.json"), "utf8"));
  } catch {
    return null;
  }
};

test("công tắc tắt: trả null, không ghi gì", () => {
  const r = ws();
  assert.equal(buoc(r, { goiTrucCa: true, gayHolder: "" }), null);
  assert.equal(fs.existsSync(path.join(r, ".agents/state/truc-ca-l1.jsonl")), false);
});

test("không phải lúc gọi trực ca / gậy người khác: nghỉ", () => {
  const r = ws();
  bat(r);
  assert.equal(buoc(r, { goiTrucCa: false, gayHolder: "" }).ly_do, "co-viec");
  assert.equal(buoc(r, { goiTrucCa: true, gayHolder: "chi-huy" }).ly_do, "gay");
});

test("ca trước chưa đủ khoảng: nghỉ", () => {
  const r = ws();
  bat(r);
  const now = new Date("2026-12-09T05:00:00Z");
  const truoc = new Date(now.getTime() - (KHOANG_PHUT - 5) * 60000).toISOString();
  ghi(path.join(r, ".agents/state/truc-ca.jsonl"), `${JSON.stringify({ at: truoc, ngay: "2026-12-09", id: "x" })}\n`);
  assert.equal(buoc(r, { goiTrucCa: true, gayHolder: "", now }).ly_do, "chua-du-khoang");
});

test("giao: sinh task thật, gọi run-task với BATON_AS=tick, ghi trạng thái", async () => {
  const r = ws();
  bat(r);
  const dau = path.join(r, "goi.txt");
  const rt = script(r, "rt", 0, `echo "$1 $2 $BATON_AS" > "${dau}"`);
  const k = buoc(r, { goiTrucCa: true, gayHolder: "tick", env: { ...process.env, TRUC_CA_RUN_TASK: rt } });
  assert.equal(k.pha, "giao");
  assert.match(k.id, /^truc-ca-\d{8}-\d{4}$/);
  assert.ok(fs.existsSync(path.join(r, ".agents/tasks", `${k.id}.md`)));
  assert.equal(tt(r).id, k.id);
  for (let i = 0; i < 50 && !fs.existsSync(dau); i++) await new Promise((s) => setTimeout(s, 50));
  assert.equal(fs.readFileSync(dau, "utf8").trim(), `${k.id} 2700 tick`);
  // Lượt sau, ca chưa xong: chờ, không giao ca mới.
  assert.equal(buoc(r, { goiTrucCa: true, gayHolder: "", env: { ...process.env, TRUC_CA_RUN_TASK: rt } }).pha, "cho");
});

test("ca xong + verify xanh: chép task và phiếu, không ghi đè", () => {
  const r = ws();
  bat(r);
  const id = "truc-ca-20261209-0700";
  ghi(path.join(r, ".agents/state/truc-ca-l1.json"), JSON.stringify({ id, at: new Date().toISOString() }));
  ghi(path.join(r, ".agents/runs", id, "finished"), "1");
  ghi(path.join(r, ".agents/night-queue-shadow", id, "a.md"), "moi");
  ghi(path.join(r, ".agents/night-queue-shadow", id, "b.md"), "moi");
  ghi(path.join(r, ".agents/night-queue-shadow", id, "_archive/c.md"), "khong");
  ghi(path.join(r, ".agents/decisions/shadow-truc-ca", id, "p.json"), "{}");
  ghi(path.join(r, ".agents/night-queue/b.md"), "cu");
  const k = buoc(r, { goiTrucCa: true, gayHolder: "", env: { ...process.env, TRUC_CA_VERIFY: script(r, "v", 0) } });
  assert.deepEqual(k, { pha: "nhan", id, task: 1, phieu: 1 });
  assert.equal(fs.readFileSync(path.join(r, ".agents/night-queue/a.md"), "utf8"), "moi");
  assert.equal(fs.readFileSync(path.join(r, ".agents/night-queue/b.md"), "utf8"), "cu");
  assert.equal(fs.existsSync(path.join(r, ".agents/night-queue/c.md")), false);
  assert.ok(fs.existsSync(path.join(r, ".agents/decisions/pending/p.json")));
  assert.equal(tt(r), null);
});

test("ca xong + verify đỏ: không chép gì", () => {
  const r = ws();
  bat(r);
  const id = "truc-ca-20261209-0800";
  ghi(path.join(r, ".agents/state/truc-ca-l1.json"), JSON.stringify({ id, at: new Date().toISOString() }));
  ghi(path.join(r, ".agents/runs", id, "finished"), "1");
  ghi(path.join(r, ".agents/night-queue-shadow", id, "a.md"), "x");
  const k = buoc(r, { goiTrucCa: true, gayHolder: "", env: { ...process.env, TRUC_CA_VERIFY: script(r, "v", 1) } });
  assert.equal(k.pha, "verify-fail");
  assert.equal(fs.existsSync(path.join(r, ".agents/night-queue/a.md")), false);
  assert.match(fs.readFileSync(path.join(r, ".agents/state/truc-ca-l1.jsonl"), "utf8"), /verify-fail/);
});

test("ca quá giờ: bỏ ca", () => {
  const r = ws();
  bat(r);
  const now = new Date("2026-12-09T05:00:00Z");
  const at = new Date(now.getTime() - (HET_GIO_PHUT + 1) * 60000).toISOString();
  ghi(path.join(r, ".agents/state/truc-ca-l1.json"), JSON.stringify({ id: "truc-ca-x", at }));
  assert.equal(buoc(r, { goiTrucCa: true, gayHolder: "", now }).pha, "het-gio");
  assert.equal(tt(r), null);
});

test("nhan: ca không đề xuất gì → rỗng", () => {
  const r = ws();
  assert.deepEqual(nhan(r, "truc-ca-none"), { task: [], phieu: [], trung: [] });
});
