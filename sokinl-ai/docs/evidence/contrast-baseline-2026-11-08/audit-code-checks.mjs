// Audit độc lập: 4 kiểu PASS giả trong phần đo chữ mới (task-4). Chỉ ĐỌC module, không sửa.
import {
  parseColor, resolveTextColor, isLargeText, contrastRatio, summarizeTextMeasurement, relativeLuminance100,
} from "../tools/kit-style-contrast.mjs";

const out = [];
const p = (...a) => out.push(a.map(String).join(" "));

p("== A. Giá trị không parse được: phải UNMEASURED, không PASS ==");
const colors = ["color(srgb 0.2 0.3 0.4)", "oklch(0.7 0.1 200)", "lab(50 40 30)", "hwb(120 10% 20%)", "rgb(10 20 30 / 0.5)", "not-a-color", "", "currentcolor"];
for (const c of colors) p(` parseColor(${JSON.stringify(c)}) ->`, JSON.stringify(parseColor(c)));
const mk = (over = {}) => ({ selector: "div.x", text: "X", tag: "div", color: "rgb(255,255,255)", fontSize: "16px", fontWeight: "400", opacity: 1, backgroundLayers: [{ color: "rgb(0,0,0)", image: "none", opacity: 1 }], behindLayers: [], canvas: { html: "rgb(255,255,255)", body: "rgb(255,255,255)" }, visible: true, ...over });
for (const [name, sample] of [
  ["fg=oklch (Chrome serialize lạ)", mk({ color: "oklch(0.7 0.1 200)" })],
  ["fg=not-a-color", mk({ color: "not-a-color" })],
  ["fontSize lạ (2rem)", mk({ fontSize: "2rem" })],
  ["bg layer gradient", mk({ backgroundLayers: [{ color: "rgba(0,0,0,0)", image: "linear-gradient(red, blue)", opacity: 1 }] })],
  ["bg sibling img", mk({ backgroundLayers: [], behindLayers: [{ color: "rgba(0,0,0,0)", image: "element:img", opacity: 1 }] })],
  ["bg clip text", mk({ backgroundClipText: true })],
]) {
  const r = resolveTextColor(sample);
  p(` ${name}: ok=${r.ok} ${r.ok ? "ratio=" + r.ratio.toFixed(2) : "reason=" + r.reason}`);
}

p("\n== B. Nền không xác định: có bị coi là trắng không ==");
const noLayers = mk({ backgroundLayers: [], behindLayers: [], canvas: { html: "rgba(0, 0, 0, 0)", body: "rgba(0, 0, 0, 0)" } });
const rB = resolveTextColor(noLayers);
p(` html/body transparent + KHÔNG có layer nào -> ok=${rB.ok} bg=${rB.ok ? `rgb(${rB.bg.r|0},${rB.bg.g|0},${rB.bg.b|0})` : rB.reason} (đáy canvas trắng: đúng chuẩn trình duyệt)`);
const alphaZero = mk({ backgroundLayers: [{ color: "rgba(0,0,0,0)", image: "none", opacity: 1 }], canvas: { html: "rgb(255,255,255)", body: "rgb(255,255,255)" } });
const rA0 = resolveTextColor(alphaZero);
p(` layer alpha 0 -> ok=${rA0.ok} ${rA0.ok ? `bg=rgb(${rA0.bg.r|0},${rA0.bg.g|0},${rA0.bg.b|0})` : rA0.reason} (alpha 0 bị bỏ, rơi xuống canvas: đúng)`);

p("\n== C. Ngưỡng chữ lớn 24px / 18.66px+700 ==");
for (const [px, w] of [[24, 400], [23.9, 700], [18.66, 700], [18.66, 600], [18, 700], [20, 700]]) {
  p(` ${px}px/${w} -> large=${isLargeText(px, w)}`);
}

p("\n== D. Mẫu số: bỏ qua im lặng ==");
const samples = [
  mk({ selector: "div.a", text: "A", visible: false }),
  mk({ selector: "div.b", text: "B", color: "rgba(0,0,0,0)" }),
];
const sum = summarizeTextMeasurement(samples);
p(` 2 mẫu (1 ẩn, 1 chữ trong suốt): samples=${sum.samples} measured=${sum.measured} skipped=${sum.skipped} unmeasured=${sum.unmeasured.length} violations=${sum.violations.length}`);

p("\n== E. Math: parse fg/bg của 39 vi phạm trong báo cáo, tự tính lại ratio ==");
import fs from "node:fs";
const rep = JSON.parse(fs.readFileSync(new URL("../sokinl-ai/docs/KIT-STYLE-CONTRAST.json", import.meta.url), "utf8"));
let bad = 0, n = 0;
for (const k of rep.kits) for (const v of (k.text?.styled?.violations || [])) {
  n += 1;
  const fg = parseColor(v.fg), bg = parseColor(v.bg);
  if (!fg || !bg) { bad += 1; p(` KHÔNG PARSE: ${k.kit} ${v.selector} fg=${v.fg} bg=${v.bg}`); continue; }
  const mine = Math.round(contrastRatio(fg, bg) * 100) / 100;
  if (Math.abs(mine - v.ratio) > 0.02) { bad += 1; p(` LỆCH: ${k.kit}/${k.styleId} ${v.selector} report=${v.ratio} tự tính=${mine}`); }
  if (v.fontPx >= 24 && v.threshold !== 3) { bad += 1; p(` NGƯỠNG SAI: ${k.kit} ${v.selector} fontPx=${v.fontPx} threshold=${v.threshold}`); }
}
p(` vi phạm kiểm: ${n}, lệch/sai: ${bad}`);

p("\n== F. Vi phạm đang ở mức chữ lớn 18.66-24px: threshold 3 hay 4.5 ==");
const bySize = {};
for (const k of rep.kits) for (const v of (k.text?.styled?.violations || [])) {
  const key = `${v.fontPx >= 24 ? ">=24" : "18.66-24"}:thr${v.threshold}`;
  bySize[key] = (bySize[key] || 0) + 1;
}
p(" " + JSON.stringify(bySize));

p("\n== G. Kết luận cơ học ==");
p(` parseColor reject: ${["oklch(0.7 0.1 200)", "lab(50 40 30)", "hwb(120 10% 20%)"].filter((c) => parseColor(c) === null).length}/3 dạng phi-sRGB (an toàn: => UNMEASURED)`);

console.log(out.join("\n"));
process.exit(0);
