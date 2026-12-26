// khoa-dong-a.xem.tsx: cảnh thử bốn kiểu nhóm khoa-dong-a. Chạy từ work/2026-12-18-bylucus-kit/remotion:
//   PUBLIC_DIR=/tmp/mel-pub node src/melissaorta/anh-tinh.mjs src/melissaorta/nhom/khoa-dong-a.xem.tsx khoa-dong-a 9,11,13,16,20,26,40,60,64,68 /tmp/mel-ma/khoa-dong-a/a 0.2
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { DoiFont, KIEU } from "./khoa-dong-a";

/** Cháy sáng cuối cảnh 082: 3 khung lên, 5 khung xuống, phủ trắng cả khung. */
const ChaySang: React.FC<{ batDau: number }> = ({ batDau }) => {
  const f = useCurrentFrame();
  const len = f < batDau ? 0 : f < batDau + 3 ? (f - batDau + 1) / 3 : f < batDau + 8 ? 1 - (f - batDau - 2) / 6 : 0;
  if (len <= 0) return null;
  return <AbsoluteFill style={{ background: "#fff", opacity: Math.min(1, len) * 0.94 }} />;
};

const CANH: CanhThu[] = [
  {
    ten: "loose-to-tight-type-mix",
    nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => (
      <>
        {nen}
        <ChuMo {...m} kieu="loose-to-tight-type-mix" cau="Căn nhà mới|vừa xinh|nhé" hop={{ x: 70, y: 88, rong: 810, cao: 432 }} />
        {nguoi}
        <ChaySang batDau={m.kt - 3} />
      </>
    ),
  },
  {
    ten: "number-with-raised-light-unit",
    nen: "t-kinh", nguoi: "t-kinh-nguoi",
    ve: (m) => <ChuMo {...m} kieu="number-with-raised-light-unit" cau="và|hơn|1500 m²" hop={{ x: 90, y: 440, rong: 720, cao: 620 }} />,
  },
  {
    ten: "light-lead-in-then-bold-lockup",
    nen: "b2-alone", nguoi: "2-nguoi", truoc: true,
    ve: (m) => <ChuMo {...m} kieu="light-lead-in-then-bold-lockup" cau="thật đấy|chuẩn luôn" hop={{ x: 90, y: 150, rong: 900, cao: 380, can: "giua" }} />,
  },
  {
    ten: "in-place-font-swap",
    nen: "b2-alone", nguoi: "2-nguoi",
    ve: (m) => <DoiFont cau="Nhà|căn nhà|căn nhà" hop={{ x: 115, y: 160, rong: 910, cao: 360, can: "giua" }} bd={m.bd} kt={m.kt} bam={(f) => ({ x: -(f - m.bd) * 0.35, y: (f - m.bd) * 0.15 })} />,
  },
];
registerRootThu(gocThu("khoa-dong-a", CANH, Object.keys(KIEU)));
