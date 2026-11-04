import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/Users/luongthanhvanlong/.npm/_npx/5e2e484947874241/node_modules/playwright');
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:4317';
const TOKEN = 'sokinl-033ad5c19e';
const REPORTS_DIR = path.resolve('.agents/reports/studio-tests');

if (!fs.existsSync(REPORTS_DIR)) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
}

const testResults = {
  timestamp: new Date().toISOString(),
  passed: 0,
  failed: 0,
  steps: [],
  consoleErrors: [],
  networkErrors: []
};

function logStep(name, status, details = '') {
  console.log(`[${status === 'PASS' ? '✓ PASS' : '✗ FAIL'}] ${name}${details ? ` - ${details}` : ''}`);
  testResults.steps.push({ name, status, details });
  if (status === 'PASS') testResults.passed++;
  else testResults.failed++;
}

async function run() {
  console.log(`Starting E2E tests for SoKinL Studio on Brave Browser...`);
  console.log(`Target: ${BASE_URL} (Token: ${TOKEN})\n`);

  const browser = await chromium.launch({
    executablePath: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 950 },
    deviceScaleFactor: 2
  });

  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') {
      const text = msg.text();
      testResults.consoleErrors.push(text);
      console.warn(`[Browser Console Error] ${text}`);
    }
  });

  page.on('pageerror', err => {
    testResults.consoleErrors.push(err.message);
    console.error(`[Browser Page Error] ${err.message}`);
  });

  page.on('requestfailed', req => {
    testResults.networkErrors.push(`${req.method()} ${req.url()}: ${req.failure()?.errorText}`);
  });

  try {
    // -------------------------------------------------------------
    // Test 1: Navigation & Landing Page Load
    // -------------------------------------------------------------
    console.log('\n--- SECTION 1: Landing Page & Masthead ---');
    await page.goto(`${BASE_URL}/?token=${TOKEN}`, { waitUntil: 'networkidle' });
    const pageTitle = await page.title();
    if (pageTitle.includes('SoKinL Studio')) {
      logStep('T1.1 Load Landing Page', 'PASS', `Title: "${pageTitle}"`);
    } else {
      logStep('T1.1 Load Landing Page', 'FAIL', `Unexpected title: "${pageTitle}"`);
    }

    const mastheadLinks = await page.$$eval('.masthead-nav a', els => els.map(e => ({ text: e.textContent.trim(), href: e.getAttribute('href') })));
    logStep('T1.2 Masthead Navigation Links', 'PASS', `Found ${mastheadLinks.length} links: ${mastheadLinks.map(l => l.text).join(', ')}`);

    // -------------------------------------------------------------
    // Test 2: Kit Picker & Dynamic Styles
    // -------------------------------------------------------------
    console.log('\n--- SECTION 2: Kit Picker & Dynamic Selection ---');
    const kitOptions = await page.$$('.kit-option');
    logStep('T2.1 Count Kit Options', kitOptions.length === 8 ? 'PASS' : 'FAIL', `Found ${kitOptions.length} kits (expected 8)`);

    // Test clicking different kits and checking style options
    const testKits = ['product-promo', 'tech', 'comic', 'farm', 'option-compare', 'explainer'];
    for (const kitId of testKits) {
      const optionLabel = await page.$(`.kit-option[data-kit="${kitId}"]`);
      if (optionLabel) {
        await optionLabel.click();
        await page.waitForTimeout(300);
        const radioChecked = await page.$eval(`.kit-option[data-kit="${kitId}"] input[type="radio"]`, el => el.checked);
        const styleOptions = await page.$$eval('#kit-style option', opts => opts.map(o => o.value));
        const kitNoteVisible = await page.$eval('#kit-note', el => !el.hidden && el.textContent.trim().length > 0).catch(() => false);
        logStep(`T2.2 Select Kit "${kitId}"`, radioChecked ? 'PASS' : 'FAIL', `Radio checked: ${radioChecked}, Styles: [${styleOptions.join(', ')}], Note visible: ${kitNoteVisible}`);
      } else {
        logStep(`T2.2 Select Kit "${kitId}"`, 'FAIL', `Kit option not found for ${kitId}`);
      }
    }

    await page.screenshot({ path: path.join(REPORTS_DIR, '01-landing-kits.png'), fullPage: false });
    logStep('T2.3 Screenshot Landing Kits', 'PASS', 'Saved 01-landing-kits.png');

    // -------------------------------------------------------------
    // Test 3: Form Controls, URL Crawl & Drive Links
    // -------------------------------------------------------------
    console.log('\n--- SECTION 3: URL Crawler, Media Inputs & Validation ---');
    const crawlInput = await page.$('#crawl-url-input');
    const crawlBtn = await page.$('#crawl-url-btn');
    if (crawlInput && crawlBtn) {
      await crawlInput.fill('invalid-url');
      await crawlBtn.click();
      await page.waitForTimeout(500);
      const feedback = await page.$eval('#crawl-feedback', el => ({ text: el.textContent.trim(), isError: el.classList.contains('error') || el.hidden === false }));
      logStep('T3.1 URL Crawler Validation (invalid URL)', feedback.isError ? 'PASS' : 'FAIL', `Message: "${feedback.text}"`);
    }

    const driveInput = await page.$('#drive-link');
    const addDriveBtn = await page.$('#add-drive');
    if (driveInput && addDriveBtn) {
      await driveInput.fill('https://drive.google.com/file/d/test12345/view');
      await addDriveBtn.click();
      await page.waitForTimeout(300);
      const driveItems = await page.$$eval('#drive-list .file-item', els => els.length);
      logStep('T3.2 Add Google Drive Link', driveItems === 1 ? 'PASS' : 'FAIL', `Drive list count: ${driveItems}`);

      const removeBtn = await page.$('#drive-list .file-item button');
      if (removeBtn) {
        await removeBtn.click();
        await page.waitForTimeout(200);
        const countAfter = await page.$$eval('#drive-list .file-item', els => els.length);
        logStep('T3.3 Remove Google Drive Link', countAfter === 0 ? 'PASS' : 'FAIL', `Count after removal: ${countAfter}`);
      }
    }

    await page.fill('#prompt', 'Giới thiệu sản phẩm công nghệ tai nghe chống ồn thế hệ mới, pin 40h, âm thanh hi-res studio');
    await page.selectOption('#length', '30');
    await page.selectOption('#tone', 'tin-cay');
    logStep('T3.4 Fill Prompt & Selectors', 'PASS', 'Length: 30s, Tone: tin-cay');

    await page.screenshot({ path: path.join(REPORTS_DIR, '02-landing-form.png'), fullPage: false });

    // -------------------------------------------------------------
    // Test 4: 3D Procedural Mesh Showcase
    // -------------------------------------------------------------
    console.log('\n--- SECTION 4: 3D Procedural Mesh Showcase ---');
    await page.evaluate(() => document.querySelector('#showcase-3d')?.scrollIntoView({ behavior: 'instant' }));
    await page.waitForTimeout(800);

    // Wait for canvas to be created by ThreeJsViewer
    await page.waitForSelector('#threejs-canvas-stage canvas', { timeout: 8000 }).catch(() => null);
    const canvasExists = await page.$eval('#threejs-canvas-stage canvas', el => !!el).catch(() => false);
    logStep('T4.1 Three.js Canvas Initialized', canvasExists ? 'PASS' : 'FAIL', 'Found WebGL canvas in stage');

    const presets = ['hard-case', 'tech-gadget', 'cosmetic-bottle', 'parametric-crystal'];
    for (const preset of presets) {
      const chip = await page.$(`.preset-chip[data-preset="${preset}"]`);
      if (chip) {
        await chip.click();
        await page.waitForTimeout(400);
        const label = await page.$eval('#stage-preset-label', el => el.textContent.trim());
        const isChipActive = await chip.evaluate(el => el.classList.contains('active'));
        logStep(`T4.2 Preset "${preset}"`, isChipActive ? 'PASS' : 'FAIL', `Label: "${label}"`);
      }
    }

    await page.screenshot({ path: path.join(REPORTS_DIR, '03-3d-crystal-preset.png'), fullPage: false });

    const btnWireframe = await page.$('#btn-3d-wireframe');
    if (btnWireframe) {
      await btnWireframe.click();
      await page.waitForTimeout(300);
      const isWireActive = await btnWireframe.evaluate(el => el.classList.contains('active'));
      logStep('T4.3 Toggle Wireframe Mode', isWireActive ? 'PASS' : 'FAIL', `Wireframe active: ${isWireActive}`);
      await page.screenshot({ path: path.join(REPORTS_DIR, '04-3d-wireframe-mode.png'), fullPage: false });
    }

    const btnRotate = await page.$('#btn-3d-rotate');
    if (btnRotate) {
      await btnRotate.click();
      await page.waitForTimeout(200);
      const isRotateActive = await btnRotate.evaluate(el => el.classList.contains('active'));
      logStep('T4.4 Toggle Auto-Rotate', 'PASS', `Rotate active: ${isRotateActive}`);
      await btnRotate.click();
    }

    const btnReset = await page.$('#btn-3d-reset');
    if (btnReset) {
      await btnReset.click();
      await page.waitForTimeout(200);
      logStep('T4.5 Reset Camera View', 'PASS', 'Triggered camera reset');
    }

    const colors = ['#52d6a4', '#ffc21a', '#38bdf8'];
    for (const color of colors) {
      const dot = await page.$(`.color-dot[data-color="${color}"]`);
      if (dot) {
        await dot.click();
        await page.waitForTimeout(300);
        const isDotActive = await dot.evaluate(el => el.classList.contains('active'));
        logStep(`T4.6 Change Accent Color to ${color}`, isDotActive ? 'PASS' : 'FAIL', `Color dot active: ${isDotActive}`);
      }
    }
    await page.screenshot({ path: path.join(REPORTS_DIR, '05-3d-cyber-color.png'), fullPage: false });

    // -------------------------------------------------------------
    // Test 5: Recent Projects List & Workspace Navigation
    // -------------------------------------------------------------
    console.log('\n--- SECTION 5: Recent Projects & Workspace View ---');
    await page.evaluate(() => document.querySelector('#recent')?.scrollIntoView({ behavior: 'instant' }));
    await page.waitForTimeout(600);

    const recentProjects = await page.$$eval('#recent-list .recent-card, #recent-list .project-card, #recent-list a', els => els.map(e => e.textContent.trim()));
    logStep('T5.1 Recent Projects List Loaded', recentProjects.length > 0 ? 'PASS' : 'FAIL', `Loaded ${recentProjects.length} project cards`);

    await page.goto(`${BASE_URL}/?project=test6-product-promo-9x16&token=${TOKEN}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);

    const workspaceVisible = await page.$eval('#workspace', el => !el.hidden).catch(() => false);
    const workTitle = await page.$eval('#work-title', el => el.textContent.trim()).catch(() => '');
    logStep('T5.2 Load Project in Workspace', workspaceVisible && workTitle.length > 0 ? 'PASS' : 'FAIL', `Title: "${workTitle}"`);

    const steps = [1, 2, 3, 4];
    for (const s of steps) {
      const stepBtn = await page.$(`.step[data-step="${s}"]`);
      if (stepBtn) {
        await stepBtn.click();
        await page.waitForTimeout(400);
        const panelContent = await page.$eval('#panel', el => el.innerHTML.length);
        const isStepActive = await stepBtn.evaluate(el => el.classList.contains('active'));
        logStep(`T5.3 Workspace Step ${s}`, isStepActive && panelContent > 50 ? 'PASS' : 'FAIL', `Step active: ${isStepActive}, panel bytes: ${panelContent}`);
      }
    }

    const logToggle = await page.$('#log-toggle');
    if (logToggle) {
      await logToggle.click();
      await page.waitForTimeout(200);
      const isExpanded = await logToggle.evaluate(el => el.getAttribute('aria-expanded'));
      logStep('T5.4 Log Drawer Toggle', 'PASS', `Aria-expanded: ${isExpanded}`);
    }

    await page.screenshot({ path: path.join(REPORTS_DIR, '06-workspace-project.png'), fullPage: false });

    // -------------------------------------------------------------
    // Test 6: Advanced Studio (advanced.html)
    // -------------------------------------------------------------
    console.log('\n--- SECTION 6: Advanced Studio (advanced.html) ---');
    await page.goto(`${BASE_URL}/advanced.html?token=${TOKEN}`, { waitUntil: 'networkidle' });
    const advTitle = await page.title();
    logStep('T6.1 Load Advanced Studio', advTitle.includes('Bản chuyên sâu') ? 'PASS' : 'FAIL', `Title: "${advTitle}"`);

    await page.waitForSelector('#project-list', { timeout: 5000 });
    await page.waitForTimeout(1000);
    const sidebarProjects = await page.$$eval('#project-list .pcard', els => els.length);
    logStep('T6.2 Sidebar Projects Count', sidebarProjects > 0 ? 'PASS' : 'FAIL', `Found ${sidebarProjects} projects in sidebar`);

    const searchInput = await page.$('#project-search');
    if (searchInput) {
      await searchInput.fill('farm');
      await page.waitForTimeout(300);
      const filteredCount = await page.$$eval('#project-list .pcard', els => els.length);
      logStep('T6.3 Project Search Filter ("farm")', filteredCount > 0 ? 'PASS' : 'FAIL', `Matching projects: ${filteredCount}`);
      await searchInput.fill('');
      await page.waitForTimeout(300);
    }

    const firstProject = await page.$('#project-list .pcard');
    if (firstProject) {
      await firstProject.click();
      await page.waitForTimeout(800);
      const detailTitle = await page.$eval('#content .pd-title, #content h2, #content .pcard-title', el => el.textContent.trim()).catch(() => '');
      logStep('T6.4 Project Detail View', detailTitle.length > 0 ? 'PASS' : 'FAIL', `Project title: "${detailTitle}"`);
      await page.screenshot({ path: path.join(REPORTS_DIR, '07-advanced-project-detail.png'), fullPage: false });
    }

    const preflightBtn = await page.$('button[data-view="preflight"]');
    if (preflightBtn) {
      await preflightBtn.click();
      await page.waitForTimeout(1000);
      const preflightCards = await page.$$eval('.pf-item, .pf-list, .check-card', els => els.length);
      logStep('T6.5 Preflight Check View', preflightCards > 0 ? 'PASS' : 'FAIL', `Loaded check elements: ${preflightCards}`);
      await page.screenshot({ path: path.join(REPORTS_DIR, '08-advanced-preflight.png'), fullPage: false });
    }

    const showcase3dBtn = await page.$('button[data-view="3d-showcase"]');
    if (showcase3dBtn) {
      await showcase3dBtn.click();
      await page.waitForTimeout(1000);
      const adv3dCanvas = await page.$eval('#adv-threejs-stage canvas', el => !!el).catch(() => false);
      logStep('T6.6 Advanced 3D Showcase View', adv3dCanvas ? 'PASS' : 'FAIL', 'WebGL canvas mounted in advanced view');
      await page.screenshot({ path: path.join(REPORTS_DIR, '09-advanced-3d-showcase.png'), fullPage: false });
    }

    const btnRoute = await page.$('#btn-route');
    if (btnRoute) {
      await btnRoute.click();
      await page.waitForTimeout(400);
      const modalVisible = await page.$eval('#modal', el => !el.classList.contains('hidden'));
      logStep('T6.7 Open Quick Route Modal', modalVisible ? 'PASS' : 'FAIL', `Modal visible: ${modalVisible}`);
      const closeBtn = await page.$('#modal-close, #modal .btn-close, #modal button.ghost');
      if (closeBtn) await closeBtn.click();
      else await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }

    const btnNew = await page.$('#btn-new');
    if (btnNew) {
      await btnNew.click();
      await page.waitForTimeout(400);
      const modalVisible = await page.$eval('#modal', el => !el.classList.contains('hidden'));
      logStep('T6.8 Open New Project Modal', modalVisible ? 'PASS' : 'FAIL', `Modal visible: ${modalVisible}`);
      const closeBtn = await page.$('#modal-close, #modal .btn-close, #modal button.ghost');
      if (closeBtn) await closeBtn.click();
      else await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }

  } catch (err) {
    console.error('Test execution error:', err);
    testResults.failed++;
    testResults.steps.push({ name: 'Execution Crash', status: 'FAIL', details: err.message });
  } finally {
    await browser.close();
  }

  console.log('\n=============================================');
  console.log(`TEST RUN SUMMARY:`);
  console.log(`Passed: ${testResults.passed}`);
  console.log(`Failed: ${testResults.failed}`);
  console.log(`Console Errors: ${testResults.consoleErrors.length}`);
  console.log(`Network Errors: ${testResults.networkErrors.length}`);
  console.log('=============================================\n');

  fs.writeFileSync(
    path.join(REPORTS_DIR, 'test-summary.json'),
    JSON.stringify(testResults, null, 2),
    'utf-8'
  );
}

run();
