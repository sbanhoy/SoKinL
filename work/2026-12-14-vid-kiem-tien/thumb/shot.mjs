// Chụp các trang HTML thumbnail: node shot.mjs '[{"url","out","w","h"}]' (puppeteer-core của tools/browse-deps + Chrome máy)
import puppeteer from "../../../tools/browse-deps/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";
const shots = JSON.parse(process.argv[2]);
const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true, args: ["--allow-file-access-from-files"] });
for (const s of shots) {
  const p = await b.newPage(); await p.setViewport({ width: s.w, height: s.h });
  await p.goto(s.url, { waitUntil: "load" }); await p.evaluate(() => document.fonts.ready);
  await new Promise(r => setTimeout(r, 300));
  await p.screenshot({ path: s.out }); await p.close(); console.log("ok", s.out.split("/").pop());
}
await b.close();
