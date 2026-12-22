// palm-carry v2 (22/12/2026): giữ nguyên vị trí v1 anh Long đã duyệt, nâng CHỮ. Lời anh: «Chú trọng thêm về font, về màu chữ, net chữ, hiệu ứng chữ nhé».
//  font: mỗi look một cặp tương phản, đủ dấu Việt (Archivo, Fraunces, Big Shoulders, đều OFL)
//  nét : đổi bằng TRỤC font (bề rộng, độ đậm) theo khoảng cách hai tay, không kéo méo
//  màu : lấy từ đồ trong cảnh (chậu đỏ, ly xanh), chữ dẫn là sắc rất tối của cùng màu
//  hiệu ứng: vệt sáng chạy theo tay; «cũ» gầy và phai đi, «mới.» đậm lên và sáng ra
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A0, A1, B0, B1, DINH, PHAI, TAY_P, TAY_T, TRAI, theo } from "./HuPalmCarry";
import BE_NGANG from "./be-ngang.json";

const PHONG: Array<[string, string, FontFaceDescriptors]> = [
  ["ArchivoP", "Archivo.ttf", { weight: "100 900", stretch: "62% 125%" }],
  ["FrauncesP", "Fraunces.ttf", { weight: "100 900" }],
  ["FrauncesP", "Fraunces-Italic.ttf", { weight: "100 900", style: "italic" }],
  ["BigP", "BigShoulders.ttf", { weight: "100 900" }],
];
const cho = delayRender("font palm v2");
Promise.all(PHONG.map(([t, f, d]) => new FontFace(t, `url(${staticFile(`premium50/fonts/${f}`)})`, d).load().then((x) => document.fonts.add(x)))).then(() => continueRender(cho)).catch((e) => cancelRender(e));

