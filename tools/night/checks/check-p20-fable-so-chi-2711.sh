#!/bin/bash
# Bộ kiểm p20-fable-so-chi-2711 (P2.0 plan sokinl-tu-chay): fable.json, sổ chi fable-spend.jsonl (ghi bù 2 lần QC),
# module fable-budget.mjs (đã chi theo quỹ/tháng/ngày giờ VN, reset ngày 1, canSpend chặn trước khi gọi).
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Sổ chi giả trong mktemp. Không gọi mạng, không gọi LLM, không đọc file khoá.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
CFG=tools/brain/fable.json; LED=.agents/state/fable-spend.jsonl; FB=tools/brain/fable-budget.mjs

# 0. Đủ file
for f in "$CFG" "$LED" "$FB" tools/brain/fable-budget.test.mjs; do
  [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"
done
[ -f "$CFG" ] && [ -f "$FB" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }

# 1. fable.json đúng số anh chốt + bảng giá + 4 mã việc
cat > "$T/cfg.mjs" <<'EOF'
import fs from "node:fs";
const c = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const errs = [];
const eq = (k, a, b) => { if (a !== b) errs.push(`${k}=${JSON.stringify(a)} (cần ${JSON.stringify(b)})`); };
eq("model", c.model, "claude-fable-5-2");
eq("van_hanh", c.van_hanh, 15); eq("du_phong", c.du_phong, 5); eq("nguong", c.nguong, 0.8);
eq("tran_ngay", c.tran_ngay, 1.5); eq("tran_leo_thang_thang", c.tran_leo_thang_thang, 10);
const g = c.gia || {};
eq("gia.input", g.input, 8); eq("gia.output", g.output, 40); eq("gia.cache_read", g.cache_read, 0.2);
eq("gia.cache_write_5m", g.cache_write_5m, 10); eq("gia.cache_write_1h", g.cache_write_1h, 16);
if (typeof c.gia_nguon !== "string" || !c.gia_nguon.trim()) errs.push("gia_nguon trống");
const want = { "duyet-dang": [10000, "medium", 12000], "ke-hoach-tuan": [12000, "medium", 18000],
  "leo-thang": [5000, "low", 6000], "kiem-toan-thang": [16000, "medium", 32000] };
const keys = Object.keys(c.viec || {}).sort();
if (JSON.stringify(keys) !== JSON.stringify(Object.keys(want).sort())) errs.push(`viec=${keys.join(",")} (cần đúng 4 mã)`);
for (const [k, [mt, ef, inp]] of Object.entries(want)) {
  const v = (c.viec || {})[k] || {};
  eq(`${k}.max_tokens`, v.max_tokens, mt); eq(`${k}.effort`, v.effort, ef); eq(`${k}.input_uoc`, v.input_uoc, inp);
}
eq("so_chi", c.so_chi, ".agents/state/fable-spend.jsonl");
if (errs.length) { console.log(errs.join("\n")); process.exit(1); }
EOF
node "$T/cfg.mjs" "$CFG" > "$T/o1" 2>&1 && ok "fable.json-dung-so" || { bad "fable.json"; head -10 "$T/o1"; }

# 2. Sổ chi thật: mọi dòng là JSON hợp lệ; đúng 2 dòng ghi bù 0,665 + 0,361 quỹ du_phong ngày 26/11
cat > "$T/led.mjs" <<'EOF'
import fs from "node:fs";
const lines = fs.readFileSync(process.argv[2], "utf8").split("\n").filter((l) => l.trim());
const errs = []; const es = [];
lines.forEach((l, i) => { try { es.push(JSON.parse(l)); } catch { errs.push(`dòng ${i + 1} không phải JSON`); } });
for (const [i, e] of es.entries()) {
  if (Number.isNaN(Date.parse(e.at))) errs.push(`dòng ${i + 1}: at sai`);
  if (!["van_hanh", "du_phong"].includes(e.quy)) errs.push(`dòng ${i + 1}: quy sai`);
  if (!(typeof e.usd === "number" && e.usd >= 0)) errs.push(`dòng ${i + 1}: usd sai`);
  if (typeof e.viec !== "string" || !e.viec) errs.push(`dòng ${i + 1}: viec trống`);
}
const bf = es.filter((e) => e.ghi_bu === true);
const usd = bf.map((e) => e.usd).sort();
if (JSON.stringify(usd) !== JSON.stringify([0.361, 0.665])) errs.push(`ghi bù usd=${JSON.stringify(usd)} (cần [0.361,0.665])`);
if (!bf.every((e) => e.quy === "du_phong" && String(e.at).startsWith("2026-11-26") && e.model === "claude-fable-5-2" && e.viec === "qc-plan"))
  errs.push("ghi bù phải quy=du_phong, at 2026-11-26..., model claude-fable-5-2, viec qc-plan");
const q1 = bf.find((e) => e.usd === 0.665);
if (q1 && !(q1.input_tokens === 11600 && q1.output_tokens === 14300)) errs.push("lần 0,665$ phải có input_tokens 11600, output_tokens 14300");
if (errs.length) { console.log(errs.join("\n")); process.exit(1); }
EOF
if [ -f "$LED" ]; then
  node "$T/led.mjs" "$LED" > "$T/o2" 2>&1 && ok "so-chi-ghi-bu" || { bad "so-chi-ghi-bu"; head -10 "$T/o2"; }
fi

# 3. Hành vi module trên sổ giả (giờ VN UTC+7, reset ngày 1, ngưỡng 12$, trần ngày, trần leo thang, fail-closed)
cat > "$T/beh.mjs" <<EOF
import fs from "node:fs";
import { loadConfig, readLedger, spent, canSpend, worstCaseUsd, appendSpend } from "$WS/$FB";
const cfg = loadConfig("$WS/$CFG");
const D = "$T"; let n = 0; const errs = [];
const W = (rows) => { const f = \`\${D}/l\${n++}.jsonl\`; fs.writeFileSync(f, rows.map((r) => typeof r === "string" ? r : JSON.stringify(r)).join("\n") + "\n"); return f; };
const E = (at, usd, quy = "van_hanh", viec = "duyet-dang") => ({ at, usd, quy, viec, model: "claude-fable-5-2" });
const near = (a, b) => Math.abs(a - b) < 1e-6;
const want = (name, r, ok, lyDo) => { if (!r || r.ok !== ok || r.ly_do !== lyDo) errs.push(\`\${name}: được \${JSON.stringify(r && { ok: r.ok, ly_do: r.ly_do })}, cần ok=\${ok} ly_do=\${lyDo}\`); };
// a. Tháng/ngày theo giờ VN: 2026-11-30T17:30Z là 01/12 00:30 giờ VN
const fa = W([E("2026-10-20T10:00:00+07:00", 5), E("2026-11-30T16:30:00Z", 0.4), E("2026-11-30T17:30:00Z", 0.7)]);
const la = readLedger(fa);
const s1 = spent(la.entries, { now: new Date("2026-12-01T08:00:00+07:00"), quy: "van_hanh" });
if (!near(s1.thang, 0.7) || !near(s1.ngay, 0.7)) errs.push(\`reset-ngay-1/TZ: \${JSON.stringify(s1)} (cần thang 0.7, ngay 0.7)\`);
const s2 = spent(la.entries, { now: new Date("2026-11-30T23:50:00+07:00"), quy: "van_hanh" });
if (!near(s2.thang, 0.4) || !near(s2.ngay, 0.4)) errs.push(\`thang-11: \${JSON.stringify(s2)} (cần thang 0.4, ngay 0.4)\`);
// b. Ngưỡng 80% của 15$ = 12$ (tính cả mức xấu nhất)
const fb = W(Array.from({ length: 12 }, (_, i) => E(\`2026-11-\${String(i + 1).padStart(2, "0")}T10:00:00+07:00\`, 0.97)));
const nowB = new Date("2026-11-28T10:00:00+07:00");
want("cham-nguong", canSpend(0.5, { cfg, ledgerFile: fb, now: nowB }), false, "cham-nguong");
want("duoi-nguong", canSpend(0.3, { cfg, ledgerFile: fb, now: nowB }), true, "ok");
// c. Trần tháng vận hành 15$
const fc = W([E("2026-11-02T10:00:00+07:00", 14.9)]);
want("vuot-tran-thang-vh", canSpend(0.2, { cfg, ledgerFile: fc, now: nowB }), false, "vuot-tran-thang");
// d. Trần ngày 1,5$ (bằng trần vẫn được, làm tròn 6 số), dự phòng không bị trần ngày
const fd = W([E("2026-11-28T08:00:00+07:00", 1.2)]);
const nowD = new Date("2026-11-28T15:00:00+07:00");
want("vuot-tran-ngay", canSpend(0.4, { cfg, ledgerFile: fd, now: nowD }), false, "vuot-tran-ngay");
want("bang-tran-ngay", canSpend(0.3, { cfg, ledgerFile: fd, now: nowD }), true, "ok");
want("du-phong-khong-tran-ngay", canSpend(0.5, { quy: "du_phong", cfg, ledgerFile: fd, now: nowD }), true, "ok");
// e. Trần dự phòng 5$/tháng
const fe = W([E("2026-11-10T10:00:00+07:00", 4.8, "du_phong", "qc-plan")]);
want("vuot-du-phong", canSpend(0.3, { quy: "du_phong", cfg, ledgerFile: fe, now: nowB }), false, "vuot-tran-thang");
want("bang-du-phong", canSpend(0.2, { quy: "du_phong", cfg, ledgerFile: fe, now: nowB }), true, "ok");
want("du-phong-khong-an-van-hanh", canSpend(0.5, { cfg, ledgerFile: fe, now: nowB }), true, "ok");
// f. Trần leo thang 10 lần/tháng, reset ngày 1
const ff = W(Array.from({ length: 10 }, (_, i) => E(\`2026-11-\${String(i + 1).padStart(2, "0")}T10:00:00+07:00\`, 0.01, "van_hanh", "leo-thang")));
want("vuot-leo-thang", canSpend(0.1, { viec: "leo-thang", cfg, ledgerFile: ff, now: nowB }), false, "vuot-tran-leo-thang");
want("viec-khac-khong-tinh-leo-thang", canSpend(0.1, { viec: "duyet-dang", cfg, ledgerFile: ff, now: nowB }), true, "ok");
want("leo-thang-thang-moi", canSpend(0.1, { viec: "leo-thang", cfg, ledgerFile: ff, now: new Date("2026-12-02T10:00:00+07:00") }), true, "ok");
const s3 = spent(readLedger(ff).entries, { now: nowB });
if (s3.leo_thang_thang !== 10) errs.push(\`leo_thang_thang=\${s3.leo_thang_thang} (cần 10)\`);
// g. Sổ hỏng → chặn (fail-closed)
const fg = W([E("2026-11-02T10:00:00+07:00", 0.1), "{hong"]);
const lg = readLedger(fg);
if (!(lg.errors.length === 1 && /dòng 2/.test(lg.errors[0]))) errs.push(\`readLedger-hong: \${JSON.stringify(lg.errors)}\`);
want("so-chi-hong", canSpend(0.1, { cfg, ledgerFile: fg, now: nowB }), false, "so-chi-hong");
// h. Tham số sai
for (const v of [NaN, -1, 0, "0.1"]) want(\`tham-so-\${v}\`, canSpend(v, { cfg, ledgerFile: fd, now: nowB }), false, "tham-so-sai");
want("quy-la", canSpend(0.1, { quy: "abc", cfg, ledgerFile: fd, now: nowB }), false, "quy-la");
// i. Mức xấu nhất từng việc = input × 8 + max_tokens × 40 (per MTok)
const wc = { "duyet-dang": 0.496, "ke-hoach-tuan": 0.624, "leo-thang": 0.248, "kiem-toan-thang": 0.896 };
for (const [k, v] of Object.entries(wc)) if (!near(worstCaseUsd(k, { cfg }), v)) errs.push(\`worstCaseUsd(\${k})=\${worstCaseUsd(k, { cfg })} (cần \${v})\`);
if (!near(worstCaseUsd("leo-thang", { cfg, inputTokens: 1000 }), 0.208)) errs.push("worstCaseUsd inputTokens");
let threw = false; try { worstCaseUsd("viec-la", { cfg }); } catch { threw = true; }
if (!threw) errs.push("worstCaseUsd(viec-la) phải ném lỗi");
// j. appendSpend: hợp lệ thì thêm 1 dòng; sai thì ném lỗi, sổ giữ nguyên
const fj = W([E("2026-11-02T10:00:00+07:00", 0.1)]);
appendSpend({ at: "2026-11-03T10:00:00+07:00", viec: "duyet-dang", quy: "van_hanh", usd: 0.2, model: "claude-fable-5-2" }, { ledgerFile: fj });
if (readLedger(fj).entries.length !== 2) errs.push("appendSpend không thêm dòng");
const before = fs.readFileSync(fj, "utf8");
for (const bad of [{ at: "2026-11-03T10:00:00+07:00", viec: "x", quy: "van_hanh", usd: -1 }, { at: "2026-11-03T10:00:00+07:00", viec: "x", quy: "khac", usd: 1 }, { at: "sai", viec: "x", quy: "van_hanh", usd: 1 }]) {
  let t = false; try { appendSpend(bad, { ledgerFile: fj }); } catch { t = true; }
  if (!t) errs.push(\`appendSpend nhận dòng sai \${JSON.stringify(bad)}\`);
}
if (fs.readFileSync(fj, "utf8") !== before) errs.push("appendSpend dòng sai làm đổi sổ");
// k. Sổ chưa có → coi như 0$
const lk = readLedger(\`\${D}/khong-co.jsonl\`);
if (!(lk.entries.length === 0 && lk.errors.length === 0)) errs.push("readLedger thiếu file phải trả rỗng");
want("so-chua-co", canSpend(0.1, { cfg, ledgerFile: \`\${D}/khong-co.jsonl\`, now: nowB }), true, "ok");
if (errs.length) { console.log(errs.join("\n")); process.exit(1); }
EOF
node "$T/beh.mjs" > "$T/o3" 2>&1 && ok "budget-hanh-vi" || { bad "budget-hanh-vi"; head -20 "$T/o3"; }

# 4. CLI: status --json trên sổ thật (dự phòng tháng 11 đã chi 1,026$, còn 3,974$); check exit 0/1/2
node "$FB" status --json --now 2026-11-27T09:00:00+07:00 > "$T/o4" 2>&1; rc=$?
[ $rc -eq 0 ] && node -e '
  const j = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
  const d = j.quy.du_phong, v = j.quy.van_hanh, near = (a, b) => Math.abs(a - b) < 1e-6;
  process.exit(j.thang === "2026-11" && near(d.da_chi_thang, 1.026) && near(d.con_lai, 3.974) && d.tran === 5
    && v.tran === 15 && near(v.nguong_usd, 12) && v.tran_ngay === 1.5 && j.tran_leo_thang_thang === 10 ? 0 : 1);' "$T/o4" \
  && ok "cli-status-so-that" || { bad "cli-status-so-that rc=$rc"; head -5 "$T/o4"; }
printf '%s\n' '{"at":"2026-11-28T08:00:00+07:00","viec":"duyet-dang","quy":"van_hanh","usd":1.2,"model":"claude-fable-5-2"}' > "$T/cli.jsonl"
node "$FB" check 0.3 --ledger "$T/cli.jsonl" --config "$CFG" --now 2026-11-28T15:00:00+07:00 > "$T/o5" 2>&1; rc=$?
[ $rc -eq 0 ] && ok "cli-check-ok-exit0" || { bad "cli-check-ok rc=$rc"; head -3 "$T/o5"; }
node "$FB" check 0.4 --ledger "$T/cli.jsonl" --config "$CFG" --now 2026-11-28T15:00:00+07:00 > "$T/o6" 2>&1; rc=$?
[ $rc -eq 1 ] && grep -q 'vuot-tran-ngay' "$T/o6" && ok "cli-check-chan-exit1" || { bad "cli-check-chan rc=$rc"; head -3 "$T/o6"; }
node "$FB" check abc --ledger "$T/cli.jsonl" > /dev/null 2>&1; rc=$?
[ $rc -eq 2 ] && ok "cli-tham-so-sai-exit2" || bad "cli-tham-so-sai rc=$rc"

# 5. Module thuần: không SDK, không đọc khoá, không gọi mạng
grep -qE '@anthropic-ai/sdk|ANTHROPIC_API_KEY|secrets\.env|fetch\(|node:https?' "$FB" && bad "budget-dung-mang-hoac-khoa" || ok "budget-thuan"

# 6. Bản đồ + test của worker
grep -q 'fable-spend.jsonl' map/du-lieu/so-sach.md && grep -q 'fable-budget.mjs' map/du-lieu/so-sach.md && ok "map-note" || bad "map-note-thieu"
node --test tools/brain/fable-budget.test.mjs > "$T/t1" 2>&1 && ok "node-test" || { bad "node-test"; tail -5 "$T/t1"; }

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
