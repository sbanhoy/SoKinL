#!/usr/bin/env node
// Harness dữ liệu xấu cho đường nhập nguyên liệu của studio.
// Bắn tên file và tổ hợp file mà người dùng Việt thật hay có, vào một instance
// server riêng trong /tmp, rồi kiểm: mã HTTP, thông báo có nêu tên file, và
// workspace không được phình lên sau ca hỏng (project mồ côi).
//
//   node tools/qc-quickstart-fuzz.mjs            # chạy, gửi Telegram
//   QC_NO_TELEGRAM=1 node tools/qc-quickstart-fuzz.mjs
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, basename } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SOKINL = join(ROOT, "sokinl-ai");
const CASES = JSON.parse(await import("node:fs").then((fs) => fs.readFileSync(join(ROOT, "tools/qc-quickstart-fuzz.cases.json"), "utf8")));

const PORT = 4391;
const ws = mkdtempSync(join(tmpdir(), "qc-fuzz-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];

const srv = spawn("node", ["app/server.mjs"], {
  cwd: SOKINL,
  env: { ...process.env, PORT: String(PORT), SOKINL_WORKSPACE: ws, SOKINL_UPLOAD_DISK_FLOOR_MB: "0" },
  stdio: "ignore",
});

const api = (p, init) => fetch(`http://127.0.0.1:${PORT}${p}`, init);
function nameOf(c) {
  if (!c.repeat) return c.name ?? "";
  return (c.name ?? "").repeat(c.repeat) + (c.suffix ?? "");
}

try {
  let up = false;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await api("/health")).ok) {
        up = true;
        break;
      }
    } catch {}
    await sleep(250);
  }
  if (!up) throw new Error("server tạm không lên trong 15 giây");

  // ---- Ca raw: kiểm luật tên file ở endpoint upload ----
  const kitList = await (await api("/api/kits")).json();
  const kitId = kitList?.kits?.[0]?.id || kitList?.[0]?.id;
  const created = await api("/api/projects", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kit: kitId, slug: "qc-fuzz" }),
  });
  const proj = await created.json();
  const pid = proj?.project?.id;
  if (!pid) throw new Error("không tạo được project nền: " + JSON.stringify(proj).slice(0, 200));

  for (const c of CASES.raw) {
    const n = nameOf(c);
    const r = await api(`/api/projects/${pid}/raw/${encodeURIComponent(n)}`, { method: "POST", body: Buffer.from("x") });
    const body = await r.text().catch(() => "");
    const pass = r.status === c.expect;
    results.push({ nhom: "raw", ca: n.length > 40 ? `${n.slice(0, 12)}… (${Buffer.byteLength(n, "utf8")} byte)` : n || "(rỗng)", mong: c.expect, nhan: r.status, dat: pass, tb: pass ? "" : body.slice(0, 160) });
  }

  // ---- Ca quickstart: hỏng thì không được để lại project mồ côi ----
  for (const c of CASES.quickstart) {
    const truoc = readdirSync(ws).length;
    const r = await api("/api/quickstart", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ prompt: "qc", kit: kitId, files: c.files }),
    });
    const body = await r.json().catch(() => ({}));
    const sau = readdirSync(ws).length;
    const coTen = /Không nhận được file «.+»: /.test(String(body.error || ""));
    const pass = r.status === 400 && coTen && sau === truoc;
    results.push({
      nhom: "quickstart",
      ca: c.label,
      mong: "400 + nêu tên file + không thêm thư mục",
      nhan: `${r.status}${coTen ? " +tên" : " -tên"}${sau === truoc ? "" : ` +${sau - truoc} dir`}`,
      dat: pass,
      tb: pass ? "" : JSON.stringify(body).slice(0, 160),
    });
  }
} finally {
  srv.kill();
}

const fail = results.filter((r) => !r.dat);
const total = results.length;
const pass = total - fail.length;
const ngay = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Saigon" });
const outDir = join(ROOT, "qc-lead", "quickstart-fuzz");
mkdirSync(outDir, { recursive: true });
const reportPath = join(outDir, `${ngay}.md`);

const dong = results
  .map((r) => `| ${r.nhom} | ${r.ca.replace(/\|/g, "\\|")} | ${r.mong} | ${r.nhan} | ${r.dat ? "PASS" : "**FAIL**"} | ${r.tb.replace(/\|/g, "\\|")} |`)
  .join("\n");

writeFileSync(
  reportPath,
  `# QC quickstart fuzz — ${ngay}

${pass}/${total} ca đạt. ${fail.length ? `**${fail.length} ca hỏng.**` : "Không có ca hỏng."}

| Nhóm | Ca | Mong đợi | Nhận được | Kết quả | Chi tiết |
|---|---|---|---|---|---|
${dong}

Chạy lại: \`node tools/qc-quickstart-fuzz.mjs\`
`,
);

console.log(`qc-quickstart-fuzz: ${pass}/${total} đạt${fail.length ? `, ${fail.length} hỏng` : ""}`);
for (const f of fail) console.log(`  FAIL [${f.nhom}] ${f.ca}: mong ${f.mong}, nhận ${f.nhan} ${f.tb}`);
console.log(`báo cáo: ${reportPath}`);

if (!process.env.QC_NO_TELEGRAM) {
  const tomTat = `${fail.length ? "ĐỎ" : "XANH"} — qc-quickstart-fuzz ${pass}/${total} ca · ${basename(reportPath)}`;
  try {
    execFileSync("bash", [join(ROOT, "tools/tg.sh"), "file", reportPath, tomTat], { stdio: "ignore" });
    console.log("đã gửi Telegram");
  } catch (err) {
    console.log("gửi Telegram thất bại (bỏ qua):", err.message);
  }
}

process.exit(fail.length ? 1 : 0);
