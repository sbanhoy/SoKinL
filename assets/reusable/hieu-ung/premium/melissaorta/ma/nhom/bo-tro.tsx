// bo-tro.tsx: nội dung bổ trợ đi kèm khối chữ chính, bản trước còn sót (anh Long chấm 27/12: 71, 74, 77, 78, 83). Tệp mới, chỉ thêm.
// Khung `f` là khung của cảnh, 30 hình/giây.
import React from "react";
import { useCurrentFrame } from "remotion";
import { useFontSan } from "../phong";
import { type Bang, theoBang } from "./chuyen-dong-goc";

const GROT: React.CSSProperties = { fontFamily: "MoInterTight", fontStyle: "italic", letterSpacing: "-0.04em" };
const SERIF: React.CSSProperties = { fontFamily: "MoCastoro", fontStyle: "italic", letterSpacing: "-0.05em" };
const BONG = "2px 4px 7px rgba(0,0,0,.55), 0 0 18px rgba(0,0,0,.4)";
/** Đặt một dòng theo CHÂN chữ: y là chân, x là mép trái (hoặc tâm khi `giua`). */
const Dong: React.FC<{ x: number; y: number; co: number; giua?: boolean; st?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, co, giua, st, children }) => {
  const { transform, ...con } = st ?? {};
  return <div style={{ position: "absolute", left: x, top: y - 1.5 * co, height: 2 * co, whiteSpace: "pre", fontSize: co, lineHeight: `${2 * co}px`, display: "flex", alignItems: "baseline", color: "#fff", transform: `${giua ? "translateX(-50%) " : ""}${transform ?? ""}` || undefined, ...con }}><span style={{ display: "inline-block", width: 0, height: 1.5 * co }} />{children}</div>;
};
/** Chữ đảo theo nền mà vẫn sáng rõ: lớp một đảo màu, lớp hai kéo chỗ sáng lên trắng hẳn, chỗ tối vẫn tối. Thẻ cha không được có transform, opacity, filter. */
const DaoSang: React.FC<React.ComponentProps<typeof Dong>> = ({ st, ...p }) => <>
  <Dong {...p} st={{ ...st, mixBlendMode: "difference" }} /><Dong {...p} st={{ ...st, mixBlendMode: "overlay" }} />
</>;

/** 091: sau «and priced» cắt sang giá tiền trắng phát sáng, chữ «under» nổi dần phía trên. x = tâm, y = chân dòng giá. */
export const GiaSang: React.FC<{ tren: string; gia: string; x: number; y: number; co: number; bd: number }> = ({ tren, gia, x, y, co, bd }) => {
  const k = useCurrentFrame() - bd; if (!useFontSan() || k < 0) return null;
  const dy = theoBang([[0, 24], [1, 18], [2, 13], [3, 9], [4, 6], [6, 2], [8, 0]], k); const q = theoBang([[0, 0.55], [3, 0.8], [8, 1]], k);
  const chung: React.CSSProperties = { fontFamily: "MoInterTight", letterSpacing: "-0.045em" };
  return <>
    <Dong x={x - 0.36 * co} y={y - 0.94 * co + dy * 0.6} co={0.5 * co} giua st={{ ...chung, fontWeight: 600, textShadow: BONG, opacity: theoBang([[0, 0.35], [2, 0.55], [5, 0.9], [7, 1]], k) }}>{tren}</Dong>
    <Dong x={x} y={y + dy} co={co} giua st={{ ...chung, fontWeight: 720, textShadow: `0 0 ${14 * q}px rgba(255,255,255,.95), 0 0 ${38 * q}px rgba(255,255,255,.8), 0 0 ${80 * q}px rgba(255,255,255,.6)` }}>{gia}</Dong>
  </>;
};

