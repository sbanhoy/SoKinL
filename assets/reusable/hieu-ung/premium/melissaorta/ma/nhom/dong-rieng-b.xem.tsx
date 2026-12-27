import { GiaSang } from "./bo-tro";
import { Khi } from "./chuyen-dong-goc";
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
    ten: "numeral-with-drawn-arrow", nen: "t-san", toi: 0.35,
    ve: (m) => <><Khi den={m.kt + 2}><SoMuiTen {...m} kt={m.kt + 6} ten="Đường số" so="82" sau="và định giá" hop={{ x: 80, y: 230, rong: 560, cao: 520 }} /></Khi><GiaSang tren="dưới" gia="2,85 tỷ" x={360} y={750} co={162} bd={m.kt + 2} /></>,
  },
  {
    ten: "wavy-whisper-tail", nen: "t-tuong", nguoi: "t-tuong-nguoi",
    ve: (m) => <DuoiGion {...m} bd={m.bd - 4} kt={m.kt - 2} cau="Suỵttttttt..." hop={{ x: 330, y: 700, rong: 670, cao: 310 }} />,
  },
  {
    ten: "type-holds-through-cut-video-fill", nen: "b2-alone",
    ve: () => null,
    veCa: (m, _nen) => (
      <>
        <NenCat bd={m.bd} cat={30} truoc="b2-alone" sau="t-ngoai" />
        <HaiDongPhim {...m} bd={m.bd + 1} duoiTu={10} kt={m.kt - 5} cau="Xem|phim" hop={{ x: 270, y: 230, rong: 540, cao: 360 }} cat={29} nguoi={<Img src={staticFile("melissaorta/nen/t-ngoai-nguoi.png")} style={LOP} />} />
      </>
    ),
  },
  {
    ten: "search-bar-list", nen: "t-ngoai", nguoi: "t-ngoai-nguoi",
    ve: (m) => <ThanhTimKiem {...m} cau="NHÀ TÀI TRỢ|TÌNH NGUYỆN|ỦNG HỘ" hop={{ x: 240, y: 165, rong: 610, cao: 411 }} kt={m.kt + 1} moc={[0, 27, 44]} />,
  },
];
registerRootThu(gocThu("dong-rieng-b", CANH, []));
