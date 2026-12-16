import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ws = mkdtempSync(join(tmpdir(), "proj-loc-"));
process.env.SOKINL_WORKSPACE = ws;

try {
  const { createProject, listProjects, safeProjectDir } = await import("../projects.mjs");

  const slug = "demo-loc-test";
  const res = await createProject({ kitId: "kinetic-type", slug, style: "neon-signal" });
  assert.equal(res.ok, true);

  const expectedDir = join(ws, "work", "studio", slug);
  assert.equal(existsSync(expectedDir), true, "project phải tạo dưới work/studio/<slug>");
  assert.equal(existsSync(join(expectedDir, "sokinl-kit.json")), true, "phải có sokinl-kit.json");
  assert.equal(existsSync(join(ws, slug)), false, "không được tạo ở gốc workspace");
  assert.equal(existsSync(join(ws, "kits", slug)), false, "không được tạo trong kits/");

  const list = listProjects({ fresh: true });
  assert.equal(list.some((p) => p.id === slug), true, "listProjects({fresh:true}) phải thấy project mới");
  assert.equal(safeProjectDir(slug), expectedDir, "safeProjectDir(id) phải trả đúng đường dẫn work/studio");

  const dupSlug = "trung-ten-kits";
  mkdirSync(join(ws, "kits", dupSlug), { recursive: true });
  await assert.rejects(
    async () => createProject({ kitId: "kinetic-type", slug: dupSlug, style: "neon-signal" }),
    (err) => err?.status === 409,
    "trùng tên với thư mục ở kits/ phải báo 409"
  );

  console.log("test-project-location: ok");
} finally {
  rmSync(ws, { recursive: true, force: true });
}
