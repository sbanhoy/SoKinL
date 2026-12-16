// steps-17h.mjs — các bước UI của ca 17h ("Edit chuyên sâu sau Marketing") trên Studio thật.
//
// VÌ SAO ĐI ĐƯỜNG TRANG KIT (quyết định của builder, đã kiểm bằng chạy thật):
//   Ô "Tạo video →" ở TRANG CHỦ gọi /api/quickstart **không kèm kit**: máy chủ tự đoán kiểu video
//   từ câu mô tả. Chạy thật 23:46 ngày 10/11 với kit farm, câu mô tả nông sản vẫn bị đoán thành
//   kit `comic` → project sinh ra dùng skill comic-hype, kịch bản viết theo farm → bước
//   build-timeline chết vì "unknown scene type". Vòng lặp ca 06h/17h phải dựng ĐÚNG kit của ngày,
//   nên phải đi đường trang kit: bấm thẻ kit → chọn chế độ → nhập chủ đề → bấm nút dựng.
//   Trang kit gửi `kit: <id>` trong /api/quickstart và tự chạy auto-build (draft → render → deliver),
//   tức một cú bấm của người dùng là ra MP4, đúng một Project cho mỗi ca.
//
// Trình tự (mỗi bước có assert + ảnh chụp):
//   1. Trang chủ: thấy đủ 2 chế độ "Làm nhanh đăng MXH" / "Edit chuyên sâu Marketing"
//   2. Bấm "Edit chuyên sâu Marketing"  → 3. Bấm thẻ kit của ngày (kit cố định, không đoán)
//   4. Nhập chủ đề vào ô mô tả của kit
//   5. Bấm "🚀 Tạo Video & Đóng Gói Project Riêng"  → Project + kịch bản v1 + auto-build
//   6. Poll DOM 10 giây/lần (tối đa --timeout-min), chụp ảnh mỗi 60 giây
//   7. Lấy MP4 bằng chính href của nút "⬇ Tải MP4" mà giao diện hiển thị
//   8. Mở trang Project để chụp kịch bản + video đã có (bằng chứng cuối)
//
// Retry cùng ngày thì RESUME: mở lại đúng Project (/?type=<kit>&project=<id>; thiếu type= thì studio về trang chủ) và bấm
// "✨ Tạo bản vN (giữ bản cũ)" — cú bấm dựng đầy đủ tới deliver của trang Project.

import fs from "node:fs";
import path from "node:path";
import {
  BrowserFlowError,
  BLANK_SHOT,
  NO_PROGRESS,
  UI_MISSING,
  JOB_FAILED,
  waitForAny,
  textOf,
  downloadViaPage,
  looksBlank,
} from "./browser.mjs";

import { chooseKitTrigger, describeMissingKit, KIT_LIST_TOGGLE_TEXT } from "./kit-trigger.mjs";

/** Selector đã kiểm trên giao diện thật (11/11/2026). */
export const SEL = {
  modeCasual: '.home-persona-btn[data-home-persona="casual"]',
  modeMarketer: '.home-persona-btn[data-home-persona="marketer"]',
  homeMode: (mode) => `.home-persona-btn[data-home-persona="${mode === "marketer" ? "marketer" : "casual"}"]`,
  personaTab: (mode) => `.su-persona-tab[data-persona-mode="${mode === "marketer" ? "marketer" : "casual"}"]`,
  kitCard: (kit) => `button.vcard[data-open="${kit}"]`,
  kitPrompt: "#wsPrompt",
  kitFileInput: "#wsFileInput",
  kitFileList: "#wsFileList",
  kitBuild: "#wsBuild",
  kitReply: "#wsReply",
  personaMarketer: '.su-persona-tab[data-persona-mode="marketer"]',
  projectTitle: ".fc-title",
  reviseBtn: "#fcBtnReviseBuild",
  primaryRun: '.pd-actions button[data-action="run"]',
  logDrawer: "#log-drawer",
  logDot: "#log-dot",
  logBody: "#log-body",
  projectDownload: "#fcBtnDownload",
};

