// the-ket-b.tsx: bảng ghim kính và ba khung kết học từ @melissaortarealtor. Số đo gốc: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md.
//   Component: GhimKinh (map-pin-glass-callout), LogoVoTroi (gold-shard-logo-reveal), LogoNeon (neon-logo-endcard), LogoVoNha (shard-assemble-logo)
//   Hình logo nhận qua tham số `hinh` (đường vẽ trong khung 462x213); tệp này không vẽ nhãn hiệu nào.
import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChuMo } from "../ChuMo";
import { type Vao, noiBang } from "../dong";
import { loi } from "../do-nghe";
import { type KieuMo, themKieu } from "../kieu";
import type { Diem } from "../mat";
import { type TenVai, VAI, type Vai, doChu, useFontSan } from "../phong";
import { type HangXep, type Ton, chu, doc } from "../xep";

const themVai = (ten: string, v: Vai) => { (VAI as Record<string, Vai>)[ten] = v; return ten as TenVai; };
const GHIM6 = themVai("tbGhim6", { ho: "MoInter", net: 600, gian: -0.005 });
const SERIF = themVai("tbSerif", { ho: "MoPlayfair", net: 600, gian: 0.02 });
const RONG3 = themVai("tbRong3", { ho: "MoLexend", net: 300, gian: 0.14 });
const PHU7 = themVai("tbPhu7", { ho: "MoLexend", net: 700, gian: 0.4 });

const kep = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tra = (b: readonly number[], k: number) => { const i = Math.min(b.length - 1, Math.max(0, Math.floor(k))); const j = Math.min(b.length - 1, i + 1); return b[i] + (b[j] - b[i]) * kep(k - i); };
const vaoRieng = (tuDo: NonNullable<Vao["tuDo"]>): Vao => ({ D: 0, r: 0.5, mo: 1, huong: "len", nhoe: 0, tuDo });
const useK = (bd: number) => { const { fps } = useVideoConfig(); return ((useCurrentFrame() - bd) * 30) / fps; };
const YEN = vaoRieng(() => ({}));

