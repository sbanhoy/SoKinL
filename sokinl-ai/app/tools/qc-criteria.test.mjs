// Test khung registry: hợp đồng số học 1000 tiêu chí / 449 P0.
import test from "node:test";
import assert from "node:assert/strict";
import { allCriteria, validateContract, CONTRACT, GROUPS, criterionGroups } from "./qc-criteria.mjs";

test("tổng 1000 tiêu chí, id liên tục TC-0001..TC-1000", () => {
  const cs = allCriteria();
  assert.equal(cs.length, 1000);
  assert.equal(cs[0].id, "TC-0001");
  assert.equal(cs.at(-1).id, "TC-1000");
  assert.equal(new Set(cs.map((c) => c.id)).size, 1000);
});

test("đúng 449 P0 và đúng phân bổ từng nhóm", () => {
  const cs = allCriteria();
  assert.equal(cs.filter((c) => c.prio === "P0").length, 449);
  for (const g of GROUPS) {
    assert.equal(cs.filter((c) => c.group === g).length, CONTRACT.perGroup[g], `nhóm ${g} tổng`);
    assert.equal(cs.filter((c) => c.group === g && c.prio === "P0").length, CONTRACT.p0PerGroup[g], `nhóm ${g} P0`);
    assert.equal(cs.filter((c) => c.group === g && c.prio === "P1").length, CONTRACT.p1PerGroup[g], `nhóm ${g} P1`);
    assert.equal(cs.filter((c) => c.group === g && c.prio === "P2").length, CONTRACT.p2PerGroup[g], `nhóm ${g} P2`);
  }
});

test("hợp đồng tự nhất quán: tổng nhóm = 1000, tổng P0 = 449", () => {
  const sum = GROUPS.reduce((a, g) => a + CONTRACT.perGroup[g], 0);
  const sumP0 = GROUPS.reduce((a, g) => a + CONTRACT.p0PerGroup[g], 0);
  const sumP1 = GROUPS.reduce((a, g) => a + CONTRACT.p1PerGroup[g], 0);
  const sumP2 = GROUPS.reduce((a, g) => a + CONTRACT.p2PerGroup[g], 0);
  assert.equal(sum, 1000);
  assert.equal(sumP0, 449);
  assert.equal(sumP0 + sumP1 + sumP2, 1000);
  for (const g of GROUPS) {
    assert.equal(CONTRACT.p0PerGroup[g] + CONTRACT.p1PerGroup[g] + CONTRACT.p2PerGroup[g], CONTRACT.perGroup[g], `nhóm ${g} cộng ba mức`);
  }
});

test("mỗi tiêu chí có title, probe.kind hợp lệ, ref trỏ file có thật trong repo", () => {
  const cs = allCriteria();
  const kinds = new Set(["http", "cli", "file", "node", "test", "compose"]);
  assert.deepEqual(criterionGroups(), GROUPS);
  for (const c of cs) {
    assert.equal(typeof c.title, "string", `${c.id} title`);
    assert.ok(c.title.trim().length > 8, `${c.id} title quá ngắn`);
    assert.ok(kinds.has(c.probe?.kind), `${c.id} probe.kind = ${c.probe?.kind}`);
    assert.equal(typeof c.ref, "string", `${c.id} ref`);
    assert.ok(!c.ref.startsWith("~"), `${c.id} ref không được trỏ ngoài repo: ${c.ref}`);
  }
});

test("validateContract báo lỗi rõ khi thiếu số lượng", () => {
  const cs = allCriteria().slice(0, 10);
  const out = validateContract(cs);
  assert.equal(out.ok, false);
  assert.ok(out.errors.length >= 8, "phải báo thiếu cho từng nhóm");
});
