// brief.mjs — bản tin ≤ 12 dòng cho Ca đêm / Claude đọc nhanh. Chỉ in ra stdout.
//   node tools/ops/brief.mjs [--days 1]
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSummary } from "./summary.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.resolve(HERE, "..", "..");

const argv = process.argv.slice(2);
const iDays = argv.indexOf("--days");
const rawDays = iDays >= 0 ? argv[iDays + 1] : "1";
const days = Math.min(30, Math.max(1, Number.parseInt(rawDays, 10) || 1));

const vn = (n) => String(n).replace(".", ",");
const pct = (r) => vn((Number(r || 0) * 100).toFixed(1)) + "%";
const short = (v, n = 64) => {
  const s = String(v ?? "").replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
};
const stamp = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "?";
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())} ${p(d.getDate())}/${p(d.getMonth() + 1)}`;
};

const ALERT_LABEL = {
  "route-rules-fallback": "chọn bằng từ khoá",
  "review-fail-delivered": "duyệt fail vẫn giao",
  "duplicate-submit": "gửi trùng",
  "long-job": "job lâu",
  "disk-low": "ổ đầy",
};

const s = await buildSummary({
  dataRoot: process.env.OPS_DATA_ROOT || WORKSPACE,
  days,
  now: Date.now(),
  queue: null,
});

const t = s.totals;
const out = [];
out.push(`Vận hành studio · ${days === 1 ? "24 giờ" : days + " ngày"} · tới ${stamp(s.generatedAt)}`);
out.push(
  `Job ${t.jobs}: xong ${t.done} · hỏng ${t.failed} · huỷ ${t.cancelled} · đang chạy ${t.running}` +
    (t.medianBuildSec === null ? "" : ` · dựng trung vị ${t.medianBuildSec}s`),
);

const failed = s.jobs.filter((j) => j.state === "failed");
if (failed.length) {
  const reasons = new Map();
  for (const j of failed) {
    const key = short(j.error || "không rõ lỗi", 56);
    const row = reasons.get(key) || { n: 0, kit: j.kit || "?" };
    row.n++;
    reasons.set(key, row);
  }
  const top = [...reasons.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 2);
  out.push(`Hỏng vì: ${top.map(([r, v]) => `${r} (${v.n}, kit ${v.kit})`).join(" · ")}`);
} else {
  out.push("Hỏng vì: không có job hỏng trong cửa sổ này");
}

out.push(`Chọn kiểu: LLM ${s.route.llm}/${s.route.total} (${s.route.total ? pct(s.route.llm / s.route.total) : "0%"}) · bộ từ khoá ${s.route.rules}`);
const dsCalls = Object.entries(s.llm.byModel || {}).filter(([m]) => /deepseek/i.test(m)).reduce((a, [, n]) => a + n, 0);
out.push(`LLM: ${s.llm.calls} gọi · DS ${pct(s.llm.calls ? dsCalls / s.llm.calls : 0)} · rỗng ${pct(s.llm.emptyRate)} · ok ${pct(s.llm.okRate)}`);

if (s.kits.length) out.push(`Kit: ${s.kits.slice(0, 5).map((k) => `${k.kit} ${k.builds}/${k.failed}`).join(" · ")}`);

if (s.alerts.length) {
  const byKind = new Map();
  for (const a of s.alerts) byKind.set(a.kind, (byKind.get(a.kind) || 0) + 1);
  const label = [...byKind.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `${ALERT_LABEL[k] || k} (${n})`)
    .join(" · ");
  out.push(`Cảnh báo ${s.alerts.length}: ${label}`);
  out.push(`Nổi bật: ${short(s.alerts[0].message, 90)}`);
} else {
  out.push("Cảnh báo 0: không có gì bất thường");
}

out.push(`Ổ trống: ${s.disk.freeGB === null ? "?" : vn(s.disk.freeGB) + " GB"}`);

console.log(out.join("\n"));
