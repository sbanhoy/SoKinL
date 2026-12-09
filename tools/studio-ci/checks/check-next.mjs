// check-next.mjs — NGHIỆM THU ĐỘC LẬP giao diện studio-next. Claude (PC) viết; worker KHÔNG được sửa file này.
// node tools/studio-ci/checks/check-next.mjs --base http://127.0.0.1:4317 --home /studio-next.html --stage a|b|c [--shots tmp/eyes/c13]
// Exit 0 = mọi kiểm tra của stage (và các stage trước) đều đạt. Không tạo project, không dựng video (dùng ?dry=1).
import fs from "node:fs";
import puppeteer from "../../../hypit-lab/probe/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";

const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const BASE = arg("base", "http://127.0.0.1:4317");
const HOME = arg("home", "/studio-next.html");
const STAGE = arg("stage", "a");
const SHOTS = arg("shots", "tmp/eyes/c13");
fs.mkdirSync(SHOTS, { recursive: true });
const want = (s) => ["a", "b", "c"].indexOf(s) <= ["a", "b", "c"].indexOf(STAGE);
const results = [];
const ok = (name, pass, detail = "") => results.push({ name, pass: !!pass, detail: String(detail ?? "").slice(0, 260) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const url = (qs = "") => `${BASE}${HOME}${qs}`;
const PROMPT = "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu";
const PROMPT_ASSET = "Nhà tôi bán mật ong rừng";

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--autoplay-policy=no-user-gesture-required"],
});

