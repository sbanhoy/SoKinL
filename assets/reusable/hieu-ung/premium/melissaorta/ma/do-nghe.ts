// do-nghe.ts: mảnh ghép dùng chung cho các bảng kiểu (kieu.ts, kieu-*.ts).
import { type Vao, VAO } from "./dong";
import { type Cum, type Loai, tuTrong } from "./khoa";
import { doChu } from "./phong";
import { type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, doi, gop, ngang } from "./xep";

export const VANG_CHANH = "#FBFEB8";
export const DAO = { dao: "#ffffff" };
export const loi = (d: Cum[]) => d.map((c) => c.s).join(" ");
export const co_ = (d: Cum[], l: Loai) => d.some((c) => c.loai === l);
/** Dòng trộn nhiều giọng: mỗi cụm vẽ theo giọng của nó rồi xếp ngang. */
export const tron = (d: Cum[], ve: (c: Cum) => Nhom, khe: number) => ngang(d.map(ve), khe);

/** Từ chốt nở cho rộng bằng dòng rộng nhất phía trên, trong [coMin, coMax]: từ ngắn như «3 tỷ» mới to hẳn lên. */
export const noRong = (tao: (co: number) => Nhom, rongTren: number, coMin: number, coMax: number) => {
  const co = Math.min(coMax, Math.max(coMin, (coMin * rongTren) / beNgangNhom(tao(coMin))));
  return { n: tao(co), co };
};
const SO_TIEN = /^([(“"]?[\d.,]*\d)\s*(t[ỷỉ]|triệu|nghìn|ngàn|%|m²)([.,!?;:…)”"]*)$/i;
/** Từ chốt đảo màu. Số tiền: số to, đơn vị có dấu cỡ 0,71 cùng chân (QUY-TAC-CHU.md mục 11). */
export const chotDao = (s: string) => (co: number): Nhom => {
  const them: Partial<Mieng> = { ton: DAO, chop: true, lop: 9 };
  const so = SO_TIEN.exec(s);
  if (!so) return chu(s, "popDam7", co, VAO.gat, them);
  return ngang([chu(so[1], "popDam7", co, VAO.gat, them), chu(so[2] + so[3], "popDam7", co * 0.71, VAO.gat, { ...them, theoTruoc: true, soTu: /\s/.test(s) ? 1 : 0 })], 0.07 * co);
};

/** Font viết tay không chịu được chữ HOA liền nhau: «THUẾ ĐẤT» thành «Thuế đất». */
export const chuTay = (s: string) => ((s.match(/\p{L}/gu)?.length ?? 0) > 1 && s === s.toLocaleUpperCase("vi") ? s[0] + s.slice(1).toLocaleLowerCase("vi") : s);

/** Cột từ nhỏ xếp chồng cạnh từ to. Chân lệch 10 px so với từ to: bên phải thấp hơn, bên trái cao hơn. */
export const cotNho = (s: string, co: number, benPhai: boolean): Nhom => {
  const t = tuTrong(s);
  const dong = t.length <= 3 ? t : [t.slice(0, Math.ceil(t.length / 2)).join(" "), t.slice(Math.ceil(t.length / 2)).join(" ")];
  const cac = dong.map((x) => chu(x, "popDam", co, VAO.gach, benPhai ? { xoay: 0.5 } : {}));
  const rong = Math.max(...cac.map(beNgangNhom));
  const khoi = doc(cac.map((n, i): HangXep => ({ n, khe: 0.07 * co, buoc: 0.74 * co, lui: benPhai ? i * 0.3 * co : rong - beNgangNhom(n) })), false);
  return doi(khoi, 0, (benPhai ? 10 : -10) - Math.max(...khoi.mieng.map((m) => m.y)));
};

/** Hai hàng liền nhau đều có cột từ nhỏ cùng phía thì phải hở hơn, kẻo mắt đọc dọc cột. */
export const cungPhia = (a: Cum[] | undefined, b: Cum[]) => {
  const phia = (d: Cum[]) => { const i = d.findIndex((c) => c.loai === "khoa"); return i < 0 ? [false, false] : [i > 0, i < d.length - 1]; };
  return a !== undefined && phia(a).some((x, j) => x && phia(b)[j]);
};

const kyTu = new Intl.Segmenter("vi", { granularity: "grapheme" });
/** Tách dòng thành từng ký tự, giữ đúng kerning: chỗ ký tự j = bề rộng tới hết j trừ bề rộng của riêng j. */
export const tachKyTu = (s: string, vai: Mieng["vai"], co: number, vao: Vao, them: Partial<Mieng>): Nhom => {
  const cum = [...kyTu.segment(s)].map((x) => x.segment);
  return gop(cum.flatMap((c, j) => (/^\s$/.test(c) ? [] : [doi(chu(c, vai, co, vao, { ...them, soTu: j === 0 || /^\s$/.test(cum[j - 1]) ? 1 : 0 }), doChu(cum.slice(0, j + 1).join(""), vai, co).rong - doChu(c, vai, co).rong, 0)])));
};