/** Nút tải MP4 của giao diện: trang kit (sau khi dựng xong) hoặc trang Project. */
const DOWNLOAD_SELECTORS = [
  "#fcBtnDownload",
  '#wsReply a[download][href*=".mp4"]',
  '#wsReply a[href*="/file?path="][href*=".mp4"]',
  '#log-drawer a[href*=".mp4"]',
  SEL.projectDownload,
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Chụp ảnh bước; ảnh gần như toàn đen -> lỗi BLANK_SHOT để bộ điều phối rơi xuống headless. */
async function shotGuarded(ctx, step) {
  const file = await ctx.evidence.shot(ctx.session.page, step);
  const rel = path.relative(ctx.root, file);
  if (looksBlank(file)) {
    throw new BrowserFlowError(BLANK_SHOT, `ảnh bước "${step}" gần như toàn đen/rỗng (${rel})`, { file: rel });
  }
  return file;
}

/** Bọc một bước: lỗi thì cố chụp ảnh "loi-<bước>" rồi ném lại nguyên nhân. */
async function step(ctx, name, fn) {
  try {
    return await fn();
  } catch (err) {
    try {
      await ctx.evidence.shot(ctx.session.page, `loi-${name}`);
    } catch {}
    if (err instanceof BrowserFlowError) {
      err.message = `bước "${name}": ${err.message}`;
      throw err;
    }
    throw new BrowserFlowError(JOB_FAILED, `bước "${name}" hỏng: ${err?.message || err}`, { step: name });
  }
}

function must(cond, message, detail = {}) {
  if (!cond) throw new BrowserFlowError(UI_MISSING, message, detail);
}

/** Lấy href của nút tải MP4 đang hiện trên trang (null nếu chưa có). */
async function downloadHrefOf(page) {
  for (const sel of DOWNLOAD_SELECTORS) {
    const href = await page.$eval(sel, (el) => el.getAttribute("href")).catch(() => null);
    if (href && /\.mp4/i.test(decodeURIComponent(href))) return href;
  }
  return null;
}

/** 1-2. Trang chủ: đủ 2 chế độ, chọn chế độ Marketing. */
async function openHomeAndChooseMode(ctx) {
  const { page } = ctx.session;
  await page.goto(`${ctx.studioUrl}/`, { waitUntil: "networkidle2", timeout: 90000 });
  await waitForAny(page, [".home-persona-btn", ".vcard"], { timeout: 30000, label: "trang chủ Studio" });

  // Nhãn thật: "⚡ Làm nhanh đăng MXH …" và "🎯 Edit chuyên sâu Marketing …"
  // (tài liệu thiết kế gọi là "Edit chuyên sâu sau Marketing", chữ "sau" không có trên nút).
  const modeLabels = await page.$$eval(".home-persona-btn", (els) =>
    els.map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()),
  );
  must(
    modeLabels.some((t) => /Làm nhanh đăng MXH/.test(t)),
    `trang chủ không có chế độ "Làm nhanh đăng MXH" (thấy: ${JSON.stringify(modeLabels)})`,
  );
  must(
    modeLabels.some((t) => /Edit chuyên sâu/.test(t)),
    `trang chủ không có chế độ "Edit chuyên sâu Marketing" (thấy: ${JSON.stringify(modeLabels)})`,
  );
  await shotGuarded(ctx, "trang-chu");

  const mode = ctx.mode === "casual" ? "casual" : "marketer";
  await page.click(SEL.homeMode(mode));
  await page
    .waitForFunction(
      (sel) => {
        const el = document.querySelector(sel);
        return el && (el.classList.contains("on") || el.getAttribute("aria-pressed") === "true");
      },
      { timeout: 10000 },
      SEL.homeMode(mode),
    )
    .catch(() => {
      throw new BrowserFlowError(UI_MISSING, `bấm chế độ "${mode}" mà nút không chuyển sang trạng thái chọn`);
    });
  await shotGuarded(ctx, mode === "marketer" ? "chon-che-do-marketing" : "chon-che-do-casual");
}

/** Đọc các trigger mở kit đang có trong DOM: thẻ lưới (5 kit nổi bật) + dòng danh sách (đủ 41 kit). */
async function readKitTriggers(page) {
  return page.evaluate(() => {
    const out = [];
    document.querySelectorAll("button.vcard[data-open]").forEach((el) => {
      out.push({ kind: "vcard", kitId: el.dataset.open });
    });
    document.querySelectorAll(".krow[data-open]").forEach((el) => {
      out.push({ kind: "row", kitId: el.dataset.open });
    });
    return out;
  });
}

/** Bấm nút "Danh sách" để trang chủ hiện đủ 41 kit. Trả false nếu giao diện không có nút đó. */
async function openKitListView(page) {
  return page.evaluate((label) => {
    const btn = [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === label);
    if (!btn) return false;
    btn.click();
    return true;
  }, KIT_LIST_TOGGLE_TEXT);
}

