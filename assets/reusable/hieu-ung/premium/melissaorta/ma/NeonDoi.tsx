// NeonDoi.tsx: kiểu «neon-sign-flicker» (mốc 029, khớp 87). Biển đèn một từ khổng lồ sau lưng người, bật tắt cứng theo khung, đổi từ thì đổi màu.
//   <NeonDoi tu={[{ s: "Dừng", mau: "do" }, { s: "Đúng", mau: "xanh" }]} hop={...} bd={8} moc={[0, 26]} kt={70} />
// Đặt SAU người, nền nên tối. Chọn hai từ cùng chữ đầu thì mẹo đổi đuôi rõ nhất. Có nháy nên không dùng cho video minimal.
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type HopChu, VeLop } from "./ChuMo";
import { doChu, useFontSan } from "./phong";
import type { Mieng, Neon } from "./xep";
import { VAO } from "./dong";

export const MAU_NEON = {
  do: { day: "#F1586C", sang: "#F78F9B", quang: "#A6212F" }, vang: { day: "#FAFF96", sang: "#FCFFAB", quang: "#9CB929" },
  xanh: { day: "#5CFF57", sang: "#ADFF95", quang: "#2BC225" }, hong: { day: "#FF8BE0", sang: "#FFD9F6", quang: "#D911BE" }, lam: { day: "#7FD6FF", sang: "#D3F2FF", quang: "#1787D6" },
} as const satisfies Record<string, Neon>;
export type NeonDoiProps = { tu: Array<{ s: string; mau: keyof typeof MAU_NEON }>; hop: HopChu; bd: number; /** khung bắt đầu của từng từ, tính từ bd */ moc: number[]; kt?: number };

/** Màu ở khung n kể từ lúc từ i bật (30 hình/giây); null = đang tắt. Từ đầu: sáng 2, tắt 1, sáng. Từ sau: vàng 1, tắt 1, vàng 1, màu đích. */
export const nhipNeon = (i: number, n: number): "dich" | "vang" | null => {
  if (i === 0) return n === 2 ? null : "dich";
  return n === 1 ? null : n < 3 ? "vang" : "dich";
};
export const NeonDoi: React.FC<NeonDoiProps> = ({ tu, hop, bd, moc, kt }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const san = useFontSan();
  if (moc.length !== tu.length) throw new Error(`NeonDoi: ${tu.length} từ mà moc có ${moc.length} mốc`);
  const { rong, cao } = hop;
  const khoa = tu.map((t) => t.s).join("|");
  const co = useMemo(() => {
    if (!san) return 0;
    const d = khoa.split("|").map((s) => doChu(s.normalize("NFC"), "neon", 100));
    const ngang = Math.max(...d.map((x) => x.cot.tren.length));
    const tren = Math.max(...d.map((x) => Math.max(...x.cot.tren))); const duoi = Math.max(...d.map((x) => Math.max(...x.cot.duoi)));
    return 100 * Math.min(rong / ngang, cao / (tren + duoi));
  }, [san, khoa, rong, cao]);
  const i = moc.reduce((a, x, j) => (f - bd >= x ? j : a), -1);
  if (!co || i < 0 || (kt !== undefined && f >= kt)) return null;
  const s = tu[i].s.normalize("NFC");
  const n = Math.floor(((f - bd - moc[i]) * 30) / fps + 1e-6);
  const mau = nhipNeon(i, n);
  if (!mau) return null;
  const tren = Math.max(...tu.map((t) => Math.max(...doChu(t.s.normalize("NFC"), "neon", co).cot.tren)));
  const m: Mieng = { s, vai: "neon", co, ton: mau === "vang" ? MAU_NEON.vang : MAU_NEON[tu[i].mau], x: 0, y: 0, hang: 0, soTu: 1, vao: VAO.hien };
  const nhoe = i === 0 && n < 2 ? 3 : 0;
  const d = doChu(s, "neon", co).cot;
  const lech = hop.can === "giua" ? (rong - d.tren.length) / 2 : hop.can === "phai" ? rong - d.tren.length : 0;
  return <VeLop m={m} s={{ x: 0, y: 0, nhoeX: nhoe, nhoeY: nhoe, duc: 1, tiLe: 1, xoay: 0, lat: 1, co: 1 }} bong={null} lop="ca" x={hop.x + lech - d.x0} y={hop.y + tren} cuonY={0} duc={1} tam={[0, 0]} />;
};
