// MauPremium.tsx: mẫu «chữ nằm trong không gian» trên footage Diamond Sky (22/12/2026).
// Phối cảnh từng khung tính từ đường máy thật (work/2026-12-22-premium-mau/src/dulieu.py):
// ma trận H đưa mặt phẳng chữ (260 px = 1 đơn vị phòng) lên màn hình; tuong/quay = cạnh vật che chữ.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FontHeThong, Grain, TOKEN, ease } from "../tap50/he-thong";
import duLieu from "./du-lieu.json";

type M3 = number[][];
type KhungA = { chu: M3; guong: M3; tuong: number[][]; quay: number[][] };
type KhungB = { chu: M3; ngu: M3; cua: number[][] };
const A = duLieu.a as unknown as Record<string, KhungA>;
const B = duLieu.b as unknown as Record<string, KhungB>;
const PX = duLieu.px;
// 3 bộ màu cho bảng D1; anh Long chọn 1. mu = số mũ gamma R/G/B của footage.
export type TenLook = "demAm" | "banNgay" | "demLanh";
const LOOK: Record<TenLook, { chu: string; mu: [number, number, number]; den: boolean }> = {
  demAm: { chu: "#FFF3DC", mu: [1.27, 1.36, 1.72], den: true },
  banNgay: { chu: "#2B1D14", mu: [0.22, 0.24, 0.3], den: false },
  demLanh: { chu: "#FFFFFF", mu: [1.75, 1.5, 1.22], den: true },
};
const LookCtx = React.createContext<TenLook>("demAm");
const useLook = () => LOOK[React.useContext(LookCtx)];
const kep = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Cảnh a: 91 khung nguồn; 6 khung cuối đi nhanh gấp 2 để lao qua chữ. Cảnh b: lao vào rồi về tốc độ thật.
const A_DAU = 12, A_DAI = 84;
const B_DAU = 4, B_DAI = 116;
export const MAU_DAI = A_DAI + B_DAI;
const khungA = (f: number) => Math.min(100, A_DAU + f + Math.max(0, f - (A_DAI - 7)));
const K_CUOI = 97; // khung nguồn cuối: máy dừng ở cửa phòng ngủ
const khungB = (f: number) => Math.min(K_CUOI, B_DAU + f + Math.min(f, 4));
const F_DUNG = K_CUOI - B_DAU - 4;

const css3d = (h: M3) =>
  `matrix3d(${[h[0][0], h[1][0], 0, h[2][0], h[0][1], h[1][1], 0, h[2][1], 0, 0, 1, 0, h[0][2], h[1][2], 0, h[2][2]].join(",")})`;
const ten = (c: "a" | "b", k: number) => staticFile(`premium/${c}/${String(k).padStart(4, "0")}.jpg`);

/** Footage đã hạ sáng: tối hơn, ấm hơn, để chữ là nguồn sáng của cảnh. lao > 0 = nhoè phóng theo hướng máy tiến. */
const Nen: React.FC<{ src: string; toi: number; lao: number; x: number; y: number }> = ({ src, toi, lao, x, y }) => {
  const L = useLook();
  const lop = lao > 0.01 ? Array.from({ length: 26 }, (_, i) => i) : [0];
  return (
    <AbsoluteFill style={{ filter: "url(#toi-am)" }}>
      {/* đường cong gamma: vùng giữa tối và ấm, đèn vẫn sáng */}
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="toi-am" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="gamma" exponent={1 + L.mu[0] * toi} amplitude={1.02} offset={0} />
            <feFuncG type="gamma" exponent={1 + L.mu[1] * toi} amplitude={1} offset={0} />
            <feFuncB type="gamma" exponent={1 + L.mu[2] * toi} amplitude={0.97} offset={0.012} />
          </feComponentTransfer>
        </filter>
      </svg>
      {lop.map((i) => (
        <Img key={i} src={src} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", opacity: i === 0 ? 1 : 1 / (i + 1),
          transformOrigin: `${x}% ${y}%`, transform: `scale(${1 + i * 0.0125 * lao})` }} />
      ))}
    </AbsoluteFill>
  );
};

const chu = (co: number): React.CSSProperties => ({
  position: "absolute", fontFamily: TOKEN.chu.tieuDe.family, fontSize: co * PX, letterSpacing: "-0.025em", lineHeight: 0.8, whiteSpace: "nowrap",
});

