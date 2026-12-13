// Test đơn vị cho 3 hành vi MCP của QC-1000 nhóm B (không mạng):
//   TC-0137 — studio_create_project không chết khi project mới chưa có snapshots/.
//   TC-0176 — studio_export_user_vault không lộ đường dẫn tuyệt đối của máy chủ.
//   TC-0178 — studio_open_framejam báo lỗi có kiểm soát, thông điệp không kèm đường dẫn tuyệt đối.
// Workspace được trỏ vào thư mục tạm để test không ghi vào repo thật.
import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const WORKSPACE = fs.mkdtempSync(path.join(os.tmpdir(), "sokinl-mcp-test-"));
process.env.SOKINL_WORKSPACE = WORKSPACE;

const { executeStudioMcpTool, handleMcpJsonRpc } = await import("./mcp-server.mjs");

const ABS = /\/(Users|home|private|Applications|Volumes|opt|srv)\//;

after(() => {
  fs.rmSync(WORKSPACE, { recursive: true, force: true });
});

test("TC-0137: create_project trên project chưa có snapshots vẫn trả reviewId, ghi storyboardPending", async () => {
  const res = await executeStudioMcpTool("studio_create_project", {
    kitId: "farm",
    prompt: "qc1000 unit kiem tra tao project mcp",
    personaMode: "casual",
  });
  assert.equal(res.ok, true);
  assert.match(res.projectId, /^qc1000-/);
  assert.match(res.reviewId, /^rev_/);
  assert.equal(res.storyboardPending, true, "thiếu snapshots/ phải báo storyboardPending chứ không ném lỗi");
  assert.equal(fs.existsSync(path.join(WORKSPACE, res.projectId)), true);
});

test("TC-0178: open_framejam project chưa có media trả -32000 và không lộ đường dẫn tuyệt đối", async () => {
  const emptyId = "qc1000-unit-khong-media";
  fs.mkdirSync(path.join(WORKSPACE, emptyId, "data"), { recursive: true });

  const res = await handleMcpJsonRpc({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: { name: "studio_open_framejam", arguments: { projectId: emptyId } },
  });
  assert.ok(res.error, "phải trả lỗi handler");
  assert.equal(res.error.code, -32000);
  assert.equal(ABS.test(res.error.message), false, `thông điệp lộ đường dẫn: ${res.error.message}`);
});

test("TC-0176: export_user_vault không lộ đường dẫn tuyệt đối nhúng trong store", async () => {
  const projectId = "qc1000-unit-export";
  const projectDir = path.join(WORKSPACE, projectId);
  fs.mkdirSync(path.join(projectDir, "data"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "review", "framejam-store"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "snapshots"), { recursive: true });
  fs.writeFileSync(path.join(projectDir, "data", "intake.json"), JSON.stringify({ prompt: "x", kit: "farm" }));
  // Store thật của FrameJam ghi panelsDir/videoPath/projectKey bằng đường dẫn tuyệt đối.
  fs.writeFileSync(
    path.join(projectDir, "review", "framejam-store", "rev_unit.json"),
    JSON.stringify({
      id: "rev_unit",
      projectKey: `panels:${path.join(projectDir, "snapshots")}`,
      versions: [{ number: 1, panelsDir: path.join(projectDir, "snapshots"), videoPath: path.join(projectDir, "out", "v1.mp4") }],
    })
  );

  const res = await executeStudioMcpTool("studio_export_user_vault", { projectId });
  try {
    const raw = JSON.stringify(res);
    assert.equal(ABS.test(raw), false, `gói xuất lộ đường dẫn: ${String(raw.match(ABS))}`);
    assert.equal(res.snapshot.framejamStore["rev_unit.json"].projectKey, "panels:snapshots");
    assert.equal(res.snapshot.framejamStore["rev_unit.json"].versions[0].panelsDir, "snapshots");
  } finally {
    if (res?.zipFilename) {
      fs.rmSync(path.join("/tmp", res.zipFilename), { force: true });
    }
  }
});