/** 098: lời nói chạy dưới chân hình, ngoài bảng kính: từng từ bật ngay (đo 29/12: không mờ dần), hết câu thì cắt sang câu sau; *từ* = đậm. */
export type CauLoi = { x: number; tu: ReadonlyArray<readonly [string, number]>; den: number };
export const LoiDuoi: React.FC<{ cau: readonly CauLoi[]; y: number; co: number }> = ({ cau, y, co }) => {
  const f = useCurrentFrame(); if (!useFontSan()) return null;
  return <>{cau.map((c) => (f < c.tu[0][1] || f >= c.den ? null : <Dong key={c.x + c.tu[0][0]} x={c.x} y={y} co={co} st={{ ...GROT, fontWeight: 560, textShadow: BONG, gap: 0.24 * co, wordSpacing: "0.08em" }}>{c.tu.map(([s, t]) => <span key={s} style={{ fontWeight: s.startsWith("*") ? 780 : undefined, opacity: f < t ? 0 : 1 }}>{s.replace(/\*/g, "")}</span>)}</Dong>))}</>;
};

/** 104: hai cặp trên hai lòng tay khép lại thì câu chốt mở ra ở giữa, ngay dưới tay: quét từ trái, vừa quét vừa hạ xuống. x, y = tâm và chân dòng dưới. */
export const ChotGiua: React.FC<{ tren: string; duoi: string; x: number; y: number; coTren: number; coDuoi: number; bd: number }> = ({ tren, duoi, x, y, coTren, coDuoi, bd }) => {
  const k = useCurrentFrame() - bd; if (!useFontSan() || k < 0) return null;
  const dy = theoBang([[0, -104], [2, -88], [4, -73], [6, -58], [8, -42], [10, -28], [13, -13], [17, 0]], k); const xoay = `rotate(${theoBang([[0, -6], [8, -4.6], [17, -3]], k)}deg)`;
  const quet = (tre: number): React.CSSProperties => { const p = theoBang([[0, -30], [3, 4], [6, 34], [9, 66], [12, 100]], k - tre); return p >= 100 ? {} : { maskImage: `linear-gradient(90deg,#000 ${p}%,transparent ${p + 30}%)`, WebkitMaskImage: `linear-gradient(90deg,#000 ${p}%,transparent ${p + 30}%)` }; };
  return <>
    <DaoSang x={x} y={y + dy} co={coDuoi} giua st={{ ...SERIF, transform: xoay, padding: "0 20px", ...quet(0) }}>{duoi}</DaoSang>
    <Dong x={x - 20} y={y + dy - 0.8 * coDuoi} co={coTren} giua st={{ ...GROT, fontWeight: 600, textShadow: BONG, transform: xoay, padding: "0 20px", ...quet(2) }}>{tren}</Dong>
  </>;
};

/** 106 nhịp thứ ba: báo cáo thu lại thành khiên và chồng xu xanh ngọc. x, y = tâm. */
export const KhienTien: React.FC<{ x: number; y: number; bd: number }> = ({ x, y, bd }) => {
  const k = useCurrentFrame() - bd; if (k < 0) return null;
  const co = theoBang([[0, 1.75], [1, 1.62], [2, 1.42], [3, 1.24], [4, 1.12], [5, 1.05], [7, 1]], k);
  return <svg width={320} height={320} viewBox="-160 -160 320 320" style={{ position: "absolute", left: x - 160, top: y - 160, overflow: "visible", opacity: theoBang([[0, 0.12], [1, 0.28], [3, 0.65], [5, 1]], k), filter: "drop-shadow(0 0 5px rgba(20,240,240,.8)) drop-shadow(0 0 15px rgba(20,240,240,.5))" }}>
    <g transform={`scale(${co})`} fill="none" stroke="#1FF3F1" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
      <path d="M-100 -6V-90Q-44 -96 0 -126Q44 -96 100 -90C106 -4 82 78 0 126L-36 96" />
      <circle cx={2} cy={-14} r={41} strokeWidth={8} />
      <path d="M14 -38V8M2 -30H24M14 -10A12 12 0 1 0 14 0" strokeWidth={7} />
      <path d="M-142 22V106A48 14 0 0 0 -46 106V22M-142 50A48 14 0 0 0 -46 50M-142 78A48 14 0 0 0 -46 78" strokeWidth={8} /><ellipse cx={-94} cy={22} rx={48} ry={14} strokeWidth={8} />
    </g>
  </svg>;
};
/** Câu đi cùng hình thứ ba: từng cụm trồi lên và đậm dần. `khoa` = chữ vàng dày. x = tâm, y = chân. */
export const LoiKe: React.FC<{ tu: ReadonlyArray<{ s: string; luc: number; khoa?: boolean }>; x: number; y: number; co: number }> = ({ tu, x, y, co }) => {
  const f = useCurrentFrame(); if (!useFontSan() || f < tu[0].luc) return null;
  return <Dong x={x} y={y} co={co} giua st={{ ...GROT, gap: 0.22 * co, wordSpacing: "0.09em" }}>{tu.map((t) => { const k = f - t.luc; return <span key={t.s} style={{ display: "inline-block", fontWeight: t.khoa ? 800 : 380, color: t.khoa ? "#FFFB1E" : "#fff", textShadow: BONG, opacity: k < 0 ? 0 : theoBang([[0, 0.15], [2, 0.45], [5, 0.72], [11, 1]], k), transform: `translateY(${theoBang([[0, 46], [2, 36], [4, 26], [7, 12], [11, 4], [15, 0]], Math.max(0, k))}px)` }}>{t.s}</span>; })}</Dong>;
};

