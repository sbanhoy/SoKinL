import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { type CanhThu, registerRootThu, gocThu } from "../khung-thu";
import { DuoiGion, HaiDongPhim, SoMuiTen, ThanhTimKiem } from "./dong-rieng-b";

const LOP: React.CSSProperties = { position: "absolute", inset: 0, width: 1080, height: 1920 };
/** Cảnh thử cắt cảnh: nền trước -> nền sau tại khung bd + cat (như gốc đổi từ tối sang bếp sáng). */
const NenCat: React.FC<{ bd: number; cat: number; truoc: string; sau: string }> = ({ bd, cat, truoc, sau }) => {
  const f = useCurrentFrame();
  const con = f < bd + cat;
  return <Img src={staticFile(`melissaorta/nen/${con ? truoc : sau}.jpg`)} style={LOP} />;
};

const CANH: CanhThu[] = [
  {
    ten: "numeral-with-drawn-arrow", nen: "b2-alone",
    ve: (m) => <SoMuiTen {...m} ten="State Road" so="82" sau="và định giá" hop={{ x: 80, y: 230, rong: 560, cao: 520 }} />,
  },
  {
    ten: "wavy-whisper-tail", nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: (m) => <DuoiGion {...m} cau="Suỵttttttt..." hop={{ x: 250, y: 110, rong: 700, cao: 330 }} />,
  },
  {
    ten: "type-holds-through-cut-video-fill", nen: "b2-alone",
    ve: () => null,
    veCa: (m, _nen) => (
      <>
        <NenCat bd={m.bd} cat={20} truoc="b2-alone" sau="t-ngoai" />
        <HaiDongPhim {...m} cau="Xem|phim" hop={{ x: 215, y: 110, rong: 650, cao: 400 }} cat={20} nguoi={<Img src={staticFile("melissaorta/nen/t-ngoai-nguoi.png")} style={LOP} />} />
      </>
    ),
  },
  {
    ten: "search-bar-list", nen: "t-ngoai", nguoi: "t-ngoai-nguoi", truoc: true,
    ve: (m) => <ThanhTimKiem {...m} cau="NHÀ TÀI TRỢ|TÌNH NGUYỆN|ỦNG HỘ" hop={{ x: 80, y: 140, rong: 600, cao: 380 }} moc={[0, 16, 28]} />,
  },
];
registerRootThu(gocThu("dong-rieng-b", CANH, []));
