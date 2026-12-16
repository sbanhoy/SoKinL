// browser.mjs — mở CHROME THẬT cho vòng lặp "người dùng thật", có nhánh dự phòng headless.
//
// Vì sao 2 lớp (thiết kế §12 câu 3): máy Mac mini bị khoá màn hình thì LaunchAgent vẫn chạy,
// nhưng cửa sổ Chrome có thể không được vẽ -> ảnh chụp toàn đen và render không tiến triển.
// Lớp 1 dùng Chrome có cửa sổ (đúng "người dùng thật"). Nếu ảnh toàn đen / 60 giây không tiến
// triển, lớp 2 chạy lại bằng chế độ headless của Chrome — vẫn bấm đúng giao diện, chỉ không có
// cửa sổ. Mọi lần rơi vào lớp 2 đều ghi `headlessFallback: true` vào JSON và hậu tố `-headless`
// trong tên ảnh bằng chứng (evidence.mjs).
//
// puppeteer-core: KHÔNG cài thêm dependency — dùng đúng bản trong `tools/browse-deps/node_modules` (hypit-lab/probe đã gỡ)
// như `tools/browse.mjs`. Puppeteer 25 map `headless: true` thành `--headless=new` của Chrome.

import fs from "node:fs";
import path from "node:path";
import puppeteer from "../../browse-deps/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

export const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
export const DEFAULT_VIEWPORT = { width: 1440, height: 900 };
/** Ảnh PNG của một trang đã vẽ thật nặng hàng trăm KB; cửa sổ đen/rỗng nén xuống rất nhỏ. */
export const BLANK_PNG_MAX_BYTES = 20000;

/** Lỗi có mã để bộ điều phối biết khi nào rơi xuống lớp headless. */
export class BrowserFlowError extends Error {
  constructor(code, message, detail = {}) {
    super(message);
    this.name = "BrowserFlowError";
    this.code = code;
    this.detail = detail;
  }
}

export const BLANK_SHOT = "BLANK_SHOT";
export const NO_PROGRESS = "NO_PROGRESS";
export const UI_MISSING = "UI_MISSING";
export const JOB_FAILED = "JOB_FAILED";

/** Ảnh chụp gần như rỗng (toàn đen / chỉ có nền) hay không. */
export function looksBlank(file) {
  try {
    return fs.statSync(file).size < BLANK_PNG_MAX_BYTES;
  } catch {
    return true;
  }
}

/**
 * Mở Chrome thật với profile riêng `tmp/chrome-userloop/`.
 * @param {{ root:string, headless?:boolean, viewport?:{width:number,height:number} }} opts
 */
export async function launchChrome({ root, headless = false, viewport = DEFAULT_VIEWPORT } = {}) {
  const profileDir = path.join(root, "tmp", "chrome-userloop");
  fs.mkdirSync(profileDir, { recursive: true });
  if (!fs.existsSync(CHROME_PATH)) {
    throw new BrowserFlowError(UI_MISSING, `không thấy Chrome ở ${CHROME_PATH}`);
  }
  const args = [
    "--no-sandbox",
    "--disable-dev-shm-usage",
    `--user-data-dir=${profileDir}`,
    `--window-size=${viewport.width},${viewport.height}`,
    "--autoplay-policy=no-user-gesture-required",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-features=Translate,MediaRouter",
    "--lang=vi-VN",
  ];
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: headless ? true : false,
    args,
    defaultViewport: viewport,
    protocolTimeout: 10 * 60 * 1000,
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(90000);

  const consoleErrors = [];
  const failedRequests = [];
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text().slice(0, 300));
  });
  page.on("pageerror", (e) => consoleErrors.push("PAGEERROR " + String(e).slice(0, 200)));
  page.on("requestfailed", (r) => failedRequests.push(`${r.failure()?.errorText} ${r.url().slice(0, 140)}`));

  const spawnargs = (() => {
    try {
      return browser.process()?.spawnargs || [];
    } catch {
      return [];
    }
  })();

  return {
    browser,
    page,
    headless,
    profileDir,
    spawnargs,
    consoleErrors,
    failedRequests,
    async close() {
      try {
        await browser.close();
      } catch {}
    },
  };
}

/** Chờ tới khi một trong các selector xuất hiện; trả về selector khớp đầu tiên. */
export async function waitForAny(page, selectors, { timeout = 30000, label = "" } = {}) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    for (const sel of selectors) {
      const found = await page.$(sel).catch(() => null);
      if (found) return sel;
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new BrowserFlowError(
    UI_MISSING,
    `không thấy ${label || selectors.join(" | ")} sau ${Math.round(timeout / 1000)}s`,
    { selectors },
  );
}

/** Đọc nội dung text an toàn của một selector (null nếu không có). */
export async function textOf(page, selector) {
  return page.$eval(selector, (el) => (el.innerText || el.value || "").trim()).catch(() => null);
}

/**
 * Tải một URL bằng chính phiên trình duyệt (giữ cookie/phiên của trang), trả Buffer.
 * Dùng để lấy MP4 từ đúng href mà nút "⬇ Tải MP4" của giao diện trỏ tới.
 */
export async function downloadViaPage(page, href) {
  const b64 = await page.evaluate(async (u) => {
    const r = await fetch(u, { credentials: "include" });
    if (!r.ok) throw new Error(`HTTP ${r.status} khi tải ${u}`);
    const buf = await r.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let bin = "";
    const CHUNK = 0x8000;
    for (let i = 0; i < bytes.length; i += CHUNK) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
    }
    return btoa(bin);
  }, href);
  return Buffer.from(b64, "base64");
}