/** 041: phần dưới thanh khoét kể tiếp câu chuyện: hai dòng dẫn trắng, rồi từ serif lớn đảo sáng tối theo nền trồi lên thay, cuối cùng cụm nhỏ và từ khoá vàng phát sáng. x = tâm. */
export type KeDuoiProps = { nho: string; dam: string; dam2: string; lon: string; phu: string; vang: string; x: number; y: number };
const LON_Y: Bang = [[23, 165], [24, 140], [27, 90], [30, 60], [34, 26], [38, 12], [42, 0], [58, -12], [70, -14]];
export const KeDuoi: React.FC<KeDuoiProps> = ({ nho, dam, dam2, lon, phu, vang, x, y }) => {
  const f = useCurrentFrame(); if (!useFontSan()) return null;
  const d1 = theoBang([[0, 0.3], [2, 0.6], [6, 1], [26, 1], [29, 0.55], [32, 0]], f); const dy = theoBang([[0, 8], [6, 0], [26, 0], [32, -6]], f); const ly = y + theoBang(LON_Y, f);
  const dau: React.CSSProperties = { ...GROT, fontWeight: 720, opacity: d1 };
  return <>
    {d1 > 0 ? <><DaoSang x={x} y={y - 118 + dy} co={92} giua st={{ ...dau, gap: 12 }}><span style={{ ...SERIF, fontWeight: 400, fontSize: 70 }}>{nho}</span><span>{dam}</span></DaoSang><DaoSang x={x - 10} y={y - 14 + dy} co={92} giua st={dau}>{dam2}</DaoSang></> : null}
    {f >= 23 ? <DaoSang x={x} y={ly} co={182} giua st={{ ...SERIF, opacity: theoBang([[23, 0.12], [25, 0.4], [28, 0.7], [32, 1]], f) }}>{lon}</DaoSang> : null}
    {f >= 37 ? <Dong x={x + 40} y={ly + 98} co={70} giua st={{ ...GROT, fontStyle: "normal", fontWeight: 680, gap: 14 }}>
      <span style={{ textShadow: BONG, opacity: theoBang([[37, 0.25], [40, 0.6], [44, 1]], f) }}>{phu}</span>
      <span style={{ color: "#FFFFC4", opacity: theoBang([[43, 0], [44, 0.3], [47, 0.75], [50, 1]], f), textShadow: "0 0 8px rgba(240,235,40,.95), 0 0 22px rgba(235,225,20,.85), 0 0 44px rgba(225,215,0,.6), 0 2px 3px rgba(70,65,0,.8)" }}>{vang}</span>
    </Dong> : null}
  </>;
};

