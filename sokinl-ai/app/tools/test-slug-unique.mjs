import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const ws = mkdtempSync(path.join(os.tmpdir(), "sokinl-slug-test-"));
process.env.SOKINL_WORKSPACE = ws;

const { slugTaken, uniqueSlug } = await import("../projects.mjs");
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,60}$/;

try {
  // (a) Empty workspace -> returns base
  assert.equal(slugTaken("ban-kho-muc"), false);
  assert.equal(uniqueSlug("ban-kho-muc"), "ban-kho-muc");

  // (b) work/studio/<base> exists -> returns <base>-2
  mkdirSync(path.join(ws, "work", "studio", "ban-kho-muc"), { recursive: true });
  assert.equal(slugTaken("ban-kho-muc"), true);
  assert.equal(uniqueSlug("ban-kho-muc"), "ban-kho-muc-2");

  // (c) <base> and <base>-2 exist -> returns <base>-3
  mkdirSync(path.join(ws, "work", "studio", "ban-kho-muc-2"), { recursive: true });
  assert.equal(uniqueSlug("ban-kho-muc"), "ban-kho-muc-3");

  // Workspace root and kits/ also count as taken
  mkdirSync(path.join(ws, "root-proj"), { recursive: true });
  assert.equal(uniqueSlug("root-proj"), "root-proj-2");
  mkdirSync(path.join(ws, "kits", "kit-proj"), { recursive: true });
  assert.equal(uniqueSlug("kit-proj"), "kit-proj-2");

  // (d) 61-char base -> truncated so result + suffix fits ^[a-z0-9][a-z0-9-]{0,60}$
  const longBase = "a".repeat(61);
  mkdirSync(path.join(ws, "work", "studio", longBase), { recursive: true });
  const gotLong = uniqueSlug(longBase);
  assert.notEqual(gotLong, longBase);
  assert.ok(gotLong.length <= 61, `expected length <= 61, got ${gotLong.length}`);
  assert.match(gotLong, SLUG_RE);
  assert.ok(gotLong.endsWith("-2"));

  console.log("PASS test-slug-unique (4/4 cases)");
} finally {
  rmSync(ws, { recursive: true, force: true });
}
