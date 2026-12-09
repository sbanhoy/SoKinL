// team-run.test.mjs — test tools/brain/team-run.sh bằng `claude` giả (không gọi model thật).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SH = path.join(path.dirname(fileURLToPath(import.meta.url)), "team-run.sh");

// claude giả: đọc kịch bản trả lời từ $FAKE_DIR/answers (mỗi dòng một lần gọi), ghi argv + env vào calls.log
function setup(answers) {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), "tr-ws-"));
  const fake = fs.mkdtempSync(path.join(os.tmpdir(), "tr-fake-"));
  fs.mkdirSync(path.join(ws, ".agents/state"), { recursive: true });
  fs.writeFileSync(path.join(fake, "answers"), answers.join("\n") + "\n");
  fs.writeFileSync(path.join(fake, "claude"), `#!/bin/bash
n=$(( $(cat "$FAKE_DIR/n" 2>/dev/null || echo 0) + 1 )); echo $n > "$FAKE_DIR/n"
cat > "$FAKE_DIR/in-$n.txt"
echo "ARGS $* | KEY=\${ANTHROPIC_API_KEY:-unset} | PWD=$PWD" >> "$FAKE_DIR/calls.log"
line=$(sed -n "\${n}p" "$FAKE_DIR/answers")
case "$line" in EXIT*) exit \${line#EXIT } ;; esac
printf '%s' "$line"
`, { mode: 0o755 });
  const pf = path.join(fake, "prompt.txt");
  fs.writeFileSync(pf, "Hay quyet phieu thu.\n");
  return { ws, fake, pf };
}
const res = (text, extra = {}) => JSON.stringify({ type: "result", is_error: false, result: text, num_turns: 1,
  duration_ms: 900, total_cost_usd: 0.05, usage: { input_tokens: 2, cache_read_input_tokens: 12000, output_tokens: 20 }, ...extra });

function run(s, viec = "thu", env = {}) {
  const out = path.join(s.fake, "out.json");
  const r = spawnSync("bash", [SH, viec, s.pf, out], { encoding: "utf8",
    env: { ...process.env, SOKINL_WS: s.ws, CLAUDE_BIN: path.join(s.fake, "claude"), FAKE_DIR: s.fake,
      HOME: s.fake, ANTHROPIC_API_KEY: "sk-ant-api03-ZZFAKEPARENT", ...env } });
  const rd = (p) => { try { return fs.readFileSync(p, "utf8"); } catch { return ""; } };
  const usage = rd(path.join(s.ws, ".agents/state/team-usage.jsonl")).trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
  return { rc: r.status, stderr: r.stderr, out: rd(out), calls: rd(path.join(s.fake, "calls.log")), usage };
}

test("phiếu hợp lệ: exit 0, ghi out + sổ, không truyền khoá API, cờ đúng", () => {
  const s = setup([res('Day: ```json\n{"chon":"hoan","tu_tin":"cao","ly_do":"x"}\n```')]);
  const r = run(s);
  assert.equal(r.rc, 0, r.stderr);
  assert.equal(JSON.parse(r.out).chon, "hoan");
  assert.equal(r.usage.length, 1);
  assert.equal(r.usage[0].trang_thai, "ok");
  assert.match(r.calls, /KEY=unset/);
  assert.match(r.calls, /--setting-sources local/);
  assert.match(r.calls, /--max-turns 15/);
  assert.doesNotMatch(r.calls, /--allowedTools/); assert.match(r.calls, /--disallowedTools Bash,Edit,Write/);
  assert.doesNotMatch(r.calls, /--bare/);
  assert.doesNotMatch(r.calls, /ZZFAKEPARENT/);
});

test("JSON sai lần 1, đúng lần 2: thử lại đúng 1 lần, exit 0", () => {
  const s = setup([res("toi nghi la hoan"), res('{"chon":"giao-lai","tu_tin":"thap"}')]);
  const r = run(s);
  assert.equal(r.rc, 0, r.stderr);
  assert.equal(r.calls.trim().split("\n").length, 2);
  assert.deepEqual(r.usage.map((u) => u.trang_thai), ["json-sai", "ok-thu-lai"]);
});

