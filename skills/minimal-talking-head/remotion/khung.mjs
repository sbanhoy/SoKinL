// khung.mjs — xuất nhanh nhiều khung tĩnh để soi lưới (gói mã một lần). Chạy sau `source render/job_env.sh`.
//   JOB_DIR=<job> bash -c '. render/job_env.sh; cd $R; node khung.mjs <CompositionId> 10,40,80 [props.json]'
// Ra $JO/khung/<comp>-<khung>.png
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill, openBrowser } from "@remotion/renderer";
import { readFileSync, readdirSync, mkdirSync, rmSync, existsSync } from "node:fs";
import path from "node:path";
import os from "node:os";
const { JP, JO } = process.env;
if (!JP || !JO) throw new Error("Thiếu JP/JO: nạp render/job_env.sh trước");
const viec = process.argv.slice(2).join(" ").split(" + ").map((v) => v.split(" "));
const goc = path.join(os.homedir(), ".cache/ms-playwright");
const tim = () => {
  if (process.env.MTH_CHROME) return process.env.MTH_CHROME;
  if (os.platform() !== "linux" || !existsSync(goc)) return null;
  const d = readdirSync(goc).filter((x) => x.startsWith("chromium_headless_shell-")).sort().pop();
  const c = d && readdirSync(path.join(goc, d)).map((x) => path.join(goc, d, x, "chrome-headless-shell")).find((x) => existsSync(x));
  return c || null;
};
const browserExecutable = tim();
const chromiumOptions = { gl: os.platform() === "linux" ? "swiftshader" : "angle" };
mkdirSync(path.join(JO, "khung"), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: JP, enableCaching: false });
const b = await openBrowser("chrome", { browserExecutable, chromiumOptions });
try {
  for (const [id, ds, p] of viec) {
    const inputProps = p ? JSON.parse(readFileSync(p, "utf8")) : {};
    const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: b, browserExecutable, chromiumOptions });
    for (const k of ds.split(",").map(Number)) {
      const output = path.join(JO, "khung", `${id}-${String(k).padStart(4, "0")}.png`);
      await renderStill({ serveUrl, composition, inputProps, frame: k, output, puppeteerInstance: b, browserExecutable, chromiumOptions, timeoutInMilliseconds: 60000 });
      console.log(path.basename(output));
    }
  }
} finally { await b.close({ silent: true }); rmSync(serveUrl, { recursive: true, force: true }); }
