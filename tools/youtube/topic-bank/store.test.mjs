import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readBank, writeBank, emptyBank } from "./store.mjs";

function tempFile() {
  const dir = mkdtempSync(join(tmpdir(), "topic-bank-"));
  return join(dir, "bank.json");
}

function sampleBank(updatedAt, firstTitle) {
  return {
    schemaVersion: 1,
    updatedAt,
    kits: {
      comic: {
        kitId: "comic",
        generation: 1,
        topics: [{ title: firstTitle, status: "new" }],
      },
    },
  };
}

test("đọc file chưa có thì trả kho rỗng, không tạo file", () => {
  const file = tempFile();
  const bank = readBank(file);
  assert.equal(bank.schemaVersion, 1);
  assert.deepEqual(bank.kits, {});
  assert.equal(typeof bank.updatedAt, "string");
  assert.deepEqual(emptyBank().kits, {});
  assert.equal(existsSync(file), false);
});

test("ghi rồi đọc lại khớp nguyên bản", () => {
  const file = tempFile();
  const bank = sampleBank("2026-11-12T00:00:00.000Z", "A");
  writeBank(file, bank);
  assert.deepEqual(readBank(file), bank);
});

test("ghi lần hai thì bản cũ nằm trong <file>.bak.json", () => {
  const file = tempFile();
  const first = sampleBank("2026-11-12T00:00:00.000Z", "A");
  const second = sampleBank("2026-11-12T09:00:00.000Z", "B");
  writeBank(file, first);
  assert.equal(existsSync(`${file}.bak.json`), false);
  writeBank(file, second);
  assert.deepEqual(readBank(file), second);
  assert.equal(existsSync(`${file}.bak.json`), true);
  assert.deepEqual(JSON.parse(readFileSync(`${file}.bak.json`, "utf8")), first);
});

test("ghi atomic: không để lại file tạm", () => {
  const file = tempFile();
  writeBank(file, sampleBank("2026-11-12T00:00:00.000Z", "A"));
  const leftovers = readdirSync(join(file, "..")).filter((name) => name.includes(".tmp"));
  assert.deepEqual(leftovers, []);
});