// ───────── 1. map-pin-glass-callout (098 «Parkway Plaza») ─────────
const chuGhim: KieuMo = { nguon: "098 «Parkway Plaza»", dung: (cau) => doc(cau.map((d): HangXep => ({ n: chu(loi(d), GHIM6, 58, YEN), khe: 14 }))), nhip: () => 0, ra: "cat", raLech: () => 0, bong: [0, 0, 0, 0] };
/** px còn cách chỗ nghỉ khi máy đang lia chậm lại, đo lại 29/12 ở đủ 30 hình/giây (khung 0 = lúc bảng vừa hé) */
const LIA = noiBang([[0, 232], [1, 207], [2, 184], [3, 164], [4, 148], [5, 132], [6, 119], [7, 109], [8, 99], [9, 90], [10, 82], [11, 74], [12, 67], [13, 61], [14, 56], [16, 48], [18, 40], [21, 32], [26, 19], [32, 9], [40, 2], [48, 0]]);
/** viền, que, chấm, nền hiện đều cả bảng (không hé từ giữa); lúc ra tắt đều trong 7 khung, sau chữ 7 khung */
const HIEN_BANG = [0.12, 0.28, 0.47, 0.7, 0.86, 0.91, 0.97, 1]; const TAT_BANG = [1, 0.82, 0.62, 0.4, 0.17, 0.07, 0.02, 0];
/** chữ hiện từ giữa ra hai đầu: mỗi chỗ mờ dần theo cùng một đường, hai đầu trễ hơn giữa 4,7 khung; ra thì hai đầu tắt trước 4,5 khung */
const HIEN_CHU = [0, 0.12, 0.24, 0.37, 0.5, 0.63, 0.73, 0.83, 0.88, 0.93, 0.97, 1]; const TAT_CHU = [1, 0.97, 0.92, 0.74, 0.53, 0.34, 0.15, 0];
const tra0 = (k: number) => tra(LIA, k) + 26 * Math.max(0, -k);
const VIEN = "#F6DF5A";
export type GhimKinhProps = {
  chu: string; /** điểm đất bị cắm: một điểm hoặc hàm theo khung 30 hình/giây tính từ bd (bám máy) */ dich: Diem | ((k: number) => Diem); /** co theo máy lùi, quanh chấm: số hoặc hàm theo khung */ tiLe?: number | ((k: number) => number);
  /** quãng trôi ngang lúc vào theo cú lia, nhân với bảng gốc 275 px; 0 = đứng yên */ lia?: number; /** bảng lệch ngang so với chấm, px */ lech?: number; que?: number; bd: number; kt?: number;
};
export const GhimKinh: React.FC<GhimKinhProps> = ({ chu: s, dich, tiLe = 1, lia = 1, lech = 0, que = 320, bd, kt }) => {
  const k = useK(bd); const { fps } = useVideoConfig(); const san = useFontSan(); const id = "tb" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const wChu = useMemo(() => (san ? doChu(s, GHIM6, 58).rong : 0), [san, s]);
  const g = kt === undefined ? -1 : k - ((kt - bd) * 30) / fps;
  if (!san || k < 0 || g >= 14.7) return null;
  const [dx, dy] = typeof dich === "function" ? dich(k) : dich; const t = typeof tiLe === "function" ? tiLe(k) : tiLe;
  const W = Math.max(420, wChu + 216); const H = 222; const ngang = (q: number) => (typeof dich === "function" ? dich(q)[0] : dx) + tra0(q) * lia; const x = ngang(k);
  const nhx = Math.min(14, 0.43 * Math.abs(ngang(k + 0.5) - ngang(k - 0.5))); const nh = nhx < 0.9 ? 0 : nhx / t; // nhoè theo đúng tốc độ đang trôi
  const dam = tra(HIEN_BANG, k) * tra(TAT_BANG, g - 7); const damNen = tra(HIEN_BANG, k) * tra(TAT_BANG, g - 7.7);
  const damQue = tra(HIEN_BANG, k) ** 0.6 * tra(TAT_BANG, g - 7); // que mảnh, nhoè ngang làm nhạt nên bù lại
  const loc = nh > 0 ? `url(#${id})` : undefined; const dayGhim: React.CSSProperties = { position: "absolute", left: -W / 2 + lech, top: -que - H, width: W, height: H, borderRadius: 32, boxSizing: "border-box" };
  const nua = (wChu / 2 / W) * 100; const vach = Array.from({ length: 13 }, (_, i) => { const u = (i - 6) / 6; const a = tra(HIEN_CHU, k + 2.1 - 4.7 * Math.abs(u)) * tra(TAT_CHU, g - 4.5 * (1 - Math.abs(u))); return `rgba(0,0,0,${a.toFixed(3)}) ${(49 + u * nua).toFixed(2)}%`; });
  const rem = `linear-gradient(90deg,${vach.join(",")})`; const matChu: React.CSSProperties = k >= 15 && g <= 0 ? {} : { maskImage: rem, WebkitMaskImage: rem };
  return (
    <div style={{ position: "absolute", left: x, top: dy, width: 0, height: 0, transform: t === 1 ? undefined : `scale(${t.toFixed(4)})` }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${nh.toFixed(2)} 0`} /></filter></svg>
      <div style={{ position: "absolute", left: -30, top: -que * 0.6, width: 60, height: que * 0.62, background: "rgba(150,96,40,.42)", filter: "blur(20px)", opacity: dam }} />
      <div style={{ ...dayGhim, background: "rgba(62,82,87,.6)", backdropFilter: "blur(7px)", WebkitBackdropFilter: "blur(7px)", opacity: damNen }} />
      <div style={{ ...dayGhim, border: `5px solid ${VIEN}`, filter: loc, opacity: dam }} />
      <div style={{ position: "absolute", left: -2.5, top: -que, width: 5, height: que, background: VIEN, opacity: damQue, filter: loc }} />
      <div style={{ position: "absolute", left: -11, top: -11, width: 22, height: 22, borderRadius: 11, background: VIEN, opacity: dam, filter: loc }} />
      <div style={{ ...dayGhim, filter: loc, opacity: tra(TAT_BANG, g - 7), ...matChu }}><ChuMo kieu="map-pin-glass-callout" cau={s} hop={{ x: (W - wChu) / 2 - 5, y: -5, rong: wChu, cao: H - 12, can: "giua", dung: "giua" }} bd={bd} /></div>
    </div>
  );
};

// ───────── khối tên dùng chung cho ba khung kết ─────────
const tenLogo = (ton: Ton): KieuMo => ({ nguon: "125, 019, 016: tên serif hoa dưới biểu tượng", dung: (cau) => doc(cau.map((d): HangXep => ({ n: chu(loi(d).toLocaleUpperCase("vi"), SERIF, 98, YEN, { ton, bong: null }), khe: 16 }))), nhip: () => 0, ra: "cat", raLech: () => 0, bong: [0, 0, 0, 0] });
export type NoiDungLogo = {
  /** đường vẽ biểu tượng trong khung 462x213, để trống fill: tự nhận màu vàng */ hinh: React.ReactNode; /** phần đè lên biểu tượng (mái, khung), cùng khung 462x213, tự khai màu */ hinhDe?: React.ReactNode;
  ten: string; /** dòng chỉ có viền */ hang?: string; hangPhu?: string;
};
/** Mốc dọc gốc: chân biểu tượng 623, tên 739, dòng viền 1093, dòng phụ 1143. Tên có dấu thì lùi thêm 25 px. */
const coDau = (s: string) => /[\u0300-\u036f]/.test(s.normalize("NFD"));
const chanTen = (ten: string) => (coDau(ten) ? 764 : 739);
const coVua = (s: string, vai: TenVai, rong: number, toiDa: number) => Math.min(toiDa, (100 * rong) / Math.max(1, doChu(s, vai, 100).rong));
const Vang: React.FC<{ nd: NoiDungLogo; mau: readonly string[]; kieu: string; bd: number; de?: boolean }> = ({ nd, mau, kieu, bd, de = true }) => {
  const id = "tv" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <>
      <svg viewBox="0 0 462 213" style={{ position: "absolute", left: 309, top: 410, width: 462, height: 213, overflow: "visible" }}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="0.18">{mau.map((m, i) => <stop key={i} offset={i / Math.max(1, mau.length - 1)} stopColor={m} />)}</linearGradient></defs>
        <g fill={`url(#${id})`}>{nd.hinh}</g>{de ? nd.hinhDe : null}
      </svg>
      <ChuMo kieu={kieu} cau={nd.ten} hop={{ x: 146, y: chanTen(nd.ten) - 160, rong: 788, cao: 160, can: "giua", dung: "duoi" }} bd={bd} />
    </>
  );
};
const DongVien: React.FC<{ nd: NoiDungLogo; mau: string; net: number; ruot?: string; ruotPhu?: string }> = ({ nd, mau, net, ruot = "transparent", ruotPhu }) => {
  const h = nd.hang?.toLocaleUpperCase("vi") ?? ""; const p = nd.hangPhu?.toLocaleUpperCase("vi") ?? ""; const c = h ? coVua(h, RONG3, 700, 80) : 0; const cp = p ? coVua(p, PHU7, 480, 34) : 0; const r = h ? doChu(h, RONG3, c).rong : 700;
  const dong = (s: string, vai: TenVai, co: number, chan: number, them: React.CSSProperties) => <div style={{ position: "absolute", top: chan - 1.5 * co, height: 2 * co, whiteSpace: "pre", font: `${VAI[vai as keyof typeof VAI].net} ${co}px/${2 * co}px MoLexend`, letterSpacing: `${VAI[vai as keyof typeof VAI].gian}em`, paintOrder: "stroke fill", ...them }}>{s}</div>;
  return <>{h ? dong(h, RONG3, c, 1108, { left: 540 - r / 2, color: ruot, WebkitTextStroke: `${net}px ${mau}` }) : null}{p ? dong(p, PHU7, cp, 1170, { right: 540 - r / 2 - 0.4 * cp, color: ruotPhu ?? "transparent", WebkitTextStroke: ruotPhu ? undefined : `${net * 0.7}px ${mau}` }) : null}</>;
};

// ───────── 2 và 4. gold-shard-logo-reveal (125), shard-assemble-logo (019) ─────────
const ngau = (i: number) => Math.abs(Math.sin(i * 127.1 + 11.7) * 43758.5453) % 1;
/** Ô Voronoi của `cot` x `hang` điểm rải lệch, tính bằng cách cắt hộp theo đường trung trực. */
const oVo = (x0: number, y0: number, w: number, h: number, cot: number, hang: number): { tam: Diem; goc: Diem[]; tre: number }[] => {
  const d = Array.from({ length: cot * hang }, (_, i): Diem => [x0 + ((i % cot) + 0.12 + 0.76 * ngau(i)) * (w / cot), y0 + (Math.floor(i / cot) + 0.12 + 0.76 * ngau(i + 91)) * (h / hang)]);
  return d.map((a, i) => {
    const goc = d.reduce<Diem[]>((p, b, j) => {
      if (j === i || !p.length) return p;
      const m: Diem = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const n: Diem = [b[0] - a[0], b[1] - a[1]]; const f = (q: Diem) => (q[0] - m[0]) * n[0] + (q[1] - m[1]) * n[1];
      return p.flatMap((q, z) => { const r = p[(z + 1) % p.length]; const u = f(q); const v = f(r); const cat: Diem[] = u * v < 0 ? [[q[0] + ((r[0] - q[0]) * u) / (u - v), q[1] + ((r[1] - q[1]) * u) / (u - v)]] : []; return u <= 0 ? [q, ...cat] : cat; });
    }, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]]);
    return { tam: a, goc, tre: ngau(i + 37) };
  });
};
export type LogoVoProps = NoiDungLogo & { /** dời cả khối theo chiều dọc, px */ y?: number; tiLe?: number; /** khung mảnh đầu tiên bật, tính từ bd */ voTu?: number; bd: number; kt?: number };
type ThamVo = { phu: number; phuDai: number; mau: readonly string[]; kieu: string; quang: string; tre: number; no: number; nut: number; vien: string; net: number; hangHien: number };
const LogoVo: React.FC<LogoVoProps & { p: ThamVo }> = ({ y = 0, tiLe = 1, voTu = 18, bd, kt, p, ...nd }) => {
  const f = useCurrentFrame(); const k = useK(bd); const san = useFontSan(); const o = useMemo(() => oVo(120, 370, 840, 440, 7, 4), []);
  if (!san || k < 0 || (kt !== undefined && f >= kt)) return null;
  const q = k - voTu;
  const manh = o.flatMap((c) => { const u = kep((q + 0.6 - c.tre * p.tre) / p.no); if (u <= 0) return []; const nut = u >= 1 ? 1 - p.nut * kep(1 - (q - p.tre - p.no) / 3) : u; return [`M${c.goc.map(([a, b]) => `${(c.tam[0] + (a - c.tam[0]) * nut * 1.004).toFixed(1)} ${(c.tam[1] + (b - c.tam[1]) * nut * 1.004).toFixed(1)}`).join("L")}Z`]; });
  const kin = q > p.tre + p.no + 3;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: p.phu * kep(k / p.phuDai) }} />
      <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 1920, transform: tiLe === 1 ? undefined : `scale(${tiLe})`, transformOrigin: "540px 780px" }}>
        <div style={{ opacity: p.hangHien ? kep((k + 1) / p.hangHien) : 1 }}><DongVien nd={nd} mau={p.vien} net={p.net} /></div>
        {manh.length ? <div style={{ position: "absolute", inset: 0, filter: p.quang }}><div style={{ position: "absolute", inset: 0, clipPath: kin ? undefined : `path("${manh.join("")}")` }}><Vang nd={nd} mau={p.mau} kieu={p.kieu} bd={bd} de={false} /></div></div> : null}
        {manh.length && nd.hinhDe ? <svg viewBox="0 0 462 213" style={{ position: "absolute", left: 309, top: 410, width: 462, height: 213, overflow: "visible", opacity: kep((q - 3) / 5) }}>{nd.hinhDe}</svg> : null}
      </div>
    </>
  );
};
const MAU125 = ["#FFF52E", "#FFF52E", "#FFE22C", "#FFF52E", "#FFAA26"]; const MAU019 = ["#FFC72E", "#FFF73A", "#FFF73A", "#FFE433", "#FFB627"];
/** Tên đổi màu theo đoạn: vàng chanh xen cam. */
const RUOT125 = "linear-gradient(94deg,#FFF52E 14%,#FFA028 22%,#FFF52E 31% 60%,#FFC92B 68%,#FFF52E 74%,#FFA028 86%)"; const RUOT019 = "linear-gradient(94deg,#FFF13A 12%,#FFC232 24%,#FFF13A 36% 62%,#FFAE2A 74%,#FFF13A 82%,#FFAE2A 90%)";
/** gold-shard-logo-reveal: trên nền trời; dòng viền có sẵn từ đầu, quầng hai tầng 10 và 55 px. */
export const LogoVoTroi: React.FC<LogoVoProps> = (o) => <LogoVo {...o} p={{ phu: 0.55, phuDai: 15, mau: MAU125, kieu: "gold-shard-logo-reveal", quang: "drop-shadow(0 0 6px rgba(255,190,50,.85)) drop-shadow(0 0 20px rgba(255,170,40,.62)) drop-shadow(0 0 50px rgba(255,160,40,.45))", tre: 4, no: 6, nut: 0.03, vien: "#C9CDCB", net: 2, hangHien: 0 }} />;
/** shard-assemble-logo: đè lên cảnh nhà thật; nền tối 0,58, vết nứt còn 3 khung, dòng viền mờ hiện 9 khung. */
export const LogoVoNha: React.FC<LogoVoProps> = (o) => <LogoVo {...o} p={{ phu: 0.58, phuDai: 18, mau: MAU019, kieu: "shard-assemble-logo", quang: "drop-shadow(0 0 6px rgba(255,195,70,.85)) drop-shadow(0 0 22px rgba(255,180,60,.66)) drop-shadow(0 0 56px rgba(255,170,60,.5))", tre: 4.5, no: 5.5, nut: 0.05, vien: "#B9B9B9", net: 1.5, hangHien: 9 }} />;

