// Đo chữ mẫu bị rò (chỉ ĐỌC): với mỗi kit K1, đếm chuỗi hiển thị trong storyboard mẫu mà viral-kits-engine
// KHÔNG ghi đè (ngoài title/kicker/caption/points/badge + meta đã xử lý). Chạy trong WS: node sample-leak.mjs
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
const KITS = ["travel-spot", "hiring", "learning-path", "myth-busting", "product-launch", "english-listening", "system-decode", "whiteboard-draw", "math-formula", "niche-explainer", "science-paper", "cinematic-explain", "paper-collage", "woodcut-film", "animated-lecture", "mascot-3d", "news-reel", "documentary"];
const HANDLED = new Set(["title", "kicker", "caption", "badge", "id", "type", "scene", "layout", "style", "variant", "transition", "src", "image", "img", "icon", "color", "tone", "mood", "anim", "font", "bg", "align"]);
const isDisplay = (s) => typeof s === "string" && /\p{L}{2,}/u.test(s) && !/^[a-z0-9_-]+$/.test(s) && !/\.(png|jpe?g|svg|webp|mp4|mp3)$/i.test(s) && s.length < 200;
let total = 0;
for (const k of KITS) {
  const p = path.join("kits", `kit-${k}`, "data", "storyboard.json");
  if (!existsSync(p)) { console.log(k.padEnd(18), "không có storyboard.json"); continue; }
  const sb = JSON.parse(readFileSync(p, "utf8"));
  const scenes = Array.isArray(sb.scenes) ? sb.scenes : [];
  const leaks = [];
  const walk = (v, keyPath, top) => {
    if (Array.isArray(v)) { if (keyPath.endsWith(".points") && top) return; v.forEach((x, i) => walk(x, `${keyPath}[${i}]`, false)); return; }
    if (v && typeof v === "object") { for (const [kk, vv] of Object.entries(v)) { if (top && HANDLED.has(kk)) continue; walk(vv, keyPath ? `${keyPath}.${kk}` : kk, false); } return; }
    if (isDisplay(v)) leaks.push(`${keyPath}=${String(v).slice(0, 28)}`);
  };
  scenes.forEach((s, i) => walk(s, `s${i}`, true));
  total += leaks.length;
  console.log(k.padEnd(18), `${scenes.length} cảnh`, `${String(leaks.length).padStart(3)} chuỗi rò`, "|", leaks.slice(0, 4).join(" ; "));
}
console.log("TỔNG", total);
