// QC độc lập cho task "apple-design UI 30/10" (làn web studio).
// Kiểm 2 nhóm: (A) BỐ CỤC KHÔNG ĐỔI, (B) HÀNH VI/CHẤT LIỆU APPLE DESIGN có thật.
// Chạy: node tools/qc-apple-1030.mjs   (cần server 4317 đang chạy)
const CP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const { spawn } = await import("node:child_process");
const fs = await import("node:fs");
const port = 9361;
const chrome = spawn(CP, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${port}`,
  "--user-data-dir=/tmp/cdp-apple-1030", "--window-size=1440,1000", "http://127.0.0.1:4317/"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0, pend = new Map();
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (expression) => (await send("Runtime.evaluate", { returnByValue: true, awaitPromise: true, expression })).result.value;
let fail = 0;
const ok = (name, cond, extra = "") => { console.log((cond ? "PASS " : "FAIL ") + name + (extra ? " · " + extra : "")); if (!cond) fail++; };
const px = v => Math.round(parseFloat(v || "0"));

try {
  let list;
  for (let k = 0; k < 40; k++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.some(t => t.type === "page" && t.url.includes("4317"))) break; } catch { } await sleep(250); }
  const page = list.find(t => t.type === "page" && t.url.includes("4317"));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r));
  ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } });
  await send("Runtime.enable"); await send("Page.enable");
  await sleep(1800); // chờ animation vào trang chạy xong

  /* ---------- A. BỐ CỤC KHÔNG ĐỔI (đo thật trên 1440×1000) ---------- */
  const L = await ev(`(() => {
    const g = document.querySelector(".grid8"), cards = [...document.querySelectorAll(".vcard")];
    const r = el => el ? el.getBoundingClientRect() : null;
    const input = document.getElementById("say"), chips = document.querySelector(".suggests");
    const h1 = document.querySelector("h1.ask");
    return {
      cards: cards.length,
      imgs: document.querySelectorAll(".vcard-media img").length,
      cols: g ? getComputedStyle(g).gridTemplateColumns.split(" ").length : 0,
      gridTop: r(g)?.top ?? -1, gridBottom: r(g)?.bottom ?? -1,
      h1Top: r(h1)?.top ?? -1, inputTop: r(input)?.top ?? -1, chipsTop: r(chips)?.top ?? -1,
      inputH: r(input)?.height ?? -1,
      goH: r(document.getElementById("go"))?.height ?? -1,
      footTop: r(document.querySelector(".foot"))?.top ?? -1,
      docH: document.documentElement.scrollHeight,
    };
  })()`);
  ok("vẫn là lưới 8 thẻ", L.cards === 8, "cards=" + L.cards);
  ok("vẫn 4 cột ở 1440px", L.cols === 4, "cols=" + L.cols);
  ok("6/8 thẻ vẫn có ảnh thật", L.imgs === 6, "imgs=" + L.imgs);
  ok("dải thẻ vẫn nằm TRÊN H1", L.gridBottom > 0 && L.gridBottom <= L.h1Top + 2, `gridBottom=${px(L.gridBottom)} h1Top=${px(L.h1Top)}`);
  ok("H1 vẫn trên ô nhập", L.h1Top > 0 && L.h1Top < L.inputTop, `h1=${px(L.h1Top)} input=${px(L.inputTop)}`);
  ok("ô nhập vẫn trên dải chip", L.inputTop > 0 && L.inputTop < L.chipsTop, `input=${px(L.inputTop)} chips=${px(L.chipsTop)}`);
  ok("ô nhập vẫn trong màn 900px", L.inputTop > 0 && L.inputTop < 800, "top=" + px(L.inputTop));
  ok("ô nhập vẫn cao 52px", L.inputH >= 50 && L.inputH <= 56, "h=" + L.inputH);
  ok("nút chính vẫn cao 52px", L.goH >= 50 && L.goH <= 56, "h=" + L.goH);
  ok("chân trang vẫn dưới cùng", L.footTop > L.inputTop, "foot=" + px(L.footTop));

  /* ---------- B. APPLE DESIGN: chất liệu + typography ---------- */
  const M = await ev(`(() => {
    const cs = el => el ? getComputedStyle(el) : null;
    const card = document.querySelector(".vcard"), head = document.querySelector("header");
    const input = document.getElementById("say"), bar = document.querySelector(".chat .chatbar");
    return {
      bodyOpt: cs(document.body).fontOpticalSizing,
      headBg: cs(head).backgroundColor,
      headBlur: cs(head).backdropFilter || cs(head).webkitBackdropFilter || "",
      cardTransition: cs(card).transitionProperty,
      cardTiming: cs(card).transitionTimingFunction,
      cardShadow: cs(card).boxShadow,
      cardWillChange: cs(card).willChange,
      barTransition: cs(bar).transitionProperty,
      barRadius: cs(bar).borderRadius,
      h1Spacing: cs(document.querySelector("h1.ask")).letterSpacing,
      h1Wrap: cs(document.querySelector("h1.ask")).textWrap || "",
      cardAnim: cs(card).animationName,
    };
  })()`);
  ok("body bật optical sizing", M.bodyOpt === "auto", M.bodyOpt);
  ok("header là vật liệu mờ (backdrop blur)", /blur\(/.test(M.headBlur), M.headBlur.slice(0, 46));
  ok("header nền bán trong suốt", /rgba?\([^)]*0?\.\d+\)/.test(M.headBg) || /color\(/.test(M.headBg), M.headBg);
  ok("thẻ có transition transform", /transform/.test(M.cardTransition), M.cardTransition);
  ok("thẻ dùng easing kiểu lò xo (linear/spring)", /linear|cubic-bezier/.test(M.cardTiming), M.cardTiming);
  ok("thẻ có viền sáng trên mặt (inset highlight)", /inset/.test(M.cardShadow), M.cardShadow.slice(0, 40));
  ok("thẻ có will-change transform", /transform/.test(M.cardWillChange), M.cardWillChange);
  ok("thanh nhập transition cả box-shadow", /box-shadow/.test(M.barTransition), M.barTransition);
  ok("H1 có tracking âm theo cỡ lớn", parseFloat(M.h1Spacing) < 0, M.h1Spacing);
  ok("H1 cân dòng (text-wrap balance)", /balance/.test(M.h1Wrap), M.h1Wrap || "(không hỗ trợ)");
  ok("thẻ có animation vào trang", M.cardAnim === "apple-rise", M.cardAnim);

  /* ---------- C. PHẢN HỒI TỨC THÌ: nhấn chuột -> scale ngay ---------- */
  const r0 = await ev(`(() => { const r = document.querySelector(".vcard").getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: r0.x, y: r0.y });
  await sleep(400);
  const hoverT = await ev(`getComputedStyle(document.querySelector(".vcard")).transform`);
  ok("hover nhấc thẻ lên (translateY < 0)", /matrix/.test(hoverT) && parseFloat(hoverT.split(",")[5] || "0") < -1, hoverT);

  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: r0.x, y: r0.y, button: "left", clickCount: 1 });
  await sleep(120);
  const pressT = await ev(`getComputedStyle(document.querySelector(".vcard")).transform`);
  const scale = pressT.startsWith("matrix") ? parseFloat(pressT.slice(pressT.indexOf("(") + 1).split(",")[0]) : 1;
  ok("nhấn xuống là thẻ co ngay (scale < .995)", scale > 0 && scale < 0.995, "scale=" + scale.toFixed(3) + " · " + pressT);
  // thả chuột ra NGOÀI thẻ để huỷ cú bấm (không mở trang hướng dẫn), đo lại trạng thái nghỉ
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 4, y: 4 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 4, y: 4, button: "left", clickCount: 1 });
  await sleep(450);
  const afterT = await ev(`getComputedStyle(document.querySelector(".vcard")).transform`);
  ok("thả ra trở về trạng thái nghỉ", afterT === "none" || /matrix\(1, 0, 0, 1, 0, -3\)/.test(afterT), afterT);

  // phản hồi trên chip
  const c0 = await ev(`(() => { const r = document.querySelector(".suggests button").getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c0.x, y: c0.y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: c0.x, y: c0.y, button: "left", clickCount: 1 });
  await sleep(120);
  const chipT = await ev(`getComputedStyle(document.querySelector(".suggests button")).transform`);
  ok("chip cũng phản hồi lúc nhấn", chipT.startsWith("matrix") && parseFloat(chipT.slice(chipT.indexOf("(") + 1).split(",")[0]) < 0.995, chipT);
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 4, y: 4 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: 4, y: 4, button: "left", clickCount: 1 });
  await sleep(300);

  /* ---------- D. FOCUS RÕ RÀNG cho bàn phím ---------- */
  await ev(`document.getElementById("say").focus()`);
  await sleep(320);
  const focusRing = await ev(`getComputedStyle(document.querySelector(".chat .chatbar")).boxShadow`);
  ok("focus ô nhập hiện vòng sáng bao quanh", /rgb|color/.test(focusRing) && focusRing.split(",").length >= 4, focusRing.slice(0, 60));

  /* ---------- E. REDUCED MOTION / TRANSPARENCY / CONTRAST ---------- */
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await sleep(250);
  const RM = await ev(`(() => ({
    cardAnim: getComputedStyle(document.querySelector(".vcard")).animationName,
    liveAnim: getComputedStyle(document.querySelector(".live") || document.body).animationName,
    chatAnim: getComputedStyle(document.querySelector(".chat")).animationName,
  }))()`);
  ok("giảm chuyển động: tắt animation vào trang", RM.cardAnim === "none" && RM.chatAnim === "none", `card=${RM.cardAnim} chat=${RM.chatAnim}`);
  ok("giảm chuyển động: tắt nhấp nháy chấm live", RM.liveAnim === "none", RM.liveAnim);
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-transparency", value: "reduce" }] });
  await sleep(250);
  const RT = await ev(`(() => { const h = document.querySelector("header"); const c = getComputedStyle(h); return { bg: c.backgroundColor, blur: c.backdropFilter }; })()`);
  ok("giảm trong suốt: header thành đặc, bỏ blur", (RT.blur === "none") && !/rgba\([^)]*,\s*0?\.\d+\)/.test(RT.bg), `bg=${RT.bg} blur=${RT.blur}`);
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-contrast", value: "more" }] });
  await sleep(250);
  const RC = await ev(`(() => { const c = getComputedStyle(document.querySelector(".vcard")); return { border: c.borderTopColor }; })()`);
  ok("tăng tương phản: viền thẻ đậm hơn", RC.border !== "rgb(227, 217, 196)", RC.border);
  await send("Emulation.setEmulatedMedia", { features: [] });

  /* ---------- F. TRANG HƯỚNG DẪN vẫn còn nguyên cấu trúc ---------- */
  await ev(`document.querySelector(".vcard").click()`);
  await sleep(900);
  const G = await ev(`(() => ({
    kicker: document.querySelector(".gd-kicker")?.textContent || "",
    steps: document.querySelectorAll(".gd-steps li").length,
    prep: document.querySelectorAll(".gd-prep li").length,
    ideas: document.querySelectorAll(".gd-idea").length,
    cta: !!document.getElementById("wsBuild"),
    ctaShadow: getComputedStyle(document.querySelector(".gd-cta")).boxShadow,
    rowTransition: getComputedStyle(document.querySelector(".gd-row input")).transitionProperty,
  }))()`);
  ok("trang hướng dẫn còn 4 bước + checklist", G.steps === 4 && G.prep >= 3, `steps=${G.steps} prep=${G.prep}`);
  ok("trang hướng dẫn còn nút Dựng", G.cta === true);
  ok("thẻ CTA hướng dẫn có viền sáng trên mặt", /inset/.test(G.ctaShadow), G.ctaShadow.slice(0, 40));
  ok("ô câu hướng dẫn có transition focus", /box-shadow|border-color/.test(G.rowTransition), G.rowTransition);

  /* ---------- G. MOBILE 390: bố cục 1 cột, ô nhập vẫn trong trang ---------- */
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await ev(`location.href = "http://127.0.0.1:4317/"`);
  await sleep(2200);
  const MB = await ev(`(() => {
    const g = document.querySelector(".grid8"), i = document.getElementById("say");
    return { cols: g ? getComputedStyle(g).gridTemplateColumns.split(" ").length : 0,
             cards: document.querySelectorAll(".vcard").length,
             inputTop: Math.round(i.getBoundingClientRect().top),
             cardsW: Math.round(document.querySelector(".vcard").getBoundingClientRect().width),
             overflowX: document.documentElement.scrollWidth > 392 };
  })()`);
  ok("mobile: lưới 1 cột, đủ 8 thẻ", MB.cols === 1 && MB.cards === 8, `cols=${MB.cols} cards=${MB.cards}`);
  ok("mobile: ô nhập vẫn hiện đúng chỗ (sau dải thẻ)", MB.inputTop > 0, "top=" + MB.inputTop);
  ok("mobile: không tràn ngang", MB.overflowX === false);

  await send("Emulation.clearDeviceMetricsOverride");
} catch (e) {
  console.log("FAIL ngoại lệ: " + (e && e.message));
  fail++;
} finally {
  try { ws && ws.close(); } catch { }
  chrome.kill("SIGKILL");
}
console.log(fail === 0 ? "QC APPLE PASS" : `QC APPLE FAIL (${fail})`);
process.exit(fail === 0 ? 0 : 1);
