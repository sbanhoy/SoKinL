// quet.tsx: quét mọi kiểu trong bảng (cách đọc kết quả: quet-lib.tsx).
import { Composition, registerRoot } from "remotion";
import { tenKieu } from "./kieu";
import { Quet } from "./quet-lib";
registerRoot(() => <Composition id="quet" component={Quet} defaultProps={{ soCau: 120, pha: 0, cac: tenKieu() }} durationInFrames={1} fps={30} width={1600} height={1400} />);