/** Mỗi chữ cái trượt ra từ sau mép tường rồi đứng lại; so le 2 khung. */
const DongTruot: React.FC<{ s: string; f: number; tu: number; co: number; mo?: boolean }> = ({ s, f, tu, co, mo }) => (
  <>
    {[...s].map((c, i) => {
      const p = interpolate(f, [tu + (s.length - i) * 2, tu + (s.length - i) * 2 + 20], [0, 1], { ...kep, easing: ease.bat });
      return (
        <span key={i} style={{ display: "inline-block", transform: `translateX(${(1 - p) * -(7.8 + i * 0.12) * PX}px)`, filter: mo ? undefined : `blur(${(1 - p) * 26}px)`, fontSize: co * PX }}>{c === " " ? "\u00A0" : c}</span>
      );
    })}
  </>
);

const CanhA: React.FC = () => {
  const L = useLook();
  const f = useCurrentFrame();
  const k = khungA(f);
  const d = A[k];
  const lao = interpolate(f, [A_DAI - 7, A_DAI - 1], [0, 1], { ...kep, easing: ease.truot });
  const toi = interpolate(f, [0, 16], [0.55, 1], kep);
  const [t0, t1, t2] = d.tuong;
  // bóng của phần chữ khuất sau tường cũng khuất: kéo dài mép tường xuống dưới sàn
  const t3 = t1[0] + ((t1[0] - t0[0]) / (t1[1] - t0[1])) * (4000 - t1[1]);
  const [, q1, q2] = d.quay;
  // vùng nhìn thấy được phía sau mép tường trái và mép quầy phải
  const chuCat = `polygon(${t0[0]}px -400px, 3000px -400px, 3000px 4000px, ${t2[0]}px 4000px, ${t2[0]}px ${t2[1]}px, ${t1[0]}px ${t1[1]}px)`;
  const bongCat = `polygon(${t1[0]}px ${t1[1]}px, ${q1[0]}px ${Math.min(q1[1], t1[1])}px, ${q1[0]}px ${q1[1]}px, ${q2[0]}px ${q2[1]}px, ${q2[0]}px 4000px, ${t3}px 4000px)`;
  const co = 2.62;
  const khoi = (guong: boolean) => (
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: css3d(guong ? d.guong : d.chu) }}>
      <div style={{ ...chu(co), color: L.chu, left: 0, bottom: guong ? undefined : 0, top: guong ? 0 : undefined, transform: guong ? "scaleY(1)" : undefined }}>
        {/* bản gương dùng cùng khối chữ, trục y đã lật trong ma trận nên đặt ngược từ chân chữ lên */}
        <div style={guong ? { position: "absolute", bottom: 0, left: 0 } : undefined}>
          <div><DongTruot s="Diamond" f={f} tu={2} co={co} mo={guong} /></div>
          <div style={{ marginLeft: `${1.28 * co * PX}px` }}><DongTruot s="Sky" f={f} tu={12} co={co} mo={guong} /></div>
        </div>
      </div>
    </div>
  );
  const sang = interpolate(f, [4, 34], [0, 1], kep);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Nen src={ten("a", k)} toi={toi} lao={lao} x={40} y={52} />
      <AbsoluteFill style={{ transformOrigin: "40% 52%", transform: `scale(${1 + 0.2 * lao})`, filter: lao > 0.01 ? `blur(${lao * 14}px)` : undefined, opacity: 1 - lao * 0.6 }}>
        <AbsoluteFill style={{ clipPath: bongCat, mixBlendMode: L.den ? "screen" : "multiply", opacity: L.den ? 0.42 : 0.26, filter: "blur(5px)" }}>{khoi(true)}</AbsoluteFill>
        {L.den ? <AbsoluteFill style={{ clipPath: chuCat, mixBlendMode: "screen", opacity: 0.55 * sang, filter: "blur(38px)" }}>{khoi(false)}</AbsoluteFill> : null}
        <AbsoluteFill style={{ clipPath: chuCat, filter: "blur(0.7px)" }}>{khoi(false)}</AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Instrument Serif VN đặt dấu hỏi của «ủ» hơi cao: cắt riêng dấu, hạ 0,075 em cho sát thân chữ. */
const Dau: React.FC<{ c: string }> = ({ c }) => c !== "ủ" ? <>{c}</> : (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ display: "inline-block", clipPath: "inset(0.36em -1em -1em -1em)" }}>ủ</span>
    <span style={{ position: "absolute", left: 0, top: "0.075em", clipPath: "inset(-1em -1em calc(100% - 0.36em) -1em)" }}>ủ</span>
  </span>
);

