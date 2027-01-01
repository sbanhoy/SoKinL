// doi-font.tsx: kiểu 25 «in-place-font-swap» (gốc 062 «House / after house / after house»), đo lại từng khung 01/01/2027.
// Ba cụm thay nhau tại cùng chỗ: Inter rất đậm, Inter đậm vừa, Castoro nghiêng. Mỗi cụm trượt từ trái vào, đưa nhẹ, rồi trượt ra phải.
// Mỗi cụm sống đúng 28,5 khung (5 vào, đứng đọc, 5 ra, 2 trống); muốn đứng lâu hơn thì co giãn đồng hồ bên ngoài (Ao), không kéo ở đây.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type HopChu, VeLop } from "./ChuMo";
import { type TrangThai, VAO } from "./dong";
import { type Bong, type Mieng } from "./xep";
import { beNgang } from "./khoa";
import { type TenVai, VAI, type Vai, doChu } from "./phong";
import DUONG from "./doi-font.json";

const VAI_DOI = {
  doiDam: { ho: "MoInter", net: 842, gian: -0.0329, ep: 0.972 },
  doiVua: { ho: "MoInter", net: 655, gian: -0.072, gianTu: 0.06, ep: 1.017 },
  doiXien: { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.0865, gianTu: 0.056, ep: 1.014 },
} as const satisfies Record<string, Vai>;
Object.assign(VAI, VAI_DOI);
/** cỡ chữ, lệch ngang so với giữa và chân chữ từng cụm, px ở khung 1080 */
const CUM = [
  { vai: "doiDam", co: 176.1, dx: 0, chan: 0 },
  { vai: "doiVua", co: 137.1, dx: 14, chan: -4.1 },
  { vai: "doiXien", co: 142.9, dx: 9, chan: -24.5 },
].map((c) => ({ ...c, vai: c.vai as unknown as TenVai }));
/** Số khung một cụm chiếm chỗ. */
export const KHUNG_CUM = 28.5;
/** Khung cuối còn đứng yên, ngay trước lúc bắt đầu trượt ra. */
const DUNG_YEN = 20;
type Duong = { x: number[]; y: number[]; nhoe: number[]; ro: number[] };
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const j = Math.min(b.length - 1, i + 1);
  return b[i] + (b[j] - b[i]) * Math.min(1, Math.max(0, k - i));
};

export type DoiFontProps = {
  /** các cụm nối nhau bằng «|», mỗi cụm một kiểu chữ (2-4 cụm) */
  cau: string;
  hop: HopChu;
  bd: number;
  /** khung tắt hẳn; cụm cuối đứng tới lúc đó rồi cắt, như gốc */
  kt?: number;
  mau?: string;
  bong?: Bong | null;
  /** bám máy: mỗi khung trả x, y lệch so với chỗ đặt */
  bam?: (khung: number) => { x?: number; y?: number };
};

const tach = (cau: string) => {
  const cac = cau.split("|").map((s) => s.trim()).filter(Boolean);
  if (cac.length < 2) throw new Error("DoiFont: cần ít nhất 2 cụm, ngăn bằng «|»; ví dụ cau=\"Nhà đẹp|nhà đẹp|nhà đẹp\"");
  if (cac.length > 4) throw new Error(`DoiFont: ${cac.length} cụm, tối đa 4; bớt cụm hoặc gọi hai lần`);
  return cac;
};
const doCum = (s: string, j: number) => {
  const st = CUM[j % CUM.length];
  const d = doChu(s, st.vai, st.co);
  const { trai, phai } = beNgang(d.cot);
  const lon = (b: ArrayLike<number>) => Math.max(...Array.from(b).filter((x) => Number.isFinite(x)));
  return { s, st, trai, rong: phai - trai, dinh: lon(d.cot.tren) - st.chan, day: lon(d.cot.duoi) + st.chan };
};
/** Khổ chữ ở cỡ gốc: bề ngang cụm rộng nhất, cao từ đỉnh tới đáy so với chân cụm đầu. */
export const khoDoiFont = (cau: string) => {
  const o = tach(cau).map(doCum);
  return { rong: Math.max(...o.map((x) => x.rong + 2 * x.st.dx)), dinh: Math.max(...o.map((x) => x.dinh)), day: Math.max(...o.map((x) => x.day)) };
};

export const DoiFont: React.FC<DoiFontProps> = ({ cau, hop, bd, kt, mau = "#FBFBFA", bong = [1, 4, 4.5, 0.33], bam }) => {
  const khung = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = ((khung - bd) * 30) / fps;
  const cac = tach(cau);
  if (k < 0 || (kt !== undefined && khung >= kt)) return null;
  const i = Math.min(cac.length - 1, Math.floor((k + 0.5) / KHUNG_CUM));
  const t = k - Math.floor(i * KHUNG_CUM);
  const cuoi = i === cac.length - 1;
  const kho = khoDoiFont(cau);
  const tiLe = Math.min(hop.rong / kho.rong, hop.cao / (kho.dinh + kho.day));
  if (!(tiLe > 0)) throw new Error(`DoiFont: hộp rong ${hop.rong} cao ${hop.cao} quá nhỏ cho chữ`);
  const c = doCum(cac[i], i);
  const rong = c.rong * tiLe;
  const x = hop.x + (hop.can === "giua" ? (hop.rong - rong) / 2 : hop.can === "phai" ? hop.rong - rong : 0) + (c.st.dx - c.trai) * tiLe;
  const y = hop.y + hop.cao / 2 + ((kho.dinh - kho.day) / 2 + c.st.chan) * tiLe;
  const xien = i % CUM.length === 2;
  const d = (DUONG as Duong[])[xien && !cuoi ? 1 : i % CUM.length]; // gốc cắt cảnh giữa cụm nghiêng nên không có đường ra; còn cụm sau thì mượn đường cụm hai
  if (!cuoi && t > d.x.length - 0.5) return null; // hai khung trống trước cụm sau
  const nay = cuoi && !xien ? Math.min(t, DUNG_YEN) : t; // cụm cuối không trượt ra, đứng tới lúc cắt
  const neo = bam?.(khung) ?? {};
  const s: TrangThai = { x: tra(d.x, nay) * tiLe + (neo.x ?? 0), y: tra(d.y, nay) * tiLe + (neo.y ?? 0), nhoeX: tra(d.nhoe, nay) * tiLe, nhoeY: 0, duc: tra(d.ro, nay), tiLe: 1, xoay: 0, lat: 1, co: 1 };
  const m: Mieng = { s: c.s, vai: c.st.vai, co: c.st.co * tiLe, ton: { mau }, x: 0, y: 0, vao: VAO.hien, hang: 0, soTu: 1, bong, lop: 1 };
  return <VeLop m={m} s={s} bong={bong} lop="ca" x={x} y={y} cuonY={0} duc={1} tam={[0, 0]} />;
};
