// khoa-dong-b.tsx: bốn kiểu nhóm khoa-dong-b, học từ @melissaortarealtor.
// Số đo: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md; ảnh gốc: work/2026-12-24-chu-melissaorta/day/<mốc>/{vao,giua,net,ra}.jpg.
// Gọi qua ChuMo: themed-three-font-stack, still-quote-anchor, tight-two-line-caption.
// Component: BaFontTheoDe (themed-three-font-stack đủ giọt sáp chảy, xoắn ốc trong O, đuôi vẩy; gọi thẳng ChuMo thì chỉ có chữ trơn),
// PhuDeMotTu (one-word-running-caption: một từ/cụm mỗi lúc, đổi cứng theo lời).
// Đảo màu nền: không kiểu nào dùng difference; không bọc thẻ cha có transform/opacity/filter.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type HopChu, VeLop, xepKhoi } from "../ChuMo";
import { type TrangThai, type Vao, VAO, noiBang, trangThai } from "../dong";
import { type Bong, type HangXep, type Mieng, type Nhom, beNgangNhom, chu, doc, gop, ngang } from "../xep";
import { type Cot, type Cum, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { type TenVai, VAI, type Vai, doChu, kheTu, useFontSan } from "../phong";

/* ---------- vai chữ thêm (phong.ts chưa có; tên kdb để không đụng nhóm khác) ---------- */
const VAI_THEM = {
  kdbPop7Rong: { ho: "MoPoppins", net: 700, gian: -0.02 },
  kdbSap: { ho: "MoInterTight", net: 900, gian: 0.025, ep: 0.76 },
  kdbSerif8: { ho: "MoPlayfair", net: 700, gian: -0.03 },
} as const satisfies Record<string, Vai>;
Object.assign(VAI, VAI_THEM);
const v = (t: keyof typeof VAI_THEM) => t as unknown as TenVai;

/* ---------- mảnh ghép ---------- */
const loi = (d: Cum[]) => d.map((c) => c.s).join(" ");
const tra = (b: readonly number[], k: number) => {
  const i = Math.min(b.length - 1, Math.max(0, Math.floor(k)));
  const j = Math.min(b.length - 1, i + 1);
  return b[i] + (b[j] - b[i]) * Math.min(1, Math.max(0, k - i));
};
type MiengTre = Mieng & { tre?: number };
const treOf = (m: Mieng) => (m as MiengTre).tre ?? 0;

// ───────── 1. themed-three-font-stack (054 «that's just / A BUNCH OF / HOCUS POCUS») ─────────
// Đo ảnh gốc 054 (vao/giua/net/ra): 3 dòng, canh giữa, bề rộng 577/660/915 (0,63/0,72/1);
// chân dòng cách đều ~129 px; dòng 1 sans trắng 700-800 (x-height ~70, cap ~91); dòng 2 chữ sáp chảy đậm
// (A, OF trắng · BUNCH đen, cap ~108, giọt chảy thò ~15); dòng 3 serif tím #8A0A92 cap ~111, rộng ~915 (85% khung);
// bóng mềm nhỏ 3/3/4/0,35; vào từ dưới D~185 trong 9 khung, nhoè dọc ~40 px khung đầu, mờ 0,15→1;
// lệch giờ theo lời [0,3,3,4,7,13,17] khung; khối lớn dần 1→1,25 lần từ +500 đến +700 ms rồi đứng;
// ra trôi lên ~55 px, mờ + nhoè dọc ~40 px trong 9 khung, dòng trên mờ trước dòng dưới.
/** giờ vào theo dòng (đo lại 27/12), để câu Việt khác số từ không xô nhịp: dòng đầu, dòng sáp, dòng cuối */
const TRE_THEME = [[0, 3, 3], [6, 7, 10], [16, 20]] as const;
const treTheme = (vai: 0 | 1 | 2, j: number) => TRE_THEME[vai][j] ?? TRE_THEME[vai][TRE_THEME[vai].length - 1] + 3 * (j - TRE_THEME[vai].length + 1);
const VAO_THEME: Vao = {
  D: 185, r: 0.72, mo: 6, huong: "len", nhoe: 0.5,
  bang: [185, 144, 106, 71, 47, 29, 20, 8, 5, 0],
};
const VIEN_SAP = 0.06; // em: đắp nét cho dày như sáp
/** số giả ngẫu nhiên 0-1, cố định theo chỗ: khung nào cũng ra cùng một giọt */
const nhieu = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const chuKhongThanh = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
type Giot = { x: number; dai: number; be: number };
const CO_DO = 200; // cỡ dùng để đo, mọi trị số trả về theo em
/** Giọt sáp dưới chân chữ: chỉ ở cột mực chạm chân dòng, tránh dấu nặng và chỗ sát dấu nặng. */
const giotSap = (s: string, vai: TenVai): Giot[] => {
  const { cot } = doChu(s, vai, CO_DO);
  const e = (x: number) => x * CO_DO;
  const duoc = (i: number) => cot.duoi[i] > -e(0.02) && cot.duoi[i] < e(0.05) && cot.dDuoi[i] === 0;
  const ra: Giot[] = [];
  for (let i = Math.round(e(0.02)); i < cot.duoi.length - e(0.02); ) {
    const h = nhieu(i + s.length * 31);
    const gan = Math.round(e(0.02));
    if (duoc(i) && duoc(i - gan) && duoc(i + gan)) {
      let nang = false;
      for (let j = Math.max(0, i - Math.round(e(0.08))); j < Math.min(cot.duoi.length, i + e(0.08)); j++) if (cot.dDuoi[j]) nang = true;
      if (!nang) ra.push({ x: (cot.x0 + i) / CO_DO, dai: 0.06 + 0.14 * h * h, be: 0.022 + 0.014 * nhieu(i + 7) });
      i += Math.round(e(0.045 + 0.04 * nhieu(i + 3)));
    } else i += 2;
  }
  return ra;
};
/** Đuôi vẩy bên trái chỉ hợp chữ có thân đứng ở mép trái. */
const coVay = (s: string) => /^[HKBDĐEFIPRL]/.test(chuKhongThanh(s));
const VAY = 0.27; // em, đuôi thò ra trái
const cotVay = (co: number): Cot => { const n = Math.round(VAY * co); return { x0: -n, tren: new Float64Array(n).fill(0.4 * co), duoi: new Float64Array(n).fill(-0.2 * co), dTren: new Uint8Array(n), dDuoi: new Uint8Array(n) }; };
const dungTheme: KieuMo["dung"] = (cau) => {
  const CO = [131, 148, 157];
  const soDong = cau.length;
  const hang = cau.map((d, i): Nhom => {
    const laCuoi = soDong > 1 && i === soDong - 1;
    const laGiua = i > 0 && !laCuoi;
    const ws = tuTrong(loi(d));
    const co = laCuoi ? CO[2] : laGiua ? CO[1] : CO[0];
    const cac = ws.map((t, j): Nhom => {
      const tre = treTheme(laCuoi ? 2 : laGiua ? 1 : 0, j);
      if (laCuoi) {
        const n = chu(t, v("kdbSerif8"), co, VAO_THEME, { ton: { mau: "#8A0A92" }, soTu: 1, tre, lop: 5 } as Partial<Mieng>);
        return j === 0 && coVay(t) ? { ...n, cot: gop([n, { mieng: [], cot: cotVay(co) }]).cot } : n;
      }
      if (laGiua) {
        // «A BUNCH OF»: từ ngoài trắng, từ giữa đen (vừa đậm vừa đắp nét cho giống mực chảy)
        const den = ws.length === 1 ? true : ws.length === 2 ? j === 1 : j > 0 && j < ws.length - 1;
        const n = chu(t, v("kdbSap"), co, VAO_THEME, { ton: den ? "den" : "trang", vien: VIEN_SAP * co, soTu: 1, tre, lop: den ? 3 : 4 } as Partial<Mieng>);
        // giọt chảy tính vào mực: dấu của dòng dưới không rơi vào giọt
        const duoi = n.cot.duoi.slice();
        for (const g of giotSap(t, v("kdbSap"))) for (let q = -4; q <= 4; q++) { const c = Math.round(g.x * co - n.cot.x0) + q; if (c >= 0 && c < duoi.length) duoi[c] = Math.max(duoi[c], g.dai * co); }
        return { ...n, cot: { ...n.cot, duoi } };
      }
      return chu(t, "popDam7", co, VAO_THEME, { soTu: 1, tre, lop: 1 } as Partial<Mieng>);
    });
    return ngang(cac, (laGiua ? 0.2 : 0.15) * co);
  });
  const rong = Math.max(...hang.map(beNgangNhom));
  return doc(hang.map((n, i): HangXep => {
    const laCuoi = soDong > 1 && i === soDong - 1;
    const laGiua = i > 0 && !laCuoi;
    const co = laCuoi ? CO[2] : laGiua ? CO[1] : CO[0];
    const lui = Math.round((rong - beNgangNhom(n)) / 2);
    return {
      n, lui, khe: 4, de: 0.14 * co, cat: 5, buoc: 129, nguong: 1.1 * co,
      cacLui: [0, -24, 24, -48, 48].map((dx) => lui + dx),
    };
  }));
};
const raTheme = (g: number) => {
  // cả chồng cùng trôi lên nhanh dần, tới khung 5 mới bắt đầu tan
  if (g >= 11) return null;
  return { y: tra([0, -2, -5, -10, -17, -27, -41, -59, -81, -105, -130], g), duc: tra([1, 1, 1, 1, 0.97, 0.88, 0.72, 0.54, 0.36, 0.2, 0.08], g), nhoeY: tra([0, 0, 0, 0, 1, 4, 8, 12, 15, 18, 20], g) };
};
const LON_THEME = [0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 0.75, 0.755, 0.76, 0.765, 0.77, 0.775, 0.785, 0.8, 0.82, 0.88, 0.92, 0.94, 0.955, 0.968, 0.975, 0.982, 0.99, 1] as const;
const DAY_THEME = [262, 258, 254, 249, 228, 213, 201, 190, 180, 169, 157, 145, 134, 121, 86, 63, 47, 34, 25, 18, 12, 8, 4, 0] as const;
/** Phần đuôi: chồng chữ còn bị đẩy lên mềm thêm khoảng 8 khung sau khi từ cuối tới. */
const DUOI_THEME = noiBang([[0, 28], [21, 28], [24, 15], [28, 3], [31, 0]]);
const themedThree: KieuMo = {
  nguon: "054 «that's just / A BUNCH OF / HOCUS POCUS», bản tiếng Việt",
  dung: dungTheme,
  nhip: (_i, m) => treOf(m),
  ra: raTheme,
  raLech: (i, n) => (n <= 1 ? 0 : (2 * i) / (n - 1)),
  bong: [3, 4, 4, 0.35],
  khoi: (k) => {
    // gốc lớn dần 1,25 lần từ +500 đến +700 ms: mô phỏng bằng 0,8 → 1 so với cỡ chữ đã đo lúc yên
    // 27/12 đo lại từng khung: dòng mới tới thì đẩy cả chồng lên, mạnh nhất lúc từ cuối dòng hai đụng vào (khung 13-16)
    return { tiLe: tra(LON_THEME, k + 2), y: 0.6 * tra(DAY_THEME, k + 2) + tra(DUOI_THEME, k + 2) }; // gốc đẩy trọn quãng; đầu người mẫu Việt cao hơn trong khung nên lấy 0,6 cho chữ khỏi chui sau đầu
  },
};

type TrangTri = { m: Mieng; s: TrangThai; x: number; y: number; tam: [number, number]; tiCa: number; vay: boolean; bong: Bong | null };
/** Một từ vẽ bằng SVG để thêm được giọt sáp (dòng giữa) hoặc xoắn ốc và đuôi vẩy (dòng cuối). Gốc toạ độ = điểm đặt bút. */
const TuTrangTri: React.FC<TrangTri> = ({ m, s, x, y, tam, tiCa, vay, bong }) => {
  const id = "ba" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const vai: Vai = VAI[m.vai];
  const { co } = m;
  const sap = m.vai === v("kdbSap");
  const mau = typeof m.ton === "object" && "mau" in m.ton ? m.ton.mau : m.ton === "den" ? "#000000" : "#FFFFFF";
  const rong = doChu(m.s, m.vai, co).rong;
  const hop4 = { x: -0.6 * co, y: -1.5 * co, width: rong + 1.2 * co, height: 2.2 * co };
  const chuVe = (
    <text x={0} y={0} fill={mau} stroke={m.vien ? mau : undefined} strokeWidth={m.vien} strokeLinejoin="round" transform={vai.ep ? `scale(${vai.ep} 1)` : undefined}
      style={{ fontFamily: vai.ho, fontWeight: vai.net, fontSize: co, letterSpacing: `${vai.gian * co}px`, wordSpacing: `${kheTu(m.s, vai) * co}px`, whiteSpace: "pre" }}>{m.s}</text>
  );
  const o = sap ? [] : timO(m.s, m.vai);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 1, height: 1, opacity: s.duc, transform: `scale(${(s.tiLe * tiCa).toFixed(4)}) translate(${s.x.toFixed(2)}px,${s.y.toFixed(2)}px)`, transformOrigin: `${tam[0] - x}px ${tam[1] - y}px`, filter: bong ? `drop-shadow(${bong[0]}px ${bong[1]}px ${bong[2]}px rgba(0,0,0,${bong[3]}))` : undefined }}>
      <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <filter id={`${id}n`} filterUnits="userSpaceOnUse" {...hop4} y={hop4.y - 60} height={hop4.height + 120}><feGaussianBlur stdDeviation={`${s.nhoeX.toFixed(2)} ${s.nhoeY.toFixed(2)}`} /></filter>
          {sap ? <filter id={`${id}s`} filterUnits="userSpaceOnUse" {...hop4}><feTurbulence type="fractalNoise" baseFrequency={3.6 / co} numOctaves={2} seed={5} result="r" /><feDisplacementMap in="SourceGraphic" in2="r" scale={0.085 * co} xChannelSelector="R" yChannelSelector="G" /></filter> : null}
          {o.length ? <mask id={`${id}m`} maskUnits="userSpaceOnUse" {...hop4}><rect {...hop4} fill="#fff" />{o.map((q, i) => <ellipse key={i} cx={q.cx * co} cy={q.cy * co} rx={q.rx * co} ry={q.ry * co} fill="#000" />)}</mask> : null}
        </defs>
        <g filter={s.nhoeX > 0.15 || s.nhoeY > 0.15 ? `url(#${id}n)` : undefined}>
          {sap ? (
            <g filter={`url(#${id}s)`}>{chuVe}{giotSap(m.s, m.vai).map((g, i) => <path key={i} d={duongGiot(g, co)} fill={mau} />)}</g>
          ) : (
            <>
              <g mask={o.length ? `url(#${id}m)` : undefined}>{chuVe}</g>
              {o.map((q, i) => <path key={i} d={duongXoan(q, co)} fill="none" stroke={mau} strokeWidth={0.05 * co} strokeLinecap="round" />)}
              {vay ? <path d={duongVay(co, doChu(m.s, m.vai, co).cot.x0)} fill={mau} /> : null}
            </>
          )}
        </g>
      </svg>
    </div>
  );
};
const so = (n: number) => n.toFixed(1);
/** Giọt thon dần, đầu tròn nhỏ. */
const duongGiot = ({ x, dai, be }: Giot, co: number) => {
  const [X, w, L] = [x * co, be * co, dai * co];
  return `M${so(X - w)} ${so(-0.06 * co)}L${so(X - w)} 0C${so(X - 0.7 * w)} ${so(0.3 * L)} ${so(X - 0.35 * w)} ${so(0.6 * L)} ${so(X - 0.3 * w)} ${so(0.94 * L)}Q${so(X)} ${so(1.08 * L)} ${so(X + 0.3 * w)} ${so(0.94 * L)}C${so(X + 0.35 * w)} ${so(0.6 * L)} ${so(X + 0.7 * w)} ${so(0.3 * L)} ${so(X + w)} 0L${so(X + w)} ${so(-0.06 * co)}Z`;
};
type O = { cx: number; cy: number; rx: number; ry: number };
/** Lòng chữ O (kể cả Ô, Ơ và khi có thanh): đo bằng canvas trên chữ O trần, đơn vị em. */
const timO = (s: string, tenVai: TenVai): O[] => {
  const vai: Vai = VAI[tenVai];
  const c = document.createElement("canvas").getContext("2d");
  if (!c) throw new Error("BaFontTheoDe: không mở được canvas");
  c.font = `${vai.net} ${CO_DO}px ${vai.ho}`;
  c.letterSpacing = `${vai.gian * CO_DO}px`;
  const kyTu = [...s.normalize("NFC")];
  const b = c.measureText("O");
  const [t, p] = [-b.actualBoundingBoxLeft, b.actualBoundingBoxRight];
  return kyTu.flatMap((k, i): O[] => {
    if (chuKhongThanh(k) !== "O") return [];
    const x = c.measureText(kyTu.slice(0, i + 1).join("")).width - c.measureText(k).width;
    return [{ cx: (x + (t + p) / 2) / CO_DO, cy: (b.actualBoundingBoxDescent - b.actualBoundingBoxAscent) / 2 / CO_DO, rx: (0.8 * (p - t)) / 2 / CO_DO, ry: (0.86 * (b.actualBoundingBoxAscent + b.actualBoundingBoxDescent)) / 2 / CO_DO }];
  });
};
/** Xoắn ốc bám thành O rồi cuộn 2,4 vòng vào tâm, càng vào trong càng tròn. */
const duongXoan = ({ cx, cy, rx, ry }: O, co: number) => {
  const VONG = 2.4; const N = 120;
  return Array.from({ length: N + 1 }, (_, i) => {
    const r = 1 - (0.97 * i) / N;
    const g = -Math.PI * 0.75 + (i / N) * VONG * 2 * Math.PI;
    const cao = rx + (ry - rx) * r;
    return `${i ? "L" : "M"}${so((cx + rx * r * Math.cos(g)) * co)} ${so((cy + cao * r * Math.sin(g)) * co)}`;
  }).join("");
};
/** Đuôi vẩy: nét ngang giữa thân kéo ra trái, võng lên rồi nhọn xuống. */
const duongVay = (co: number, x0: number) => {
  const p = (a: number, b: number) => `${so(x0 + a * co)} ${so(b * co)}`;
  return `M${p(0.16, -0.4)}C${p(0.06, -0.4)} ${p(0, -0.45)} ${p(-0.08, -0.45)}C${p(-0.17, -0.45)} ${p(-0.23, -0.38)} ${p(-VAY, -0.27)}C${p(-0.21, -0.35)} ${p(-0.16, -0.385)} ${p(-0.09, -0.385)}C${p(-0.01, -0.385)} ${p(0.05, -0.33)} ${p(0.16, -0.33)}Z`;
};

