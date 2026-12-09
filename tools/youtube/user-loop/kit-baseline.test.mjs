import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildBaseline, readBaseline } from "./kit-baseline.mjs";

test("chấm kit có mẫu, bỏ kit thiếu mẫu vào missing, ghi file", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kb-"));
  fs.mkdirSync(path.join(dir, "out/g3-samples/tech"), { recursive: true });
  fs.writeFileSync(path.join(dir, "out/g3-samples/tech/master-9x16.mp4"), "x");
  fs.mkdirSync(path.join(dir, "out/g3-samples/unboxing"), { recursive: true });
  const out = path.join(dir, "base.json");
  const r = await buildBaseline({
    root: dir,
    outFile: out,
    kits: ["tech", "unboxing"],
    scorer: async () => ({ diem: 76, muc: { A1: 3 }, at: "2026-11-11T00:00:00Z" }),
  });
  assert.equal(r.count, 1);
  assert.deepEqual(r.missing, ["unboxing"]);
  assert.equal(readBaseline(out).tech.diem, 76);
  assert.equal(readBaseline(out).tech.source, "g3-sample");
});

test("scorer ném lỗi thì kit vào failed, không làm hỏng cả lần chấm", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kb-fail-"));
  fs.mkdirSync(path.join(dir, "out/g3-samples/farm"), { recursive: true });
  fs.writeFileSync(path.join(dir, "out/g3-samples/farm/master-9x16.mp4"), "x");
  const out = path.join(dir, "base.json");
  const r = await buildBaseline({
    root: dir, outFile: out, kits: ["farm"],
    scorer: async () => { throw new Error("LLM chết"); },
  });
  assert.equal(r.count, 0);
  assert.deepEqual(r.failed, ["farm"]);
  assert.equal(r.ok, false);
});

test("readBaseline thiếu file trả {} để chỗ gọi không phải bắt lỗi", () => {
  assert.deepEqual(readBaseline("/tmp/khong-co-file-baseline.json"), {});
});

test("dryRun không ghi file", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kb-dry-"));
  fs.mkdirSync(path.join(dir, "out/g3-samples/tech"), { recursive: true });
  fs.writeFileSync(path.join(dir, "out/g3-samples/tech/master-9x16.mp4"), "x");
  const out = path.join(dir, "base.json");
  await buildBaseline({ root: dir, outFile: out, kits: ["tech"], dryRun: true, scorer: async () => ({ diem: 70 }) });
  assert.equal(fs.existsSync(out), false);
});
