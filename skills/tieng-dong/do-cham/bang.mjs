// bang.mjs: đọc BANG-GHEP.tsv, và từ số đo của một hiệu ứng (phan-tich.mjs) ra danh sách mốc tiếng (khung video). Hàm thuần.
import { readFileSync } from "node:fs";
export const NHOM = ["luot", "quat", "cham-mem", "cham-nang", "bat", "go", "dem", "dien", "cong-tac", "sang", "don", "kinh", "giay", "but"];
const LOP = /^([a-z-]+?)(-\d)?@(nhanh|cham|dau|nhip|chop|ra|bd|noi|keo|mo|hien|tin)(\+\d+)?:([12])(:-?\d+)?$/;
export const docBang = (tep) => new Map(readFileSync(tep, "utf8").split("\n").filter((d) => d && !d.startsWith("#")).map((d) => {
  const [so, kieu, lop, vi] = d.split("\t");
  if (!vi) throw new Error(`BANG-GHEP: dòng thiếu cột: ${d}`);
  return [kieu, { so, vi, lop: lop === "im" ? [] : lop.split(" ").map((x) => {
    const m = LOP.exec(x); if (!m || !NHOM.includes(m[1])) throw new Error(`BANG-GHEP «${kieu}»: không hiểu «${x}»`);
    return { nhom: m[1], tep: m[2] ? m[1] + m[2] : null, moc: m[3], them: +(m[4] ?? 0), bac: +m[5], db: +(m[6]?.slice(1) ?? 0) };
  }) }];
}));
/** p: kết quả phanTich (khung tính từ khung `goc` của video); bd: khung bắt đầu của mục */
export const mocTieng = (lop, p, { goc = 0, bd = goc, fps, kieu, tin }) => lop.flatMap((l) => {
  const r = fps / 30, x = (f) => goc + f, w = (dt) => ({ x: mep?.x ?? 540, ...dt });
  const mep = p.mau.find((m) => m.chu === p.to.chu && m.hien === p.to.hien);
  const khung = { nhanh: () => [x(p.to.nhanh)], cham: () => [x(p.to.cham)], dau: () => [x(p.nhip[0].f)], nhip: () => p.nhip.filter((n) => !n.to).map((n) => x(n.f)), ra: () => [x(p.ra.kt)], bd: () => [bd], mo: () => [x(p.hien)], hien: () => [x(p.to.hien)], tin: () => { if (tin == null) throw new Error(`${kieu}: cần khung riêng «tin» (đèn bật, cảnh trả lại)`); return [tin]; },
    chop: () => p.chop.filter((f, i) => !i || f - p.chop[i - 1] > 6 * r).map(x),
    keo: () => { const a = x(p.hien), b = x(p.to.hien), n = Math.max(3, Math.round((b - a) / (2.4 * r))); return Array.from({ length: n }, (_, i) => a + (b - a) * (1 - (1 - i / n) ** 1.6)); } }[l.moc]();
  return khung.map((f) => w({ f: f + l.them * r, nhom: l.nhom, tep: l.tep, bac: l.bac, db: l.db, moc: l.moc, kieu }));
});