export type Look = "son" | "ngoc" | "muc";
const kep = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const muot = { ...kep, easing: Easing.inOut(Easing.cubic) };
const nay = (k: number, bd: number) => interpolate(k, [bd, bd + 7, bd + 13], [0.15, 1.06, 1], kep);
const RONG = 900;
const MAU: Record<Look, { toi: string; chinh: string; dam: string; sang: string }> = {
  son: { toi: "#3B130E", chinh: "#C9301C", dam: "#8F1A10", sang: "#FFB79A" },
  ngoc: { toi: "#0B2E2B", chinh: "#0E7268", dam: "#083F3A", sang: "#A9EFDC" },
  muc: { toi: "#17181A", chinh: "#17181A", dam: "#17181A", sang: "#C9301C" },
};
/** vệt sáng đứng ở vị trí q (0..1) trong ruột chữ */
const ruot = (m: { chinh: string; dam: string; sang: string }, q: number): React.CSSProperties => {
  const c = q * 100;
  return { backgroundImage: `linear-gradient(102deg,${m.dam} ${c - 60}%,${m.chinh} ${c - 24}%,${m.sang} ${c}%,${m.chinh} ${c + 24}%,${m.dam} ${c + 75}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
};
const font = (l: Look, wg: number, wd = 100): React.CSSProperties =>
  l === "son" ? { fontFamily: "ArchivoP", fontVariationSettings: `'wght' ${wg}, 'wdth' ${wd}`, letterSpacing: "-0.035em" }
    : l === "ngoc" ? { fontFamily: "FrauncesP", fontOpticalSizing: "none", fontVariationSettings: `'opsz' 144, 'SOFT' 0, 'WONK' 0, 'wght' ${wg}`, letterSpacing: "-0.03em" }
      : { fontFamily: "BigP", fontOpticalSizing: "none", fontVariationSettings: `'opsz' 72, 'wght' ${wg}`, letterSpacing: "-0.012em" };
const TRAC: Record<Look, number> = { son: -0.035, ngoc: -0.03, muc: -0.012 };
const BANG = { son: BE_NGANG.archivo, ngoc: BE_NGANG.fraunces, muc: BE_NGANG.big } as Record<Look, number[][]>;
const emNgang = (l: Look, truc: number) => interpolate(truc, BANG[l].map((a) => a[0]), BANG[l].map((a) => a[1]), kep) + TRAC[l] * 8;
const dem: React.CSSProperties = { display: "inline-block", padding: "0.3em 0.08em 0.28em", margin: "-0.3em -0.08em -0.28em", whiteSpace: "nowrap", lineHeight: 1 };
const bong = (co: number) => `drop-shadow(0 ${co * 0.02}px ${co * 0.05}px rgba(20,16,12,.28))`;
const Clip: React.FC<{ tu: number }> = ({ tu }) => <OffthreadVideo src={staticFile("premium50/tay-ngua.mp4")} startFrom={tu} muted />;

const DoanA: React.FC<{ look: Look }> = ({ look }) => {
  const k = useCurrentFrame() + A0;
  const m = MAU[look];
  const [x, y] = theo(DINH, k);
  const len = interpolate(k, [147, 155], [0, 1], muot);
  const L = theo(TRAI, k)[0]; const R = theo(PHAI, k)[0];
  const giua = interpolate(k, [152, 161], [(L + R) / 2, 540], muot);
  const khoang = Math.max(20, Math.min(RONG, R - L - 40));
  const p = khoang / RONG;
  // tay mở nửa đầu: chữ lớn đều; nửa sau: trục font nở theo tay
  const [nho, to] = look === "son" ? [62, 125] : [100, 900];
  const truc = interpolate(p, look === "son" ? [0.5, 1] : [0.35, 1], [nho, to], kep);
  const co = RONG / emNgang(look, to);
  const s = Math.min(1, khoang / (emNgang(look, truc) * co));
  const sau = Math.max(0, k - 161);
  const quet = k < 162 ? interpolate(p, [0, 1], [0.1, 1.15]) : interpolate(k, [172, 206], [-0.35, 1.35], muot); // vệt sáng chạy theo tay, rồi quét thêm một lượt
  const chan = look === "muc" ? 506 : 520;
  const wMo = interpolate(k, [127, 146], look === "ngoc" ? [100, 300] : [100, 190], muot);
  const coMo = look === "muc" ? 250 : look === "son" ? 230 : 250;
  const chuCai = look === "muc" ? "RỘNG RA." : "rộng ra.";
  return (
    <AbsoluteFill>
      <Clip tu={A0} />
      {k >= 127 ? (
        <div style={{ position: "absolute", left: x * (1 - len) + 540 * len, top: (y - 14) * (1 - len) + chan * len }}>
          <div style={{ transform: `translate(-50%,-100%) scale(${nay(k, 127) * (1 + 0.0005 * sau)})`, transformOrigin: "50% 100%", opacity: interpolate(k, [127, 130], [0, 1], kep), fontSize: coMo, lineHeight: 0.9, paddingTop: "0.25em", color: m.toi, whiteSpace: "nowrap", ...(look === "ngoc" ? { ...font("ngoc", wMo), fontStyle: "italic" } : look === "son" ? font("son", wMo, 100) : font("muc", wMo)) }}>{look === "muc" ? "MỞ" : "mở"}</div>
        </div>
      ) : null}
      {k >= 151 ? (
        <div style={{ position: "absolute", left: giua, top: chan + (look === "muc" ? 26 : 14), opacity: interpolate(k, [151, 154], [0, 1], kep), filter: bong(co) }}>
          <div style={{ transform: `translateX(-50%) scale(${s * (1 + 0.0005 * sau)})`, transformOrigin: "50% 40%", fontSize: co }}>
            {look === "muc" ? (
              <span style={{ ...dem, ...font("muc", truc), color: m.chinh }}>
                {[...chuCai].map((c, i) => {
                  const g = k - 152 - Math.abs(i - 3.5) * 1.1; // bật từ giữa ra hai phía như tay
                  return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", color: c === "." ? m.sang : undefined, transform: `translateY(${interpolate(g, [0, 8], [0.42, 0], { ...kep, easing: Easing.out(Easing.back(1.6)) })}em)`, opacity: interpolate(g, [0, 3], [0, 1], kep) }}>{c}</span>;
                })}
              </span>
            ) : (
              <span style={{ ...dem, ...font(look, look === "son" ? 860 : truc, truc), ...ruot(m, quet) }}>{chuCai}</span>
            )}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
const DoanB: React.FC<{ look: Look }> = ({ look }) => {
  const k = useCurrentFrame() + B0;
  const m = MAU[look];
  const [xt, yt] = theo(TAY_T, k); const [xp, yp] = theo(TAY_P, k);
  const hoa = look === "muc";
  // «cũ» gầy đi và phai; «mới.» đậm lên và sáng
  const wCu = interpolate(k, [262, 280], [760, 160], muot);
  const wMoi = interpolate(k, [264, 280], [160, 880], muot);
  const coCu = hoa ? 210 : 176; const coMoi = hoa ? 172 : look === "son" ? 132 : 146;
  const phai = interpolate(k, [264, 282], [1, 0.62], kep);
  return (
    <AbsoluteFill>
      <Clip tu={B0} />
      {k >= 257 ? <div style={{ position: "absolute", left: 175 + (xt - 110) * 0.7, top: yt - 22 }}><div style={{ ...font(look, wCu, 100), fontSize: coCu, lineHeight: 0.92, color: m.toi, opacity: interpolate(k, [257, 260], [0, 1], kep) * phai, transform: `translate(-50%,-100%) scale(${nay(k, 257)})`, transformOrigin: "30% 100%", whiteSpace: "nowrap", fontStyle: look === "ngoc" ? "italic" : "normal" }}>{hoa ? "CŨ" : "cũ"}</div></div> : null}
      {k >= 262 ? <div style={{ position: "absolute", left: 1046 + (xp - 985) * 0.7, top: yp - 14, filter: bong(coMoi) }}><div style={{ transform: `translate(-100%,-100%) scale(${nay(k, 262)})`, transformOrigin: "80% 100%", opacity: interpolate(k, [262, 265], [0, 1], kep), fontSize: coMoi }}><span style={{ ...dem, ...font(look, wMoi, look === "son" ? 105 : 100), letterSpacing: look === "muc" ? "0.02em" : "0.035em", /* râu ơ không dính i */ ...(hoa ? { color: m.sang } : ruot(m, interpolate(k, [266, 290], [-0.2, 1.2], muot))) }}>{hoa ? "MỚI." : "mới."}</span></div></div> : null}
    </AbsoluteFill>
  );
};
export const HuPalmCarryV2: React.FC<{ look: Look }> = ({ look }) => (
  <AbsoluteFill style={{ backgroundColor: "#1F1A14" }}>
    <Sequence durationInFrames={A1 - A0}><DoanA look={look} /></Sequence>
    <Sequence from={A1 - A0} durationInFrames={B1 - B0}><DoanB look={look} /></Sequence>
  </AbsoluteFill>
);