/** 094: câu chốt sau đầu, ba dòng («I / Remember / most») lần lượt nổi từ dưới lên, vọt quá rồi hạ xuống; dòng cuối đang giữ thì phình 1,18 lần, mép trái và chân đứng yên. Đo từng khung 29/12.
 * x = mép trái dòng cuối, y = chân dòng cuối lúc yên. Đặt TRƯỚC lớp người. `moc` = khung vào của ba dòng. */
const NOI_TREN = { y: [98, 66, 32, -2, -29, -45, -53, -55, -52, -46, -38, -29, -21, -14, -8, -3, 1, 3, 4.3, 4.5, 4.5, 4.3, 3.4, 2.8, 1.6, 1.2, 0], nhoe: [2.2, 3.9, 4.8, 3.9, 2.2, 1.3, 0] };
const NOI_GIUA = { y: [130, 86, 45, 5.4, -25, -45, -54, -55, -52, -46, -38, -29, -21, -14, -8, -3, 0.4, 2.8, 4.2, 4.6, 4.5, 4.1, 3.1, 2.4, 1.5, 0.6, 0], nhoe: [3.9, 5.6, 5.6, 5.6, 3.9, 1.3, 0] };
const NOI_DUOI = { y: [94, 60, 27, -5, -33, -49, -57, -58.5, -55, -48, -41, -32, -24, -17, -11, -6, -2, 0.8, 1.5, 1.5, 1.2, 0.6, 0], nhoe: [0.6, 4.6, 4.8, 4.2, 2.5, 1.2, 0], co: [0.847, 0.847, 0.847, 0.847, 0.847, 0.847, 0.847, 0.847, 0.849, 0.856, 0.873, 0.915, 0.962, 0.983, 0.991, 0.995, 1] };
const TAN = [1, 0.85, 0.66, 0.48, 0.3, 0.13, 0];
const oDay = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const s = b[Math.min(b.length - 1, i + 1)]; return b[i] + (s - b[i]) * Math.min(1, Math.max(0, k - i)); };
export const ChotNoiLen: React.FC<{ tren: string; giua: string; duoi: string; x: number; y: number; moc: readonly [number, number, number]; kt: number; co?: number }> = ({ tren, giua, duoi, x, y, moc, kt, co = 1 }) => {
  const f = useCurrentFrame(); if (!useFontSan() || f >= kt + 5) return null;
  const mo = oDay(TAN, f - kt + 1); const bong = "0 3px 5px rgba(0,0,0,.28)"; const dam: React.CSSProperties = { fontFamily: "MoInterTight", fontWeight: 720, letterSpacing: "-0.045em", textShadow: bong };
  const dong = (s: string, luc: number, b: { y: readonly number[]; nhoe: readonly number[] }, dx: number, dy: number, cu: number, st: React.CSSProperties, phinh = 1) => {
    const k = f - luc; if (k < 0) return null; const id = `noi${luc}`; const nh = oDay(b.nhoe, k) * co;
    return <React.Fragment key={luc}>{nh > 0.2 ? <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation={`0.01 ${nh.toFixed(2)}`} /></filter></svg> : null}
      <Dong x={x + dx * co} y={y + (dy + oDay(b.y, k)) * co} co={cu * co} st={{ ...st, opacity: mo, filter: nh > 0.2 ? `url(#${id})` : undefined, transform: phinh === 1 ? undefined : `scale(${phinh.toFixed(4)})`, transformOrigin: "0 75%" }}>{s}</Dong></React.Fragment>;
  };
  return <>{dong(tren, moc[0], NOI_TREN, 90, -204, 134, dam)}{dong(giua, moc[1], NOI_GIUA, -25, -96, 172, { fontFamily: "MoStix", fontStyle: "italic", fontWeight: 500, letterSpacing: "-0.045em", textShadow: bong })}{dong(duoi, moc[2], NOI_DUOI, 0, 0, 161, dam, oDay(NOI_DUOI.co, f - moc[2]))}</>;
};
