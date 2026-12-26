/* global console, process */
// Chụp khung tĩnh để soi, một lần bundle. PUBLIC_DIR=<thư mục nhỏ chỉ có melissaorta/> thì khỏi chép cả public/. Chạy từ thư mục remotion/:
//   node src/melissaorta/anh-tinh.mjs <tệp entry> <id composition> <khung,khung,...> <thư mục ra> [tỉ lệ=0.5] [props json]
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const [entry, id, khung, ra, tiLe = "0.5", props = "{}"] = process.argv.slice(2);
if (!ra) { console.error("thiếu tham số, xem đầu tệp"); process.exit(2); }
const can = createRequire(resolve("package.json"));
const { bundle } = can("@remotion/bundler");
const { selectComposition, renderStill, openBrowser } = can("@remotion/renderer");
mkdirSync(ra, { recursive: true });
const serveUrl = await bundle({ entryPoint: resolve(entry), ...(process.env.PUBLIC_DIR ? { publicDir: process.env.PUBLIC_DIR } : {}) });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable: process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
// Chrome đôi khi chết giữa chừng và renderer chờ mãi không báo: 5 giây nhìn một lần, không còn tiến trình con Chrome nào thì thoát mã 75 để bên gọi chạy lại.
let vang = 0;
const canhChet = setInterval(() => {
  let con = "";
  try { con = execFileSync("pgrep", ["-P", String(process.pid), "-f", "hrome"], { encoding: "utf8" }); } catch { /* pgrep ra mã 1 khi không thấy */ }
  vang = con.trim() ? 0 : vang + 1;
  if (vang >= 3) { console.error("Chrome đã chết, chạy lại giúp"); process.exit(75); }
}, 5000);
try {
  const inputProps = JSON.parse(props);
  const composition = await selectComposition({ serveUrl, id, puppeteerInstance, inputProps });
  for (const f of khung.split(",").map(Number)) await renderStill({ serveUrl, composition, frame: f, output: `${ra}/${String(f).padStart(4, "0")}.jpeg`, imageFormat: "jpeg", scale: Number(tiLe), puppeteerInstance, inputProps, timeoutInMilliseconds: 600000, onBrowserLog: (l) => console.log(l.text) });
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  clearInterval(canhChet);
  // đóng Chrome có lúc không bao giờ trả lời (25/12): chờ tối đa 5 giây rồi thoát hẳn
  await Promise.race([puppeteerInstance.close({ silent: true }).catch(() => {}), new Promise((r) => setTimeout(r, 5000))]);
  rmSync(serveUrl, { recursive: true, force: true }); // mỗi gói chép cả public/, hơn 200 MB
  process.exit();
}
