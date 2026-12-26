// Mau.tsx: cuộn mẫu 8 kiểu tiếng Việt cho anh Long xem động và chọn. Nền: ảnh trích từ clip Pexels (assets/reusable/broll-pexels/SOURCES.md).
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ChuMo, type HopChu } from "./ChuMo";
import { ThanhKhoet } from "./ThanhKhoet";

export const DAI_CANH = 84;
type Nen = { nen: string; nguoi: string; goc: string };
const TUONG: Nen = { nen: "1-nen.jpg", nguoi: "1-nguoi.png", goc: "75% 40%" };
const PHONG_KHACH: Nen = { nen: "b1-couple.jpg", nguoi: "3-nguoi.png", goc: "25% 45%" };
const PHONG_TOI: Nen = { nen: "b2-alone.jpg", nguoi: "2-nguoi.png", goc: "80% 40%" };
const DOI_MAT: Nen = { nen: "4-nen.jpg", nguoi: "4-nguoi.png", goc: "50% 20%" };
type Canh = { ten: string; canh: Nen; toi?: number } & ({ cau: string; hop: HopChu; nen?: "sang" | "toi"; luiDuoi?: number } | { trai: string; phai: string });

export const CANH: Canh[] = [
  { ten: "difference-word-flicker-lockup", canh: TUONG, toi: 0.2, nen: "sang", cau: "Căn này|_chưa tới_|*3 tỷ*", hop: { x: 64, y: 170, rong: 505, cao: 600 } },
  { ten: "heavy-lowercase-interlock-rise", canh: PHONG_KHACH, toi: 0.42, cau: "ngày em|*cầm được*|chìa khoá", hop: { x: 300, y: 70, rong: 740, cao: 420 } },
  { ten: "big-small-brick-jigsaw", canh: PHONG_TOI, cau: "*Đừng* ký vội|khi chưa *đọc*|trang *cuối*", hop: { x: 72, y: 110, rong: 680, cao: 480 } },
  { ten: "script-serif-over-heavy-sandwich", canh: TUONG, toi: 0.17, nen: "sang", cau: "sống giữa|*trung tâm*|_Sài Gòn_", hop: { x: 40, y: 150, rong: 565, cao: 560 } },
  { ten: "weight-contrast-stack", canh: PHONG_KHACH, toi: 0.5, cau: "trả *trước* ít|mà vẫn|nhẹ gánh", hop: { x: 330, y: 70, rong: 710, cao: 420 } },
  { ten: "serif-script-speech-lockup", canh: PHONG_KHACH, toi: 0.72, cau: "Hôm nay|_nhận nhà_|cho *mẹ*", luiDuoi: 420, hop: { x: 90, y: 100, rong: 900, cao: 470 } },
  { ten: "two-line-roll-up", canh: PHONG_TOI, cau: "Giá nhà tăng|_vì hy vọng_|*chứ không vì số liệu*", hop: { x: 90, y: 260, rong: 760, cao: 460, can: "giua" } },
  { ten: "knockout-bar-behind-head", canh: DOI_MAT, toi: 0.72, trai: "CẮT", phai: "LỖ" },
];
export const DAI_MAU = CANH.length * DAI_CANH;

export const CanhMau: React.FC<{ c: Canh; so: number; kt?: number; nhan?: boolean }> = ({ c, so, kt = 60, nhan = true }) => {
  const f = useCurrentFrame();
  const day = 1 + 0.045 * interpolate(f, [0, DAI_CANH], [0, 1]);
  const lop: React.CSSProperties = { position: "absolute", inset: 0, width: 1080, height: 1920, transform: `scale(${day})`, transformOrigin: c.canh.goc };
  const bd = 8;
  const mo = interpolate(f, [bd - 4, bd + 10, kt, kt + 16], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <Img src={staticFile(`melissaorta/nen/${c.canh.nen}`)} style={lop} />
      {c.toi ? <AbsoluteFill style={{ background: `linear-gradient(180deg,rgba(32,34,30,${c.toi * mo}) 0 28%,rgba(32,34,30,${c.toi * 0.5 * mo}) 60%,rgba(32,34,30,0))` }} /> : null}
      {"cau" in c ? <ChuMo kieu={c.ten} cau={c.cau} hop={c.hop} nen={c.nen} luiDuoi={c.luiDuoi} bd={bd} kt={kt} /> : <ThanhKhoet trai={c.trai} phai={c.phai} x={48} y={250} rong={984} cao={150} gocPhai={0.35} bd={bd} kt={kt + 8} />}
      <Img src={staticFile(`melissaorta/nen/${c.canh.nguoi}`)} style={lop} />
      {nhan ? <div style={{ position: "absolute", left: 48, bottom: 56, padding: "14px 24px", borderRadius: 14, background: "rgba(12,12,12,.72)", color: "#fff", font: "600 34px MoInterTight" }}>{so}. {c.ten}</div> : null}
    </AbsoluteFill>
  );
};

export const MauMelissa: React.FC = () => <>{CANH.map((c, i) => <Sequence key={c.ten} from={i * DAI_CANH} durationInFrames={DAI_CANH}><CanhMau c={c} so={i + 1} /></Sequence>)}</>;
