// kien-truc-b.guong.tsx: máy quay chung cho nhiều mặt chữ và chất chữ gương màu của walk-through-planes.
//   mayNhin + matSan + matDung: hai mặt chữ tính từ CÙNG một máy, nên chữ sàn và chữ đứng luôn vuông góc với nhau trong 3D.
//   GuongChu: chữ như gương màu, soi nền phía sau rồi đảo sáng tối. Nền đổi hay có vật đi qua thì chữ tự đổi màu.
//   Trộn màu với nền: từ đây tới nền không thẻ cha nào được có transform, opacity, filter, mask.
import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { xepKhoi } from "../ChuMo";
import { trangThai } from "../dong";
import { chiaTu } from "../khoa";
import { type BonGoc, type Diem, gocLuc, maTran } from "../mat";
import { VAI, type Vai, doChu, kheTu, useFontSan } from "../phong";
import type { Mieng } from "../xep";

// ───────── máy quay: x sang phải, y lên cao, z ra xa. Đơn vị = độ cao của máy so với sàn ─────────
export type May = { /** tiêu cự, px trên khung rộng 1080 */ f: number; /** cúi xuống, độ */ cui: number; /** nghiêng khung, độ */ lan?: number; /** chỗ đứng */ x?: number; z?: number; /** tâm khung hình */ tam?: Diem };
/** Máy giải từ khung gốc 112 (khung 61): chữ sàn và chữ đứng chấm riêng, ra cùng một góc quay 21,9 và 22,0 độ. */
export const MAY_112: May = { f: 798, cui: 36.7 };
export type Vat3 = readonly [number, number, number];
const RAD = Math.PI / 180;
/** Chiếu một điểm lên khung; `sau` là độ sâu trước ống kính, <= 0 là nằm sau máy. */
export const chieu = (m: May, [x, y, z]: Vat3): { diem: Diem; sau: number } => {
  const [c, s] = [Math.cos(m.cui * RAD), Math.sin(m.cui * RAD)]; const [cl, sl] = [Math.cos((m.lan ?? 0) * RAD), Math.sin((m.lan ?? 0) * RAD)];
  const [px, py, pz] = [x - (m.x ?? 0), 1 - y, z - (m.z ?? 0)];
  const [ky, kz] = [c * py - s * pz, s * py + c * pz]; const [tx, ty] = m.tam ?? [540, 960];
  return { diem: [tx + (m.f * (cl * px - sl * ky)) / kz, ty + (m.f * (sl * px + cl * ky)) / kz], sau: kz };
};
export type ChoDat = { /** góc trái dưới của khối chữ */ x: number; y?: number; z: number; /** đầu phải lùi ra xa, độ */ quay: number; /** bề ngang và bề cao khối trong không gian */ rong: number; cao: number };
const bonGoc = (m: May, ds: Vat3[]): BonGoc | null => { const p = ds.map((d) => chieu(m, d)); return p.some((q) => q.sau < 0.06) ? null : (p.map((q) => q.diem) as unknown as BonGoc); };
/** Mặt nằm bẹp trên sàn. null khi đã lọt ra sau máy. */
export const matSan = (m: May, { x, y = 0, z, quay, rong, cao }: ChoDat): BonGoc | null => { const [c, s] = [Math.cos(quay * RAD), Math.sin(quay * RAD)]; const d = (u: number, w: number): Vat3 => [x + u * c - w * s, y, z + u * s + w * c]; return bonGoc(m, [d(0, cao), d(rong, cao), d(rong, 0), d(0, 0)]); };
/** Mặt dựng thẳng, vuông góc với sàn. */
export const matDung = (m: May, { x, y = 0, z, quay, rong, cao }: ChoDat): BonGoc | null => { const [c, s] = [Math.cos(quay * RAD), Math.sin(quay * RAD)]; const d = (u: number, w: number): Vat3 => [x + u * c, y + w, z + u * s]; return bonGoc(m, [d(0, cao), d(rong, cao), d(rong, 0), d(0, 0)]); };
/** Quỹ đạo bốn góc theo từng khung khi máy đi: dùng cho `dan`. Hết đường (mặt ra sau máy) thì dừng ở khung cuối còn thấy. */
export const theoMay = (mat: (m: May) => BonGoc | null, may: (k: number) => May, soKhung: number): BonGoc[] => { const ra: BonGoc[] = []; for (let k = 0; k < soKhung; k++) { const g = mat(may(k)); if (!g) break; ra.push(g); } if (!ra.length) throw new Error("theoMay: mặt chữ nằm sau máy ngay từ đầu"); return ra; };

// ───────── gương màu ─────────
/** Màu chữ = `goc` trừ `DOC` lần màu nền, cắt ở 0. Đo ở 112: trên nền tối ra màu nhạt, trên tường đỏ ngả chanh, trên cửa trắng thành đen. */
export type MauGuong = readonly [number, number, number];
const DOC = 1.6;
export const GUONG = { /** «Nicki Minaj» */ xanh: [172, 309, 320], /** «Justin» */ vang: [326, 328, 216], /** «680 Mirror» */ trang: [302, 300, 285] } as const satisfies Record<string, MauGuong>;
/** Ngưỡng bị trừ sau khi đảo nền: đảo, trừ ngưỡng (lighten rồi difference), nhân 1,6 (color-dodge). */
const nguong = (m: MauGuong) => `rgb(${m.map((v) => Math.round(255 * Math.min(1, Math.max(0, 1 - v / 255 / DOC)))).join(",")})`;
const NHAN = `rgb(${Array(3).fill(Math.round(255 * (1 - 1 / DOC))).join(",")})`;
export type CanhDay = { /** dời của cạnh dày, px của khối */ dx: number; dy: number; dam: number; /** bóng mềm sát chữ */ nhoe: number };

