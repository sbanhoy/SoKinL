// kho-cham.mjs: đo khung hiện, khung chạm của đủ 89 kiểu Melissa bằng cách chạy component thật trên cảnh mẫu (so-sanh.data.json). Ra: ../cham.json (30 hình/giây).
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { REMOTION, WS, docJson, moMay } from "./may-do.mjs";
import { phanTich } from "./phan-tich.mjs";
const D = docJson(join(REMOTION, "src/melissaorta/so-sanh.data.json"));
const laNhan = (m) => m[3] > 935 && m[3] < 985 && (m[5] === 39 || m[5] === 31); // dòng số thứ tự của cuộn so sánh
const m = await moMay({ dauVao: join(REMOTION, "src/melissaorta/so-sanh.tsx"), congKhai: join(REMOTION, "public") });
const ra = {}, hong = [], KHOA = { 24: ["xinh ghê"] }; // cảnh có nhiều câu: chỉ rõ chữ chốt
for (const d of D) {
  const r = await m.chay({ cac: [d.so] }, 30, d.dai, 0, d.dai), p = phanTich(r.ra.map((k) => k.filter((x) => !laNhan(x))), 30, KHOA[d.so]);
  if (r.loi.length || !p) hong.push([d.so, d.ten, r.loi]);
  ra[d.so] = { ten: d.ten, dai: d.dai, kt: d.kt, ...(p ?? {}) };
}
await m.dong();
writeFileSync(join(WS, "skills/tieng-dong/cham.json"), JSON.stringify(ra));
for (const [s, x] of Object.entries(ra)) console.log(s.padEnd(4), (x.ten ?? "").slice(0, 38).padEnd(39), x.to ? `«${x.to.chu.slice(0, 14)}» ${x.to.kieu} ${x.to.quang}px hiện ${x.to.hien} chạm ${x.to.cham} | nhịp ${x.nhip.map((n) => n.f + (n.to ? "*" : "")).join(",").slice(0, 60)} | chớp ${x.chop.slice(0, 6).join(",")} | ra ${x.ra.bd}-${x.ra.kt} | ${x.mau.length} mẩu` : "KHÔNG CÓ CHỮ");
console.log("hỏng:", JSON.stringify(hong));
