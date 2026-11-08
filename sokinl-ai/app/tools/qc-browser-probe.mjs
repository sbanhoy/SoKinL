// Probe trình duyệt cho nhóm G (Web / UI / A11y) của QC-1000.
// Không thêm kiểu probe thứ 7: tiêu chí dùng kind "node" gọi checkViewport ở đây.
// Chỉ dùng Chrome đã có sẵn trên máy + puppeteer-core đã có trong repo (hypit-lab/probe).
// Không cài gì, không ghi vào package.json.
import path from "node:path";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// sokinl-ai/app/tools -> gốc workspace (Content Creater)
export const REPO_ROOT = path.resolve(HERE, "../../..");

const NO_CHROME =
  "không có Chrome cho browser probe";

const CHROME_CANDIDATES = [
  process.env.QC_CHROME_PATH,
  process.env.CHROME_PATH,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  path.join(REPO_ROOT, "hypit-lab/probe/chrome/chrome"),
  path.join(REPO_ROOT, "hypit-lab/probe/chrome-headless-shell/chrome-headless-shell"),
].filter(Boolean);

const PUPPETEER_BASES = [
  path.join(REPO_ROOT, "hypit-lab/probe/package.json"),
  path.join(REPO_ROOT, "package.json"),
  path.join(REPO_ROOT, "sokinl-ai/package.json"),
].filter((p) => existsSync(p));

function findChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    try {
      if (existsSync(candidate)) return candidate;
    } catch {
      // bỏ qua candidate lỗi
    }
  }
  return null;
}

let puppeteerPromise = null;

async function loadPuppeteer() {
  if (puppeteerPromise) return puppeteerPromise;
  puppeteerPromise = (async () => {
    for (const base of PUPPETEER_BASES) {
      try {
        const req = createRequire(base);
        const entry = req.resolve("puppeteer-core");
        const mod = await import(entry);
        return mod.default ?? mod;
      } catch {
        // thử base kế tiếp
      }
    }
    const fallback = path.join(REPO_ROOT, "hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js");
    if (existsSync(fallback)) {
      const mod = await import(fallback);
      return mod.default ?? mod;
    }
    return null;
  })();
  return puppeteerPromise;
}

let activeBrowser = null;

async function launchBrowser(puppeteer, executablePath) {
  activeBrowser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--hide-scrollbars"],
  });
  return activeBrowser;
}

async function closeBrowser() {
  const browser = activeBrowser;
  activeBrowser = null;
  if (!browser) return;
  try {
    await browser.close();
  } catch {
    // đóng trình duyệt lỗi không được làm hỏng probe
  }
}

function clip(text, max = 300) {
  const value = String(text ?? "").replace(/\s+/g, " ").trim();
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function pageLabel(url) {
  try {
    const { pathname } = new URL(url);
    if (pathname === "/" || pathname === "") return "trang chủ";
    return pathname.replace(/^\//, "");
  } catch {
    return String(url);
  }
}

// Đo tràn ngang thật của cả trang: scrollWidth vượt clientWidth.
// Phần tử con nằm trong khung cuộn ngang (overflow-x auto/scroll) không tính là tràn trang.
async function measurePage(page, url, width, height) {
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 });
  // chờ JS dựng xong các khối intake
  await new Promise((resolve) => setTimeout(resolve, 450));
  return page.evaluate(() => {
    const root = document.documentElement;
    const clientWidth = root.clientWidth || window.innerWidth;
    const scrollWidth = root.scrollWidth;
    const overflowing = [];
    for (const el of document.querySelectorAll("body *")) {
      const rect = el.getBoundingClientRect();
      if (!(rect.width > 0) || rect.height <= 0) continue;
      if (rect.right <= clientWidth + 1 && rect.left >= -1) continue;
      let insideScroller = false;
      let parent = el.parentElement;
      while (parent && parent !== document.body) {
        const style = getComputedStyle(parent);
        if (/(auto|scroll|hidden)/.test(`${style.overflowX}${style.overflowY}`)) {
          insideScroller = true;
          break;
        }
        parent = parent.parentElement;
      }
      if (!insideScroller) {
        overflowing.push(`${el.tagName.toLowerCase()}${el.className ? `.${String(el.className).split(/\s+/)[0]}` : ""}`);
      }
      if (overflowing.length >= 3) break;
    }
    return {
      title: document.title,
      clientWidth,
      scrollWidth,
      overflow: Math.max(0, scrollWidth - clientWidth),
      overflowing,
    };
  });
}

/**
 * Kiểm tra một bề rộng màn hình trên một URL.
 * ok = trang không tràn ngang (scrollWidth <= clientWidth + 1).
 * Trả { ok, evidence } theo hợp đồng; kèm số đo để log.
 */
export async function checkViewport({ url, width = 1440, height = 900 } = {}) {
  const target = String(url ?? "");
  if (!/^https?:\/\//i.test(target)) {
    return { ok: false, evidence: clip(`url không hợp lệ cho browser probe: ${target}`) };
  }
  const executablePath = findChrome();
  if (!executablePath) return { ok: false, skipped: true, evidence: NO_CHROME };

  const puppeteer = await loadPuppeteer();
  if (!puppeteer) {
    return { ok: false, skipped: true, evidence: NO_CHROME };
  }

  const label = pageLabel(target);
  let page = null;
  try {
    const browser = await launchBrowser(puppeteer, executablePath);
    page = await browser.newPage();
    const info = await measurePage(page, target, Number(width) || 1440, Number(height) || 900);
    const ok = info.overflow <= 1;
    const evidence = ok
      ? `${label} ${width}x${height}: không tràn ngang (scrollWidth ${info.scrollWidth} = clientWidth ${info.clientWidth})`
      : `${label} ${width}x${height}: tràn ngang ${info.overflow}px (scrollWidth ${info.scrollWidth} > clientWidth ${info.clientWidth}) tại ${info.overflowing.join(", ") || "phần tử không rõ"}`;
    return {
      ok,
      evidence: clip(evidence),
      url: target,
      width: Number(width),
      height: Number(height),
      scrollWidth: info.scrollWidth,
      clientWidth: info.clientWidth,
      overflow: info.overflow,
      title: info.title,
    };
  } catch (error) {
    return { ok: false, evidence: clip(`không mở được ${target} ở ${width}px: ${error?.message ?? error}`) };
  } finally {
    if (page) {
      try {
        await page.close();
      } catch {
        // đóng trang lỗi không được làm hỏng probe
      }
    }
    // Mỗi lần đo mở và đóng Chrome riêng để tiến trình gọi probe (node --test,
    // qc-runner) không bị treo vì trình duyệt còn sống.
    await closeBrowser();
  }
}

export default { checkViewport };
