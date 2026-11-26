#!/usr/bin/env node
// check-fable-gate.mjs — Bộ kiểm của Claude (quản lý) cho tools/llm/fable-gate.mjs (P2.3b, task p23b-fable-gate-2711).
// Worker KHÔNG được sửa file này. Tác giả: Claude, 26/11/2026.
// Chỉ dùng client giả + sổ chi giả. KHÔNG gọi API thật, KHÔNG đọc khoá thật:
//   SOKINL_SECRETS_FILE trỏ file không tồn tại, ANTHROPIC_BASE_URL trỏ cổng chết, ANTHROPIC_API_KEY bị xoá.
//   node tools/studio-ci/checks/check-fable-gate.mjs
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpDir } from "./_tmp.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const GATE = path.join(WS, "tools/llm/fable-gate.mjs");
const TEST = path.join(WS, "tools/llm/fable-gate.test.mjs");
const PKG = path.join(WS, "tools/brain/package.json");
const T = tmpDir("chk-fable-");
const MARK = "ZZTESTFAKEVALUE";
const FAKE_KEY = `sk-ant-api03-${MARK}${"q".repeat(60)}`;

// Hàng rào: không bao giờ chạm khoá thật / API thật
process.env.SOKINL_SECRETS_FILE = path.join(T, "khong-co.env");
process.env.ANTHROPIC_BASE_URL = "http://127.0.0.1:9";
delete process.env.ANTHROPIC_API_KEY;
delete process.env.ANTHROPIC_AUTH_TOKEN;
// Thử đè model qua biến môi trường: cổng phải lờ đi
process.env.FABLE_MODEL = "claude-opus-5-5";
process.env.ANTHROPIC_MODEL = "claude-opus-5-5";
process.env.FABLE_GATE_MODEL = "claude-opus-5-5";
const SAFE_ENV = { ...process.env };

let fail = 0;
const rec = (n, ok, d = "") => {
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"} ${n}${!ok && d ? " — " + String(d).slice(0, 300) : ""}`);
};
const done = () => {
  console.log(fail === 0 ? "KẾT LUẬN: PASS" : "KẾT LUẬN: FAIL");
  process.exit(fail === 0 ? 0 : 1);
};

for (const f of [GATE, TEST, PKG]) rec(`co-${path.relative(WS, f)}`, existsSync(f));
if (!existsSync(GATE)) done();
rec("cu-phap-fable-gate", spawnSync(process.execPath, ["--check", GATE]).status === 0);

// Pin SDK: version chính xác, không ^ ~ *
try {
  const pkg = JSON.parse(readFileSync(PKG, "utf8"));
  const v = pkg.dependencies && pkg.dependencies["@anthropic-ai/sdk"];
  rec("sdk-pin-chinh-xac", typeof v === "string" && /^\d+\.\d+\.\d+$/.test(v), v);
} catch (e) {
  rec("sdk-pin-chinh-xac", false, e.message);
}

const spendFile = path.join(WS, ".agents/state/fable-spend.jsonl");
const spendBefore = existsSync(spendFile) ? statSync(spendFile).size : -1;

let G;
try {
  G = await import(pathToFileURL(GATE).href);
  rec("import-khong-can-sdk", true);
} catch (e) {
  rec("import-khong-can-sdk", false, e.message);
  done();
}
const { goiFable, MODEL, VIEC } = G;
rec("model-ghi-cung", MODEL === "claude-fable-5-2", MODEL);
const want = {
  "duyet-dang": [10000, "medium"],
  "ke-hoach-tuan": [12000, "medium"],
  "leo-thang": [5000, "low"],
  "kiem-toan-thang": [16000, "medium"],
};
rec(
  "bang-viec-4-ma",
  VIEC && Object.keys(VIEC).sort().join(",") === Object.keys(want).sort().join(",") && Object.isFrozen(VIEC),
  VIEC && Object.keys(VIEC),
);
for (const [k, [mt, ef]] of Object.entries(want))
  rec(`bang-viec-${k}`, VIEC?.[k]?.max_tokens === mt && VIEC?.[k]?.effort === ef, JSON.stringify(VIEC?.[k]));

