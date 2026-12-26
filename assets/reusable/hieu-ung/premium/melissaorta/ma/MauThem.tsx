// MauThem.tsx: cuộn mẫu các kiểu thêm sau 25/12, trên khung trích từ clip thô anh Long đưa (chỉ xem nội bộ, ảnh không vào git).
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ChuMo, type ChuMoProps } from "./ChuMo";
import { DemSo, type DemSoProps } from "./DemSo";
import { KinhVien, type KinhVienProps } from "./KinhVien";
import { LoeTrang } from "./LoeTrang";
import { NeonDoi, type NeonDoiProps } from "./NeonDoi";
import { SoKhoi, type SoKhoiProps } from "./SoKhoi";

export const DAI_THEM = 84;
type Bo<T> = Omit<T, "bd" | "kt">;
type Canh = { ten: string; nen: string; nguoi?: string; truoc?: boolean; toi?: number } & (
  | { chu: Bo<ChuMoProps>; sau?: Bo<ChuMoProps> } | { dem: Bo<DemSoProps> } | { kinh: Bo<KinhVienProps> } | { neon: Bo<NeonDoiProps> } | { khoi: Bo<SoKhoiProps> });

export const CANH_THEM: Canh[] = [
  { ten: "side-whip-stair-stack", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", toi: 0.16, chu: { kieu: "side-whip-stair-stack", cau: "*Ba lý do*|nên xem|_tận nơi_", nen: "sang", hop: { x: 50, y: 50, rong: 960, cao: 440 } } },
  { ten: "side-whip-stair-swing", nen: "t-pho", nguoi: "t-pho-nguoi", chu: { kieu: "side-whip-stair-swing", cau: "*Góc phố*|này thì|_khó tìm_", hop: { x: 50, y: 300, rong: 940, cao: 560 } } },
  { ten: "spread-over-heavy-pendulum", nen: "t-pho", nguoi: "t-pho-nguoi", truoc: true, chu: { kieu: "spread-over-heavy-pendulum", cau: "đây không phải|*giấc mơ*", hop: { x: 110, y: 1230, rong: 860, cao: 330, can: "giua" } } },
  { ten: "glow-rays-keyword", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", truoc: true, toi: 0.35, chu: { kieu: "glow-rays-keyword", cau: "Đọc kỹ|*phụ lục*", hop: { x: 220, y: 960, rong: 640, cao: 330, can: "giua" } } },
  { ten: "suck-to-head-flash-swap", nen: "t-kinh", nguoi: "t-kinh-nguoi", chu: { kieu: "suck-to-head-flash-swap", cau: "ở đây|*có gì*|hay?", nen: "toi", dinhDau: [680, 900], hop: { x: 60, y: 700, rong: 900, cao: 560 } }, sau: { kieu: "heavy-lowercase-interlock-rise", cau: "hai mặt|*thoáng*", hop: { x: 60, y: 740, rong: 900, cao: 420 } } },
  { ten: "wall-corner-stack", nen: "t-kinh", nguoi: "t-kinh-nguoi", chu: { kieu: "wall-corner-stack", cau: "Mặt tiền|*bao nhiêu*|_thì đủ rộng?_", hop: { x: 0, y: 0, rong: 1000, cao: 460 }, dan: [[40, 215], [1040, 238], [1040, 668], [40, 650]] } },
  { ten: "difference-surface-label", nen: "t-kinh", nguoi: "t-kinh-nguoi", chu: { kieu: "difference-surface-label", cau: "cửa kính|*cao 3 mét*", hop: { x: 60, y: 560, rong: 960, cao: 420 } } },
  { ten: "floor-lying-type", nen: "t-san", nguoi: "t-san-nguoi", chu: { kieu: "floor-lying-type", cau: "sàn trống|*không cột*", hop: { x: 0, y: 0, rong: 1120, cao: 894, can: "giua", dung: "giua" }, dan: [[150, 1500], [930, 1500], [1240, 1840], [-160, 1840]] } },
  { ten: "roofline-standing-letters", nen: "t-troi", nguoi: "t-troi-nguoi", chu: { kieu: "roofline-standing-letters", cau: "ban công|*24*|m² nắng", hop: { x: 0, y: 0, rong: 560, cao: 720, dung: "duoi" }, dan: [[30, 640], [500, 710], [500, 1356], [30, 1352]] } },
  { ten: "roof-perched-number", nen: "t-troi", nguoi: "t-troi-truoc", khoi: { s: "3,2 tỷ", da: "den", hop: { x: 40, y: 430, rong: 540, cao: 520 } } },
  { ten: "neon-sign-flicker", nen: "t-kinh", nguoi: "t-kinh-nguoi", toi: 0.45, neon: { tu: [{ s: "Dừng", mau: "do" }, { s: "Được", mau: "xanh" }], moc: [0, 26], hop: { x: 90, y: 800, rong: 900, cao: 480 } } },
  { ten: "count-up-sky-glow", nen: "t-troi", nguoi: "t-troi-truoc", dem: { so: 286, donVi: "mét vuông", x: 400, chan: 640, rong: 640 } },
  { ten: "liquid-glass-pill", nen: "t-pho", kinh: { cau: "Nhắn mình nhé", x: 540, y: 1300, rong: 794, nen: { anh: "melissaorta/nen/t-pho.jpg" } } },
];
export const DAI_MAU_THEM = CANH_THEM.length * DAI_THEM;

const MotCanh: React.FC<{ c: Canh; so: number }> = ({ c, so }) => {
  const f = useCurrentFrame();
  const bd = 8; const kt = 60;
  const lop: React.CSSProperties = { position: "absolute", inset: 0, width: 1080, height: 1920 };
  const mo = interpolate(f, [bd - 4, bd + 10, kt, kt + 16], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const nguoi = c.nguoi ? <Img src={staticFile(`melissaorta/nen/${c.nguoi}.png`)} style={lop} /> : null;
  const loe = "chu" in c && c.sau ? 44 : null;
  const chu = "chu" in c ? <><ChuMo {...c.chu} bd={bd} kt={loe ?? kt} />{c.sau && loe ? <ChuMo {...c.sau} bd={loe + 4} /> : null}</>
    : "dem" in c ? <DemSo {...c.dem} bd={bd} kt={kt} /> : "kinh" in c ? <KinhVien {...c.kinh} bd={bd} kt={kt} /> : "neon" in c ? <NeonDoi {...c.neon} bd={bd} kt={kt} /> : <SoKhoi {...c.khoi} bd={bd} kt={kt} />;
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <Img src={staticFile(`melissaorta/nen/${c.nen}.jpg`)} style={lop} />
      {c.toi ? <AbsoluteFill style={{ background: `rgba(14,16,20,${c.toi * mo})` }} /> : null}
      {c.truoc ? <>{nguoi}{chu}</> : <>{chu}{loe ? <LoeTrang bd={loe + 2} /> : null}{nguoi}</>}
      <div style={{ position: "absolute", left: 48, bottom: 56, padding: "14px 24px", borderRadius: 14, background: "rgba(12,12,12,.72)", color: "#fff", font: "600 34px MoInterTight" }}>{so}. {c.ten}</div>
    </AbsoluteFill>
  );
};
export const MauThem: React.FC = () => <>{CANH_THEM.map((c, i) => <Sequence key={c.ten} from={i * DAI_THEM} durationInFrames={DAI_THEM}><MotCanh c={c} so={i + 9} /></Sequence>)}</>;