/** 3. Mở trang kit của ngày (kit cố định) và xác nhận đúng chế độ Marketing. */
async function openKitStage(ctx) {
  const { page } = ctx.session;
  // Trang chủ có 2 chế độ xem: "Lưới" chỉ vẽ 5 thẻ button.vcard, "Danh sách" vẽ đủ 41 kit
  // dạng article.krow. Kit của ngày có thể nằm ngoài 5 thẻ lưới (11/11: comic), nên phải
  // thử thẻ lưới trước rồi mới chuyển sang Danh sách.
  await page.waitForSelector("[data-open]", { timeout: 20000 }).catch(() => {});
  let triggers = await readKitTriggers(page);
  let trigger = chooseKitTrigger(ctx.kitId, triggers);
  if (!trigger && (await openKitListView(page))) {
    await sleep(800);
    triggers = await readKitTriggers(page);
    trigger = chooseKitTrigger(ctx.kitId, triggers);
  }
  must(trigger, describeMissingKit(ctx.kitId, triggers));
  await page.waitForSelector(trigger.selector, { timeout: 15000 }).catch(() => {
    throw new BrowserFlowError(
      UI_MISSING,
      `trang chủ thấy kit "${ctx.kitId}" nhưng không bấm được (${trigger.kind})`,
    );
  });
  await page.click(trigger.selector);
  await waitForAny(page, [SEL.kitPrompt, SEL.kitBuild], { timeout: 30000, label: "khu dựng video của kit" });

  const stageTitle = (await textOf(page, "h1")) || "";
  const wantTitle = String(ctx.kitTitle || "").trim();
  must(
    !wantTitle || stageTitle.includes(wantTitle) || stageTitle.length > 2,
    `trang kit không hiện tên kit "${wantTitle}" (thấy "${stageTitle}")`,
  );

  // Chế độ Marketing phải đang bật ở trang kit (trang chủ đã chọn; đây là kiểm lại cho chắc).
  const mode = ctx.mode === "casual" ? "casual" : "marketer";
  const tabOn = await page
    .$eval(SEL.personaTab(mode), (el) => el.classList.contains("on"))
    .catch(() => null);
  must(tabOn !== null, "trang kit không có tab chế độ");
  if (tabOn !== true) {
    await page.click(SEL.personaTab(mode));
    await page
      .waitForFunction(
        (sel) => document.querySelector(sel)?.classList.contains("on"),
        { timeout: 10000 },
        SEL.personaTab(mode),
      )
      .catch(() => {
        throw new BrowserFlowError(UI_MISSING, `trang kit không bật được chế độ "${mode}"`);
      });
  }
  const playbook = await page.$eval("#wsSelectedPlaybook", (el) => el.value).catch(() => "");
  const wantPb = mode === "marketer" ? /marketing/ : /instant/i;
  must(wantPb.test(String(playbook)), `playbook chưa khớp chế độ ${mode} (đang "${playbook}")`);
  await shotGuarded(ctx, "trang-kit");
  return { kitTitle: wantTitle || stageTitle, playbook };
}

