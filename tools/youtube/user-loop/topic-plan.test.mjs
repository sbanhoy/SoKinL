import test from "node:test";
import assert from "node:assert/strict";
import { ANGLES, pickAngle, pushHistory } from "./topic-plan.mjs";

test("12 góc, id duy nhất", () => {
  assert.equal(ANGLES.length, 12);
  assert.equal(new Set(ANGLES.map((a) => a.id)).size, 12);
});

test("cùng kit, 3 ngày liên tiếp ra 3 góc khác nhau", () => {
  const seen = new Set();
  let history = {};
  for (const day of [3, 4, 5]) {
    const a = pickAngle({ kitId: "tech", dayIndex: day, shift: "06h", history });
    seen.add(a.id);
    history = pushHistory(history, "tech", { angle: a.id, shift: "06h", date: `2026-11-${day}` });
  }
  assert.equal(seen.size, 3);
});

test("tất định: cùng đầu vào cho cùng kết quả", () => {
  const h = { tech: [{ angle: "chi-phi-that" }] };
  assert.deepEqual(
    pickAngle({ kitId: "tech", dayIndex: 3, shift: "06h", history: h }),
    pickAngle({ kitId: "tech", dayIndex: 3, shift: "06h", history: h }),
  );
});

test("06h và 17h cùng ngày khác góc", () => {
  const a = pickAngle({ kitId: "tech", dayIndex: 3, shift: "06h" });
  const b = pickAngle({ kitId: "tech", dayIndex: 3, shift: "17h" });
  assert.notEqual(a.id, b.id);
});

test("history thiếu kit hoặc undefined không ném", () => {
  assert.ok(pickAngle({ kitId: "moi-kit", dayIndex: 1, shift: "06h" }).id);
  assert.ok(pickAngle({ kitId: "moi-kit", dayIndex: 1, shift: "06h", history: undefined }).id);
});

test("pushHistory giữ 3 phần tử/kit, kit khác không bị ảnh hưởng", () => {
  let h = { farm: [{ angle: "a" }, { angle: "b" }, { angle: "c" }] };
  h = pushHistory(h, "farm", { angle: "d", shift: "06h", date: "2026-11-11" });
  assert.deepEqual(h.farm.map((x) => x.angle), ["b", "c", "d"]);
  assert.equal(h.farm[0].date, undefined);
  h = pushHistory(h, "tech", { angle: "x", shift: "17h", date: "2026-11-11" });
  assert.equal(h.tech.length, 1);
});

test("12 vòng liên tiếp cùng kit: không lặp góc nào trong 3 lần gần nhất", () => {
  let history = {};
  const order = [];
  for (let day = 1; day <= 12; day++) {
    const a = pickAngle({ kitId: "farm", dayIndex: day, shift: "06h", history });
    const recent = (history.farm || []).slice(-3).map((x) => x.angle);
    assert.ok(!recent.includes(a.id), `ngày ${day} lặp góc ${a.id}`);
    order.push(a.id);
    history = pushHistory(history, "farm", { angle: a.id, shift: "06h", date: `2026-11-${day}` });
  }
  assert.equal(new Set(order).size, 12);
});
