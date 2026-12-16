import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.resolve(HERE, "generate-schematic.mjs");

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "test-gen-schematic-"));
try {
  const dataDir = path.join(tmpDir, "data");
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, "intake.json"), JSON.stringify({ prompt: "thử", kit: "kids-story" }));

  const inputPath = path.join(dataDir, "schematic.json");
  const outputPath = path.join(tmpDir, "out.svg");
  fs.writeFileSync(
    inputPath,
    JSON.stringify({
      title: "Test Schematic",
      parts: [{ id: "p1", name: "Base", layer: "1", x: 0, y: 0, z: 0, dimensions: [10, 10, 5] }],
    }),
  );

  const res = spawnSync(process.execPath, [SCRIPT, inputPath, outputPath], {
    cwd: tmpDir,
    timeout: 15000,
    encoding: "utf8",
  });

  assert.equal(res.error, undefined, `spawnSync error: ${res.error?.message}`);
  assert.equal(res.signal, null, `expected null signal, got ${res.signal}`);
  assert.equal(res.status, 0, `expected status 0, got ${res.status}; stderr=${res.stderr}`);
  assert.ok(fs.existsSync(outputPath), "output SVG should exist");
  const svg = fs.readFileSync(outputPath, "utf8").trim();
  assert.ok(svg.startsWith("<?xml") || svg.startsWith("<svg"), "output should start with <?xml or <svg");
  console.log("test-generate-schematic-exit: ok");
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
