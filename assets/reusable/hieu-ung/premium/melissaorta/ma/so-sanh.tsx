// so-sanh.tsx: cuộn so sánh theo số chuẩn 1-89 (THU-TU.tsv): nửa trên là clip gốc, nửa dưới là bản nhái, chạy cùng nhịp. Chỉ xem nội bộ, không đăng.
//   Số liệu so-sanh.data.json và clip gốc do work/2026-12-24-chu-melissaorta/ma-89/so-sanh/lap.py sinh ra. Composition: so-sanh, props { tu, den } hoặc { cac: ["11", "52"] }.
import "./gom-nhom";
import "./nhom/khoi-tram.xem";
import "./nhom/dao-mau.xem";
import "./nhom/vat-dong.xem";
import "./nhom/khoa-dong-a.xem";
import "./nhom/khoa-dong-b.xem";
import "./nhom/khoi-dau-a.xem";
import "./nhom/khoi-dau-b.xem";
import "./nhom/neon-ruot-a.xem";
import "./nhom/neon-ruot-b.xem";
import "./nhom/kien-truc-a.xem";
import "./nhom/kien-truc-b.xem";
import "./nhom/the-ket-a.xem";
import "./nhom/the-ket-b.xem";
import "./nhom/dong-rieng-a.xem";
import "./nhom/dong-rieng-b.xem";
import React from "react";
import { AbsoluteFill, Composition, OffthreadVideo, Sequence, registerRoot, staticFile } from "remotion";
import { KHO_CANH, MotCanh } from "./khung-thu";
import { CANH, CanhMau } from "./Mau";
import { CANH_THEM, CanhMauThem } from "./MauThem";
import DATA from "./so-sanh.data.json";

type Dong = { /** số chuẩn, biến thể thêm chữ */ so: string; ten: string; /** số cảnh cũ 1-98, chỉ để tra mã */ cu: number; /** khung chữ bắt đầu ra */ kt: number; dai: number; /** cửa sổ cắt bản nhái: góc trái trên và bề ngang */ x: number; y: number; w: number };
type Props = { tu?: number; den?: number; cac?: string[] };
const CAO = 928; const NHAN = 64;
const DONG = DATA as Dong[];
const chon = ({ tu = 1, den = 89, cac }: Props) => DONG.filter((d) => (cac ? cac.includes(d.so) : parseInt(d.so) >= tu && parseInt(d.so) <= den));

/** Cảnh theo số cũ: 1-8 Mau, 9-21 MauThem, 22-98 KHO_CANH theo thứ tự import ở trên. */
const Nhai: React.FC<{ d: Dong }> = ({ d }) => {
  if (d.cu <= 8) return <CanhMau c={CANH[d.cu - 1]} so={d.cu} kt={d.kt} nhan={false} />;
  if (d.cu <= 21) return <CanhMauThem c={CANH_THEM[d.cu - 9]} so={d.cu} kt={d.kt} nhan={false} />;
  const c = KHO_CANH[d.cu - 22];
  if (!c?.ten.startsWith(d.ten)) throw new Error(`cảnh cũ ${d.cu} là «${c?.ten}», không phải «${d.ten}»: thứ tự import đã đổi`);
  return <MotCanh c={c} kt={d.kt} nhan={false} />;
};
const Khung: React.FC<{ d: Dong }> = ({ d }) => (
  <AbsoluteFill style={{ backgroundColor: "#0c0c0c" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: CAO, overflow: "hidden" }}><OffthreadVideo muted src={staticFile(`goc/${d.so}.mp4`)} style={{ width: 1080, height: CAO }} /></div>
    <div style={{ position: "absolute", left: 0, top: CAO, width: 1080, height: NHAN, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px", boxSizing: "border-box", color: "#fff", font: "600 32px MoInterTight", whiteSpace: "nowrap" }}>
      <span>{d.so}. {d.ten}</span><span style={{ color: "#a8a8a8", fontSize: 26 }}>trên: gốc · dưới: nhái</span>
    </div>
    <div style={{ position: "absolute", left: 0, top: CAO + NHAN, width: 1080, height: CAO, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "hidden", transformOrigin: "0 0", transform: `scale(${1080 / d.w}) translate(${-d.x}px, ${-d.y}px)` }}><Nhai d={d} /></div>
    </div>
  </AbsoluteFill>
);
const SoSanh: React.FC<Props> = (p) => {
  let tu = 0;
  return <>{chon(p).map((d) => { const from = tu; tu += d.dai; return <Sequence key={d.so} from={from} durationInFrames={d.dai}><Khung d={d} /></Sequence>; })}</>;
};
registerRoot(() => (
  <Composition id="so-sanh" component={SoSanh} defaultProps={{ tu: 1, den: 89 } as Props} fps={30} width={1080} height={1920} durationInFrames={1}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, chon(props).reduce((a, d) => a + d.dai, 0)) })} />
));