// ───────── 3. neon-logo-endcard (016) ─────────
export type LogoNeonProps = NoiDungLogo & { y?: number; tiLe?: number; /** khung vệt sáng bắt đầu quét, tính từ bd; null = không quét */ quetTu?: number | null; bd: number; kt?: number };
export const LogoNeon: React.FC<LogoNeonProps> = ({ y = 0, tiLe = 1, quetTu = 18, bd, kt, ...nd }) => {
  const k = useK(bd); const { fps } = useVideoConfig(); const san = useFontSan(); const g = kt === undefined ? -1 : k - ((kt - bd) * 30) / fps;
  if (!san || k < 0 || g >= 13) return k >= 0 && san ? <div style={{ position: "absolute", inset: 0, background: "#000" }} /> : null;
  const loe = Math.pow(kep(1 - k / 12), 2); const tat = g > 0 ? kep(1 - g / 8) : 1; const mo = g > 0 ? kep(1 - g / 12) : 1; const to = 1 + 1.5 * loe;
  const quang = (m: string, m2: string) => `brightness(${(1 + 1.2 * loe).toFixed(3)}) drop-shadow(0 0 ${(6 * to).toFixed(1)}px rgba(${m},${(0.85 * tat).toFixed(3)})) drop-shadow(0 0 ${(24 * to).toFixed(1)}px rgba(${m2},${(0.5 * tat).toFixed(3)})) drop-shadow(0 0 ${(104 * (1 + 0.6 * loe)).toFixed(1)}px rgba(${m2},${(0.78 * tat).toFixed(3)}))`;
  const khoi = (
    <>
      <div style={{ position: "absolute", inset: 0, filter: quang("236,214,40", "214,186,20") }}><Vang nd={nd} mau={["#F7F150", "#F7F150"]} kieu="neon-logo-endcard" bd={bd} de={false} /></div>
      {nd.hinhDe ? <svg viewBox="0 0 462 213" style={{ position: "absolute", left: 309, top: 410, width: 462, height: 213, overflow: "visible", filter: quang("255,250,225", "255,244,205") + ` drop-shadow(0 0 ${(26 * to).toFixed(0)}px rgba(255,248,215,${(0.55 * tat).toFixed(2)}))` }}>{nd.hinhDe}</svg> : null}
      <div style={{ position: "absolute", inset: 0, filter: quang("244,238,214", "230,222,190") }}><DongVien nd={nd} mau="#F4F2E6" net={2} ruot="#BDBBB0" ruotPhu="#F4F2E6" /></div>
    </>
  );
  const q = quetTu === null ? -1 : k - quetTu; const xq = 190 + 63 * q; const ng = 1 / Math.tan((65 * Math.PI) / 180); const cheo = (r: number) => `polygon(${xq - r + 400 * ng}px 380px,${xq + r + 400 * ng}px 380px,${xq + r - 400 * ng}px 1180px,${xq - r - 400 * ng}px 1180px)`;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#000", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 1920, opacity: mo, transform: tiLe === 1 ? undefined : `scale(${tiLe})`, transformOrigin: "540px 780px" }}>
        {khoi}
        {q >= 0 && q < 11.5 ? <><div style={{ position: "absolute", inset: 0, filter: "blur(12px)", mixBlendMode: "screen" }}><div style={{ position: "absolute", inset: 0, clipPath: cheo(24), background: "linear-gradient(180deg,transparent 20%,rgba(255,252,230,.34) 30% 50%,transparent 61%)" }} /></div><div style={{ position: "absolute", inset: 0, clipPath: cheo(27), filter: "brightness(1.7)" }}>{khoi}</div></> : null}
      </div>
    </div>
  );
};

export const KIEU: Record<string, KieuMo> = {
  "map-pin-glass-callout": chuGhim,
  "gold-shard-logo-reveal": tenLogo({ ruot: RUOT125 }),
  "neon-logo-endcard": tenLogo({ mau: "#F2E64E" }),
  "shard-assemble-logo": tenLogo({ ruot: RUOT019 }),
};
themKieu(KIEU);