export type BaFontTheoDeProps = {
  /** 2-4 dòng ngăn bằng «|»: dòng đầu sans trắng, dòng giữa chữ sáp chảy (từ giữa đen), dòng cuối serif màu chủ đề */
  cau: string;
  hop: HopChu;
  bd: number;
  kt?: number;
  /** khung vào của từng từ, tính từ bd */
  moc?: number[];
  /** màu dòng cuối */
  mau?: string;
};
/** Cùng cách xếp và nhịp của kiểu «themed-three-font-stack», thêm giọt sáp, xoắn ốc, đuôi vẩy. */
export const BaFontTheoDe: React.FC<BaFontTheoDeProps> = ({ cau, hop, bd, kt, moc, mau = "#8A0A92" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  const { rong, cao } = hop;
  const x = React.useMemo(() => (san ? xepKhoi("themed-three-font-stack", cau, rong, cao, { nen: "toi", luiDuoi: 0 }) : null), [san, cau, rong, cao]);
  const k = ((frame - bd) * 30) / fps;
  if (!x || k < 0) return null;
  const { K, khoi } = x;
  if (moc && moc.length !== khoi.mieng.length) throw new Error(`BaFontTheoDe: câu có ${khoi.mieng.length} từ mà moc có ${moc.length} mốc`);
  const ho = hop.cao - khoi.cao;
  const hy = hop.y + (hop.dung === "duoi" ? ho : hop.dung === "giua" ? ho / 2 : 0);
  const gx = hop.x + (hop.can === "giua" ? (hop.rong - khoi.rong) / 2 : hop.can === "phai" ? hop.rong - khoi.rong : 0);
  const tam: [number, number] = [gx + khoi.rong / 2, hy + khoi.cao / 2];
  const caKhoi = K.khoi?.(k);
  const tiCa = caKhoi?.tiLe ?? 1;
  const day = caKhoi?.y ?? 0;
  const n = khoi.mieng.length;
  const cuoi = khoi.mieng[n - 1].hang;
  const bong = khoi.k < 1 ? (K.bong.map((q, i) => (i < 3 ? q * khoi.k : q)) as Bong) : K.bong;
  return (
    <>
      {khoi.mieng.map((m, i) => ({ m, i })).sort((a, b) => (a.m.lop ?? 0) - (b.m.lop ?? 0) || a.i - b.i).map(({ m, i }) => {
        const gio = moc ? (moc[i] * 30) / fps : K.nhip(i, m, 0);
        const kr = kt === undefined ? undefined : ((kt - bd) * 30) / fps + K.raLech(i, n, m) - gio;
        const s = trangThai({ k: k - gio, vao: m.vao, ra: kr === undefined ? undefined : { kieu: "rieng", k: kr, ham: raTheme } });
        if (!s) return null;
        const chung = { s, x: gx + m.x, y: hy + m.y + day, tam: [tam[0], tam[1] + day] as [number, number] };
        if (m.hang === 0) return <VeLop key={i} {...chung} m={m} bong={bong} lop="ca" cuonY={0} duc={1} ca={{ tiLe: tiCa }} />;
        const laCuoi = m.hang === cuoi;
        return <TuTrangTri key={i} {...chung} m={laCuoi ? { ...m, ton: { mau } } : m} tiCa={tiCa} vay={laCuoi && khoi.mieng[i - 1].hang !== cuoi && coVay(m.s)} bong={m.ton === "den" ? null : bong} />;
      })}
    </>
  );
};

// ───────── 2. still-quote-anchor (015 «The plans of the diligent / lead to profit. / Proverbs 21:5») ─────────
// Đo ảnh gốc 015 (vao/giua/net/ra): 2 dòng đậm 600-700 cỡ ~76 (cap ~54), rộng 818 và 452 px (75,7% khung),
// chân cách 66 px (0,87), rồi dòng nguồn mảnh 100-200 cỡ ~74 cách chân 109 px (1,43); canh giữa x~535;
// trắng #FFFFFF, bóng mềm toả quanh dòng đậm ~10-12 px đậm 0,35, dòng nguồn bóng rất nhẹ;
// đứng yên tuyệt đối, bật/tắt đúng khung cắt, giữ 4,87 s qua nhiều nhát cắt cảnh; chân gốc y 1450/1516/1625.
// Dòng đậm nét 600 (nét đứng/cao hoa 0,196), dòng nguồn Poppins 200 trắng đặc cùng cỡ; khoảng chân hở theo dấu (mục 11).
/** bật thẳng đủ sáng từ khung đầu (VAO.hien chung còn mờ 0,2 ở khung đầu) */
const HIEN_NGAY: Vao = { ...VAO.hien, tuDo: () => ({}) };
const dungTinh: KieuMo["dung"] = (cau) => {
  const CO_DAM = 86;
  const CO_NGUON = 86;
  const hang = cau.map((d, i) => {
    const laNguon = cau.length >= 3 && i === cau.length - 1;
    const s = loi(d);
    const n = laNguon
      ? chu(s, "popRatManh", CO_NGUON, HIEN_NGAY, { ton: { mau: "#FFFFFF" }, bong: [0, 1, 4, 0.16] })
      : chu(s, "popDam6", CO_DAM, HIEN_NGAY, { bong: [0, 2, 9, 0.35] });
    return { n, laNguon };
  });
  const rong = Math.max(...hang.map((x) => beNgangNhom(x.n)));
  const hs: HangXep[] = hang.map((x): HangXep => ({
    n: x.n,
    lui: Math.round((rong - beNgangNhom(x.n)) / 2),
    khe: x.laNguon ? 26 : 4,
    de: x.laNguon ? undefined : 0.06 * CO_DAM,
    buoc: x.laNguon ? 1.5 * CO_DAM : 0.89 * CO_DAM,
    nguong: 1.2 * CO_DAM,
    cacLui: [0, -18, 18, -36, 36].map((dx) => Math.round((rong - beNgangNhom(x.n)) / 2) + dx),
  }));
  return doc(hs);
};
const stillQuote: KieuMo = {
  nguon: "015 «The plans of the diligent / lead to profit. / Proverbs 21:5», bản tiếng Việt",
  dung: dungTinh,
  nhip: () => 0,
  ra: "cat",
  raLech: () => 0,
  bong: [0, 2, 9, 0.35],
};

// ───────── 3. one-word-running-caption (129 «Imagine the sound of a fountain») ─────────
// Component riêng: một cụm mỗi lúc tại chỗ, đổi cứng, không hoạt ảnh.
// Đo ảnh gốc 129: Poppins 600 cỡ ~115 (cao chữ x ~63, nét lên 80-85), trắng #FFFFFF, canh giữa,
// chân cố định y ~1567/1920; bóng đen mềm 0/2/10/0,5; từ ngắn nhất 3 khung; cụm cuối giữ ≥870 ms (26 khung).
// Việt hoá: PoppinsVN 700 (bộ font không có 600), giãn -0,02 em, cụm có thể gộp 1-3 âm tiết bằng «|».
export type PhuDeMotTuProps = {
  /** các cụm ngăn bằng «|» (mỗi cụm 1-3 âm tiết); không có «|» thì tách theo khoảng trắng */
  cau: string;
  hop: HopChu;
  bd: number;
  kt?: number;
  /** khung bắt đầu từng cụm, tính từ bd, 30 hình/giây; bỏ trống thì tự chia, cụm cuối giữ tới 26 khung nếu đủ chỗ */
  moc?: number[];
  mau?: string;
  co?: number;
  bong?: Bong | null;
  /** tắt hẳn (khi có cụm chữ lớn) */
  tat?: boolean;
};
export const PhuDeMotTu: React.FC<PhuDeMotTuProps> = ({ cau, hop, bd, kt, moc, mau = "#FFFFFF", co = 115, bong = [0, 2, 9, 0.5], tat = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const san = useFontSan();
  if (!san) return null;
  const cum = cau.includes("|") ? cau.split("|").map((s) => s.trim()).filter(Boolean) : tuTrong(cau);
  if (cum.length === 0) throw new Error("PhuDeMotTu: câu rỗng; ví dụ cau=\"Mình|đang|đi|tìm|nhà\"");
  if (cum.length > 12) throw new Error(`PhuDeMotTu: ${cum.length} cụm, tối đa 12; bớt cụm hoặc gọi hai lần`);
  const k = ((frame - bd) * 30) / fps;
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  if (tat || k < 0 || (ktK !== undefined && k >= ktK)) return null;
  const tong = ktK ?? cum.length * 18;
  let mocK: number[];
  if (moc) {
    if (moc.length !== cum.length) throw new Error(`PhuDeMotTu: ${cum.length} cụm mà moc có ${moc.length} mốc`);
    for (let i = 1; i < moc.length; i++) if (moc[i] < moc[i - 1]) throw new Error(`PhuDeMotTu: moc[${i}] < moc[${i - 1}], mốc phải tăng dần`);
    mocK = moc;
  } else if (cum.length === 1) {
    mocK = [0];
  } else {
    const n = cum.length;
    if (tong < n * 3) throw new Error(`PhuDeMotTu: ${n} cụm cần ít nhất ${n * 3} khung, chỉ có ${tong.toFixed(0)}; nới kt hoặc bớt cụm`);
    const cuoi = Math.max(3, Math.min(26, tong - (n - 1) * 3)); // cụm cuối giữ tới 26 khung = 870 ms nếu đủ chỗ
    const buoc = (tong - cuoi) / (n - 1);
    mocK = Array.from({ length: n }, (_, i) => i * buoc);
  }
  let i = 0;
  for (let j = 0; j < cum.length; j++) if (k >= mocK[j] - 1e-9) i = j;
  const s = cum[i];
  const vai = v("kdbPop7Rong");
  const d = doChu(s, vai, co);
  const n0 = chu(s, vai, co, VAO.hien);
  const rong = beNgangNhom(n0);
  const trai = n0.cot.x0;
  const xHop = hop.x + (hop.can === "giua" ? (hop.rong - rong) / 2 : hop.can === "phai" ? hop.rong - rong : 0);
  const penX = xHop - trai;
  const baseline = hop.dung === "giua"
    ? hop.y + (hop.cao - (d.len + d.xuong)) / 2 + d.len
    : hop.dung === "tren" ? hop.y + d.len : hop.y + hop.cao - d.xuong;
  const m: Mieng = { ...n0.mieng[0], x: penX, y: baseline, ton: { mau }, bong };
  const thai: TrangThai = { x: 0, y: 0, nhoeX: 0, nhoeY: 0, duc: 1, tiLe: 1, xoay: 0, lat: 1, co: 1 };
  return <VeLop m={m} s={thai} bong={bong} lop="ca" x={penX} y={baseline} cuonY={0} duc={1} tam={[0, 0]} />;
};

// ───────── 4. tight-two-line-caption (078 «basketball / courts») ─────────
// Đo ảnh gốc 078 (vao/giua/net/ra): 2 dòng cùng cỡ ~105 (cap ~71), nét 600-700, trắng #FFFFFF, canh giữa;
// chân cách 58 px (0,55 em — với dấu Việt nới theo mục 11, mẫu này ~0,8 em); bóng mềm 0/3/10/0,3;
// dòng 2 trễ 6 khung; vào từ dưới: còn 170→164,112,82,66,50,40,32,24,20,16,12,8,4,0 px trong 15 khung (mũ, không nảy);
// mờ 0,2→0,5→0,7→0,8→0,88→0,93→…→1 trong ~8 khung; nhoè dọc 35→20→0; ra cắt phụt ở kt, cụm sau vào cùng khung.
const VAO_TIGHT: Vao = {
  ...VAO.hien,
  tuDo: (k) => ({
    y: tra([170, 164, 112, 82, 66, 50, 40, 32, 24, 20, 16, 12, 8, 4, 0], k),
    duc: tra([0.2, 0.5, 0.7, 0.8, 0.88, 0.93, 0.97, 0.99, 1], k),
    nhoeY: tra([35, 20, 8, 0], k),
  }),
};
const dungTight: KieuMo["dung"] = (cau) => {
  const CO = 112;
  const hang = cau.map((d) => chu(loi(d), "popDam7", CO, VAO_TIGHT, { bong: [0, 3, 8, 0.3] }));
  const rong = Math.max(...hang.map(beNgangNhom));
  return doc(hang.map((n, i): HangXep => {
    const lui = Math.round((rong - beNgangNhom(n)) / 2);
    return {
      n, lui, khe: 8, de: 0.1 * CO, buoc: 0.8 * CO, nguong: 0.9 * CO,
      cacLui: [0, -12, 12, -24, 24].map((dx) => lui + dx),
    };
  }));
};
const tightTwo: KieuMo = {
  nguon: "078 «basketball / courts», bản tiếng Việt",
  dung: dungTight,
  nhip: (_i, m) => (m.hang === 0 ? 0 : 6),
  ra: "cat",
  raLech: () => 0,
  bong: [0, 3, 8, 0.3],
};

/** 054 cụm mở đầu «NO / WAY»: hai dòng sáp chảy đen trắng, đang đứng sẵn rồi trôi lên tan đi. */
const waxPair: KieuMo = {
  nguon: "054 «NO / WAY»",
  dung: (cau) => { const ns = cau.map((d, i) => chu(loi(d), v("kdbSap"), 160, HIEN_NGAY, { ton: i % 2 ? "trang" : "den", vien: VIEN_SAP * 160 })); const rong = Math.max(...ns.map(beNgangNhom)); return doc(ns.map((n): HangXep => ({ n, khe: 4, de: 0.12 * 160, cat: 5, lui: Math.round((rong - beNgangNhom(n)) / 2) }))); },
  nhip: () => 0, ra: raTheme, raLech: () => 0, bong: [3, 4, 4, 0.3],
};

export const KIEU: Record<string, KieuMo> = {
  "wax-pair-lead-in": waxPair,
  "themed-three-font-stack": themedThree,
  "still-quote-anchor": { ...stillQuote, gian: { popRatManh: -0.055, popDam6: -0.05 } },
  "tight-two-line-caption": tightTwo,
};
themKieu(KIEU);
