// Review gate: one page the shop owner approves BEFORE the video is built — every product with its picture, price and
// spec, the slam line, the end card, the look, the music and the timing; plus risky-claim hits from theme.json
// review.risks (superlatives, discounts, warranty) and the owner checklist.
// Writes data/product-review.html (open it in a browser). Usage: node scripts/review-product.mjs [--music=<id>]
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { checkProduct, normaliseProducts } from "./lib/check-product.mjs";
import { MAX_PRODUCTS, computeSlots } from "./lib/promo-slots.mjs";
import { parseArgs, projectRoot, readJson, readJsonIf } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const data = normaliseProducts(readJson(root, "data/product.json"));
const theme = readJsonIf(root, "data/theme.json", {});
data.style = data.style || theme.defaultStyle;
const library = readJson(root, "assets/audio/music/library.json");
const trackId = args.value("music") || data.music || library.default;
const { errors, warnings } = checkProduct(data, root, Object.keys(theme.styles || { [data.style]: 1 }));
data.products = (data.products || []).slice(0, MAX_PRODUCTS);
let slots = null, planError = "";
try { slots = computeSlots(data, library.tracks[trackId]); } catch (e) { planError = e.message; }

const esc = (s) => String(s ?? "—").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const img = (src, w = 160) => (src ? `<img src="../${esc(src)}" alt="" style="width:${w}px;background:#ccc">` : "—");
const row = (k, v) => `<tr><th>${esc(k)}</th><td>${v}</td></tr>`;

// risky claims: every on-screen string against theme.json review.risks and the blocklist of platform brands
const texts = [data.shop?.name, data.shop?.tagline, ...(data.products || []).flatMap((p) => [p.name, p.kicker, p.ghost, p.price, p.spec?.unit]),
  ...(data.slam?.words || []), data.grid?.title, data.outro?.line, ...(data.outro?.chips || []), data.outro?.contact?.label, data.outro?.contact?.sub].filter(Boolean);
const hits = [];
for (const r of theme.review?.risks || []) {
  const re = new RegExp(r.pattern, "iu");
  for (const t of texts) if (re.test(t)) hits.push(`"${t}": ${r.note}`);
}
for (const b of theme.review?.brandBlocklist || []) for (const t of texts) if (t.toLowerCase().includes(b.toLowerCase())) hits.push(`"${t}": platform brand "${b}" — only with permission`);

const products = (data.products || []).map((p, i) => row(`Sản phẩm ${i + 1}`,
  `${img(p.image)} <b>${esc(p.name)}</b> · ${esc(p.price)}<br><small>${esc(p.kicker)} · ghost: ${esc(p.ghost || p.name)}${p.spec?.value ? ` · spec: ${esc(p.spec.value)}${esc(p.spec.suffix || "")} ${esc(p.spec.unit)}` : ""} · ảnh: ${esc(p.imageKind)}</small>`));
const timing = slots
  ? `<ol>${slots.scenes.map((s) => `<li>${esc(s.label)} — ${s.start}s → ${(s.start + s.duration).toFixed(2)}s</li>`).join("")}</ol><p>Tổng ${slots.duration}s · hit ${slots.music.hit}s</p>`
  : `<p class="err">${esc(planError)}</p>`;
const checklist = (theme.review?.checklist || []).map((c) => `<li>☐ ${esc(c)}</li>`).join("");
const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Duyệt video sản phẩm — ${esc(data.shop?.name)}</title><style>
body{font:16px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 16px;color:#1d232b;background:#faf9f6}
h2{margin-top:28px;border-bottom:2px solid #1d232b;padding-bottom:4px}table{border-collapse:collapse;width:100%}
th{width:150px;text-align:left;vertical-align:top;padding:8px;color:#555}td{padding:8px;border-bottom:1px solid #ddd}
.sw{display:inline-block;width:18px;height:18px;border-radius:3px;vertical-align:-3px}.err{color:#b3261e}.warn{color:#8a5a00}small{color:#666}
@media (prefers-color-scheme:dark){body{background:#12161c;color:#e8e6e1}h2{border-color:#e8e6e1}td{border-color:#333}th{color:#aaa}small{color:#999}}
</style></head><body><h1>Duyệt video sản phẩm — ${esc(data.shop?.name)}</h1>
<p>Kiểm tra từng dòng: đúng tên, đúng giá, đúng số điện thoại. Giá và thông số chép nguyên văn từ trang bán hàng.</p>
${errors.length ? `<h2>Lỗi</h2><ul class="err">${errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>` : ""}
${warnings.length || hits.length ? `<h2>Lưu ý</h2><ul class="warn">${[...warnings, ...hits].map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}
<h2>Shop & phong cách</h2><table>${row("Shop", `${esc(data.shop?.name)} · ${esc(data.shop?.tagline)} ${img(data.shop?.logo, 120)}`)}${row("Style", esc(data.style))}${row("Màu nhấn", `<span class="sw" style="background:${esc(data.accent)}"></span> ${esc(data.accent)}`)}${row("Nhạc", `${esc(trackId)} — ${esc(library.tracks[trackId]?.mood)}`)}</table>
<h2>Sản phẩm</h2><table>${products.join("")}</table>
<h2>Slam, lưới, kết</h2><table>${row("Slam", esc((data.slam?.words || []).join(" · ")))}${row("Lưới", `${esc(data.grid?.title)} (nhấn: ${esc(data.grid?.highlight)})`)}${row("Kết", `${esc(data.outro?.line)} · ${esc((data.outro?.chips || []).join(", "))}`)}${row("Liên hệ", `${esc(data.outro?.contact?.label)}: <b>${esc(data.outro?.contact?.value)}</b> ${esc(data.outro?.contact?.sub)}`)}</table>
<h2>Thời lượng</h2>${timing}
${checklist ? `<h2>Chủ shop xác nhận</h2><ul style="list-style:none;padding:0">${checklist}</ul>` : ""}
</body></html>`;
writeFileSync(join(root, "data/product-review.html"), html);
console.log(`review: data/product-review.html (${errors.length} error(s), ${warnings.length + hits.length} note(s)${slots ? `, ${slots.duration}s` : ""})`);
if (errors.length) process.exitCode = 1;