async function open(w, h, target, wait = 2500) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  page._errs = []; page._failed = []; page._blocked = [];
  const optional = (u) => /\/api\/(route|eta)(\?|$)/.test(u || "");
  // AN TOÀN: bộ kiểm không bao giờ để trang tạo project/dựng video thật — chặn ngay ở tầng mạng.
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const u = req.url();
    if (req.method() !== "GET" && /\/api\/(quickstart|projects\/[^/]+\/(auto-build|run|schematic|intake|auto-rescue)|jobs\/[^/]+\/cancel|kit-feedback)/.test(u)) {
      page._blocked.push(`${req.method()} ${u.replace(BASE, "").slice(0, 80)}`);
      return req.abort("blockedbyclient").catch(() => {});
    }
    req.continue().catch(() => {});
  });
  page.on("console", (m) => { if (m.type() === "error" && !optional(m.location()?.url)) page._errs.push(m.text().slice(0, 160)); });
  page.on("pageerror", (e) => page._errs.push("PAGEERROR " + String(e).slice(0, 200)));
  page.on("response", (r) => { if (r.status() >= 400 && !optional(r.url())) page._failed.push(`HTTP ${r.status()} ${r.url().slice(0, 110)}`); });
  await page.goto(target, { waitUntil: "networkidle2", timeout: 45000 }).catch((e) => page._errs.push("NAV " + e.message));
  await sleep(wait);
  return page;
}
const vis = (page, sel) => page.evaluate((s) => {
  const el = document.querySelector(s); if (!el) return null;
  const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
  return { w: r.width, h: r.height, top: r.top, bottom: r.bottom, shown: r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none", text: (el.innerText || el.value || "").trim().slice(0, 120) };
}, sel);
const typeInto = async (page, sel, text) => { await page.click(sel); await page.type(sel, text, { delay: 5 }); };

try {
  /* ---------------- STAGE A: luồng một câu, URL, đầu trang, video gần đây ---------------- */
  if (want("a")) {
    let p = await open(1440, 900, url());
    ok("a01 trang chủ mới nạp, có #say và #go", (await vis(p, "#say"))?.shown && (await vis(p, "#go"))?.shown);
    ok("a02 không lỗi console", p._errs.length === 0, p._errs.slice(0, 3).join(" | "));
    ok("a03 không request hỏng", p._failed.length === 0, [...new Set(p._failed)].slice(0, 3).join(" | "));
    ok("a04 không chữ rác (undefined/NaN/[object)", !(await p.evaluate(() => /\bundefined\b|\bNaN\b|\[object /.test(document.body.innerText))));
    const hdr = await vis(p, 'header a[href="/advanced.html"], .hdr a[href="/advanced.html"], a.hdr-link[href="/advanced.html"]');
    ok("a05 đầu trang có lối vào 'Video của tôi' (/advanced.html)", hdr?.shown, JSON.stringify(hdr));
    await p.click('.home-persona-btn[data-home-persona="marketer"]').catch(() => {});
    await sleep(400);
    ok("a06 nút chế độ marketer bật được (.on hoặc aria-pressed)", await p.evaluate(() => { const el = document.querySelector('.home-persona-btn[data-home-persona="marketer"]'); return !!el && (el.classList.contains("on") || el.getAttribute("aria-pressed") === "true"); }));
    await p.click('.home-persona-btn[data-home-persona="casual"]').catch(() => {});
    await sleep(300);
    ok("a07 nút chế độ casual bật lại được", await p.evaluate(() => { const el = document.querySelector('.home-persona-btn[data-home-persona="casual"]'); return !!el && (el.classList.contains("on") || el.getAttribute("aria-pressed") === "true"); }));
    await p.screenshot({ path: `${SHOTS}/next-home-1440.png` });
    await p.close();

    // Luồng một câu (dry): gõ ở trang chủ -> tự vào trang kit, câu được mang theo, tự bấm dựng.
    p = await open(1440, 900, url("?dry=1"));
    await typeInto(p, "#say", PROMPT);
    await p.click("#go");
    // Chọn kiểu bằng LLM được phép tới 20 s (ROUTE_TIMEOUT_MS, 14/11) → chờ theo điều kiện, tối đa 25 s.
    await p.waitForFunction(() => !!document.body.dataset.dryBuild, { timeout: 25000 }).catch(() => {});
    const dry = await p.evaluate(() => { try { return JSON.parse(document.body.dataset.dryBuild || "null"); } catch { return "BAD_JSON"; } });
    ok("a08 gõ 1 câu ở trang chủ -> tự dựng (dataset.dryBuild có JSON)", dry && dry !== "BAD_JSON", JSON.stringify(dry));
    ok("a09 kit được chọn cho câu Wi-Fi là tech hoặc option-compare (đều đúng việc)", ["tech", "option-compare"].includes(dry?.kit), dry?.kit);
    ok("a10 câu gõ được mang nguyên văn vào lệnh dựng", dry?.prompt === PROMPT, dry?.prompt);
    ok("a11 đánh dấu auto=true", dry?.auto === true);
    ok("a12 #wsPrompt đã điền sẵn câu", (await p.evaluate(() => document.querySelector("#wsPrompt")?.value || "")) === PROMPT);
    ok("a13 URL có type=<kit đã chọn>", new RegExp(`[?&]type=${dry?.kit || "__none__"}(&|$)`).test(await p.evaluate(() => location.search)), await p.evaluate(() => location.search));
    ok("a14 có thanh #routeBar + nút #routeChange", (await vis(p, "#routeBar"))?.shown && !!(await vis(p, "#routeChange")));
    ok("a15 dry=1: trang KHÔNG gọi API tạo/dựng thật", p._blocked.length === 0 && !(await p.evaluate(() => !!document.querySelector("#wsReply .bld-project"))), p._blocked.join(" | "));
    await p.screenshot({ path: `${SHOTS}/next-flow-1440.png` });
    await p.goBack({ waitUntil: "networkidle2" }).catch(() => {});
    await sleep(1200);
    ok("a16 nút Back của trình duyệt quay về trang chủ (thấy #say, URL hết type=)", (await vis(p, "#say"))?.shown && !/[?&]type=/.test(await p.evaluate(() => location.search)), await p.evaluate(() => location.search));
    await p.close();

    // Kit cần ảnh: không tự dựng, mang câu theo, hiện nhắc thêm ảnh.
    p = await open(1440, 900, url("?dry=1"));
    await typeInto(p, "#say", PROMPT_ASSET);
    await p.click("#go");
    // Không ngủ cố định 6 s: chờ tới khi có quyết định (tự dựng hoặc hiện nhắc thêm ảnh), tối đa 25 s.
    await p.waitForFunction(() => !!document.body.dataset.dryBuild || (() => { const e = document.querySelector("#needAssets"); return !!e && !e.hidden && e.offsetParent !== null; })(), { timeout: 25000 }).catch(() => {});
    await sleep(500);
    const dry2 = await p.evaluate(() => document.body.dataset.dryBuild || "");
    const need = await vis(p, "#needAssets");
    const carried = await p.evaluate(() => document.querySelector("#wsPrompt")?.value || "");
    ok("a17 kit cần ảnh: KHÔNG tự dựng, hiện #needAssets (hoặc router chọn kit không cần ảnh và tự dựng)", (!dry2 && need?.shown) || (dry2 && /"auto":true/.test(dry2)), `dry=${dry2.slice(0, 80)} need=${JSON.stringify(need)}`);
    ok("a18 kit cần ảnh: câu vẫn được mang sang #wsPrompt", carried === PROMPT_ASSET, carried);
    ok("a18b kit cần ảnh, dry=1: không gọi API tạo/dựng thật", p._blocked.length === 0, p._blocked.join(" | "));
    await p.close();

    // Link sâu ?type= + hợp đồng tự động hoá ở trang kit.
    p = await open(1440, 900, url("?type=option-compare"));
    for (const s of ["#wsPrompt", "#wsFileInput", "#wsFileList", "#wsBuild", "#wsReply", '.su-persona-tab[data-persona-mode="casual"]', '.su-persona-tab[data-persona-mode="marketer"]'])
      ok(`a19 trang kit có ${s}`, await p.evaluate((x) => !!document.querySelector(x), s));
    await p.click('.su-persona-tab[data-persona-mode="marketer"]').catch((e) => ok("a20 bấm tab marketer", false, e.message));
    await sleep(400);
    ok("a20 tab marketer nhận .on sau khi bấm", await p.evaluate(() => !!document.querySelector('.su-persona-tab[data-persona-mode="marketer"]')?.classList.contains("on")));
    await p.close();

    // Video gần đây (localStorage sokinlRecent).
    p = await open(1440, 900, url(), 1200);
    await p.evaluate(() => localStorage.removeItem("sokinlRecent"));
    await p.reload({ waitUntil: "networkidle2" }); await sleep(1200);
    ok("a21 #recentStrip ẩn khi chưa có video", !((await vis(p, "#recentStrip"))?.shown));
    await p.evaluate(() => localStorage.setItem("sokinlRecent", JSON.stringify([{ id: "demo-ci-1", kit: "tech", title: "Video thử CI", ts: Date.now(), state: "done" }])));
    await p.reload({ waitUntil: "networkidle2" }); await sleep(1200);
    ok("a22 #recentStrip hiện mục a.recent-item[data-project]", (await vis(p, "#recentStrip"))?.shown && (await p.evaluate(() => !!document.querySelector('#recentStrip a.recent-item[data-project="demo-ci-1"]'))));
    await p.evaluate(() => localStorage.removeItem("sokinlRecent"));
    await p.close();

    // Mobile 390.
    p = await open(390, 844, url());
    ok("a23 mobile: không tràn ngang", (await p.evaluate(() => document.documentElement.scrollWidth)) <= 392, await p.evaluate(() => document.documentElement.scrollWidth));
    const goM = await vis(p, "#go");
    ok("a24 mobile: nút Tạo video nằm trong màn đầu", goM?.shown && goM.bottom <= 844, JSON.stringify(goM));
    ok("a25 mobile: không lỗi console", p._errs.length === 0, p._errs.slice(0, 2).join(" | "));
    await p.screenshot({ path: `${SHOTS}/next-home-390.png` });
    await p.close();

    // Trang cũ còn nguyên (đường lùi).
    p = await open(1440, 900, `${BASE}/studio-3d-live.html`, 1500);
    ok("a26 trang cũ /studio-3d-live.html vẫn chạy", (await vis(p, "#say"))?.shown && p._errs.length === 0, p._errs[0]);
    await p.close();
  }

  /* ---------------- STAGE B: trang kit gọn, nút dựng ở màn đầu, tuỳ chọn gập lại ---------------- */
  if (want("b")) {
    let p = await open(1440, 900, url("?type=tech"));
    const b = await vis(p, "#wsBuild");
    ok("b01 desktop: #wsBuild nằm trong màn đầu (bottom ≤ 900)", b?.shown && b.bottom <= 900, JSON.stringify(b));
    ok("b02 nút dựng ghi 'Dựng video', không còn 'Đóng Gói'", /Dựng video/i.test(b?.text || "") && !/Đóng Gói/i.test(b?.text || ""), b?.text);
    const pr = await vis(p, "#wsPrompt");
    ok("b03 desktop: ô nhập #wsPrompt nằm trong màn đầu", pr?.shown && pr.bottom <= 900, JSON.stringify(pr));
    const adv = await p.evaluate(() => [...document.querySelectorAll("details.ws-adv")].map((d) => ({ open: d.open, s: (d.querySelector("summary")?.innerText || "").trim().slice(0, 40) })));
    ok("b04 có ≥ 3 khối details.ws-adv", adv.length >= 3, JSON.stringify(adv).slice(0, 240));
    ok("b05 mọi details.ws-adv mặc định đóng", adv.length > 0 && adv.every((d) => !d.open));
    ok("b06 không còn thẻ ý tưởng rỗng (“”) và không chữ rác", !(await p.evaluate(() => /“”|\bundefined\b|\bNaN\b/.test(document.body.innerText))));
    ok("b07 không lỗi console ở trang kit", p._errs.length === 0, p._errs.slice(0, 2).join(" | "));
    await p.screenshot({ path: `${SHOTS}/next-kit-1440.png` });
    await p.close();
    p = await open(390, 844, url("?type=tech"));
    const bm = await vis(p, "#wsBuild");
    ok("b08 mobile: #wsBuild thấy được trong màn hình (ghim đáy)", bm?.shown && bm.top >= 0 && bm.bottom <= 846, JSON.stringify(bm));
    ok("b09 mobile: trang kit không tràn ngang", (await p.evaluate(() => document.documentElement.scrollWidth)) <= 392);
    await p.screenshot({ path: `${SHOTS}/next-kit-390.png` });
    await p.close();
    // Khung tiến trình mẫu (demo, không gọi mạng): ?type=tech&demo=progress
    p = await open(1440, 900, url("?type=tech&demo=progress"), 3000);
    ok("b10 demo tiến trình: có #bldProgress role=progressbar + aria-valuenow", await p.evaluate(() => { const e = document.querySelector("#bldProgress"); return !!e && e.getAttribute("role") === "progressbar" && e.hasAttribute("aria-valuenow"); }));
    ok("b11 demo tiến trình: có #bldEta, #bldCancel, #bldHead", await p.evaluate(() => ["#bldEta", "#bldCancel", "#bldHead"].every((s) => !!document.querySelector(s))));
    ok("b12 demo tiến trình: ≥ 4 bước .bld-step, đúng 1 bước current", await p.evaluate(() => { const s = [...document.querySelectorAll(".bld-step")]; return s.length >= 4 && s.filter((x) => x.dataset.state === "current").length === 1; }));
    await p.screenshot({ path: `${SHOTS}/next-progress-1440.png` });
    await p.close();
  }

  /* ---------------- STAGE C: danh mục gộp, tìm kiếm, biến thể ---------------- */
  if (want("c")) {
    let p = await open(1440, 900, url());
    const groups = await p.evaluate(() => [...document.querySelectorAll("button.vcard[data-open][data-group]")].map((e) => ({ k: e.dataset.open, g: e.dataset.group, t: (e.innerText || "").trim().length })));
    ok("c01 lưới trang chủ có 8–12 thẻ nhóm (button.vcard[data-open][data-group])", groups.length >= 8 && groups.length <= 12, `n=${groups.length}`);
    ok("c02 mỗi thẻ nhóm có chữ", groups.length > 0 && groups.every((g) => g.t > 4));
    ok("c03 có ô tìm #kitSearch", (await vis(p, "#kitSearch"))?.shown);
    await typeInto(p, "#kitSearch", "tieng anh"); await sleep(700);
    ok("c04 tìm 'tieng anh' (không dấu) ra english-learning", await p.evaluate(() => { const e = document.querySelector('[data-open="english-learning"]'); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }));
    await p.evaluate(() => { const i = document.querySelector("#kitSearch"); i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); }); await sleep(500);
    const clicked = await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === "Danh sách"); if (!b) return false; b.click(); return true; });
    await sleep(900);
    const nKits = await p.evaluate(async () => { try { const j = await (await fetch("/api/kits")).json(); return (j.kits || j || []).length; } catch { return -1; } });
    const rows = await p.evaluate(() => new Set([...document.querySelectorAll(".krow[data-open]")].map((e) => e.dataset.open)).size);
    ok("c05 có nút chữ đúng 'Danh sách' và bấm được", clicked);
    ok("c06 chế độ Danh sách có đủ dòng .krow[data-open] cho mọi kit", rows === nKits && rows >= 35, `rows=${rows} kits=${nKits}`);
    ok("c07 có khu #labKits (Thử nghiệm)", await p.evaluate(() => !!document.querySelector("#labKits")));
    ok("c08 trang chủ không lỗi console", p._errs.length === 0, p._errs.slice(0, 2).join(" | "));
    await p.screenshot({ path: `${SHOTS}/next-home-c-1440.png` });
    await p.close();
    p = await open(1440, 900, url("?type=product-promo"));
    const chips = await p.evaluate(() => [...document.querySelectorAll(".variant-chip[data-open]")].map((e) => e.dataset.open));
    ok("c09 trang kit có ≥ 2 .variant-chip[data-open], gồm farm", chips.length >= 2 && chips.includes("farm"), chips.join(","));
    await p.close();
    p = await open(390, 844, url());
    ok("c10 mobile: không tràn ngang sau khi gộp", (await p.evaluate(() => document.documentElement.scrollWidth)) <= 392);
    await p.screenshot({ path: `${SHOTS}/next-home-c-390.png` });
    await p.close();
  }
} catch (e) {
  ok("LỖI CHẠY KIỂM TRA", false, e.stack || e.message);
} finally {
  await browser.close();
}

const fail = results.filter((r) => !r.pass);
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.pass ? "" : "  ← " + r.detail}`);
console.log(`\nTỔNG: ${results.length - fail.length}/${results.length} đạt · stage ${STAGE} · ${BASE}${HOME}`);
fs.writeFileSync(`${SHOTS}/check-next-${STAGE}.json`, JSON.stringify({ base: BASE, home: HOME, stage: STAGE, at: new Date().toISOString(), results }, null, 2));
process.exit(fail.length ? 1 : 0);
