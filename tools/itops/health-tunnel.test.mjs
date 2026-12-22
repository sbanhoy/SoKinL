import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkProcessTunnel } from "./health.mjs";

test("co file danh dau studio-tren-vm thi khong coi tunnel tren Mac la loi", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "itops-"));
  fs.mkdirSync(path.join(root, ".agents/state"), { recursive: true });
  fs.writeFileSync(path.join(root, ".agents/state/studio-tren-vm"), "");
  const r = await checkProcessTunnel(root);
  assert.equal(r.status, "pass");
  assert.match(r.detail, /SoKinL-VMW/);
  fs.rmSync(root, { recursive: true, force: true });
});
