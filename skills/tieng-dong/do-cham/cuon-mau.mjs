// cuon-mau.mjs: node cuon-mau.mjs <từ> <đến> <ra.json>: mốc tiếng cho cuộn so sánh 89 kiểu (30 hình/giây), lấy từ cham.json và BANG-GHEP.tsv.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { docBangDuyet, mocTieng } from "./bang.mjs";
import { REMOTION, WS, docJson } from "./may-do.mjs";
const T = join(dirname(fileURLToPath(import.meta.url)), ".."), [tu, den, ra] = process.argv.slice(2), B = docBangDuyet(join(T, "BANG-GHEP.tsv"), join(WS, "assets/reusable/hieu-ung/premium/melissaorta/tieng/BANG-TIENG.tsv")), C = docJson(join(T, "cham.json"));
// khung bắt đầu của component trong cảnh mẫu: mặc định 8; khác đi thì theo `som` hoặc bd ghi trong tệp cảnh
const BD = { 1: 7, "7a": 7, 8: 18, 27: 6, 38: 6, 40: 5, 43: 4, 53: 5, 87: 12 };
// khung riêng: 37 đèn bật (denLuc = bd + 46) · 53 giữa lúc ô vuông trả cảnh lại (thấy trên hình 52-66)
const TIN = { 37: 54, 53: 58, 62: 38 }; // 62: khung cắt cảnh
const su = [], canh = []; let t = 0;
for (const d of docJson(join(REMOTION, "src/melissaorta/so-sanh.data.json")).filter((d) => parseInt(d.so) >= +tu && parseInt(d.so) <= +den)) {
  const c = C[d.so]; if (c?.ten !== d.ten || c.dai !== d.dai) throw new Error(`cham.json cũ hơn cuộn mẫu ở cảnh ${d.so}: chạy lại kho-cham.mjs`);
  const s = mocTieng(B.get(d.ten).lop, c, { goc: 0, bd: BD[d.so] ?? 8, fps: 30, kieu: d.ten, tin: TIN[d.so] }).map((x) => ({ ...x, f: x.f + t, den: t + d.dai, so: d.so }));
  su.push(...s); canh.push({ so: d.so, ten: d.ten, bd: t, dai: d.dai, nhe: s.filter((x) => x.bac === 1).map((x) => [x.f, x.tep ?? x.nhom, x.moc]) }); t += d.dai;
}
writeFileSync(ra, JSON.stringify({ fps: 30, so_khung: t, cuon_mau: true, canh, su: su.sort((a, b) => a.f - b.f) }, null, 1));
console.log(`${tu}-${den}: ${canh.length} cảnh, ${t} khung, ${su.filter((x) => x.bac === 1).length} tiếng nhẹ; im: ${canh.filter((c) => !c.nhe.length).map((c) => c.so).join(", ")}`);
