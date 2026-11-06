// Kiểm UI studio: đếm đủ 41 kit, khung video mẫu đúng tỉ lệ, iframe chỉ chèn sau khi bấm.
// Dùng: node tools/kit-gate/ui-check.mjs [--fixture video|none] [--only <id>] [--url http://127.0.0.1:4317/]
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.cwd(), "hypit-lab/probe/"));
const puppeteer = require("puppeteer-core");

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const args = process.argv.slice(2);
const val = (f) => {
  const i = args.indexOf(f);
  return i >= 0 ? args[i + 1] : null;
};
const fixture = val("--fixture");
const onlyKit = val("--only");
const base = val("--url") || "http://127.0.0.1:4317/";

const RATIOS = [
  ["farm", 9 / 16],
  ["website-build-reel", 16 / 9],
  ["stickman-meme", 1 / 1],
];

const fails = [];
const log = (ok, msg) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${msg}`);
  if (!ok) fails.push(msg);
};

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-open]", { timeout: 15000 });

  const info = await page.evaluate(() => {
    const total = typeof TYPES !== "undefined" ? TYPES.length : -1;
    const pager = document.querySelector(".pager-cap")?.textContent || "";
    return { total, pager, cards: document.querySelectorAll("[data-open]").length };
  });
  if (!onlyKit) {
    log(info.total === 41, `TYPES=${info.total} (cần 41)`);
    log(info.pager.includes("41"), `pager: ${info.pager.replace(/\s+/g, " ").trim()}`);
    log(info.cards > 0, `thẻ hiện trên trang 1: ${info.cards} (lưới phân trang 9 trang)`);
  }

  // Fixture phải áp SAU khi kit-videos.js chạy, vì file đó gán lại window.KIT_VIDEOS.
  if (fixture === "video") {
    await page.evaluate(() => {
      window.KIT_VIDEOS = window.KIT_VIDEOS || {};
      window.KIT_VIDEOS.farm = { youtubeId: "dQw4w9WgXcQ", aspect: "9:16", title: "Bán nông sản", status: "processed" };
    });
  } else if (fixture === "none") {
    await page.evaluate(() => {
      window.KIT_VIDEOS = {};
    });
  }

  const targets = onlyKit ? RATIOS.filter(([id]) => id === onlyKit) : RATIOS;
  for (const [id, want] of targets) {
    await page.evaluate((kit) => {
      const el = document.querySelector(`[data-open="${kit}"]`);
      if (el) el.click();
      else if (typeof render === "function") render(kit);
      else throw new Error("không mở được kit " + kit);
    }, id);
    await page.waitForSelector(".ap-shot", { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 350));

    const shot = await page.$eval(".ap-shot", (el) => {
      const r = el.getBoundingClientRect();
      return {
        w: r.width,
        h: r.height,
        ratio: el.getAttribute("data-ratio"),
        iframes: el.querySelectorAll("iframe").length,
        play: el.querySelectorAll("[data-ap-play]").length,
        text: el.textContent || "",
        hasLink: Boolean(document.querySelector('a[href*="youtu.be/"]')),
        poster: Boolean(el.querySelector("img")),
        hasVideo: Boolean(el.querySelector("[data-ap-play]")),
      };
    });

    const got = shot.w / shot.h;
    log(Math.abs(got - want) / want < 0.02, `ratio ok ${id} — ${shot.w.toFixed(0)}x${shot.h.toFixed(0)} = ${got.toFixed(3)} (cần ${want.toFixed(3)})`);
    log(shot.iframes === 0, `iframe=0 trước khi bấm — ${id} (${shot.iframes})`);
    log(shot.poster, `poster hiện — ${id}`);

    if (fixture === "video" || shot.hasVideo) {
      log(shot.play === 1, `có nút play — ${id}`);
      log(shot.hasLink, `có link youtu.be — ${id}`);
      await page.click(".ap-shot [data-ap-play]").catch(() => {});
      await new Promise((r) => setTimeout(r, 600));
      const after = await page.$eval(".ap-shot", (el) => el.querySelectorAll("iframe").length);
      log(after === 1, `iframe chèn sau khi bấm — ${id} (${after})`);
    } else if (fixture === "none") {
      log(shot.play === 0, `không nút play khi chưa có video — ${id}`);
      log(/đang cập nhật/i.test(shot.text), `có nhãn đang cập nhật — ${id}`);
    }

    await page.evaluate(() => {
      const back = document.querySelector("[data-back]");
      if (back) back.click();
    });
    await page.waitForSelector("[data-open]", { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 200));
  }
} finally {
  await browser.close();
}

console.log(fails.length ? `\n${fails.length} FAIL` : "\nTẤT CẢ OK");
process.exit(fails.length ? 1 : 0);