/** Chữ đèn gắn tường: quầng rộng + quầng hẹp hắt lên tường, thân chữ sáng. */
const DenTuong: React.FC<{ h: M3; dong: string[]; co: number; f: number; tu: number; soLe: number; quang: number; tat?: number }> = ({ h, dong, co, f, tu, soLe, quang, tat = 1e6 }) => {
  const L = useLook();
  const khoi = (mo: boolean) => (
    <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: css3d(h) }}>
      <div style={{ ...chu(co), color: L.chu, left: 0, bottom: 0, lineHeight: 0.9 }}>
        {dong.map((s, j) => (
          <div key={j}>
            {[...s].map((c, i) => {
              const bat = tu + (dong.slice(0, j).join("").length + i) * soLe;
              // đèn bật: chớp nhẹ một nhịp rồi sáng hẳn
              const p = interpolate(f, [bat, bat + 2, bat + 4, bat + 9], [0, 0.6, 0.35, 1], kep) * interpolate(f, [tat, tat + 2, tat + 4, tat + 9], [1, 0.45, 0.7, 0], kep);
              return <span key={i} style={{ opacity: p, filter: mo ? undefined : `blur(${(1 - p) * 10}px)` }}><Dau c={c} /></span>;
            })}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <>
      {L.den ? <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.7, filter: `blur(${quang}px)` }}>{khoi(true)}</AbsoluteFill> : null}
      {L.den ? <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.5, filter: `blur(${quang * 0.3}px)` }}>{khoi(true)}</AbsoluteFill> : null}
      <AbsoluteFill style={{ filter: "blur(0.7px)", mixBlendMode: L.den ? undefined : "multiply", opacity: L.den ? 1 : 0.92 }}>{khoi(false)}</AbsoluteFill>
    </>
  );
};

const NGU = "Vạn Phúc City";
const CanhB: React.FC = () => {
  const f = useCurrentFrame();
  const k = khungB(f);
  const lao = interpolate(f, [0, 6], [0.8, 0], { ...kep, easing: ease.bat });
  const het = interpolate(f, [B_DAI - 9, B_DAI - 1], [1, 0], kep);
  const d = B[k];
  // sau khung cuối: máy giảm tốc rồi dừng (đẩy tới tắt dần, nối đúng tốc độ đi)
  const tre = Math.max(0, f - F_DUNG);
  const day = 1 + 0.009 * 7 * (1 - Math.exp(-tre / 7));
  const cua = `polygon(${d.cua.map((q) => `${q[0]}px ${q[1]}px`).join(", ")})`;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: het, transformOrigin: "40% 48%", transform: `scale(${day})` }}>
        <Nen src={ten("b", k)} toi={1} lao={lao} x={45} y={50} />
        {f < 56 ? <DenTuong h={d.chu} dong={["2 phòng", "ngủ"]} co={2.3} f={f} tu={3} soLe={1.1} quang={46} tat={45} /> : null}
        {/* chữ nằm trên tường phòng ngủ, khung cửa thật che mép */}
        {k > 48 ? <AbsoluteFill style={{ clipPath: cua }}><DenTuong h={d.ngu} dong={[NGU]} co={duLieu.rong_ngu / 5.1} f={f} tu={52} soLe={0.7} quang={22} /></AbsoluteFill> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MauPremium: React.FC<{ look: TenLook }> = ({ look }) => {
  const f = useCurrentFrame();
  return (
    <LookCtx.Provider value={look}>
    <AbsoluteFill style={{ background: "#000" }}>
      <FontHeThong />
      {f < A_DAI ? <CanhA /> : <CanhBTre />}
      <Grain />
      <Audio src={staticFile("diamond/nhac.wav")} volume={(x) => interpolate(x, [0, 10, MAU_DAI - 24, MAU_DAI - 1], [0, 0.5, 0.5, 0], kep)} />
      <Sequence from={2}><Audio src={staticFile("diamond/shimmer.wav")} volume={0.35} /></Sequence>
      <Sequence from={A_DAI - 12}><Audio src={staticFile("diamond/whoosh.wav")} volume={0.6} /></Sequence>
      <Sequence from={A_DAI + 5}><Audio src={staticFile("diamond/click.wav")} volume={0.5} /></Sequence>
      <Sequence from={A_DAI + 50}><Audio src={staticFile("diamond/shimmer.wav")} volume={0.25} /></Sequence>
    </AbsoluteFill>
    </LookCtx.Provider>
  );
};

const CanhBTre: React.FC = () => <Sequence from={A_DAI} layout="none"><CanhB /></Sequence>;
