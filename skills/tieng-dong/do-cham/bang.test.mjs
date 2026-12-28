import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { docBang, mocTieng } from "./bang.mjs";
import { WS, docJson } from "./may-do.mjs";
const T = join(dirname(fileURLToPath(import.meta.url)), ".."), B = docBang(join(T, "BANG-GHEP.tsv")), C = docJson(join(T, "cham.json")), K = docJson(join(T, "kho/kho-tieng.json"));
test("đủ 89 kiểu, đúng số thứ tự chuẩn, không sót không thừa", () => {
  const chuan = readFileSync(join(WS, "assets/reusable/hieu-ung/premium/melissaorta/THU-TU.tsv"), "utf8").trim().split("\n").slice(1).map((d) => d.split("\t"));
  assert.equal(chuan.length, 89); for (const [so, ten] of chuan) assert.equal(B.get(ten)?.so, so, ten);
  assert.equal([...B.values()].filter((x) => /^\d+$/.test(x.so)).length, 89);
});
test("mọi tệp và nhóm trong bảng đều có trong kho tiếng", () => { for (const [k, v] of B) for (const l of v.lop) assert.ok(l.tep ? K[l.tep] : Object.values(K).some((x) => x.loai === l.nhom), `${k}: ${l.tep ?? l.nhom}`); });
test("mọi kiểu ra được mốc, nằm trong lúc chữ còn trên hình; bậc 1 không quá 3 tiếng trừ gõ và đếm", () => {
  for (const [so, c] of Object.entries(C)) { const b = B.get(c.ten); assert.ok(b, c.ten); const m = mocTieng(b.lop, c, { fps: 30, bd: 8, tin: 50 });
    for (const x of m) assert.ok(x.f >= 0 && x.f <= c.dai + 1, `${so} ${c.ten} ${x.moc} ${x.f}`);
    assert.ok(m.filter((x) => x.bac === 1 && !["go", "dem"].includes(x.nhom)).length <= 3, `${so} ${c.ten}`); }
});
test("kiểu có chớp trong bảng thì số đo cũng thấy chớp, ở ít nhất một biến thể", () => {
  for (const [k, v] of B) if (v.lop.some((l) => l.moc === "chop")) assert.ok(Object.values(C).some((c) => c.ten === k && c.chop.length), k); });
const KHO = join(WS, "assets/reusable/hieu-ung/premium/melissaorta/tieng"), DUYET = docBang(join(KHO, "BANG-TIENG.tsv")), TEP = docJson(join(KHO, "tieng.json"));
test("bảng đã duyệt 28/12: đủ 89 bộ, mỗi mã có tệp, 6 bộ im, mỗi bộ có tiếng ra được mốc ở mọi cảnh mẫu", () => {
  assert.equal(DUYET.size, 89); assert.deepEqual([...DUYET.values()].filter((b) => !b.lop.length).map((b) => b.so), ["26", "49", "56", "57", "85", "86"]);
  for (const b of DUYET.values()) for (const l of b.lop) assert.ok(readFileSync(join(KHO, TEP[l.nhom].tep)).length > 1000);
  for (const [so, c] of Object.entries(C)) { const b = DUYET.get(c.ten); for (const l of b.lop) { const m = mocTieng([l], c, { fps: 30, bd: 8, tin: 50 }); assert.ok(m.length, `${so} ${c.ten} ${l.nhom}@${l.moc} không ra mốc`); for (const x of m) assert.ok(x.f >= 0 && x.f <= c.dai + 1, `${so} ${l.moc} ${x.f}`); } }
});
