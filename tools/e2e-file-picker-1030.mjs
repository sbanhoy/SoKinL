// E2E: trang hướng dẫn kiểu video có ô chọn ảnh/clip + gửi files[] khi bấm "Dựng video kiểu này".
// Chạy: node tools/e2e-file-picker-1030.mjs   (cần studio 4317 đang chạy)
const CP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const { spawn } = await import("node:child_process");
const port = 9353;
const base = "http://127.0.0.1:4317";
const chrome = spawn(CP, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${port}`,
  "--user-data-dir=/tmp/cdp-picker", "--window-size=1440,1000", `${base}/?type=farm`], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0, pend = new Map(), exceptions = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async (expression) => (await send("Runtime.evaluate", { returnByValue: true, awaitPromise: true, expression })).result?.value;
let fail = 0;
const ok = (name, cond, extra = "") => { console.log((cond ? "PASS " : "FAIL ") + name + (extra ? " · " + extra : "")); if (!cond) fail++; };
try {
  let list;
  for (let k = 0; k < 40; k++) {
    try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.some(t => t.type === "page" && t.url.includes("4317"))) break; } catch {}
    await sleep(250);
  }
  const page = list.find(t => t.type === "page" && t.url.includes("4317"));
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener("open", r));
  ws.addEventListener("message", e => {
    const m = JSON.parse(e.data);
    if (m.method === "Runtime.exceptionThrown") exceptions.push(m.params?.exceptionDetails?.exception?.description || m.params?.exceptionDetails?.text || "exception");
    if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
  });
  await send("Runtime.enable");
  await sleep(2800);

  const guide = await ev(`({
    text: (document.body.innerText || "").slice(0, 4000),
    hasFileInput: !!document.querySelector('input[type=file]'),
    fileCount: document.querySelectorAll('input[type=file]').length,
    path: location.pathname + location.search,
  })`);
  ok("mở đúng trang hướng dẫn kiểu (farm)", /Dựng video kiểu này/.test(guide.text), guide.path);
  ok("có ô chọn file trong trang hướng dẫn", guide.hasFileInput, "inputs=" + guide.fileCount);
  if (!guide.hasFileInput) throw new Error("không có input[type=file] — dừng");

  // Chọn 1 ảnh PNG 4x4 dựng bằng canvas, gán vào input qua DataTransfer
  const picked = await ev(`(async () => {
    const c = document.createElement('canvas'); c.width = c.height = 4;
    const ctx = c.getContext('2d'); ctx.fillStyle = '#ff0000'; ctx.fillRect(0,0,4,4);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    const dt = new DataTransfer();
    dt.items.add(new File([blob], 'e2e-pick.png', { type: 'image/png' }));
    const inp = document.querySelector('input[type=file]');
    inp.files = dt.files;
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise(r => setTimeout(r, 900));
    return {
      name: inp.files[0] ? inp.files[0].name : null,
      shown: (document.body.innerText || "").includes('e2e-pick.png'),
      previews: document.querySelectorAll('img[src^="blob:"]').length,
    };
  })()`);
  ok("gán được file qua input", picked.name === "e2e-pick.png", String(picked.name));
  ok("hiện tên file đã chọn", picked.shown);
  ok("có ảnh xem trước (blob:)", picked.previews > 0, "previews=" + picked.previews);

  // Chặn fetch để bắt body POST mà không tạo dự án thật
  await ev(`(() => {
    window.__caps = [];
    window.fetch = (u, o) => {
      try { (window.__caps = window.__caps || []).push({ url: String(u), body: o && o.body ? String(o.body) : null }); } catch (e) {}
      return Promise.resolve(new Response(JSON.stringify({ ok: true, project: { id: 'e2e-fake' }, url: '/advanced.html?project=e2e-fake' }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    };
    return true;
  })()`);
  const clicked = await ev(`(() => {
    const el = [...document.querySelectorAll('button,a,[role=button]')].find(e => /Dựng video kiểu này/.test(e.textContent || ""));
    if (!el) return null;
    el.click();
    return (el.textContent || "").trim().slice(0, 60);
  })()`);
  ok("bấm được nút 'Dựng video kiểu này'", !!clicked, String(clicked));
  await sleep(1500);
  // Trang gọi quickstart (tạo dự án) rồi mới auto-build; bắt TẤT CẢ request rồi soi đúng request quickstart.
  const caps = await ev("window.__caps || []");
  const cap = (caps || []).find(c => /\/api\/quickstart/.test(c.url || ""));
  ok("POST tới /api/quickstart", !!cap, cap ? cap.url : "không bắt được (" + (caps || []).map(c => c.url).join(", ") + ")");
  let filesOk = false, fileNames = [];
  try {
    const body = JSON.parse((cap && cap.body) || "{}");
    const files = Array.isArray(body.files) ? body.files : [];
    fileNames = files.map(f => f.name);
    filesOk = files.some(f => f.name === "e2e-pick.png" && typeof f.data === "string" && f.data.length > 20);
  } catch (e) { filesOk = false; }
  ok("body POST có files[] kèm base64", filesOk, "files=" + JSON.stringify(fileNames));
  ok("không có exception JS khi chạy", exceptions.length === 0, exceptions.slice(0, 2).join(" | "));
} catch (e) {
  console.log("FAIL lỗi harness: " + e.message);
  fail++;
} finally {
  console.log(fail === 0 ? "\nALL PASS" : `\nCÓ ${fail} MỤC FAIL`);
  try { chrome.kill("SIGKILL"); } catch {}
  process.exit(fail === 0 ? 0 : 1);
}
