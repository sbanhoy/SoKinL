// khoa-dong-a.xem.tsx: cảnh thử bốn kiểu nhóm khoa-dong-a. Chạy từ work/2026-12-18-bylucus-kit/remotion:
//   PUBLIC_DIR=/tmp/mel-pub node src/melissaorta/anh-tinh.mjs src/melissaorta/nhom/khoa-dong-a.xem.tsx khoa-dong-a 9,11,13,16,20,26,40,60,64,68 /tmp/mel-ma/khoa-dong-a/a 0.2
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { DoiFont, KIEU } from "./khoa-dong-a";

/** Cháy sáng cuối cảnh 082, đo từng khung quanh kt: tăng phơi sáng cả khung (kể cả chữ và người), vùng tối vẫn tối. */
const CHAY = [0.1, 0.4, 1, 1, 1, 0.6, 0.3, 0.12];
const ChaySang: React.FC<{ kt: number }> = ({ kt }) => {
  const len = CHAY[useCurrentFrame() - kt + 2] ?? 0;
  return len > 0 ? <AbsoluteFill style={{ backdropFilter: `brightness(${(1 + 0.45 * len).toFixed(3)})` }} /> : null;
};

const CANH: CanhThu[] = [
  {
    ten: "loose-to-tight-type-mix",
    nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: () => null,
    veCa: (m, nen, nguoi) => (
      <>
        {nen}
        <ChuMo {...m} kieu="loose-to-tight-type-mix" luiDuoi={-215} cau="và mình thấy|vui hơn|xưa" hop={{ x: 150, y: 190, rong: 740, cao: 400 }} />
        {nguoi}
        <ChaySang kt={m.kt} />
      </>
    ),
  },
  {
    ten: "number-with-raised-light-unit",
    nen: "t-kinh", nguoi: "t-kinh-nguoi",
    ve: (m) => <ChuMo {...m} kt={m.kt + 2} kieu="number-with-raised-light-unit" cau="và|hơn|1500 m²" hop={{ x: 90, y: 440, rong: 720, cao: 620 }} />,
  },
  {
    ten: "light-lead-in-then-bold-lockup",
    nen: "b2-alone", nguoi: "2-nguoi", truoc: true,
    // cụm nhấn vào trước, câu mảnh trồi lên khi cụm nhấn còn đứng, rồi cụm nhấn bị giật đi
    ve: (m) => <><ChuMo bd={m.bd + 1} kt={m.bd + 46} kieu="bold-hook-before-light-line" cau="Đây là|*căn góc*|đẹp nhất?" hop={{ x: 110, y: 70, rong: 860, cao: 500 }} /><ChuMo bd={m.bd + 32} kt={m.kt} kieu="light-lead-in-then-bold-lockup" cau="ừ đúng|xinh ghê" hop={{ x: 130, y: 610, rong: 820, cao: 350, can: "giua" }} /></>,
  },
  {
    ten: "in-place-font-swap",
    nen: "t-tuong", nguoi: "t-tuong-nguoi",
    ve: (m) => <DoiFont cau="Nhà|căn nhà|căn nhà" hop={{ x: 387, y: 525, rong: 535, cao: 200, can: "giua" }} bd={m.bd} kt={m.kt} bam={(f) => ({ x: -(f - m.bd) * 0.35, y: (f - m.bd) * 0.15 })} />,
  },
];
registerRootThu(gocThu("khoa-dong-a", CANH, Object.keys(KIEU)));
