// cham-ke-hoach.mjs: node cham-ke-hoach.mjs <ke-hoach.json> <thư mục public đã dựng> <ra.json>
// Chạy đúng component, đúng lời, đúng fps của video đã dựng, đo khung chạm từng mục rồi tra BANG-GHEP.tsv ra danh sách mốc tiếng. Không dựng lại hình.
import { writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { docBangDuyet, mocTieng } from "./bang.mjs";
import { REMOTION, WS, docJson, moMay } from "./may-do.mjs";
import { phanTich, tuKhoa } from "./phan-tich.mjs";
const [kh, congKhai, ra] = process.argv.slice(2);
if (!ra) { console.error("dùng: node cham-ke-hoach.mjs <ke-hoach.json> <public> <ra.json>"); process.exit(2); }
const K = docJson(kh), B = docBangDuyet(join(dirname(fileURLToPath(import.meta.url)), "../BANG-GHEP.tsv"), join(WS, "assets/reusable/hieu-ung/premium/melissaorta/tieng/BANG-TIENG.tsv")), fps = K.fps;
const GOI = docJson(join(dirname(fileURLToPath(import.meta.url)), "goi.json")); // tên component → tên kiểu, lấy từ kho.json: kế hoạch có khi ghi kieu «x»
const ten = (c) => ((c.goi ?? "ChuMo") === "ChuKieu" ? `ck/${c.kieu}` : GOI[c.goi] ?? c.kieu);
// khung riêng: đèn bật theo prop; cảnh neon trả lại ở giữa lúc ô vuông ăn hình (tra + 16, nhịp 30 hình/giây)
const tinCua = (c) => c.props?.denLuc ?? (c.goi === "TheGioiNeon" ? c.bd + (((c.props?.tra ?? 32) + 16) * fps) / 30 : undefined);
const tra = (t) => B.get(t) ?? (t.startsWith("ck/") ? B.get("ck/*") : null);
const m = await moMay({ dauVao: join(REMOTION, "src/bat-tieng/TuDong.tsx"), congKhai: resolve(congKhai) });
const su = [], muc = [], hong = [];
for (const c of K.chu) {
  const t = ten(c), b = tra(t); if (b && !b.lop.length) continue; // «im» thì khỏi đo
  if (!b) { hong.push(`${c.bd} ${t}: chưa có trong bảng tiếng`); continue; }
  const thu = K.doan?.[c.doan ?? 0]?.thu ?? K.thu, tu = Math.max(0, c.bd - 2), den = Math.min(K.so_khung, c.kt + Math.ceil(24 * fps / 30) + 1);
  // như NoiClip: mục được vẽ theo khung của clip gốc; giờ từng từ trong props cũng là khung clip gốc. Đo ở hệ đó rồi trả về khung video.
  const D = K.doan?.[c.doan ?? 0], lui = D ? D.bd - D.tuKhung : 0, rieng = { ...c, bd: c.bd - lui, kt: c.kt - lui, ...(c.hien ? { hien: c.hien.map((v) => v - lui) } : {}) };
  const r = await m.chay({ thu, fps, so_khung: K.so_khung + Math.abs(lui), chu: [rieng] }, fps, K.so_khung + Math.abs(lui), tu - lui, den - lui), p = phanTich(r.ra, fps, tuKhoa(c.cau));
  if (r.loi.length || !p) { hong.push(`${c.bd} ${t}: ${r.loi.join("; ") || "không thấy chữ"}`); continue; }
  let s; try { s = mocTieng(b.lop, p, { goc: tu, bd: c.bd, fps, kieu: t, tin: tinCua(c) }).filter((x) => x.f < den); } catch (e) { hong.push(`${c.bd} ${e.message}`); continue; }
  su.push(...s); muc.push({ bd: c.bd, kieu: t, cau: c.cau, cham: tu + p.to.cham, nhanh: tu + p.to.nhanh, chu: p.to.chu, tieng: s.length });
}
await m.dong();
const them = (t, f, x = {}) => { const b = tra(t); if (b) su.push(...b.lop.map((l) => ({ f: f + l.them * fps / 30, x: 540, nhom: l.nhom, tep: l.tep, bac: l.bac, db: l.db, moc: "noi", kieu: t, ...x }))); else hong.push(`${f} ${t}: chưa có trong bảng tiếng`); };
for (const c of K.canh ?? []) them(`canh/${c.kieu}`, c.noi, { huong: c.huong });
for (const x of K.xen ?? []) them("may/xen", x.bd); // chỉ lúc cắt vào, lúc cắt ra để lời dẫn
for (const p of K.phong ?? []) if (!p.dai && p.tu === p.den && p.tu !== 1) them("may/phong", p.bd);
su.sort((a, b) => a.f - b.f);
writeFileSync(ra, JSON.stringify({ fps, so_khung: K.so_khung, chu: K.chu.map((c) => [c.bd, c.kt]), muc, su }, null, 1));
for (const x of muc) console.log(String(x.bd).padStart(5), x.kieu.padEnd(42), `«${x.chu}» nhanh ${x.nhanh} chạm ${x.cham} (+${x.cham - x.bd}) tiếng ${x.tieng}`);
console.log(`${su.length} mốc, bậc 1: ${su.filter((x) => x.bac === 1).length}`, "hỏng:", JSON.stringify(hong)); if (hong.length) process.exitCode = 1;
