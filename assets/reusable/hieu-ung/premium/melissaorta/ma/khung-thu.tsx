// khung-thu.tsx: khung chạy thử chung. Mỗi nhóm kiểu khai danh sách cảnh rồi gọi registerRootThu(gocThu(...)) trong tệp <nhóm>.xem.tsx của mình.
import React from "react";
import { AbsoluteFill, Composition, Img, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from "remotion";
import { Quet } from "./quet-lib";

export const DAI_THU = 90; export const BD = 8; export const KT = 62;
export type Moc = { bd: number; kt: number };
export type CanhThu = {
  /** đúng tên kiểu, trùng tên tệp trong kieu/ */ ten: string;
  /** ảnh nền trong public/melissaorta/nen, không đuôi .jpg */ nen: string;
  /** ảnh người đã tách, không đuôi .png */ nguoi?: string;
  /** chữ nằm trước người */ truoc?: boolean;
  /** làm tối nền 0-1, chỉ khi bản gốc cũng làm tối */ toi?: number;
  ve: (m: Moc) => React.ReactNode;
  /** tự xếp mọi lớp (khi hiệu ứng tác động lên chính nền) */ veCa?: (m: Moc, nen: React.ReactNode, nguoi: React.ReactNode) => React.ReactNode;
};
const LOP: React.CSSProperties = { position: "absolute", inset: 0, width: 1080, height: 1920 };
export const MotCanh: React.FC<{ c: CanhThu; so?: number; /** khung chữ ra, mặc định KT */ kt?: number; /** nhãn tên ở góc dưới */ nhan?: boolean }> = ({ c, so, kt = KT, nhan = true }) => {
  const f = useCurrentFrame();
  const m = { bd: BD, kt };
  const mo = interpolate(f, [BD - 4, BD + 10, kt, kt + 16], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const nen = <><Img src={staticFile(`melissaorta/nen/${c.nen}.jpg`)} style={LOP} />{c.toi ? <AbsoluteFill style={{ background: `rgba(14,16,20,${c.toi * mo})` }} /> : null}</>;
  const nguoi = c.nguoi ? <Img src={staticFile(`melissaorta/nen/${c.nguoi}.png`)} style={LOP} /> : null;
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      {c.veCa ? c.veCa(m, nen, nguoi) : <>{nen}{c.truoc ? nguoi : null}{c.ve(m)}{c.truoc ? null : nguoi}</>}
      {nhan ? <div style={{ position: "absolute", left: 48, bottom: 56, padding: "14px 24px", borderRadius: 14, background: "rgba(12,12,12,.72)", color: "#fff", font: "600 34px MoInterTight" }}>{so === undefined ? "" : `${so}. `}{c.ten}</div> : null}
    </AbsoluteFill>
  );
};
export const CuonThu: React.FC<{ canh: CanhThu[]; /** số thứ tự cảnh đầu, bỏ trống thì không đánh số */ tu?: number }> = ({ canh, tu }) => <>{canh.map((c, i) => <Sequence key={c.ten + i} from={i * DAI_THU} durationInFrames={DAI_THU}><MotCanh c={c} so={tu === undefined ? undefined : tu + i} /></Sequence>)}</>;
/** Cảnh của mọi nhóm đã nạp, theo thứ tự import: để ghép một cuộn lớn. */
export const KHO_CANH: CanhThu[] = [];
const cua = globalThis as { melGomNhom?: boolean };
/** Tên phải chứa «registerRoot» vì bộ đóng gói dò chữ này trong tệp entry. Như registerRoot, nhưng im lặng khi tệp được một cuộn ghép nạp vào (Remotion chỉ cho đăng ký một lần). */
export const registerRootThu = (goc: React.FC) => { if (!cua.melGomNhom) registerRoot(goc); };
/** Đăng ký cuộn thử `<nhom>` và bài quét dấu `quet-<nhom>` cho các kiểu gọi qua ChuMo. */
export const gocThu = (nhom: string, canh: CanhThu[], kieu: string[] = []): React.FC => { KHO_CANH.push(...canh); return () => (
  <>
    <Composition id={nhom} component={() => <CuonThu canh={canh} />} durationInFrames={canh.length * DAI_THU} fps={30} width={1080} height={1920} />
    <Composition id={`quet-${nhom}`} component={Quet} defaultProps={{ soCau: 60, pha: 0, cac: kieu }} durationInFrames={1} fps={30} width={1600} height={1200} />
  </>
); };
