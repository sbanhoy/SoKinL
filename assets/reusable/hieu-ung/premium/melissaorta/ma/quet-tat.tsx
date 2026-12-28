// quet-tat.tsx: bài quét dấu cho MỌI kiểu gọi qua ChuMo. Composition quet, props { soCau, pha, cac } với cac rỗng = tất cả, `phan` = [i, n] chia phần.
import "./gom-nhom";
import "./nhom/dao-mau"; import "./nhom/dong-rieng-a"; import "./nhom/dong-rieng-b"; import "./nhom/khoa-dong-a"; import "./nhom/khoa-dong-b"; import "./nhom/khoi-dau-a"; import "./nhom/khoi-dau-b"; import "./nhom/khoi-tram"; import "./nhom/kien-truc-a"; import "./nhom/kien-truc-b"; import "./nhom/neon-ruot-b"; import "./nhom/the-ket-a"; import "./nhom/the-ket-b"; import "./nhom/vat-dong";
import React from "react";
import { Composition, registerRoot } from "remotion";
import { tenKieu } from "./kieu";
import { Quet } from "./quet-lib";
type P = { soCau: number; pha: number; phan: [number, number] };
const Tat: React.FC<P> = ({ soCau, pha, phan: [i, n] }) => <Quet soCau={soCau} pha={pha} cac={tenKieu().filter((_, j) => j % n === i)} />;
registerRoot(() => <>{Array.from({ length: 12 }, (_, i) => <Composition key={i} id={`quet-${i}`} component={Tat} defaultProps={{ soCau: 8, pha: 0, phan: [i, 12] } as P} width={1600} height={1200} fps={30} durationInFrames={1} />)}</>);
