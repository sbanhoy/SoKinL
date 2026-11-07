import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { applyFramejamStyleToProject, collectRoleSources } from "./framejam-bridge.mjs";
import { detectPaletteRoles } from "./kit-style-roles.mjs";

function fixture(html, css) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "kit-role-"));
  fs.writeFileSync(path.join(d, "index.html"), html);
  fs.writeFileSync(path.join(d, "kit.css"), css);
  return d;
}

function fixtureFiles(files) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "kit-role-"));
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(d, name), text);
  return d;
}

test("kit quy ước ngược: --ink nhan paper cua Style", () => {
  const d = fixture(
    "<html><head></head><body><div class='scene'></div></body></html>",
    ".scene{background:var(--ink);color:var(--paper)}",
  );
  const r = applyFramejamStyleToProject(d, { styleId: "midnight-launch", kitId: "fixture" });
  const css = fs.readFileSync(path.join(d, "framejam-style.css"), "utf8");
  assert.equal(r.styleRoles.inverted, true);
  assert.match(css, /--ink:\s*#0a0a0b/i); // kit dùng --ink làm nền -> nền phải tối
  assert.match(css, /--paper:\s*#f2f2f3/i);
});

test("kit quy ước thường: không đảo", () => {
  const d = fixture(
    "<html><head></head><body><div class='scene'></div></body></html>",
    ".scene{background:var(--paper);color:var(--ink)}",
  );
  const r = applyFramejamStyleToProject(d, { styleId: "midnight-launch", kitId: "fixture" });
  const css = fs.readFileSync(path.join(d, "framejam-style.css"), "utf8");
  assert.equal(r.styleRoles.inverted, false);
  assert.match(css, /--paper:\s*#0a0a0b/i);
});

test("chỉ đếm stylesheet index.html nạp, bỏ CSS rác không link", async () => {
  const d = fixtureFiles({
    "index.html":
      '<html><head><link rel="stylesheet" href="kit.css"></head><body><div class="scene"></div></body></html>',
    "kit.css": ".scene{background:var(--ink);color:var(--paper)}",
    "stray.css":
      ".a{background:var(--paper)}.b{background:var(--paper)}.c{background:var(--paper)}.d{color:var(--ink)}",
  });
  try {
    const sources = await collectRoleSources(d);
    assert.deepEqual(sources.map((s) => s.file), ["kit.css"]);
    const r = detectPaletteRoles(sources);
    assert.equal(r.bgVar, "ink");
    assert.equal(r.inverted, true);
  } finally {
    fs.rmSync(d, { recursive: true, force: true });
  }
});

test("không có thẻ <link> stylesheet -> fallback quét mọi .css", async () => {
  const d = fixtureFiles({
    "index.html": "<html><head></head><body><div class='scene'></div></body></html>",
    "kit.css": ".scene{background:var(--ink);color:var(--paper)}",
  });
  try {
    const sources = await collectRoleSources(d);
    assert.ok(sources.some((s) => s.file === "kit.css"), "fallback phải gom được kit.css");
    const r = detectPaletteRoles(sources);
    assert.equal(r.inverted, true);
  } finally {
    fs.rmSync(d, { recursive: true, force: true });
  }
});
