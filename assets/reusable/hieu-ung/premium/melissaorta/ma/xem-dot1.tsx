// Cuộn mẫu đợt 1: 28 cảnh, 21 kiểu, đánh số tiếp cuộn mau-them (9-21). Chỉ xem nội bộ.
import "./gom-nhom";
import "./nhom/khoi-tram.xem";
import "./nhom/dao-mau.xem";
import "./nhom/vat-dong.xem";
import { Composition, registerRoot } from "remotion";
import { CuonThu, DAI_THU, KHO_CANH } from "./khung-thu";
registerRoot(() => <Composition id="mau-dot1" component={() => <CuonThu canh={KHO_CANH} tu={22} />} durationInFrames={KHO_CANH.length * DAI_THU} fps={30} width={1080} height={1920} />);
