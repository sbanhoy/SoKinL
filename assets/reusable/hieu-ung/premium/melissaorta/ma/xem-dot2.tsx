// Cuộn mẫu đợt 2: 49 cảnh của 12 nhóm, đánh số tiếp cuộn đợt 1 (22-49). Chỉ xem nội bộ.
import "./gom-nhom";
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
import { Composition, registerRoot } from "remotion";
import { CuonThu, DAI_THU, KHO_CANH } from "./khung-thu";
const CHUA_DAT: string[] = []; // kiểu đang trả bài, chưa cho anh Long xem
const CANH = KHO_CANH.filter((c) => !CHUA_DAT.includes(c.ten));
registerRoot(() => <Composition id="mau-dot2" component={() => <CuonThu canh={CANH} tu={50} />} durationInFrames={CANH.length * DAI_THU} fps={30} width={1080} height={1920} />);