const LE = 0.35;
type LopVe = { m: Mieng; mau: string; tron?: React.CSSProperties["mixBlendMode"]; duc: number; nhoe: number; mat: string; x: number; y: number; canh?: CanhDay };
const Lop: React.FC<LopVe> = ({ m, mau, tron, duc, nhoe, mat, x, y, canh }) => {
  const id = "gu" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const v: Vai = VAI[m.vai]; const { len, xuong } = doChu(m.s, m.vai, m.co); const chan = (2 * m.co - (len + xuong)) / 2 + len;
  const n = canh ? Math.max(2, Math.ceil(Math.hypot(canh.dx, canh.dy) / 1.2)) : 0;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, transformOrigin: "0 0", transform: mat, mixBlendMode: tron }}>
      <div style={{ position: "absolute", left: x + m.x - LE * m.co, top: y + m.y - chan, height: 2 * m.co, opacity: duc, filter: canh || nhoe > 0.15 ? `url(#${id})` : undefined }}>
        {canh || nhoe > 0.15 ? (
          <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-30%" y="-40%" width="160%" height="180%" colorInterpolationFilters="sRGB">
            {canh ? <>
              {/* cạnh dày: nhiều bản dời nối nhau, khoét bỏ phần dưới mặt chữ để không làm bẩn nền mà gương soi */}
              {Array.from({ length: n }, (_, i) => <feOffset key={i} in="SourceGraphic" dx={(canh.dx * (i + 1)) / n} dy={(canh.dy * (i + 1)) / n} result={`d${i}`} />)}
              <feMerge result="day">{Array.from({ length: n }, (_, i) => <feMergeNode key={i} in={`d${i}`} />)}</feMerge>
              <feComponentTransfer in="day" result="canh"><feFuncA type="linear" slope={canh.dam} /></feComponentTransfer>
              <feOffset in="SourceGraphic" dx={canh.dx * 1.5} dy={canh.dy * 1.5} result="xa" /><feGaussianBlur in="xa" stdDeviation={canh.nhoe} result="mem" />
              <feComponentTransfer in="mem" result="bong"><feFuncA type="linear" slope={0.45} /></feComponentTransfer>
              <feMerge result="ca"><feMergeNode in="bong" /><feMergeNode in="canh" /></feMerge>
              <feComposite in="ca" in2="SourceGraphic" operator="out" />
            </> : <feGaussianBlur stdDeviation={nhoe} />}
          </filter></svg>
        ) : null}
        <span style={{ display: "inline-block", whiteSpace: "pre", padding: `0 ${LE}em`, fontFamily: v.ho, fontWeight: v.net, fontStyle: v.nghieng ? "italic" : "normal", fontSize: m.co, lineHeight: 2, letterSpacing: `${v.gian}em`, wordSpacing: `${kheTu(m.s, v)}em`, color: mau }}>{m.s}</span>
      </div>
    </div>
  );
};

export type GuongChuProps = { /** kiểu xếp khối đã khai trong KIEU */ kieu: string; /** | xuống dòng */ cau: string; /** cỡ khối trên mặt phẳng, px */ rong: number; cao: number; dan: BonGoc | readonly BonGoc[]; /** màu gương từng dòng; thiếu thì lặp màu cuối */ guong: readonly MauGuong[]; canh?: CanhDay; /** khung từng từ vào, tính từ bd */ moc: number[]; bd: number; kt?: number };
export const GuongChu: React.FC<GuongChuProps> = ({ kieu, cau, rong, cao, dan, guong, canh, moc, bd, kt }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const san = useFontSan(); const k = ((f - bd) * 30) / fps;
  const x = useMemo(() => (san ? xepKhoi(kieu, cau, rong, cao, { nen: "toi", luiDuoi: 0 }) : null), [san, kieu, cau, rong, cao]);
  if (!x || k < 0) return null;
  const { K, khoi, soTu } = x;
  if (moc.length !== soTu) throw new Error(`GuongChu: câu có ${soTu} từ mà moc có ${moc.length} mốc`);
  if (typeof (dan[0] as readonly unknown[])[0] !== "number" && f - bd >= dan.length) return null; // máy đã bước qua
  const cho = chiaTu(khoi.mieng.map((m) => m.soTu)); const mat = maTran(rong, cao, gocLuc(dan, f - bd));
  const [gx, gy] = [(rong - khoi.rong) / 2, (cao - khoi.cao) / 2]; const ham = typeof K.ra === "function" ? K.ra : () => null;
  return <>{khoi.mieng.map((m, i) => {
    const vao = (moc[cho[i].tu] * 30) / fps; const ra = kt === undefined ? undefined : { kieu: "rieng" as const, k: ((kt - bd) * 30) / fps - vao, ham };
    const s = trangThai({ k: k - vao, vao: m.vao, ra }); if (!s || s.duc <= 0) return null;
    const t = nguong(guong[Math.min(m.hang, guong.length - 1)]); const chung = { m, mat, x: gx, y: gy, duc: s.duc, nhoe: Math.max(s.nhoeX, s.nhoeY) };
    return <React.Fragment key={i}>{canh ? <Lop {...chung} mau="#050607" canh={canh} /> : null}<Lop {...chung} mau="#fff" tron="difference" /><Lop {...chung} mau={t} tron="lighten" /><Lop {...chung} mau={t} tron="difference" /><Lop {...chung} mau={NHAN} tron="color-dodge" /></React.Fragment>;
  })}</>;
};
