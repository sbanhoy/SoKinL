#!/usr/bin/env node
// capture-pages.mjs: Pipeline chụp ảnh web/app thật (9:16 / 16:9 / desktop)
// Tuân thủ nghiêm ngặt Capture Policy và nguyên tắc bảo vệ dữ liệu cá nhân/bản quyền.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

const parseArgs = () => {
  const flags = {
    plan: join(root, 'data/captures.plan.json'),
    manifest: join(root, 'data/captures.json'),
    outDir: join(root, 'public/captures'),
    allowRemote: false,
    browser: null,
  };

  for (const arg of process.argv.slice(2)) {
    if (arg === '--allow-remote') {
      flags.allowRemote = true;
    } else if (arg.startsWith('--plan=')) {
      flags.plan = resolve(root, arg.slice('--plan='.length));
    } else if (arg.startsWith('--manifest=')) {
      flags.manifest = resolve(root, arg.slice('--manifest='.length));
    } else if (arg.startsWith('--out-dir=')) {
      flags.outDir = resolve(root, arg.slice('--out-dir='.length));
    } else if (arg.startsWith('--browser=')) {
      flags.browser = arg.slice('--browser='.length);
    }
  }
  return flags;
};

const VIEWPORTS = {
  '9x16': { width: 1080, height: 1920 },
  '16x9': { width: 1920, height: 1080 },
  'desktop': { width: 1440, height: 900 },
};

const isLocalUrl = (url) => {
  if (!url) return false;
  return (
    url.startsWith('file://') ||
    url.startsWith('http://localhost') ||
    url.startsWith('https://localhost') ||
    url.startsWith('http://127.0.0.1') ||
    url.startsWith('https://127.0.0.1') ||
    !url.includes('://')
  );
};

