import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildClientVaultSnapshot, createPortableProjectZip, restoreProjectFromClientSnapshot } from "./ephemeral-vault.mjs";

const ws = fs.mkdtempSync(path.join(os.tmpdir(), "sokinl-vault-loc-"));
try {
  // 1. Dự án ở work/studio/p1
  const p1Dir = path.join(ws, "work", "studio", "p1");
  fs.mkdirSync(path.join(p1Dir, "data"), { recursive: true });
  fs.mkdirSync(path.join(p1Dir, "review"), { recursive: true });
  fs.mkdirSync(path.join(p1Dir, "out"), { recursive: true });
  fs.mkdirSync(path.join(p1Dir, "work"), { recursive: true });
  fs.writeFileSync(path.join(p1Dir, "data", "intake.json"), JSON.stringify({ kit: "tech", clientId: "c1" }));
  fs.writeFileSync(path.join(p1Dir, "data", "plan.json"), JSON.stringify({ title: "P1 Studio" }));

  const snap1 = buildClientVaultSnapshot("p1", ws);
  assert.equal(snap1.projectId, "p1");
  assert.equal(snap1.title, "P1 Studio");

  const zip1 = createPortableProjectZip("p1", ws);
  assert.ok(fs.existsSync(zip1.zipPath));
  assert.ok(zip1.sizeBytes > 0);
  fs.rmSync(zip1.zipPath, { force: true });

  // 2. Dự án cũ ở <ws>/p2 vẫn chạy
  const p2Dir = path.join(ws, "p2");
  fs.mkdirSync(path.join(p2Dir, "data"), { recursive: true });
  fs.mkdirSync(path.join(p2Dir, "review"), { recursive: true });
  fs.mkdirSync(path.join(p2Dir, "out"), { recursive: true });
  fs.mkdirSync(path.join(p2Dir, "work"), { recursive: true });
  fs.writeFileSync(path.join(p2Dir, "data", "intake.json"), JSON.stringify({ kit: "farm", clientId: "c2" }));
  fs.writeFileSync(path.join(p2Dir, "data", "plan.json"), JSON.stringify({ title: "P2 Legacy" }));

  const snap2 = buildClientVaultSnapshot("p2", ws);
  assert.equal(snap2.projectId, "p2");
  assert.equal(snap2.title, "P2 Legacy");

  const zip2 = createPortableProjectZip("p2", ws);
  assert.ok(fs.existsSync(zip2.zipPath));
  fs.rmSync(zip2.zipPath, { force: true });

  // 3. restoreProjectFromClientSnapshot ưu tiên work/studio nếu đã có, hoặc tạo đúng chỗ
  const res1 = restoreProjectFromClientSnapshot({ projectId: "p1", intake: { kit: "tech" } }, ws);
  assert.equal(res1.ok, true);
  assert.ok(fs.existsSync(path.join(p1Dir, "data", "intake.json")));

  // 4. id ../x hoặc không tồn tại -> ném lỗi như cũ
  assert.throws(() => buildClientVaultSnapshot("../x", ws), /Không tìm thấy project/);
  assert.throws(() => buildClientVaultSnapshot("khong-ton-tai", ws), /Không tìm thấy project/);
  assert.throws(() => createPortableProjectZip("khong-ton-tai", ws), /không tồn tại/);

  console.log("test-vault-location: PASS");
} finally {
  fs.rmSync(ws, { recursive: true, force: true });
}
