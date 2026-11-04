// E2E: trang cơ bản -> bấm "Dựng video kiểu này" -> tự chạy auto-build -> hiện video + nút tải MP4
const CP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const { spawn } = await import("node:child_process");
const port = 9371, PROMPT = process.env.E2E_PROMPT || "E2E một bấm: nhà tôi bán mật ong rừng 250k/hũ, đặt qua Zalo";
const chrome = spawn(CP, ["--headless=new","--disable-gpu",`--remote-debugging-port=${port}`,
  "--user-data-dir=/tmp/cdp-oneclick","--window-size=1440,1000","http://127.0.0.1:4317/?type=farm"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0, pend = new Map();
const send = (m, p={}) => new Promise((res, rej) => { const i = ++id; pend.set(i, {res,rej}); ws.send(JSON.stringify({id:i,method:m,params:p})); });
const ev = async (expression) => (await send("Runtime.evaluate", { returnByValue: true, expression, awaitPromise: true })).result.value;
let fail = 0;
const ok = (n, c, x="") => { console.log((c?"PASS ":"FAIL ")+n+(x?" · "+x:"")); if(!c) fail++; };
try {
  let list;
  for (let k=0;k<40;k++){ try { list=await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if(list.some(t=>t.type==="page"&&t.url.includes("4317"))) break; } catch {} await sleep(250); }
  const page = list.find(t => t.type === "page" && t.url.includes("4317"));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r));
  ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } });
  await send("Runtime.enable"); await sleep(2500);

  await ev(`document.getElementById("wsPrompt").value = ${JSON.stringify(PROMPT)}`);
  await ev(`document.getElementById("wsBuild").click()`);
  let started = { head: "", steps: 0 };
  for (let i = 0; i < 25; i++) {
    await sleep(3000);
    started = await ev(`({head: document.querySelector("#bldHead")?.textContent||"", steps: document.querySelectorAll("#bldSteps li").length})`);
    if (started.steps >= 6) break;
  }
  ok("bấm 1 nút là tạo dự án + bắt đầu dựng", /Đang dựng video/.test(started.head), started.head.slice(0, 70));
  ok("hiện danh sách bước dựng", started.steps >= 6, "steps=" + started.steps);

  let done = null;
  for (let i=0;i<160;i++){
    await sleep(4000);
    const st = await ev(`(() => ({
      video: !!document.querySelector("#wsReply video"),
      head: document.querySelector("#bldHead")?.textContent || "",
      doneHead: document.querySelector(".bld-head")?.textContent || "",
      dl: document.querySelector(".bld-actions a")?.getAttribute("href") || "",
      err: document.querySelector(".bld-fail")?.textContent || ""
    }))()`);
    if (i % 6 === 0) console.log(`  ${i*4}s: ${(st.head||st.doneHead).slice(0,70)}`);
    if (st.video) { done = st; break; }
    if (st.err) { done = st; break; }
  }
  ok("tự dựng ra video trên trang cơ bản", !!done?.video, done ? (done.doneHead||done.err).slice(0,80) : "timeout");
  ok("có nút tải MP4", /download=1/.test(done?.dl||""), (done?.dl||"").slice(0,90));
  const info = await ev(`(() => { const v=document.querySelector("#wsReply video"); return v? {src:v.getAttribute("src"), w:v.videoWidth, h:v.videoHeight, dur:Math.round(v.duration||0)} : null })()`);
  console.log("VIDEO:", JSON.stringify(info));
} catch (e) { console.log("ERROR", e.message); fail++; }
finally { try { chrome.kill(); } catch {} }
console.log(fail ? `\n${fail} FAIL` : "\nALL PASS");
process.exit(fail ? 1 : 0);
