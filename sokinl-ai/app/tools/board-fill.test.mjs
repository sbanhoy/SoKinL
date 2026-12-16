import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fillProject } from "./board-fill.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.resolve(HERE, "..", "..", "..");
const KIT_DIR = path.join(WORKSPACE, "kits", "kit-system-decode");

test("fillProject báo rõ lý do timeout khi generate ném lỗi 3 lần", async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "board-fill-timeout-"));
  let calls = 0;
  try {
    await assert.rejects(
      () =>
        fillProject({
          dir,
          kit: "system-decode",
          kitDir: KIT_DIR,
          prompt: "Giải thích bên trong chiếc đồng hồ cơ",
          generate: async () => {
            calls += 1;
            throw new Error("timeout");
          },
        }),
      (err) => {
        assert.match(err.message, /LLM không trả lời/);
        assert.match(err.message, /timeout/);
        assert.match(err.message, /lượt 1: timeout/);
        assert.match(err.message, /lượt 3: timeout/);
        return true;
      },
    );
    assert.equal(calls, 3);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("fillProject báo rõ lý do parse khi generate trả rác 3 lần", async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "board-fill-parse-"));
  let calls = 0;
  try {
    await assert.rejects(
      () =>
        fillProject({
          dir,
          kit: "system-decode",
          kitDir: KIT_DIR,
          prompt: "Giải thích bên trong chiếc đồng hồ cơ",
          generate: async () => {
            calls += 1;
            return "rác không phải JSON hợp lệ";
          },
        }),
      (err) => {
        assert.match(err.message, /LLM không trả lời/);
        assert.match(err.message, /không parse được JSON/);
        assert.match(err.message, /lượt 1:/);
        assert.match(err.message, /lượt 3:/);
        return true;
      },
    );
    assert.equal(calls, 3);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
