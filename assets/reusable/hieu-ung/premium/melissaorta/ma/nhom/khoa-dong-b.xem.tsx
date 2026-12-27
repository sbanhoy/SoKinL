// khoa-dong-b.xem.tsx: cảnh thử bốn kiểu nhóm khoa-dong-b. Chạy từ work/2026-12-18-bylucus-kit/remotion:
//   PUBLIC_DIR=/tmp/mel-pub node src/melissaorta/anh-tinh.mjs src/melissaorta/nhom/khoa-dong-b.xem.tsx khoa-dong-b 9,11,13,16,20,26,40,60,64,68 /tmp/mel-ma/khoa-dong-b/a 0.2
import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { ChuMo } from "../ChuMo";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { BaFontTheoDe, KIEU, PhuDeMotTu } from "./khoa-dong-b";

/** Nền đổi cảnh theo đúng mốc cắt của bản gốc 015, còn chữ đứng yên. */
const MOC_CAT = [11, 30, 44, 61, 72, 93, 118, 135];
const NEN_CAT = ["t-tuong", "t-pho", "t-troi", "t-ngoai", "t-san"];
const demCat = (f: number) => MOC_CAT.filter((c) => c <= f).length;
const CatCanh: React.FC = () => <Img src={staticFile(`melissaorta/nen/${NEN_CAT[demCat(useCurrentFrame()) % NEN_CAT.length]}.jpg`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />;

const CANH: CanhThu[] = [
  {
    ten: "themed-three-font-stack",
    nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: (m) => <><ChuMo kieu="wax-pair-lead-in" cau="LÀM GÌ|CÓ" bd={-10} kt={-2} hop={{ x: 330, y: 270, rong: 400, cao: 270, can: "giua", dung: "duoi" }} /><BaFontTheoDe bd={m.bd + 2} kt={m.kt - 7} cau="Đó chỉ là|BA CON MA|HAM CHƠI" hop={{ x: 80, y: 150, rong: 900, cao: 420, can: "giua", dung: "duoi" }} /></>,
  },
  {
    ten: "still-quote-anchor",
    nen: "t-pho",
    ve: () => null,
    veCa: (m) => (<><CatCanh /><ChuMo bd={-5} kt={m.bd + 3} kieu="still-quote-anchor" cau="Đi một ngày đàng|học một sàng khôn.|Tục ngữ Việt Nam" hop={{ x: 190, y: 1385, rong: 700, cao: 280, can: "giua" }} /><ChuMo {...m} bd={m.bd + 3} kieu="still-quote-anchor" cau="Học thầy không tày|học bạn.|Tục ngữ Việt Nam" hop={{ x: 190, y: 1385, rong: 700, cao: 280, can: "giua" }} /></>),
  },
  {
    ten: "one-word-running-caption",
    nen: "t-troi", nguoi: "t-troi-nguoi", truoc: true,
    ve: (m) => <PhuDeMotTu cau="Mình|đang|đi tìm|ngôi nhà|mới|xinh" hop={{ x: 0, y: 1320, rong: 1080, cao: 280, can: "giua", dung: "duoi" }} bd={m.bd} kt={m.kt + 3} />,
  },
  {
    ten: "tight-two-line-caption",
    nen: "t-troi", nguoi: "t-troi-nguoi", truoc: true,
    ve: (m) => <ChuMo {...m} kieu="tight-two-line-caption" cau="căn nhà mới|xinh lung linh" hop={{ x: 195, y: 1457, rong: 690, cao: 240, can: "giua" }} />,
  },
];
registerRootThu(gocThu("khoa-dong-b", CANH, Object.keys(KIEU)));
