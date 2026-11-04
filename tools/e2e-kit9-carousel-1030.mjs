// E2E (DSH viết độc lập): trang chủ lật trang 3 trang — p1 = 8 kiểu cũ, p2 = kit 09 big-canvas + 7 "Sắp có",
// p3 = 4 "Sắp có" + CTA; pager ‹ › + "Trang x/3"; bấm thẻ 09 ra hướng dẫn 4 bước; filter reset trang; không cuộn ngang.
const CP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const { spawn } = await import("node:child_process");
const port = 9361;
const chrome = spawn(CP, ["--headless=new","--disable-gpu",`--remote-debugging-port=${port}`,
  "--user-data-dir=/tmp/cdp-kit9","--window-size=1440,1000","http://127.0.0.1:4317/"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0, pend = new Map();
const send = (m, p={}) => new Promise((res, rej) => { const i = ++id; pend.set(i, {res,rej}); ws.send(JSON.stringify({id:i,method:m,params:p})); });
const ev = async (expression) => (await send("Runtime.evaluate", { returnByValue: true, expression })).result.value;
let fail = 0;
const ok = (name, cond, extra="") => { console.log((cond ? "PASS " : "FAIL ") + name + (extra ? " · " + extra : "")); if (!cond) fail++; };
const snap = () => ev(`(() => ({
  cards: document.querySelectorAll(".vcard").length,
  soon: document.querySelectorAll(".vsoon:not(.vsoon-cta)").length,
  cta: document.querySelectorAll(".vsoon-cta").length,
  ctaH: Math.round((document.querySelector(".vsoon-cta")||{getBoundingClientRect:()=>({height:0})}).getBoundingClientRect().height),
  imgs: [...document.querySelectorAll(".vcard-media img")].map(i => i.getAttribute("src")),
  canvasCard: document.querySelectorAll('.vcard[data-open="big-canvas"]').length,
  canvasName: (document.querySelector('.vcard[data-open="big-canvas"] .vcard-name') || {}).textContent || "",
  canvasBadges: [...document.querySelectorAll('.vcard[data-open="big-canvas"] .vcard-badges span')].map(s => s.textContent.trim()).join("|"),
  cap: (document.querySelector(".pager-cap") || {}).textContent || "",
  prevDisabled: !!(document.querySelector('[data-pg="prev"]') || {}).disabled,
  nextDisabled: !!(document.querySelector('[data-pg="next"]') || {}).disabled,
  pager: !!document.querySelector(".pager"),
  inputTop: Math.round((document.getElementById("say") || {getBoundingClientRect:()=>({top:0})}).getBoundingClientRect().top),
  gridTop: Math.round((document.querySelector(".grid8") || {getBoundingClientRect:()=>({top:0})}).getBoundingClientRect().top),
  scrollW: document.scrollingElement.scrollWidth, innerW: window.innerWidth,
  guideTitle: (document.querySelector(".gd-title") || {}).textContent || "",
  gdSteps: document.querySelectorAll(".gd-steps li").length,
  gdPrep: document.querySelectorAll(".gd-prep li").length,
  buildBtn: !!document.getElementById("wsBuild"),
  guideChips: [...document.querySelectorAll(".gd-chips span")].map(s => s.textContent.trim()).join("|"),
}))()`);
const click = async (sel) => { await ev(`(document.querySelector(${JSON.stringify(sel)})||{click(){}}).click()`); await sleep(650); };

try {
  let list;
  for (let k=0;k<40;k++){ try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.some(t=>t.type==="page"&&t.url.includes("4317"))) break; } catch {} await sleep(250); }
  const page = list.find(t => t.type === "page" && t.url.includes("4317"));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r));
  ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } });
  await send("Runtime.enable"); await sleep(2600);
  await ev(`localStorage.clear()`); await send("Page.reload"); await sleep(2400);

  // ---- P1
  let s = await snap();
  ok("P1: đúng 8 thẻ kiểu cũ", s.cards === 8, "cards=" + s.cards);
  ok("P1: 6 ảnh thật như cũ", s.imgs.length === 6, "imgs=" + s.imgs.length);
  ok("P1: không có kit 09", s.canvasCard === 0, "canvas=" + s.canvasCard);
  ok("P1: không lẫn thẻ Sắp có", s.soon === 0, "soon=" + s.soon);
  ok("P1: có pager + Trang 1/3", s.pager && /Trang\s*1\s*\/\s*3/.test(s.cap), s.cap);
  ok("P1: nút trước bị khoá", s.prevDisabled === true);
  ok("P1: nút sau bấm được", s.nextDisabled === false);
  ok("P1: bố cục 1 màn giữ nguyên (lưới trên, ô nhập dưới)", s.gridTop > 0 && s.gridTop < 150 && s.inputTop > s.gridTop && s.inputTop < 820, `grid=${s.gridTop} input=${s.inputTop}`);
  ok("P1: không cuộn ngang", s.scrollW <= s.innerW, `sw=${s.scrollW} iw=${s.innerW}`);

  // ---- P2
  await click('[data-pg="next"]');
  s = await snap();
  ok("P2: có thẻ kit 09", s.canvasCard === 1, "canvas=" + s.canvasCard);
  ok("P2: thẻ 09 dùng poster thật /thumbs/big-canvas.jpg", s.imgs.some(x => (x||"").includes("/thumbs/big-canvas.jpg")), s.imgs.join(","));
  ok("P2: tên thẻ 09 = Bản đồ tư duy lớn", s.canvasName.includes("Bản đồ tư duy lớn"), s.canvasName);
  ok("P2: nhãn thẻ 09 = 90–180s + 9:16", /90–180s/.test(s.canvasBadges) && /9:16/.test(s.canvasBadges), s.canvasBadges);
  ok("P2: 7 thẻ Sắp có", s.soon === 7, "soon=" + s.soon);
  ok("P2: đúng Trang 2/3", /Trang\s*2\s*\/\s*3/.test(s.cap), s.cap);
  ok("P2: không cuộn ngang", s.scrollW <= s.innerW, `sw=${s.scrollW} iw=${s.innerW}`);

  // ---- P3
  await click('[data-pg="next"]');
  s = await snap();
  ok("P3: 0 thẻ kiểu đã có (toàn Sắp có)", s.cards === 0, "cards=" + s.cards);
  ok("P3: 4 thẻ Sắp có còn lại", s.soon === 4, "soon=" + s.soon);
  ok("P3: có thẻ CTA góp ý kiểu mới, gọn 1 hàng (≤64px)", s.cta === 1 && s.ctaH > 0 && s.ctaH <= 64, `cta=${s.cta} h=${s.ctaH}px`);
  ok("P3: đúng Trang 3/3 + nút sau bị khoá", /Trang\s*3\s*\/\s*3/.test(s.cap) && s.nextDisabled === true, s.cap);
  ok("P3: không cuộn ngang", s.scrollW <= s.innerW, `sw=${s.scrollW} iw=${s.innerW}`);

  // ---- lùi lại P1
  await click('[data-pg="prev"]'); await click('[data-pg="prev"]');
  s = await snap();
  ok("lùi 2 lần về P1: 8 thẻ, nút trước khoá", s.cards === 8 && s.prevDisabled === true, "cards=" + s.cards);

  // ---- guide kit 09
  await click('[data-pg="next"]');
  await click('.vcard[data-open="big-canvas"]');
  s = await snap();
  ok("bấm thẻ 09 ra hướng dẫn đúng kiểu", /Bản đồ tư duy lớn/.test(s.guideTitle), s.guideTitle);
  ok("hướng dẫn 09: đủ 4 bước + 3 mục chuẩn bị", s.gdSteps === 4 && s.gdPrep === 3, `steps=${s.gdSteps} prep=${s.gdPrep}`);
  ok("hướng dẫn 09: có nút Dựng video + chip 90–180s", s.buildBtn && /90–180s/.test(s.guideChips), s.guideChips);
  await click(".back");
  s = await snap();
  ok("quay lại từ hướng dẫn: về lưới", s.gridTop > 0, "gridTop=" + s.gridTop);

  // ---- filter reset trang
  await click('[data-filter="sell"]');
  s = await snap();
  ok("lọc Bán hàng: chỉ còn kiểu bán, ẩn pager", s.cards >= 1 && s.cards <= 8 && s.pager === false, `cards=${s.cards} pager=${s.pager}`);
  await click('[data-filter="all"]');
  s = await snap();
  ok("bỏ lọc: pager hiện lại + về Trang 1/3", s.pager && /Trang\s*1\s*\/\s*3/.test(s.cap), s.cap);

  // ---- mobile 390
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await sleep(700);
  s = await snap();
  ok("390px: 1 cột, không cuộn ngang", s.scrollW <= s.innerW + 1, `sw=${s.scrollW} iw=${s.innerW}`);
  ok("390px: pager vẫn có, kiểu trang 1/3", s.pager && /Trang\s*1\s*\/\s*3/.test(s.cap), s.cap);
  await send("Emulation.clearDeviceMetricsOverride");
} catch (e) {
  ok("script chạy không lỗi", false, String(e && e.message || e));
} finally {
  try { ws && ws.close(); } catch {}
  chrome.kill("SIGKILL");
}
console.log(fail ? `\nFAIL ${fail}` : "\nALL PASS");
process.exit(fail ? 1 : 0);