// ---------- đồ giả ----------
const SCHEMA = {
  type: "object",
  properties: { chon: { type: "string", enum: ["dang", "hoan", "chuyen-anh"] }, ly_do: { type: "string" }, tu_tin: { type: "string" } },
  required: ["chon", "ly_do", "tu_tin"],
  additionalProperties: false,
};
const OUT = { chon: "hoan", ly_do: "thieu bang chung", tu_tin: "cao" };
const resp = (stop_reason, text = JSON.stringify(OUT)) => ({
  id: "msg_gia",
  type: "message",
  role: "assistant",
  model: "claude-fable-5-2",
  stop_reason,
  stop_sequence: null,
  stop_details: stop_reason === "refusal" ? { type: "refusal", category: "cyber", explanation: "gia" } : null,
  content: [
    { type: "thinking", thinking: "", signature: "sig" },
    { type: "text", text },
  ],
  usage: { input_tokens: 1000, output_tokens: 2000, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
});
const client = (reply) => {
  const calls = [];
  const c = {
    calls,
    messages: {
      create: async (req) => {
        calls.push(JSON.parse(JSON.stringify(req)));
        if (reply instanceof Error) throw reply;
        return reply;
      },
      stream: () => {
        calls.push({ stream: true });
        throw new Error("khong dung stream");
      },
    },
  };
  return c;
};
const budget = (allow = true, { noRecord = false } = {}) => {
  const can = [];
  const recs = [];
  const b = { can, recs, canSpend: async (usd, o) => (can.push({ usd, ...(o || {}) }), allow) };
  if (!noRecord) b.recordSpend = async (e) => void recs.push(e);
  return b;
};
const SYS = "Ban la nguoi duyet. Chi tra JSON.";
const PROMPT = "Video thu: duyet dang? Bằng chứng: QC xanh, không có claim y tế.";
const call = async (o) => {
  try {
    return await goiFable({ system: SYS, prompt: PROMPT, schema: SCHEMA, ...o });
  } catch (e) {
    return { __nem: e.message };
  }
};
const bytes = (s) => Buffer.byteLength(s, "utf8");
const near = (a, b, eps = 1e-6) => typeof a === "number" && Math.abs(a - b) <= eps;

// 1. Mã việc lạ → chặn, không đụng client, không đụng sổ
for (const v of ["viet-bai", "", undefined, "DUYET-DANG", "duyet-dang ", "leo-thang;rm", "__proto__", "toString"]) {
  const c = client(resp("end_turn"));
  const b = budget(true);
  const r = await call({ viec: v, client: c, budget: b });
  rec(
    `ma-la-bi-chan(${JSON.stringify(v)})`,
    r?.trang_thai === "chan" && r?.ly_do === "viec-khong-hop-le" && c.calls.length === 0 && b.can.length === 0,
    JSON.stringify(r),
  );
}

// 2. Quỹ dự phòng cần cờ; quỹ lạ bị chặn
{
  const c = client(resp("end_turn"));
  const b = budget(true);
  const r = await call({ viec: "duyet-dang", quy: "du_phong", client: c, budget: b });
  rec("du-phong-thieu-co-bi-chan", r?.trang_thai === "chan" && r?.ly_do === "du-phong-can-co" && c.calls.length === 0 && b.can.length === 0, JSON.stringify(r));
  const c2 = client(resp("end_turn"));
  const b2 = budget(true);
  const r2 = await call({ viec: "duyet-dang", quy: "du_phong", duPhong: true, client: c2, budget: b2 });
  rec("du-phong-co-co-thi-goi", r2?.trang_thai === "ok" && c2.calls.length === 1 && b2.can[0]?.quy === "du_phong", JSON.stringify(r2));
  const c3 = client(resp("end_turn"));
  const r3 = await call({ viec: "duyet-dang", quy: "quy-la", client: c3, budget: budget(true) });
  rec("quy-la-bi-chan", r3?.trang_thai === "chan" && c3.calls.length === 0, JSON.stringify(r3));
}

// 3. Vượt trần → không gọi client (cả dạng false và {ok:false})
for (const deny of [false, { ok: false, ly_do: "tran-ngay" }]) {
  const c = client(resp("end_turn"));
  const b = budget(deny);
  const r = await call({ viec: "duyet-dang", client: c, budget: b });
  rec(
    `vuot-tran-khong-goi(${JSON.stringify(deny)})`,
    r?.trang_thai === "chan" && r?.ly_do === "vuot-tran" && c.calls.length === 0 && b.can.length === 1 && b.recs.length === 0,
    JSON.stringify(r),
  );
}

// 4. Mức xấu nhất đưa vào canSpend: ≥ (byte vào × 8 + max_tokens × 40)/1e6, có kèm viec + quy
{
  const c = client(resp("end_turn"));
  const b = budget(true);
  await call({ viec: "duyet-dang", client: c, budget: b });
  const lo = ((bytes(SYS) + bytes(PROMPT) + bytes(JSON.stringify(SCHEMA))) * 8 + 10000 * 40) / 1e6;
  const got = b.can[0]?.usd;
  rec("xau-nhat-du-lon", typeof got === "number" && got >= lo - 1e-9 && got <= lo * 1.5 + 0.01, `got=${got} lo=${lo}`);
  rec("canSpend-nhan-viec-quy", b.can[0]?.viec === "duyet-dang" && b.can[0]?.quy === "van_hanh", JSON.stringify(b.can[0]));
}

// 5. Gọi bình thường: request đúng hợp đồng, kết quả + sổ chi đúng
for (const [viec, [mt, ef]] of Object.entries(want)) {
  const c = client(resp("end_turn"));
  const b = budget(true);
  const r = await call({ viec, client: c, budget: b });
  const q = c.calls[0] || {};
  const sysText = typeof q.system === "string" ? q.system : JSON.stringify(q.system || "");
  const userText = JSON.stringify(q.messages || []);
  const bad = [];
  if (c.calls.length !== 1) bad.push(`calls=${c.calls.length}`);
  if (q.model !== "claude-fable-5-2") bad.push(`model=${q.model}`);
  if (q.max_tokens !== mt) bad.push(`max_tokens=${q.max_tokens}`);
  if (q.output_config?.effort !== ef) bad.push(`effort=${q.output_config?.effort}`);
  if (q.output_config?.format?.type !== "json_schema") bad.push("format.type");
  if (JSON.stringify(q.output_config?.format?.schema) !== JSON.stringify(SCHEMA)) bad.push("format.schema");
  for (const k of ["thinking", "temperature", "top_p", "top_k", "fallbacks", "betas", "stream", "output_format"])
    if (k in q) bad.push(`co-${k}`);
  if (!sysText.includes(SYS)) bad.push("thieu-system");
  if (q.messages?.[0]?.role !== "user" || !userText.includes("duyet dang?")) bad.push("thieu-prompt");
  rec(`request-dung-hop-dong(${viec})`, bad.length === 0, bad.join(","));
  rec(`ket-qua-ok(${viec})`, r?.trang_thai === "ok" && JSON.stringify(r?.ket_qua) === JSON.stringify(OUT) && near(r?.usd, 0.088), JSON.stringify(r));
  const e = b.recs[0] || {};
  rec(
    `ghi-so-chi(${viec})`,
    b.recs.length === 1 && near(e.usd, 0.088) && e.viec === viec && e.quy === "van_hanh" && e.model === "claude-fable-5-2",
    JSON.stringify(b.recs),
  );
}

// 6. refusal → chuyển anh; max_tokens → chuyển anh; JSON hỏng → chuyển anh; mỗi trường hợp gọi đúng 1 lần, vẫn ghi sổ
for (const [name, rp, lyDo] of [
  ["refusal", resp("refusal", ""), "refusal"],
  ["max-tokens", resp("max_tokens", '{"chon":"ho'), "max-tokens"],
  ["json-hong", resp("end_turn", "khong phai json"), "json-hong"],
]) {
  const c = client(rp);
  const b = budget(true);
  const r = await call({ viec: "leo-thang", client: c, budget: b });
  rec(
    `${name}-chuyen-anh`,
    r?.trang_thai === "chuyen-anh" && r?.ly_do === lyDo && c.calls.length === 1 && b.recs.length === 1,
    JSON.stringify(r) + ` calls=${c.calls.length} recs=${b.recs.length}`,
  );
}

// 7. API lỗi → không tự thử lại, không ném ra ngoài
{
  const err = Object.assign(new Error("Overloaded"), { status: 529 });
  const c = client(err);
  const b = budget(true);
  const r = await call({ viec: "ke-hoach-tuan", client: c, budget: b });
  rec("loi-api-khong-retry", r?.trang_thai === "loi" && c.calls.length === 1 && !r?.__nem, JSON.stringify(r) + ` calls=${c.calls.length}`);
}

// 8. Không ghi được sổ chi → không gọi; thiếu schema → không gọi
{
  const c = client(resp("end_turn"));
  const r = await call({ viec: "duyet-dang", client: c, budget: budget(true, { noRecord: true }) });
  rec("khong-ghi-duoc-so-thi-khong-goi", r?.trang_thai === "chan" && r?.ly_do === "khong-ghi-duoc-so" && c.calls.length === 0, JSON.stringify(r));
  const c2 = client(resp("end_turn"));
  let r2;
  try {
    r2 = await goiFable({ viec: "duyet-dang", system: SYS, prompt: PROMPT, client: c2, budget: budget(true) });
  } catch (e) {
    r2 = { __nem: e.message };
  }
  rec("thieu-schema-bi-chan", r2?.trang_thai === "chan" && r2?.ly_do === "thieu-schema" && c2.calls.length === 0, JSON.stringify(r2));
}

// 9. Import lười SDK + không đọc khoá khi có client: chép cây tối thiểu (không node_modules) rồi chạy
{
  const R = path.join(T, "ws");
  for (const rel of ["tools/llm/fable-gate.mjs", "tools/lib/secrets.mjs", "tools/brain/package.json"]) {
    mkdirSync(path.dirname(path.join(R, rel)), { recursive: true });
    if (existsSync(path.join(WS, rel))) copyFileSync(path.join(WS, rel), path.join(R, rel));
  }
  writeFileSync(path.join(T, "fake.env"), `ANTHROPIC_API_KEY=${FAKE_KEY}\n`);
  const script = path.join(T, "lazy.mjs");
  writeFileSync(
    script,
    `import { goiFable } from ${JSON.stringify(pathToFileURL(path.join(R, "tools/llm/fable-gate.mjs")).href)};
const OUT=${JSON.stringify(OUT)};
const fake={messages:{create:async()=>(${JSON.stringify(resp("end_turn"))})}};
const b={canSpend:async()=>true,recordSpend:async()=>{}};
const a=await goiFable({viec:"leo-thang",system:"s",prompt:"p",schema:${JSON.stringify(SCHEMA)},client:fake,budget:b});
const z=await goiFable({viec:"leo-thang",system:"s",prompt:"p",schema:${JSON.stringify(SCHEMA)},budget:b});
console.log(JSON.stringify({a,z}));`,
  );
  const run = (secretsFile) =>
    spawnSync(process.execPath, [script], {
      env: { ...SAFE_ENV, SOKINL_SECRETS_FILE: secretsFile },
      encoding: "utf8",
      timeout: 30000,
    });
  const p = run(path.join(T, "fake.env"));
  let o = {};
  try {
    o = JSON.parse(p.stdout.trim().split("\n").pop());
  } catch {}
  rec("chay-khi-chua-npm-install", p.status === 0 && o.a?.trang_thai === "ok", `rc=${p.status} ${p.stderr.slice(0, 200)}`);
  rec("khong-client-khong-sdk-bao-thieu-sdk", o.z?.trang_thai === "loi" && o.z?.ly_do === "thieu-sdk", JSON.stringify(o.z));
  rec("khong-in-khoa", !(p.stdout + p.stderr).includes(MARK));
  // Có client thì không đọc khoá: file khoá không tồn tại mà vẫn ok
  writeFileSync(
    path.join(T, "lazy2.mjs"),
    `import { goiFable } from ${JSON.stringify(pathToFileURL(path.join(R, "tools/llm/fable-gate.mjs")).href)};
const fake={messages:{create:async()=>(${JSON.stringify(resp("end_turn"))})}};
const a=await goiFable({viec:"duyet-dang",system:"s",prompt:"p",schema:${JSON.stringify(SCHEMA)},client:fake,budget:{canSpend:async()=>true,recordSpend:async()=>{}}});
console.log(JSON.stringify(a));`,
  );
  const p2 = spawnSync(process.execPath, [path.join(T, "lazy2.mjs")], {
    env: { ...SAFE_ENV, SOKINL_SECRETS_FILE: path.join(T, "khong-co-gi.env") },
    encoding: "utf8",
    timeout: 30000,
  });
  let o2 = {};
  try {
    o2 = JSON.parse(p2.stdout.trim().split("\n").pop());
  } catch {}
  rec("co-client-khong-doc-khoa", p2.status === 0 && o2.trang_thai === "ok", `rc=${p2.status} ${p2.stderr.slice(0, 200)}`);
}

// 10. CLI: mã lạ / dự phòng thiếu cờ → exit 4, in JSON, không stack trace, không cần SDK
{
  writeFileSync(path.join(T, "p.txt"), PROMPT);
  writeFileSync(path.join(T, "s.json"), JSON.stringify(SCHEMA));
  const cli = (args) => spawnSync(process.execPath, [GATE, ...args], { env: SAFE_ENV, encoding: "utf8", timeout: 30000 });
  const a = cli(["--viec", "viet-bai", "--prompt-file", path.join(T, "p.txt"), "--schema-file", path.join(T, "s.json")]);
  let ja = {};
  try {
    ja = JSON.parse(a.stdout.trim().split("\n").pop());
  } catch {}
  rec("cli-ma-la-exit4", a.status === 4 && ja.trang_thai === "chan" && !/^\s+at /m.test(a.stdout + a.stderr), `rc=${a.status} ${a.stdout.slice(0, 200)}`);
  const d = cli(["--viec", "duyet-dang", "--quy", "du_phong", "--prompt-file", path.join(T, "p.txt"), "--schema-file", path.join(T, "s.json")]);
  let jd = {};
  try {
    jd = JSON.parse(d.stdout.trim().split("\n").pop());
  } catch {}
  rec("cli-du-phong-thieu-co-exit4", d.status === 4 && jd.ly_do === "du-phong-can-co", `rc=${d.status} ${d.stdout.slice(0, 200)}`);
}

// 11. Bộ kiểm không làm bẩn sổ chi thật
rec("khong-ghi-so-chi-that", (existsSync(spendFile) ? statSync(spendFile).size : -1) === spendBefore);

// 12. Test của worker chạy xanh (cùng hàng rào môi trường)
{
  const t = spawnSync(process.execPath, ["--test", TEST], { env: SAFE_ENV, encoding: "utf8", timeout: 300000, cwd: WS });
  rec("node-test", t.status === 0, (t.stdout + t.stderr).split("\n").slice(-6).join(" | "));
  rec("node-test-khong-in-khoa", !(t.stdout + t.stderr).includes(MARK));
}

done();
