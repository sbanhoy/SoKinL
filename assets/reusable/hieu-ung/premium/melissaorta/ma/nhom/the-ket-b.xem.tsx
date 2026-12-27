import { LoiDuoi } from "./bo-tro";
import React from "react";
import { useCurrentFrame } from "remotion";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import type { Diem } from "../mat";
import { GhimKinh, KIEU, LogoNeon, LogoVoNha, LogoVoTroi } from "./the-ket-b";

const day: React.CSSProperties = { position: "absolute", inset: 0 };
/** Biểu tượng trung tính tự vẽ để thử: năm cánh lá xoè. Không phải nhãn hiệu nào. */
const LA = "M231 213C176 160 176 60 231 -4C286 60 286 160 231 213Z";
const HINH = <>{[-68, -36, 0, 36, 68].map((g) => <path key={g} d={LA} transform={`rotate(${g} 231 213) translate(${231 * (1 - 0.62)} 0) scale(0.62 1)`} />)}</>;
const mai = (mau: string) => <path d="M231 205V70M231 150L262 112M231 170L200 132" stroke={mau} strokeWidth={7} strokeLinecap="round" fill="none" />;
const TEN = { hinh: HINH, ten: "Nhà An Cư", hang: "Vườn Xanh", hangPhu: "tư vấn nhà ở" };
const DICH: Diem = [310, 1120];
/** máy lùi từ khung 30 tới 48: cảnh và bảng cùng co còn 0,62 quanh chấm */
const co = (k: number) => { const u = Math.min(1, Math.max(0, (k - 40) / 14)); return 1 - 0.38 * u * u * (3 - 2 * u); };
const LIA_NEN = (k: number) => 260 * Math.exp(-Math.max(0, k) / 6);
const Lui: React.FC<{ m: { bd: number; kt: number }; nen: React.ReactNode }> = ({ m, nen }) => { const k = useCurrentFrame() - m.bd; return <><div style={{ ...day, transformOrigin: `${DICH[0]}px ${DICH[1]}px`, transform: `translateX(${LIA_NEN(k) * 0.4}px) scale(${1.75 * co(k)})` }}>{nen}</div><GhimKinh {...m} kt={m.kt - 3} chu="Chợ gần nhà" dich={DICH} tiLe={co} /><LoiDuoi y={1332} co={76} cau={[{ x: 110, tu: [["anh chị", 25], ["chỉ mất", 31], ["vài phút", 37]], den: 47 }, { x: 215, tu: [["là ra", 47], ["tới chợ", 57]], den: 200 }]} /></>; };
const phong = (nen: React.ReactNode, goc: string, s: number) => <div style={{ ...day, transformOrigin: goc, transform: `scale(${s})` }}>{nen}</div>;
const CANH: CanhThu[] = [
  { ten: "map-pin-glass-callout", nen: "t-pho", ve: () => null, veCa: (m, nen) => <Lui m={m} nen={nen} /> },
  { ten: "gold-shard-logo-reveal", nen: "t-troi", ve: () => null, veCa: (m, nen) => <>{phong(nen, "0 0", 1.8)}<LogoVoTroi {...TEN} hinhDe={mai("#2A2008")} bd={m.bd} voTu={18} /></> },
  { ten: "neon-logo-endcard", nen: "b2-alone", ve: (m) => <LogoNeon {...TEN} hinhDe={mai("#FFFDF2")} bd={m.bd + 4} kt={m.kt - 3} /> },
  { ten: "shard-assemble-logo", nen: "t-san", ve: () => null, veCa: (m, nen) => <>{phong(nen, "0 100%", 2)}<LogoVoNha {...TEN} hinhDe={mai("#2E2A12")} bd={m.bd} voTu={16} /></> },
];
registerRootThu(gocThu("the-ket-b", CANH, Object.keys(KIEU)));