test("JSON sai 2 lần: exit 3 (phiếu chờ), không gọi lần 3", () => {
  const s = setup([res("khong co json"), res('{"chon":"x","tu_tin":"rat-cao"}'), res('{"chon":"x","tu_tin":"cao"}')]);
  const r = run(s);
  assert.equal(r.rc, 3);
  assert.equal(r.calls.trim().split("\n").length, 2);
});

test("claude lỗi hoặc is_error (chạm quota): exit 4, có ghi sổ", () => {
  let r = run(setup(["EXIT 1"]));
  assert.equal(r.rc, 4);
  assert.equal(r.usage[0].trang_thai, "loi");
  r = run(setup([res("Usage limit reached", { is_error: true })]));
  assert.equal(r.rc, 4);
});

test("ke-hoach-ngay chỉ cần object JSON, không bắt chon/tu_tin", () => {
  const r = run(setup([res('{"viec":["a","b"]}')]), "ke-hoach-ngay");
  assert.equal(r.rc, 0, r.stderr);
});

test("chạm trần lượt/ngày: exit 5, không gọi claude", () => {
  const s = setup([res('{"chon":"hoan","tu_tin":"cao"}')]);
  const day = new Date().toLocaleDateString("sv-SE");
  fs.writeFileSync(path.join(s.ws, ".agents/state/team-usage.jsonl"),
    Array.from({ length: 6 }, () => JSON.stringify({ day })).join("\n") + "\n");
  const r = run(s);
  assert.equal(r.rc, 5);
  assert.equal(r.calls, "");
});

test("BRAIN_OFF hoặc STOP: exit 6, không gọi claude", () => {
  const s = setup([res('{"chon":"hoan","tu_tin":"cao"}')]);
  fs.writeFileSync(path.join(s.ws, ".agents/BRAIN_OFF"), "");
  assert.equal(run(s).rc, 6);
  const s2 = setup([res('{"chon":"hoan","tu_tin":"cao"}')]);
  fs.mkdirSync(path.join(s2.ws, ".agents"), { recursive: true });
  fs.writeFileSync(path.join(s2.ws, ".agents/STOP"), "");
  const r2 = run(s2);
  assert.equal(r2.rc, 6);
  assert.equal(r2.calls, "");
});

test("việc lạ: exit 2", () => {
  assert.equal(run(setup([res("{}")]), "dang-bai").rc, 2);
});

// ---------- dạng lô (27/11/2026) ----------

const loPhieu = (n) => JSON.stringify({ phieu: Array.from({ length: n }, (_, i) =>
  ({ id: `id-${i}`, chon: "hoan", tu_tin: "cao", ly_do: "x" })) });

test("dạng lô phiếu (mảng phieu) hợp lệ, exit 0, giữ nguyên mảng", () => {
  const r = run(setup([res(loPhieu(2))]));
  assert.equal(r.rc, 0, r.stderr);
  assert.equal(JSON.parse(r.out).phieu.length, 2);
  assert.equal(r.usage[0].trang_thai, "ok");
});

test("dạng lô phiếu: 20 phần tử vẫn nhận, 21 phần tử thì không", () => {
  assert.equal(run(setup([res(loPhieu(20))])).rc, 0);
  const s = setup([res(loPhieu(21)), res(loPhieu(21))]);
  assert.equal(run(s).rc, 3);
  assert.equal(s.fake && fs.readFileSync(path.join(s.fake, "calls.log"), "utf8").trim().split("\n").length, 2);
});

test("dạng lô phiếu: tu_tin lạ hoặc chon rỗng → exit 3 sau 1 lần thử lại", () => {
  const xau = (pt) => res(JSON.stringify({ phieu: [pt] }));
  assert.equal(run(setup([xau({ id: "a1", chon: "hoan", tu_tin: "rat-cao" }),
    xau({ id: "a1", chon: "hoan", tu_tin: "rat-cao" })])).rc, 3);
  assert.equal(run(setup([xau({ id: "a1", chon: "", tu_tin: "cao" }),
    xau({ id: "a1", chon: "", tu_tin: "cao" })])).rc, 3);
  assert.equal(run(setup([xau({ chon: "hoan", tu_tin: "cao" }),
    xau({ chon: "hoan", tu_tin: "cao" })])).rc, 3);
});