const findChromeBinary = (override) => {
  if (override && existsSync(override)) return override;
  const home = homedir();
  const candidates = [
    join(home, 'Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell'),
    join(home, 'Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  return null;
};

async function main() {
  const flags = parseArgs();

  if (!existsSync(flags.plan)) {
    console.error(`[ERROR] File capture plan không tồn tại: ${flags.plan}`);
    process.exit(1);
  }

  let planItems;
  try {
    const raw = readFileSync(flags.plan, 'utf8');
    planItems = JSON.parse(raw);
    if (!Array.isArray(planItems)) {
      throw new Error('Plan data phải là một mảng các mục capture.');
    }
  } catch (err) {
    console.error(`[ERROR] Lỗi đọc JSON plan: ${err.message}`);
    process.exit(1);
  }

  if (!existsSync(flags.outDir)) {
    mkdirSync(flags.outDir, { recursive: true });
  }

  const allowedPermissions = ['owner', 'public-demo', 'licensed'];
  const manifestItems = [];

  // 1. Kiểm tra chính sách và quyền hạn (Validation gate)
  for (const item of planItems) {
    const url = item.url;
    const permission = item.permission;

    if (!url) {
      console.error(`[ERROR] Thiếu thuộc tính 'url' cho item: ${JSON.stringify(item)}`);
      process.exit(1);
    }

    if (!permission || !allowedPermissions.includes(permission)) {
      console.error(
        `[SECURITY ERROR] Item ${item.id}: permission '${permission}' không hợp lệ. Phải là một trong: ${allowedPermissions.join(', ')}`
      );
      process.exit(1);
    }

    const local = isLocalUrl(url);

    // Chặn cứng: URL ngoài phải có --allow-remote
    if (!local) {
      if (!flags.allowRemote) {
        console.error(
          `[SECURITY REJECTION] Từ chối chụp URL ngoại mạng "${url}" cho mục '${item.id}'. Thiếu cờ bắt buộc --allow-remote theo chính sách bảo mật.`
        );
        process.exit(1);
      }
      if (permission !== 'owner' && permission !== 'public-demo' && permission !== 'licensed') {
        console.error(
          `[SECURITY REJECTION] URL ngoài mạng yêu cầu quyền sở hữu hợp lệ. Từ chối thực thi.`
        );
        process.exit(1);
      }
    }
  }

  console.log(`> Bắt đầu capture ${planItems.length} mục...`);

  // Thử dùng playwright nếu có trong môi trường
  let playwrightChromium = null;
  try {
    const pw = await import('playwright');
    playwrightChromium = pw.chromium;
  } catch {
    // Không có playwright -> fallback CLI
  }

  let browserInstance = null;
  if (playwrightChromium) {
    try {
      browserInstance = await playwrightChromium.launch({ headless: true });
      console.log('> Sử dụng Playwright để chụp trang web.');
    } catch (e) {
      console.warn(`! Không thể khởi động Playwright: ${e.message}. Chuyển sang chế độ Chromium CLI trực tiếp.`);
      browserInstance = null;
    }
  }

  const chromeBin = findChromeBinary(flags.browser);

  for (const item of planItems) {
    const id = item.id;
    let targetUrl = item.url;

    // Chuyển relative path file thành file://
    if (!targetUrl.includes('://')) {
      const absPath = isAbsolute(targetUrl) ? targetUrl : resolve(root, targetUrl);
      targetUrl = `file://${absPath}`;
    }

    const vpConfig = typeof item.viewport === 'string'
      ? (VIEWPORTS[item.viewport] || VIEWPORTS['16x9'])
      : (item.viewport || VIEWPORTS['16x9']);

    const outFile = join(flags.outDir, `${id}.png`);

    console.log(`- Đang capture [${id}] (${targetUrl}) [${vpConfig.width}x${vpConfig.height}]...`);

    if (browserInstance) {
      const page = await browserInstance.newPage();
      await page.setViewportSize({ width: vpConfig.width, height: vpConfig.height });
      await page.goto(targetUrl, { waitUntil: 'load' });

      if (item.waitFor) {
        try {
          await page.waitForSelector(item.waitFor, { timeout: 3000 });
        } catch {}
      }

      if (item.scrollY && item.scrollY > 0) {
        await page.evaluate((y) => window.scrollTo(0, y), item.scrollY);
        await new Promise((r) => setTimeout(r, 200));
      }

      if (Array.isArray(item.mask) && item.mask.length > 0) {
        const cssMask = item.mask.map((sel) => `${sel} { visibility: hidden !important; }`).join('\n');
        await page.addStyleTag({ content: cssMask });
      }

      await page.screenshot({ path: outFile, fullPage: false });
      await page.close();
    } else if (chromeBin) {
      // Fallback dùng chromium command line
      const windowSize = `--window-size=${vpConfig.width},${vpConfig.height}`;
      execFileSync(chromeBin, [
        '--headless',
        '--disable-gpu',
        '--hide-scrollbars',
        windowSize,
        `--screenshot=${outFile}`,
        targetUrl,
      ], { stdio: 'ignore' });
    } else {
      console.error('[ERROR] Không tìm thấy Playwright hoặc Chromium binary tương thích.');
      process.exit(1);
    }

    manifestItems.push({
      id: item.id,
      url: item.url,
      viewport: typeof item.viewport === 'string' ? item.viewport : `${vpConfig.width}x${vpConfig.height}`,
      permission: item.permission,
      capturedAt: new Date().toISOString(),
      note: item.note || `Capture for ${item.id}`,
    });
  }

  if (browserInstance) {
    await browserInstance.close();
  }

  // Ghi file manifest data/captures.json
  const manifestData = {
    capturedAt: new Date().toISOString(),
    total: manifestItems.length,
    items: manifestItems,
  };

  writeFileSync(flags.manifest, JSON.stringify(manifestData, null, 2), 'utf8');
  console.log(`> Hoàn tất! Đã xuất ${manifestItems.length} ảnh và ghi manifest: ${flags.manifest}`);
}

main().catch((err) => {
  console.error(`[FATAL] ${err.message}`);
  process.exit(1);
});
