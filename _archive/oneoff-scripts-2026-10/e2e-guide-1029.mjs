// E2E: bấm thẻ kiểu video -> trang hướng dẫn; chip câu mẫu -> điền ô; kiểu profile có cảnh báo
const CP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const { spawn } = await import("node:child_process");
const port = 9351;
const chrome = spawn(CP, ["--headless=new","--disable-gpu",`--remote-debugging-port=${port}`,
  "--user-data-dir=/tmp/cdp-guide","--window-size=1440,1000","http://127.0.0.1:4317/"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0, pend = new Map();
const send = (m, p={}) => new Promise((res, rej) => { const i = ++id; pend.set(i, {res,rej}); ws.send(JSON.stringify({id:i,method:m,params:p})); });
const ev = async (expression) => (await send("Runtime.evaluate", { returnByValue: true, expression })).result.value;
let fail = 0;
const ok = (name, cond, extra="") => { console.log((cond ? "PASS " : "FAIL ") + name + (extra ? " · " + extra : "")); if (!cond) fail++; };
try {
  let list;
  for (let k=0;k<40;k++){ try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.some(t=>t.type==="page"&&t.url.includes("4317"))) break; } catch {} await sleep(250); }
  const page = list.find(t => t.type === "page" && t.url.includes("4317"));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r));
  ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } });
  await send("Runtime.enable"); await sleep(2500);

  const grid = await ev(`(() => ({
    cards: document.querySelectorAll(".vcard").length,
    imgs: document.querySelectorAll(".vcard-media img").length,
    canvases: document.querySelectorAll(".grid8 canvas").length,
    inputTop: Math.round(document.getElementById("say")?.getBoundingClientRect().top || 0),
    chipsTop: Math.round(document.querySelector(".suggests")?.getBoundingClientRect().top || 0),
    cols: getComputedStyle(document.querySelector(".grid8")).gridTemplateColumns.split(" ").length,
  }))()`);
  ok("màn đầu là lưới 8 thẻ", grid.cards === 8, "cards=" + grid.cards);
  ok("6/8 thẻ có ảnh thật", grid.imgs === 6, "imgs=" + grid.imgs);
  ok("không còn canvas 3D ở màn đầu", grid.canvases === 0, "canvas=" + grid.canvases);
  ok("lưới 4 cột ở 1440px", grid.cols === 4, "cols=" + grid.cols);
  ok("ô nhập đứng trước dải chip", grid.inputTop > 0 && grid.inputTop < grid.chipsTop, `input=${grid.inputTop} chips=${grid.chipsTop}`);
  ok("ô nhập nằm trong màn 900px", grid.inputTop > 0 && grid.inputTop < 800, "top=" + grid.inputTop);

  // 1. Bấm thẻ đầu tiên -> phải ở lại trang chủ (không nhảy /advanced.html) và hiện hướng dẫn
  const before = await ev("location.pathname + location.search");
  await ev(`document.querySelector(".vcard").click()`); await sleep(900);
  const after = await ev("location.pathname + location.search");
  ok("bấm thẻ KHÔNG nhảy sang /advanced.html", !after.includes("advanced.html"), after);
  ok("vẫn ở trang chủ", before.split("?")[0] === after.split("?")[0], after);

  const g = await ev(`(() => ({
    title: document.querySelector(".gd-title")?.textContent?.trim(),
    kicker: document.querySelector(".gd-kicker")?.textContent?.trim(),
    prep: document.querySelectorAll(".gd-prep li").length,
    steps: document.querySelectorAll(".gd-steps li").length,
    ideas: document.querySelectorAll(".gd-idea").length,
    input: document.getElementById("wsPrompt")?.value,
    build: document.getElementById("wsBuild")?.textContent?.trim(),
    tip: document.querySelector(".gd-foot .tip")?.textContent?.includes("Mẹo cho kiểu này"),
    back: !!document.querySelector("[data-back]"),
  }))()`);
  ok("có tiêu đề kiểu", !!g.title, g.title);
  ok("có nhãn 'Hướng dẫn làm video'", (g.kicker||"").toLowerCase().includes("hướng dẫn làm video"), g.kicker);
  ok("4 bước", g.steps === 4, "steps=" + g.steps);
  ok("có checklist chuẩn bị >=3", g.prep >= 3, "prep=" + g.prep);
  ok("3 câu mẫu bấm được", g.ideas >= 3, "ideas=" + g.ideas);
  ok("ô câu có sẵn nội dung", !!g.input, g.input);
  ok("nút dựng có nhãn rõ", /Dựng video kiểu này/.test(g.build||""), g.build);
  ok("có mẹo cuối trang", !!g.tip);
  ok("có nút quay lại", !!g.back);

  // 2. Bấm chip câu mẫu thứ 3 -> ô đổi theo
  const ideaTxt = await ev(`document.querySelectorAll(".gd-idea")[2].dataset.idea`);
  await ev(`document.querySelectorAll(".gd-idea")[2].click()`); await sleep(300);
  const nowInp = await ev(`document.getElementById("wsPrompt").value`);
  ok("bấm chip là điền vào ô", nowInp === ideaTxt, nowInp);

  // 3. Quay lại -> 8 thẻ hiện lại
  await ev(`document.querySelector("[data-back]").click()`); await sleep(700);
  const tiles = await ev(`document.querySelectorAll(".vcard").length`);
  ok("quay lại danh sách 8 kiểu", tiles >= 8, "cards=" + tiles);

  // 4. Kiểu profile-intro: phải có cảnh báo 'chưa có nháp tự động'
  await ev(`location.href = "/?type=profile-intro"`); await sleep(2000);
  const pf = await ev(`(() => ({
    title: document.querySelector(".gd-title")?.textContent?.trim(),
    warn: document.querySelector(".gd-start")?.classList.contains("warn"),
    txt: document.querySelector(".gd-start")?.textContent?.trim(),
    wide: document.querySelector(".gd-chips")?.textContent?.includes("16:9"),
  }))()`);
  ok("kiểu hồ sơ mở đúng", pf.title === "Giới thiệu hồ sơ", pf.title);
  ok("có cảnh báo cần nhập liệu", !!pf.warn, pf.txt);
  ok("ghi rõ khổ ngang 16:9", !!pf.wide);

  // 5. Deep link /?type=farm mở thẳng hướng dẫn
  await ev(`location.href = "/?type=farm"`); await sleep(1800);
  const dl = await ev(`document.querySelector(".gd-title")?.textContent?.trim()`);
  ok("deep link ?type=farm mở hướng dẫn", dl === "Bán nông sản", dl);

} catch (e) { console.log("ERROR", e.message); fail++; }
finally { try { chrome.kill(); } catch {} }
console.log(fail ? `\n${fail} FAIL` : "\nALL PASS");
process.exit(fail ? 1 : 0);