test("dạng lô phiếu: mảng rỗng → exit 3", () => {
  assert.equal(run(setup([res('{"phieu":[]}'), res('{"phieu":[]}')])).rc, 3);
});

test("nghiem-thu: mảng nghiệm thu, ket_luan lạ → exit 3", () => {
  const nt = (kl) => res(JSON.stringify({ nghiem_thu: [{ task: "tk-1", ket_luan: kl }] }));
  const okR = run(setup([nt("dat")]), "nghiem-thu");
  assert.equal(okR.rc, 0, okR.stderr);
  assert.equal(JSON.parse(okR.out).nghiem_thu[0].ket_luan, "dat");
  assert.equal(run(setup([nt("tot"), nt("tot")]), "nghiem-thu").rc, 3);
  // nghiệm thu không nhận mảng "phieu"
  assert.equal(run(setup([res(loPhieu(1)), res(loPhieu(1))]), "nghiem-thu").rc, 3);
});

test("câu nhắc thử lại có nói thêm dạng lô", () => {
  const s = setup([res("hong"), res('{"chon":"hoan","tu_tin":"cao"}')]);
  const r = run(s);
  assert.equal(r.rc, 0);
  const lan2 = fs.readFileSync(path.join(s.fake, "in-2.txt"), "utf8");
  assert.match(lan2, /dang lo/);
});

test("dạng cũ (chon + tu_tin) vẫn nhận, BRAIN_OFF exit 6", () => {
  const r = run(setup([res('{"chon":"hoan","tu_tin":"cao"}')]), "duyet-phieu");
  assert.equal(r.rc, 0, r.stderr);
  const s = setup([res(loPhieu(2))]);
  fs.writeFileSync(path.join(s.ws, ".agents/BRAIN_OFF"), "");
  assert.equal(run(s, "duyet-phieu").rc, 6);
});

test("lỗi phải giữ nội dung: sổ ghi ly_do, không để error=null (nợ 29/11)", () => {
  // Bối cảnh: hai lượt nghiệm thu 28-29/11 đều rc=4/cho-quota nhưng sổ ghi is_error=true,
  // error=null. Lần sau gặp lỗi y vậy thì không biết vì sao. Sổ phải giữ lý do.
  //
  // Phép thử: stderr to có nội dung, và stdout là JSON is_error kèm message quota.
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), "tr-ws-"));
  const fake = fs.mkdtempSync(path.join(os.tmpdir(), "tr-fake-"));
  fs.mkdirSync(path.join(ws, ".agents/state"), { recursive: true });
  // claude giả: in JSON is_error ra stdout, in thông báo quota ra stderr, thoát 1
  fs.writeFileSync(path.join(fake, "claude"), `#!/bin/bash
cat > /dev/null
echo '{"type":"result","is_error":true,"result":"Usage limit reached for 5-hour block","num_turns":1}' >&1
echo 'Claude Code: quota reached, retry after 02:00' >&2
exit 1
`, { mode: 0o755 });
  const pf = path.join(fake, "prompt.txt");
  fs.writeFileSync(pf, "Hay quyet phieu thu.\n");
  const out = path.join(fake, "out.json");
  const r = spawnSync("bash", [SH, "thu", pf, out], {
    encoding: "utf8",
    env: { ...process.env, SOKINL_WS: ws, CLAUDE_BIN: path.join(fake, "claude"), FAKE_DIR: fake, HOME: fake },
  });
  assert.equal(r.status, 4);
  const usageFile = path.join(ws, ".agents/state/team-usage.jsonl");
  const dong = JSON.parse(fs.readFileSync(usageFile, "utf8").trim());
  assert.equal(dong.trang_thai, "loi");
  // Điểm mấu chốt: phải có nội dung lỗi, không được null.
  assert.ok(
    dong.ly_do && String(dong.ly_do).trim().length > 0,
    `sổ phải ghi ly_do khi lỗi, đang là: ${JSON.stringify(dong.ly_do)}`
  );
  assert.match(String(dong.ly_do), /quota|Usage limit|limit/i, `ly_do phải giữ nội dung thật: ${dong.ly_do}`);
  fs.rmSync(ws, { recursive: true, force: true });
  fs.rmSync(fake, { recursive: true, force: true });
});
