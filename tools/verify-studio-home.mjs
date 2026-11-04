// Verify studio home across pages: all 12 cards reachable, thumbs decode, no JS errors, new guides open.
const CP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const { spawn } = await import("node:child_process");
const port = 9362;
const chrome = spawn(CP, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${port}`,
  "--user-data-dir=/tmp/cdp-verify-studio2", "--window-size=1440,2400", "http://127.0.0.1:4317/"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
await sleep(2500);
let list;
for (let i = 0; i < 20; i++) {
  try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list?.length) break; } catch {}
  await sleep(500);
}
const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl);
let id = 0, pend = new Map(), errors = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === "Log.entryAdded" && m.params.entry.level === "error") {
    const u = m.params.entry.url || "";
    if (!u.includes("favicon")) errors.push((m.params.entry.text || "").slice(0, 90) + " @" + u.slice(-60));
  }
};
await new Promise(r => ws.onopen = r);
const send = (method, params = {}) => new Promise(res => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => (await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send("Runtime.enable"); await send("Log.enable");
await sleep(2500);

const seen = [];
for (let page = 0; page < 4; page++) {
  const ids = await ev(`Array.from(document.querySelectorAll('.vcard')).map(c=>c.dataset.open)`);
  seen.push(...ids);
  const next = await ev(`!!document.querySelector('.pager button[data-pg="next"]:not([disabled])')`);
  if (!next) break;
  await ev(`document.querySelector('.pager button[data-pg="next"]').click()`);
  await sleep(900);
}
const imgs = await ev(`(async()=>{const out=[];for(const i of document.querySelectorAll('.vcard img')){i.loading='eager';try{await i.decode();}catch(e){}out.push(i.src.split('/').pop()+':'+i.naturalWidth)}return out})()`);
const noimg = await ev(`Array.from(document.querySelectorAll('.vcard .noimg')).map(n=>n.textContent.slice(0,20))`);
console.log("cards:", seen.length, "|", seen.join(","));
console.log("thumbs:", (imgs || []).join(" "));
console.log("noimg:", noimg.length, noimg.join(" | "));
console.log("js errors:", errors.length, errors.slice(0, 2).join(" | "));

for (let i = 0; i < 4; i++) { await ev(`document.querySelector('.pager button[data-pg="prev"]:not([disabled])')?.click()`); await sleep(450); }
for (const kit of ["life-problem", "property", "review", "kinetic-type", "footage-bum"]) {
  const opened = await ev(`(()=>{
    const find = () => document.querySelector('.vcard[data-open="${kit}"]');
    for (let i = 0; i < 6; i++) {
      if (find()) { find().click(); return 'clicked'; }
      const n = document.querySelector('.pager button[data-pg="next"]:not([disabled])');
      if (!n) break;
      n.click();
    }
    return find() ? (find().click(), 'clicked') : 'NO CARD';
  })()`);
  await sleep(900);
  const txt = await ev(`(document.body.innerText.match(/Hướng dẫn[^\\n]*/)||[''])[0]`);
  console.log(`guide[${kit}]: ${opened} · ${String(txt).slice(0, 90)}`);
  await ev(`if(window.location.hash) history.back(); else { const c=document.querySelector('[data-back], .back, #btnBack'); if(c) c.click(); }`);
  await sleep(600);
}
const missing = ["farm","tech","comic","option-compare","explainer","product-promo","profile-intro","english-learning","big-canvas","life-problem","property","review","kinetic-type","saas-demo","app-teardown","footage-bum"].filter(x => !seen.includes(x));
const badThumb = (imgs || []).filter(s => s.endsWith(":0"));
const fail = missing.length || badThumb.length || errors.length;
chrome.kill();
console.log("missing:", missing.join(",") || "none", "| bad thumbs:", badThumb.join(",") || "none");
console.log(fail ? "RESULT: FAIL" : "RESULT: PASS");
process.exit(fail ? 1 : 0);
