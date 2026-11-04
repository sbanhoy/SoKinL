// Test P0: rate limit theo IP + cache danh sách project.
import test from "node:test";
import assert from "node:assert/strict";
import { createRateLimiter, clientIp } from "./rate-limit.mjs";
import { listProjects, invalidateProjectList } from "./projects.mjs";

test("rate-limit: cho max lượt rồi chặn 429 kèm retryAfterSec", () => {
  let t = 1_000_000;
  const rl = createRateLimiter({ windowMs: 60_000, max: 5, now: () => t });
  for (let i = 0; i < 5; i++) assert.equal(rl.check("1.2.3.4").ok, true, `lượt ${i + 1} phải qua`);
  const blocked = rl.check("1.2.3.4");
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfterSec >= 1 && blocked.retryAfterSec <= 60);
  assert.equal(blocked.remaining, 0);
});

test("rate-limit: mỗi IP một xô riêng", () => {
  let t = 0;
  const rl = createRateLimiter({ max: 2, now: () => t });
  rl.check("a"); rl.check("a");
  assert.equal(rl.check("a").ok, false);
  assert.equal(rl.check("b").ok, true, "IP khác không bị liên đới");
});

test("rate-limit: hết cửa sổ thì đếm lại từ đầu", () => {
  let t = 0;
  const rl = createRateLimiter({ windowMs: 1000, max: 1, now: () => t });
  assert.equal(rl.check("x").ok, true);
  assert.equal(rl.check("x").ok, false);
  t += 1001;
  assert.equal(rl.check("x").ok, true, "qua cửa sổ phải được lại");
});

test("rate-limit: route nặng dùng hạn mức riêng", () => {
  let t = 0;
  const rl = createRateLimiter({ max: 100, now: () => t });
  for (let i = 0; i < 10; i++) assert.equal(rl.check("ip", 1, 10).ok, true);
  assert.equal(rl.check("ip", 1, 10).ok, false, "hạn mức 10 phải chặn trước hạn mức chung");
});

test("rate-limit: Map không phình vô hạn", () => {
  let t = 0;
  const rl = createRateLimiter({ maxKeys: 50, windowMs: 10, now: () => t });
  for (let i = 0; i < 200; i++) rl.check("ip" + i);
  assert.ok(rl.size <= 60, `size=${rl.size} phải bị dọn`);
});

test("clientIp: ưu tiên cf-connecting-ip, rồi x-forwarded-for, rồi socket", () => {
  assert.equal(clientIp({ headers: { "cf-connecting-ip": "9.9.9.9" }, socket: { remoteAddress: "127.0.0.1" } }), "9.9.9.9");
  assert.equal(clientIp({ headers: { "x-forwarded-for": "8.8.8.8, 10.0.0.1" }, socket: { remoteAddress: "127.0.0.1" } }), "8.8.8.8");
  assert.equal(clientIp({ headers: {}, socket: { remoteAddress: "::1" } }), "::1");
});

test("listProjects: gọi lần 2 lấy từ cache (cùng tham chiếu), invalidate thì dựng lại", () => {
  const a = listProjects({ fresh: true });
  const t0 = process.hrtime.bigint();
  const b = listProjects();
  const warmMs = Number(process.hrtime.bigint() - t0) / 1e6;
  assert.equal(a, b, "cache phải trả cùng mảng");
  assert.ok(warmMs < 5, `cache phải < 5ms, đo được ${warmMs.toFixed(2)}ms`);
  invalidateProjectList();
  const c = listProjects();
  assert.notEqual(b, c, "sau invalidate phải dựng lại mảng mới");
  assert.equal(c.length, a.length);
});
