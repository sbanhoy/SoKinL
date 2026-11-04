// Review gate: one page the person approves BEFORE the video is built — every on-screen text, event roles with
// their source (quoted from the site / inferred), the photo on each event, ecosystem focus, style, music and timing.
// Writes data/profile-review.html (open it in a browser). Usage: node scripts/review-profile.mjs [--music=<id>]
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { checkProfile, expandWallPhotos } from "./lib/check-profile.mjs";
import { computeSlots } from "./lib/profile-slots.mjs";
import { parseArgs, projectRoot, readJson } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const p = readJson(root, "data/profile.json");
expandWallPhotos(p, root);
const library = readJson(root, "assets/audio/music/library.json");
const trackId = args.value("music") || p.music || library.default;
const { errors, warnings } = checkProfile(p, root);
let slots = null, planError = "";
try { slots = computeSlots(p, library.tracks[trackId]); } catch (e) { planError = e.message; }

const esc = (s) => String(s ?? "—").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const img = (src, w = 200) => (src ? `<img src="../${esc(src)}" alt="" style="width:${w}px">` : "—");
const row = (k, v) => `<tr><th>${esc(k)}</th><td>${v}</td></tr>`;
const list = (a) => (a && a.length ? a.map(esc).join(" · ") : "—");
const person = p.person || {};
const sections = [
  ["Người & phong cách", [
    row("Tên", esc(person.name)), row("Dòng tên lớn", list(person.nameLines)), row("Vai trò", esc(person.role)),
    row("Dòng vai trò (outro)", esc(person.roleLine)), row("Chip", list(person.chips)), row("URL", esc(person.url)),
    row("Câu kết", esc(person.outroLine)), row("Chân dung / avatar", `${img(person.portrait)} ${img(person.avatar, 120)}`),
    row("Style", esc(p.style)), row("Màu nhấn", `<span class="sw" style="background:${esc(p.accent)}"></span> ${esc(p.accent)}`),
    row("Nhạc", `${esc(trackId)} — ${esc(library.tracks[trackId]?.mood)}`),
  ]],
  ["Mở đầu", [row("Câu dẫn", esc(p.open?.kicker)), row("Chữ lớn", esc(p.open?.word)), row("Công cụ", list(p.open?.tools)), row("Tagline", list(p.open?.tagline)), row("Phụ đề", esc(p.open?.subtitle))]],
  ["Hành trình", (p.journey?.stations || []).map((s) => row(s.year, `<b>${esc(s.title)}</b><br><small>${esc(s.detail)}</small>`))],
  ["Con số", (p.stats?.items || []).map((s) => row(`${Number(s.value).toLocaleString("en-US")}${s.suffix || ""}`, esc(s.label)))],
  ["Sự kiện", (p.events?.items || []).map((e) => row(e.name, `${img(e.photo, 240)}<br><span class="role ${e.roleSource === "quoted" ? "ok" : "ask"}">${esc((e.role || "").toUpperCase())} · ${e.roleSource === "quoted" ? "trích từ site" : "SUY LUẬN — cần xác nhận"}</span><br><small>${esc(e.meta)}</small>`))],
  ["Tường ảnh", [row("Số ảnh", String((p.wall?.photos || []).length)), row("Dòng chữ", `${esc(p.wall?.kicker)} / ${esc(p.wall?.line)}`), row("Ảnh mở cận", img(p.wall?.hero))]],
  ["Hệ sinh thái", [row("Tâm", `${esc(p.ecosystem?.hub)} — ${esc(p.ecosystem?.hubSub)}`), row("Node", list((p.ecosystem?.nodes || []).map((n) => (typeof n === "string" ? n : `${n.label}${n.tag ? ` ${n.tag}` : ""}`)))),
    row("Nhấn vào", `${esc((p.ecosystem?.nodes || [])[p.ecosystem?.focus?.node || 0]?.label || (p.ecosystem?.nodes || [])[p.ecosystem?.focus?.node || 0])} → ${esc(p.ecosystem?.focus?.value)}${esc(p.ecosystem?.focus?.suffix || "")} ${esc(p.ecosystem?.focus?.caption)}`)]],
  ["Triết lý", [row("Câu thì thầm", `${esc(p.philosophy?.whisper)}<br><small>${esc(p.philosophy?.whisperSub)}</small>`), ...(p.philosophy?.slams || []).map((s, i) => row(`Slam ${i + 1}`, list(s)))]],
];
const timing = slots
  ? `<ol>${slots.scenes.map((s) => `<li>${esc(s.label)} — ${s.start}s → ${(s.start + s.duration).toFixed(2)}s</li>`).join("")}</ol><p>Tổng ${slots.duration}s · hit ${slots.music.hit}s${slots.optional.length ? ` · tắt: ${slots.optional.join(", ")}` : ""}</p>`
  : `<p class="err">${esc(planError)}</p>`;
const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Duyệt hồ sơ — ${esc(person.name)}</title><style>
body{font:16px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 16px;color:#1d232b;background:#faf9f6}
h1{font-size:28px}h2{margin-top:32px;border-bottom:2px solid #1d232b;padding-bottom:4px}
table{border-collapse:collapse;width:100%}th{width:220px;text-align:left;vertical-align:top;padding:8px;color:#555}td{padding:8px;border-bottom:1px solid #ddd}
img{border-radius:4px;vertical-align:top}.sw{display:inline-block;width:18px;height:18px;border-radius:3px;vertical-align:-3px}
.role{font:600 13px monospace;padding:2px 6px;border-radius:3px}.ok{background:#dcefe3}.ask{background:#ffe3c2}
.err{color:#b3261e}.warn{color:#8a5a00}small{color:#666}
@media (prefers-color-scheme:dark){body{background:#12161c;color:#e8e6e1}h2{border-color:#e8e6e1}td{border-color:#333}th{color:#aaa}.ok{color:#12161c}.ask{color:#12161c}}
</style></head><body><h1>Duyệt hồ sơ video — ${esc(person.name)}</h1>
<p>Kiểm tra từng dòng: đúng người, đúng chữ, đúng vai trò. Vai trò <span class="role ask">SUY LUẬN</span> cần anh/chị xác nhận trước khi dựng.</p>
${errors.length ? `<h2>Lỗi</h2><ul class="err">${errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>` : ""}
${warnings.length ? `<h2>Lưu ý</h2><ul class="warn">${warnings.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}
<h2>Thời lượng</h2>${timing}
${sections.map(([h, rows]) => `<h2>${esc(h)}</h2><table>${rows.join("") || row("—", "cảnh này tắt")}</table>`).join("\n")}
</body></html>`;
writeFileSync(join(root, "data/profile-review.html"), html);
console.log(`review: data/profile-review.html (${errors.length} error(s), ${warnings.length} note(s)${slots ? `, ${slots.duration}s` : ""})`);
if (errors.length) process.exitCode = 1;
