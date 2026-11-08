// Probe trình duyệt cho nhóm G (Web / UI / A11y) của QC-1000.
// Không thêm kiểu probe thứ 7: tiêu chí dùng kind "node" gọi checkViewport ở đây.
// Chỉ dùng Chrome đã có sẵn trên máy + puppeteer-core đã có trong repo (hypit-lab/probe).
// Không cài gì, không ghi vào package.json.
//
// Chịu được gọi nhiều lần liên tiếp trong CÙNG một tiến trình node (qc-runner, node --test):
// - Mỗi lần đo mở một Chrome mới hoàn toàn, đóng sạch trong finally, không dùng lại browser/page.
// - Không giữ browser toàn cục, không cache giữa các lần gọi.
// - Các lần gọi trùng thời điểm trong cùng tiến trình được xếp hàng, không giẫm Chrome của nhau.
// - Gặp lỗi detached Frame / Target closed thì thử lại một lần.
// - Không mở được Chrome thì trả skipped true, không ném lỗi ra ngoài.
import path from "node:path";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// sokinl-ai/app/tools -> gốc workspace (Content Creater)
export const REPO_ROOT = path.resolve(HERE, "../../..");

const NO_CHROME = "không có Chrome cho browser probe";
// Lỗi chỉ xảy ra khi Chrome/frame bị đóng giữa lúc đo: thử lại một lần là qua.
const RETRY_PATTERN =
  /detached|target closed|session closed|connection closed|protocol error|frame was detached|browser has disconnected/i;
const LAUNCH_TIMEOUT_MS = 30_000;
const PROTOCOL_TIMEOUT_MS = 60_000;
const NAV_TIMEOUT_MS = 30_000;
const CLOSE_TIMEOUT_MS = 5_000;
const SETTLE_MS = 450;
const MAX_ATTEMPTS = 2;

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
].filter((candidate) => existsSync(candidate));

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

// Chỉ cache MODULE thư viện, không cache trình duyệt.
let puppeteerPromise = null;

async function loadPuppeteer() {
  if (!puppeteerPromise) {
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
      const fallback = path.join(
        REPO_ROOT,
        "hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js",
      );
      if (existsSync(fallback)) {
        const mod = await import(fallback);
        return mod.default ?? mod;
      }
      return null;
    })();
  }
  return puppeteerPromise;
}

// Hàng đợi trong tiến trình: hai lần gọi trùng thời điểm không mở/đóng Chrome của nhau.
let queue = Promise.resolve();

function serialize(task) {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

async function closeChrome(browser) {
  if (!browser) return;
  try {
    await Promise.race([
      Promise.resolve().then(() => browser.close()).catch(() => undefined),
      sleep(CLOSE_TIMEOUT_MS),
    ]);
  } catch {
    // đóng lỗi thì đi tiếp, xử lý SIGKILL bên dưới
  }
  try {
    const proc = browser.process?.();
    if (proc && proc.exitCode === null) proc.kill("SIGKILL");
  } catch {
    // tiến trình đã chết hoặc không lấy được: bỏ qua
  }
}

// Đo tràn ngang thật của cả trang: scrollWidth vượt clientWidth.
// Phần tử con nằm trong khung cuộn ngang (overflow-x auto/scroll/hidden) không tính là tràn trang.
async function measurePage(page, url, width, height) {
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: NAV_TIMEOUT_MS });
  // chờ JS dựng xong các khối intake
  await sleep(SETTLE_MS);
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

// Một lần thử trọn vẹn: mở Chrome mới, đo, đóng sạch. Không dùng lại gì giữa các lần.
async function attemptMeasure({ puppeteer, executablePath, url, width, height, label }) {
  let browser = null;
  let stage = "launch";
  try {
    browser = await puppeteer.launch({
      executablePath,
      headless: true,
      timeout: LAUNCH_TIMEOUT_MS,
      protocolTimeout: PROTOCOL_TIMEOUT_MS,
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--hide-scrollbars"],
    });
    stage = "measure";
    const page = await browser.newPage();
    try {
      const info = await measurePage(page, url, width, height);
      const ok = info.overflow <= 1;
      const evidence = ok
        ? `${label} ${width}x${height}: không tràn ngang (scrollWidth ${info.scrollWidth} = clientWidth ${info.clientWidth})`
        : `${label} ${width}x${height}: tràn ngang ${info.overflow}px (scrollWidth ${info.scrollWidth} > clientWidth ${info.clientWidth}) tại ${info.overflowing.join(", ") || "phần tử không rõ"}`;
      return {
        ok,
        evidence: clip(evidence),
        url,
        width,
        height,
        scrollWidth: info.scrollWidth,
        clientWidth: info.clientWidth,
        overflow: info.overflow,
        title: info.title,
      };
    } finally {
      try {
        await page.close();
      } catch {
        // đóng trang lỗi không được làm hỏng probe
      }
    }
  } catch (error) {
    const wrapped = new Error(error?.message ?? String(error));
    wrapped.stage = stage;
    throw wrapped;
  } finally {
    await closeChrome(browser);
  }
}

/**
 * Kiểm tra một bề rộng màn hình trên một URL.
 * ok = trang không tràn ngang (scrollWidth <= clientWidth + 1).
 * Luôn trả { ok, evidence }; Chrome không dùng được thì { ok:false, skipped:true }.
 */
export async function checkViewport({ url, width = 1440, height = 900 } = {}) {
  const target = String(url ?? "");
  if (!/^https?:\/\//i.test(target)) {
    return { ok: false, evidence: clip(`url không hợp lệ cho browser probe: ${target}`) };
  }
  const viewportWidth = Number(width) > 0 ? Number(width) : 1440;
  const viewportHeight = Number(height) > 0 ? Number(height) : 900;
  const executablePath = findChrome();
  if (!executablePath) return { ok: false, skipped: true, evidence: NO_CHROME };
  const label = pageLabel(target);

  try {
    return await serialize(async () => {
      const puppeteer = await loadPuppeteer();
      if (!puppeteer) return { ok: false, skipped: true, evidence: NO_CHROME };

      let lastError = null;
      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
        try {
          return await attemptMeasure({
            puppeteer,
            executablePath,
            url: target,
            width: viewportWidth,
            height: viewportHeight,
            label,
          });
        } catch (error) {
          lastError = error;
          const message = String(error?.message ?? error);
          const retriable = error?.stage === "launch" || RETRY_PATTERN.test(message);
          if (attempt < MAX_ATTEMPTS && retriable) {
            await sleep(300);
            continue;
          }
          if (error?.stage === "launch") {
            return { ok: false, skipped: true, evidence: clip(`${NO_CHROME} (không mở được Chrome: ${message})`) };
          }
          return { ok: false, evidence: clip(`lỗi browser probe ${label} ${viewportWidth}x${viewportHeight}: ${message}`) };
        }
      }
      return { ok: false, evidence: clip(`lỗi browser probe sau ${MAX_ATTEMPTS} lần thử: ${lastError?.message ?? "không rõ"}`) };
    });
  } catch (error) {
    return { ok: false, evidence: clip(`lỗi browser probe ${label} ${viewportWidth}x${viewportHeight}: ${error?.message ?? error}`) };
  }
}

export default { checkViewport };
