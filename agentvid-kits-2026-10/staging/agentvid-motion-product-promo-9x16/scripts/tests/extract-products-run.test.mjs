// Runs extract-products.mjs end to end against a local HTTP server (page + gallery image + logo), with --no-cutout so no
// model is needed. Guards the script's top-level flow (a use-before-declaration there passed `node --check` and every
// unit test of the helpers). Needs python with Pillow, like the script itself.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const scripts = join(here, "..");

// a noisy 500x500 JPEG (> 20 KB) made with Pillow, and a small PNG logo
const make = (kind) => spawnSync("python", ["-c", kind === "jpg"
  ? "import sys,os;from PIL import Image;Image.frombytes('RGB',(500,500),os.urandom(750000)).save(sys.stdout.buffer,'JPEG',quality=95)"
  : "import sys;from PIL import Image;Image.new('RGBA',(120,40),(200,30,30,255)).save(sys.stdout.buffer,'PNG')"], { maxBuffer: 8 * 1024 * 1024 }).stdout;

test("extract-products: one page -> draft json, facts, downloaded image and logo", async () => {
  const jpg = make("jpg"), png = make("png");
  assert.ok(jpg.length > 20 * 1024, "fixture jpeg is big enough");
  const server = createServer((req, res) => {
    const u = req.url;
    if (u.startsWith("/p/ao-thun")) {
      res.setHeader("content-type", "text/html; charset=utf-8");
      res.end(`<html><head><title>Áo thun basic - Cửa hàng thử</title>
        <meta property="og:title" content="Áo thun basic - Cửa hàng thử"><meta property="og:site_name" content="Cửa hàng thử">
        <meta property="product:price:amount" content="199.000"><meta property="product:price:currency" content="VND">
        <meta property="og:image" content="http://127.0.0.1:${server.address().port}/img/ao-thun-1.jpg">
        <link rel="icon" href="/logo.png"></head><body></body></html>`);
    } else if (u.startsWith("/img/")) { res.setHeader("content-type", "image/jpeg"); res.end(jpg); }
    else if (u === "/logo.png") { res.setHeader("content-type", "image/png"); res.end(png); }
    else { res.statusCode = 404; res.end("no"); }
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const root = mkdtempSync(join(tmpdir(), "pp-extract-"));
  try {
    mkdirSync(join(root, "data"), { recursive: true });
    mkdirSync(join(root, "assets"), { recursive: true });
    cpSync(scripts, join(root, "scripts"), { recursive: true });
    // in the kit source project-io.mjs lives in core/; a built skill already carries it in scripts/lib
    const coreLib = join(scripts, "..", "..", "..", "..", "core", "scripts", "lib");
    if (existsSync(coreLib)) cpSync(coreLib, join(root, "scripts", "lib"), { recursive: true, force: false });
    const url = `http://127.0.0.1:${server.address().port}/p/ao-thun`;
    // async spawn: the page and the images are served by this very process, so its event loop must stay free
    const r = await new Promise((resolve) => {
      const child = spawn(process.execPath, [join(root, "scripts", "extract-products.mjs"), url, "--no-cutout"], { cwd: root });
      let out = "";
      child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (out += d));
      const timer = setTimeout(() => child.kill(), 60000);
      child.on("close", (status) => { clearTimeout(timer); resolve({ status, stdout: out, stderr: "" }); });
    });
    assert.equal(r.status, 0, `${r.stdout}\n${r.stderr}`);
    const draft = JSON.parse(readFileSync(join(root, "data/product.draft.json"), "utf8"));
    assert.equal(draft.products[0].price, "199.000đ");
    assert.equal(draft.products[0].priceValue, 199000);
    assert.ok(draft.products[0].images.length >= 1);
    assert.ok(existsSync(join(root, draft.products[0].images[0].file)), "image downloaded");
    assert.ok(existsSync(join(root, "data/facts.md")));
  } finally { server.close(); rmSync(root, { recursive: true, force: true }); }
});