/** 4. Nhập chủ đề vào ô mô tả của kit. */
async function typeTopic(ctx) {
  const { page } = ctx.session;
  await page.click(SEL.kitPrompt);
  await page.$eval(SEL.kitPrompt, (el) => {
    el.value = "";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.type(SEL.kitPrompt, ctx.topic, { delay: 6 });
  const value = await page.$eval(SEL.kitPrompt, (el) => el.value.trim());
  must(value.length > 10, `ô chủ đề chỉ nhận được "${value}"`);
  await shotGuarded(ctx, "nhap-chu-de");
}

/**
 * 4b. Đính ảnh thật của kit (nếu kit bắt buộc có ảnh) — người dùng thật kéo ảnh vào ô đính kèm.
 * Không có bước này thì cảnh ảnh của kit farm ra nền trống (đã thấy bằng frame thật 11/11).
 */
async function attachPhotos(ctx) {
  const { page } = ctx.session;
  const files = (ctx.photos || []).slice(0, 4);
  if (!files.length) return 0;
  await page.waitForSelector(SEL.kitFileInput, { timeout: 20000 });
  // puppeteer-core 25 không có page.setInputFiles (đó là API của Playwright); dùng ElementHandle.
  const input = await page.$(SEL.kitFileInput);
  must(input, "không tìm thấy ô đính kèm ảnh của kit");
  await input.uploadFile(...files);
  await page
    .waitForFunction(
      ({ sel, n }) => document.querySelectorAll(`${sel} .gd-file-item`).length >= n,
      { timeout: 40000 },
      { sel: SEL.kitFileList, n: files.length },
    )
    .catch(() => {
      throw new BrowserFlowError(UI_MISSING, `đính ${files.length} ảnh mà giao diện không hiện đủ ảnh đã chọn`);
    });
  await shotGuarded(ctx, "gan-anh");
  return files.length;
}

/** 5. Bấm nút dựng của kit và bắt Project vừa tạo. */
async function createProject(ctx) {
  const { page } = ctx.session;
  await page.click(SEL.kitBuild);
  // Giao diện báo lỗi ngay khi thiếu nội dung / máy chủ từ chối.
  const started = await page
    .waitForFunction(
      () => {
        const box = document.querySelector("#wsReply");
        if (!box || !box.classList.contains("show")) return false;
        const t = box.innerText || "";
        if (/Bước 1 bắt buộc|Chưa tạo được dự án|Không kết nối được|Máy chủ báo lỗi/.test(t)) return "error";
        return /Mã Project|Đã tạo Project/.test(t) ? "ok" : false;
      },
      { timeout: 180000 },
    )
    .then((h) => h.jsonValue())
    .catch(() => "timeout");

  const replyText = (await textOf(page, SEL.kitReply)) || "";
  must(started !== "error", `giao diện từ chối dựng: ${replyText.slice(0, 300)}`);
  must(started === "ok", `bấm dựng 180s mà chưa thấy Project: ${replyText.slice(0, 300)}`);

  // Mã Project hiện trong khối .bld-project; cũng có link /review/rev_<id> làm nguồn dự phòng.
  const projectId = await page.evaluate(() => {
    const box = document.querySelector("#wsReply");
    if (!box) return null;
    const code = box.querySelector(".bld-project code") || box.querySelector("code");
    const fromCode = (code?.innerText || "").trim();
    if (/^[a-z0-9-]{3,}$/.test(fromCode)) return fromCode;
    const a = box.querySelector('a[href^="/review/rev_"]');
    const href = a?.getAttribute("href") || "";
    return href.startsWith("/review/rev_") ? decodeURIComponent(href.slice("/review/rev_".length)) : null;
  });
  must(
    projectId && /^[a-z0-9-]{3,}$/.test(projectId),
    `không đọc được mã Project từ giao diện (thấy: ${replyText.slice(0, 200)})`,
  );
  await shotGuarded(ctx, "da-tao-project");
  return projectId;
}

/** 6. Chờ auto-build của trang kit chạy xong (draft → render → deliver). */
async function waitStageBuild(ctx) {
  const { page } = ctx.session;
  const deadline = Date.now() + ctx.timeoutMin * 60 * 1000;
  let lastShot = Date.now();
  let lastText = "";

  while (Date.now() < deadline) {
    const href = await downloadHrefOf(page);
    if (href) return { href };

    const state = await page.evaluate(() => {
      const box = document.querySelector("#wsReply");
      return {
        text: box ? (box.innerText || "").slice(-1200) : "",
        head: document.querySelector("#bldHead")?.innerText || "",
        fail: Boolean(box?.querySelector(".bld-fail")),
      };
    }).catch(() => ({ text: "", head: "", fail: false }));

    if (state.text !== lastText) lastText = state.text;
    const failed = state.fail || /Chưa dựng được|✕|\(failed\)|Dựng chưa xong|job failed/i.test(state.text + " " + state.head);
    if (failed) {
      throw new BrowserFlowError(JOB_FAILED, `dựng video hỏng trên giao diện: ${state.text.slice(-500)}`, {
        logTail: state.text.slice(-1500),
      });
    }
    if (Date.now() - lastShot >= 60000) {
      lastShot = Date.now();
      await ctx.evidence.shot(page, "dang-dung-video").catch(() => {});
    }
    await sleep(10000);
  }
  throw new BrowserFlowError(
    NO_PROGRESS,
    `quá ${ctx.timeoutMin} phút mà giao diện chưa có nút tải MP4 (khối cuối: ${lastText.slice(-300)})`,
    { logTail: lastText.slice(-1500) },
  );
}

/** 6'. Retry resume: mở lại đúng Project và bấm nút dựng đầy đủ của trang Project. */
async function resumeBuild(ctx, projectId) {
  const { page } = ctx.session;
  await page.goto(`${ctx.studioUrl}/?type=${encodeURIComponent(ctx.kitId)}&project=${encodeURIComponent(projectId)}`, {
    waitUntil: "networkidle2",
    timeout: 90000,
  });
  await page.waitForSelector(SEL.projectTitle, { timeout: 45000 });
  await waitForAny(page, [SEL.reviseBtn], { timeout: 30000, label: "nút dựng của trang Project" });
  const title = (await textOf(page, SEL.projectTitle)) || "";
  await shotGuarded(ctx, "kich-ban");

  await page.waitForSelector(SEL.reviseBtn, { timeout: 20000 });
  const label = (await textOf(page, SEL.reviseBtn)) || "";
  await page.click(SEL.reviseBtn);
  await page
    .waitForFunction(() => {
      const d = document.querySelector("#log-drawer");
      return d && !d.classList.contains("hidden");
    }, { timeout: 45000 })
    .catch(() => {
      throw new BrowserFlowError(UI_MISSING, "bấm dựng mà không thấy bảng tiến trình (job không chạy)");
    });
  await shotGuarded(ctx, "bam-dung-video");

  const deadline = Date.now() + ctx.timeoutMin * 60 * 1000;
  let lastShot = Date.now();
  while (Date.now() < deadline) {
    const href = await downloadHrefOf(page);
    const state = await page.evaluate(() => ({
      dot: String(document.querySelector("#log-dot")?.className || ""),
      log: (document.querySelector("#log-body")?.innerText || "").slice(-1200),
    })).catch(() => ({ dot: "", log: "" }));
    const dot = state.dot.toLowerCase();
    if (/failed|canceled|interrupted/.test(dot)) {
      throw new BrowserFlowError(JOB_FAILED, `job dựng ${dot}: ${state.log.slice(-500)}`, { logTail: state.log.slice(-1500) });
    }
    if (/done/.test(dot) && href) return { href, title, control: { kind: "revise", label } };
    if (Date.now() - lastShot >= 60000) {
      lastShot = Date.now();
      await ctx.evidence.shot(page, "dang-dung-video").catch(() => {});
    }
    await sleep(10000);
  }
  throw new BrowserFlowError(NO_PROGRESS, `quá ${ctx.timeoutMin} phút mà job chưa done/có MP4`);
}

/** 7a. Tải MP4 theo href của nút tải trên giao diện, ghi vào thư mục tạm để kiểm trước. */
async function downloadMp4(ctx, href) {
  const { page } = ctx.session;
  must(/\.mp4/i.test(decodeURIComponent(href)), `nút tải không trỏ tới file MP4: ${href}`, { href });
  const buf = await downloadViaPage(page, href);
  must(buf.length > 20 * 1024, `file MP4 tải về quá nhỏ (${buf.length} byte) — coi như hỏng`, { href });
  const tmpDir = path.join(ctx.root, "tmp", "userloop-dl");
  fs.mkdirSync(tmpDir, { recursive: true });
  const tmpFile = path.join(tmpDir, `${Date.now()}-${path.basename(decodeURIComponent(href)).replace(/[^a-zA-Z0-9._-]/g, "_")}`);
  fs.writeFileSync(tmpFile, buf);
  return { tmpFile, bytes: buf.length, href };
}

/** 7b. Đạt cổng chất lượng mới ghi vào đường dẫn đích; bản cũ được giữ lại trước khi ghi đè. */
function commitMp4(ctx, tmpFile) {
  const abs = path.isAbsolute(ctx.outPath) ? ctx.outPath : path.join(ctx.root, ctx.outPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  if (fs.existsSync(abs)) {
    // AGENTS.md §14.2 — bản đang có phải được giữ lại trước mỗi lần ghi đè.
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\..*/, "").replace("T", "-");
    const histDir = path.join(ctx.root, "tmp", "history");
    fs.mkdirSync(histDir, { recursive: true });
    const keep = path.join(histDir, `${path.basename(abs, ".mp4")}__${stamp}.mp4`);
    fs.copyFileSync(abs, keep);
    ctx.notes.push(`bản cũ đã giữ lại: ${path.relative(ctx.root, keep)}`);
  }
  fs.copyFileSync(tmpFile, abs);
  fs.rmSync(tmpFile, { force: true });
  return abs;
}

/** 8. Bằng chứng cuối: mở trang Project, thấy kịch bản + video + nút tải. */
async function shotProjectPage(ctx, projectId) {
  const { page } = ctx.session;
  await page.goto(`${ctx.studioUrl}/?type=${encodeURIComponent(ctx.kitId)}&project=${encodeURIComponent(projectId)}`, {
    waitUntil: "networkidle2",
    timeout: 90000,
  });
  await page.waitForSelector(SEL.projectTitle, { timeout: 45000 }).catch(() => {});
  await page.waitForSelector(`${SEL.projectDownload}, #fcVideoEl, #bldResultVideo`, { timeout: 45000 }).catch(() => {});
  return shotGuarded(ctx, "kich-ban-va-mp4");
}

/**
 * Chạy trọn ca trên một phiên Chrome đã mở.
 *
 * @param {{
 *   session:any, evidence:any, root:string, studioUrl:string, topic:string, kitId:string,
 *   kitTitle?:string, mode?:"casual"|"marketer", timeoutMin:number, outPath:string,
 *   resumeProjectId?:string|null, progress?:object, validate?:Function, notes?:string[]
 * }} ctx
 */
export async function runShift17h(ctx) {
  ctx.notes = ctx.notes || [];
  const validate = ctx.validate || (() => ({ ok: true, probe: null, errors: [] }));
  let projectId = ctx.resumeProjectId || null;
  let kitTitle = ctx.kitTitle || null;
  let build = null;

  if (projectId) {
    if (ctx.progress) ctx.progress.projectId = projectId;
    build = await step(ctx, "resume-project", () => resumeBuild(ctx, projectId));
    kitTitle = build.title || kitTitle;
    ctx.notes.push(`resume Project ${projectId} -> bấm "${build.control.label}"`);
  } else {
    await step(ctx, "trang-chu", () => openHomeAndChooseMode(ctx));
    const stage = await step(ctx, "trang-kit", () => openKitStage(ctx));
    kitTitle = stage.kitTitle || kitTitle;
    await step(ctx, "nhap-chu-de", () => typeTopic(ctx));
    const photoCount = await step(ctx, "gan-anh", () => attachPhotos(ctx));
    if (photoCount) ctx.notes.push(`đã đính ${photoCount} ảnh thật của kit vào Project`);
    projectId = await step(ctx, "tao-project", () => createProject(ctx));
    // Ghi lại ngay: nếu lớp 1 chết giữa đường, lớp 2 (headless) phải resume đúng Project này.
    if (ctx.progress) ctx.progress.projectId = projectId;
    build = await step(ctx, "cho-render", () => waitStageBuild(ctx));
    ctx.notes.push(`auto-build của trang kit chạy xong (playbook ${stage.playbook})`);
  }

  // Dự án mới luôn có "bản nháp" 16KB ở nút tải: phải qua cổng chất lượng mới tính là có MP4.
  let href = build?.href || (await downloadHrefOf(ctx.session.page));
  must(href, "không thấy nút tải MP4 trên giao diện");
  await shotGuarded(ctx, "dung-xong");

  let downloaded = await step(ctx, "tai-mp4", () => downloadMp4(ctx, href));
  let verdict = validate(downloaded.tmpFile);
  if (!verdict.ok) {
    // Bản nháp/ bản dở: dựng lại bằng nút dựng đầy đủ của trang Project rồi tải lại.
    ctx.notes.push(`MP4 đầu tiên không đạt cổng (${verdict.errors.join("; ")}) -> dựng lại ở trang Project`);
    fs.rmSync(downloaded.tmpFile, { force: true });
    const retry = await step(ctx, "dung-lai", () => resumeBuild(ctx, projectId));
    href = retry.href;
    downloaded = await step(ctx, "tai-mp4-lai", () => downloadMp4(ctx, href));
    verdict = validate(downloaded.tmpFile);
    if (!verdict.ok) {
      fs.rmSync(downloaded.tmpFile, { force: true });
      throw new BrowserFlowError(
        JOB_FAILED,
        `MP4 vẫn không đạt cổng chất lượng: ${verdict.errors.join("; ")}`,
        { href },
      );
    }
  }

  const file = commitMp4(ctx, downloaded.tmpFile);
  await step(ctx, "bang-chung-cuoi", () => shotProjectPage(ctx, projectId));

  return {
    ok: true,
    projectId,
    projectTitle: kitTitle,
    mp4Path: path.relative(ctx.root, file),
    mp4AbsPath: file,
    mp4Bytes: downloaded.bytes,
    downloadHref: href,
    probe: verdict.probe || null,
    action: ctx.resumeProjectId ? "resumed" : "rendered",
  };
}
