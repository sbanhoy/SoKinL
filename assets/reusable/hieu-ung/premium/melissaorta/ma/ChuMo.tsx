// ChuMo.tsx: vẽ khối chữ kiểu @melissaortarealtor.
//   <ChuMo kieu="difference-word-flicker-lockup" cau="Căn này|_chưa tới_|*3 tỷ*" hop={{ x: 70, y: 180, rong: 620, cao: 560 }} bd={10} kt={70} />
// Đặt SAU nền, TRƯỚC lớp người đã tách. Từ đầu tới nền không thẻ cha nào được có transform, opacity < 1, filter, mask, will-change, isolation:
// có một cái là từ đảo màu ra trắng trơn (QUY-TAC-CHU.md mục 4).
import React, { useId, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { type Ra, type RaRieng, type TrangThai, banHut, dangTat, trangThai } from "./dong";
import { chiaTu, demTu, tachCau } from "./khoa";
import { KIEU_MO, type KieuMo, type TuyChon, tenKieu } from "./kieu";
import { type BonGoc, gocLuc, maTran } from "./mat";
import { type ManhBang, VeBang } from "./BangMau";
import { TiaSang } from "./TiaSang";
import { type ManhTia, TiaToa } from "./TiaToa";
import { baKenh, mucSan } from "./tron-tuyen";
import { VAI, type Vai, doChu, kheTu, useFontSan } from "./phong";
import { type Bong, type Khoi, type Mieng, type Neon, type Ton, NAC, coBong, sac, vuaHop, voiGian } from "./xep";

/** Vị trí theo phần của THÂN chữ (0-1), bỏ lề đệm 0,35em hai bên của thẻ. */
const o_ = (p: number) => `calc(0.35em + ${p} * (100% - 0.7em))`;
const RUOT: Record<"bac" | "bacNgang" | "sang" | "vang", string> = {
  // 006 «this»: mặt kim loại soi vệt dọc, gắn theo chữ
  bac: `linear-gradient(93deg,#fff ${o_(0.235)},#c6c5c8 ${o_(0.245)},#dcdbdd ${o_(0.35)},#d9d8da ${o_(0.63)},#fff ${o_(0.665)} ${o_(0.77)},#e6e5e7 ${o_(0.79)},#a3a2a5 ${o_(0.815)},#d3d2d4 ${o_(0.835)} ${o_(0.9)},#fff ${o_(0.915)})`,
  // 006 «worth»: vệt ngang mảnh, dải xám dưới nó, phía phải xám nhạt dần
  bacNgang: `linear-gradient(90deg,rgba(226,225,230,0) ${o_(0.5)},rgba(226,225,230,.9) ${o_(0.72)}),linear-gradient(176deg,#fff 49.3%,#a5a4a6 50%,#f7f7f8 50.8%,#e4e3e5 52.5%,#c4c3c6 56%,#cfced1 59.5%,#fff 61.5%)`,
  sang: "linear-gradient(90deg,#BFC7BF 8%,#DCDEDA 38%,#fff 88%)",
  vang: "linear-gradient(90deg,#FBEE9A,#EBC566 48%,#DDAA4C)",
};
const mauPhang = (t: Ton) => (t === "den" ? "#0A0D08" : typeof t === "object" ? ("dao" in t ? t.dao : "mau" in t ? t.mau : "ruot" in t ? "#fff" : t.sang) : "#fff");
const laNeon = (t: Ton): t is Neon => typeof t === "object" && "quang" in t;
const toMau = (t: Ton): React.CSSProperties => (typeof t === "object" && "ruot" in t ? { backgroundImage: t.ruot, ...(t.phu ? { backgroundSize: t.phu, backgroundPosition: "0 0", backgroundRepeat: "no-repeat" } : { backgroundSize: "cover", backgroundPosition: "center" }), WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : laNeon(t) ? { backgroundImage: `linear-gradient(180deg,${t.day} 22%,${t.sang} 46%,${t.sang} 54%,${t.day} 78%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : t === "bac" || t === "bacNgang" || t === "sang" || t === "vang" ? { backgroundImage: RUOT[t], WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" } : { color: mauPhang(t) });
const laDao = (t: Ton) => typeof t === "object" && "dao" in t;

type Lop = "ca" | "chu" | "bong" | "dam" | "nhan" | "san" | "dot" | "nhuom" | "xoa" | "xam"; // chữ kèm bóng · chỉ chữ · chỉ bóng · lớp làm sáng nền dưới chữ đảo · nhân sáng chữ đã đảo · màu sàn
/** color-dodge với xám g chia nền cho (1 - g), tức nhân độ sáng `nhan` lần. */
const xamNhan = (nhan: number) => { const g = Math.round(255 * (1 - 1 / Math.max(1, nhan))); return `rgb(${g},${g},${g})`; };
/** Vệt màn trập: 16 bản chữ rải đều trên `dai` px, chồng đôi bốn lần (1, 2, 4, 8 phần). */
const VetHop: React.FC<{ dai: number }> = ({ dai }) => {
  const b = [1, 2, 4, 8].map((n) => Math.round((n * dai) / 16));
  return (
    <>
      <feOffset in="SourceGraphic" dx={-Math.round(b.reduce((a, x) => a + x, 0) / 2)} dy={0} result="v0" />
      {b.map((dx, i) => <React.Fragment key={i}><feOffset in={`v${i}`} dx={dx} dy={0} result={`d${i}`} /><feComposite in={`v${i}`} in2={`d${i}`} operator="arithmetic" k1={0} k2={0.5} k3={0.5} k4={0} result={`v${i + 1}`} /></React.Fragment>)}
    </>
  );
};
/** Gốc trộn vệt theo ánh sáng tuyến tính: vệt đen nhạt đi, vệt trắng đậm lên so với trộn thường. */
const RO_DEN = Array.from({ length: 17 }, (_, i) => (1 - (1 - i / 16) ** 0.625).toFixed(4)).join(" ");
/** Vệt dọc của từ vừa ló: 8 bản rời nhau trên `dai` px, còn thấy từng bản (081). */
const VetDoc: React.FC<{ dai: number }> = ({ dai }) => {
  const b = [1, 2, 4].map((n) => Math.round((n * dai) / 7));
  return (
    <>
      <feOffset in="SourceGraphic" dx={0} dy={-Math.round(b.reduce((a, x) => a + x, 0) / 2)} result="w0" />
      {b.map((dy, i) => <React.Fragment key={i}><feOffset in={`w${i}`} dx={0} dy={dy} result={`e${i}`} /><feComposite in={`w${i}`} in2={`e${i}`} operator="arithmetic" k1={0} k2={0.5} k3={0.5} k4={0} result={i === 2 ? "chu" : `w${i + 1}`} /></React.Fragment>)}
    </>
  );
};
const VET_NGAN = 10; // px: ngắn hơn thì nhoè mềm cho kết quả như nhau

/** Nhoè một trục rồi thêm bóng đã khoét phần nằm dưới chữ (chữ đang mờ dần không bị xỉn). */
const BoLoc: React.FC<{ id: string; s: TrangThai; bong: Bong | null; lop: Lop; quang?: { mau: string; co: number }; /** chữ đen */ den?: boolean; /** bề ngang thẻ, px */ rong?: number; /** độ dốc rìa vệt: nhỏ hơn thì rìa sáng hơn */ doc?: number }> = ({ id, s, bong, lop, quang, den, rong = 1, doc = 0.8 }) => {
  const vet = s.hopX ?? 0; const le = vet >= VET_NGAN ? Math.max(30, (100 * (vet / 2 + 30)) / rong) : quang ? 60 : 30;
  return (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <filter id={id} x={`-${le}%`} y="-40%" width={`${100 + 2 * le}%`} height="180%" colorInterpolationFilters="sRGB">
      {(s.hopY ?? 0) > 0 ? <VetDoc dai={s.hopY ?? 0} /> : vet >= VET_NGAN ? (
        <>
          <VetHop dai={vet} />
          <feComponentTransfer in="v4" result="chu">{den ? <feFuncA type="table" tableValues={RO_DEN} /> : <feFuncA type="gamma" amplitude={1} exponent={doc} offset={0} />}</feComponentTransfer>
        </>
      ) : <feGaussianBlur in="SourceGraphic" stdDeviation={`${Math.max(s.nhoeX, vet / Math.sqrt(12)).toFixed(2)} ${s.nhoeY.toFixed(2)}`} result="chu" />}
      {bong && lop !== "chu" ? (
        <>
          <feOffset in="chu" dx={bong[0]} dy={bong[1]} result="o" />
          <feGaussianBlur in="o" stdDeviation={bong[2]} result="b" />
          <feFlood floodColor="#000" floodOpacity={bong[3]} />
          <feComposite in2="b" operator="in" result="bong" />
          <feComposite in="bong" in2="chu" operator="out" result="khoet" />
          {lop === "ca" ? <feMerge><feMergeNode in="khoet" /><feMergeNode in="chu" /></feMerge> : null}
        </>
      ) : null}
      {quang ? (
        <>
          {/* quầng hai tầng: bản sao màu sẫm nhoè sigma 90 và 38 (chữ 405 px) rồi nhân độ đục (029) */}
          <feFlood floodColor={quang.mau} /><feComposite in2="chu" operator="in" result="sam" />
          <feGaussianBlur in="sam" stdDeviation={0.222 * quang.co} /><feComponentTransfer result="xa"><feFuncA type="linear" slope={1.75} /></feComponentTransfer>
          <feGaussianBlur in="sam" stdDeviation={0.094 * quang.co} /><feComponentTransfer result="gan"><feFuncA type="linear" slope={1.55} /></feComponentTransfer>
          <feMerge><feMergeNode in="xa" /><feMergeNode in="gan" />{bong ? <feMergeNode in="khoet" /> : null}<feMergeNode in="chu" /></feMerge>
        </>
      ) : null}
    </filter>
  </svg>
  );
};

const LE = 0.35; // đệm hai bên (em) để nét nghiêng, đuôi viết tay không bị cắt khi tô ruột chữ
type VeProps = { m: Mieng; s: TrangThai; bong: Bong | null; lop: Lop; x: number; y: number; cuonY: number; duc: number; /** tâm khối đang thấy, để phóng cả khối */ tam: [number, number]; /** matrix3d của mặt phẳng được dán */ mat?: string; /** chuyển động của cả khối quanh tâm `tam` */ ca?: { x?: number; y?: number; tiLe?: number; xoay?: number } };
export const VeLop: React.FC<VeProps> = ({ m, s, bong, lop, x, y, cuonY, duc, tam, mat, ca }) => {
  const id = "mo" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const v: Vai = VAI[m.vai];
  const nay = useCurrentFrame();
  const chay = typeof m.ton === "object" && "ruot" in m.ton && m.ton.chay ? { backgroundSize: "220% 100%", backgroundPosition: `${(-m.ton.chay * nay).toFixed(1)}% 0`, backgroundRepeat: "repeat-x" } : null;
  const { len, xuong } = doChu(m.s, m.vai, m.co);
  const chan = (2 * m.co - (len + xuong)) / 2 + len; // chân chữ trong hộp cao 2em
  const trai = x - LE * m.co;
  const dinh = y - chan;
  const neon = laNeon(m.ton) ? { mau: m.ton.quang, co: m.co } : undefined;
  const loc = neon !== undefined || (bong !== null && lop !== "chu") || s.nhoeX > 0.15 || s.nhoeY > 0.15 || (s.hopX ?? 0) > 0.5 || (s.hopY ?? 0) > 0;
  const tiCa = s.tiLe * (ca?.tiLe ?? 1);
  const phong = `${ca?.x || ca?.y ? `translate(${(ca.x ?? 0).toFixed(2)}px,${(ca.y ?? 0).toFixed(2)}px) ` : ""}${ca?.xoay ? `rotate(${ca.xoay.toFixed(3)}deg) ` : ""}${tiCa === 1 ? "" : `scale(${tiCa.toFixed(4)}) `}`;
  const giua = LE * m.co + doChu(m.s, m.vai, m.co).rong / 2;
  const dungGiua = s.xoay || s.lat !== 1 || s.co !== 1 ? `translateX(${giua - LE * m.co}px) rotate(${s.xoay.toFixed(3)}deg) scale(${(s.lat * s.co).toFixed(4)},${s.co.toFixed(4)}) translateX(${LE * m.co - giua}px) ` : "";
  /** loe quanh chân trái của dòng, gộp chung một phép biến hình với mặt tường: lồng bên trong thì chữ bị mềm đi 12% */
  const loe = mat && m.loe ? ` translate(${x.toFixed(2)}px,${(y + s.y + cuonY).toFixed(2)}px) matrix3d(1,0,0,${(m.loe / m.co).toFixed(8)},0,1,0,0,0,0,1,0,0,0,0,1) translate(${(-x).toFixed(2)}px,${(-y - s.y - cuonY).toFixed(2)}px)` : "";
  /** dòng nằm sàn có độ chụm riêng, quanh giữa dòng ở chân chữ (066) */
  const nga = mat && m.san && (m.san.ep !== 1 || m.san.sau) ? ` translate(${(x + m.san.giua * m.co).toFixed(2)}px,${(y + cuonY).toFixed(2)}px) matrix3d(1,0,0,0,0,${m.san.ep},0,${(m.san.sau / m.co).toFixed(8)},0,0,1,0,0,0,0,1) translate(${(-x - m.san.giua * m.co).toFixed(2)}px,${(-y - cuonY).toFixed(2)}px)` : "";
  const trong = `${dungGiua}${m.xoay ? `rotate(${m.xoay}deg) ` : ""}${v.ep ? `scaleX(${v.ep})` : ""}`;
  const tron = !laDao(m.ton) || lop === "bong" ? undefined : lop === "dam" || lop === "nhan" ? "color-dodge" : lop === "san" ? "lighten" : lop === "dot" ? "color-burn" : lop === "nhuom" ? "screen" : lop === "xoa" ? "multiply" : lop === "xam" ? "saturation" : "difference";
  const than = (
    <div style={{ position: "absolute", left: trai, top: dinh, height: 2 * m.co, transform: `${phong}translate(${s.x.toFixed(2)}px,${(s.y + cuonY).toFixed(2)}px)`, transformOrigin: `${(tam[0] - trai).toFixed(1)}px ${(tam[1] - dinh).toFixed(1)}px`, opacity: s.duc * duc * (s.lat < 0 ? 0.45 : 1), mixBlendMode: mat ? undefined : tron, filter: loc ? `url(#${id})` : undefined, ...(s.tan ? { maskImage: `linear-gradient(to top,rgba(0,0,0,${s.tan[0]}) ${2 * m.co - chan}px,rgba(0,0,0,${s.tan[1]}) ${2 * m.co - chan + 0.7 * m.co}px)` } : {}) }}>
      {loc ? <BoLoc id={id} s={s} bong={neon ? (m.bong ?? null) : bong} lop={lop} quang={neon} den={typeof m.ton === "string" || "mau" in m.ton ? sac(m.ton) === "den" : false} rong={doChu(m.s, m.vai, m.co).rong + 2 * LE * m.co} doc={m.tuyen === "rong" ? 0.55 : undefined} /> : null}
      <span style={{ display: "inline-block", whiteSpace: "pre", padding: `0 ${LE}em`, fontFamily: v.ho, fontWeight: v.net, fontStyle: v.nghieng ? "italic" : "normal", fontSize: m.co, lineHeight: 2, letterSpacing: `${v.gian + (s.gian ?? 0)}em`, wordSpacing: `${kheTu(m.s, v)}em`, transform: trong || undefined, transformOrigin: `${LE * m.co}px ${chan}px`, WebkitTextStroke: m.vien ? `${m.vien}px ${mauPhang(m.ton)}` : undefined, ...(lop === "dam" ? { color: `rgb(${[0, 1, 2].map(() => Math.round(64 * Math.max(1, m.dam ?? 1))).join(",")})` /* 64 = chia cho 0,75: nền sáng lên trắng, nền tối gần như đứng yên; dam > 1 thì chia mạnh hơn (050: 1,31) */ } : lop === "nhan" ? { color: xamNhan(m.ruc?.nhan ?? 1) } : lop === "san" ? { color: m.ruc?.san } : lop === "dot" ? { color: `rgb(${m.ruc?.dot},${m.ruc?.dot},${m.ruc?.dot})` } : toMau(m.ton)), ...chay }}>{m.s}</span>
    </div>
  );
  // trộn màu phải nằm ở thẻ ngoài cùng, phối cảnh nằm trong
  return mat ? <div style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1, transformOrigin: "0 0", transform: mat + loe + nga, mixBlendMode: tron }}>{than}</div> : than;
};
/** Chữ nhuộm: mỗi kênh ra 255 - s·nền, riêng lam ra một mức cố định. Độ rõ d dựng bằng đảo một kênh ở độ rõ e, rồi screen: đúng bằng trộn thường chữ đã nhuộm với nền, không bị xỉn lúc đang rõ dần. */
const VeNhuom: React.FC<Omit<VeProps, "lop">> = (p) => {
  const d = Math.min(1, p.s.duc * p.duc); const n = d + 0.5 * d * (1 - d); /* 027: đỏ và lục rõ trước lam, nên lúc đang hiện chữ vẫn vàng tươi chứ không xỉn */ const [r, g, lam] = p.m.nhuom ?? [1, 1, 255];
  const e = (s: number) => (n * s) / Math.max(1e-6, 1 - n + n * s); const xam = (x: number) => Math.round(255 * x);
  const lop = (mau: string, duc: number, kieu: Lop) => <VeLop {...p} m={{ ...p.m, ton: { dao: mau } }} s={{ ...p.s, duc }} duc={1} bong={null} lop={kieu} />;
  return <>{p.bong ? <VeLop {...p} lop="bong" /> : null}{lop("rgb(255,0,0)", e(r), "chu")}{lop("rgb(0,255,0)", e(g), "chu")}{lop("rgb(255,255,0)", d, "xoa")}{lop(`rgb(${xam(n * (1 - r))},${xam(n * (1 - g))},${Math.round(d * lam)})`, 1, "nhuom")}</>;
};
/** Từ đảo màu có bóng thì vẽ hai lớp anh em: bóng trộn thường, rồi chữ trộn difference. */
const VeMieng: React.FC<Omit<VeProps, "lop">> = (p) => (p.m.nhuom && laDao(p.m.ton) ? <VeNhuom {...p} /> : p.m.tuyen && laDao(p.m.ton) && p.s.duc * p.duc < (p.m.tuyen === "sang" ? 0.9999 : 0.995) ? <>{p.bong ? <VeLop {...p} lop="bong" /> : null}{baKenh(p.m.ton.dao, p.s.duc * p.duc, p.m.tuyen === "rong" || p.m.tuyen === "sang" ? p.m.tuyen : true).map(({ dao, duc }, j) => <VeLop key={j} {...p} m={{ ...p.m, ton: { dao } }} s={{ ...p.s, duc }} duc={1} bong={null} lop="chu" />)}{p.m.tuyen === "sang" ? <VeLop {...p} m={{ ...p.m, ruc: { nhan: 1, san: mucSan(p.s.duc * p.duc) } }} s={{ ...p.s, duc: 1 }} duc={1} bong={null} lop="san" /> : null}</> : p.m.thau ? <>{p.bong ? <VeLop {...p} lop="bong" /> : null}<VeLop {...p} m={{ ...p.m, ton: { dao: "#fff" } }} bong={null} lop="chu" /><VeLop {...p} bong={null} duc={p.duc * (1 - p.m.thau)} lop="chu" /></> : laDao(p.m.ton) && (p.bong || p.m.dam || p.m.ruc) ? <>{p.bong ? <VeLop {...p} lop="bong" /> : null}{p.m.dam ? <VeLop {...p} bong={null} duc={p.duc * Math.min(1, p.m.dam)} lop="dam" /> : null}<VeLop {...p} lop="chu" />{p.m.ruc?.dot ? <VeLop {...p} m={{ ...p.m, ton: { dao: `rgb(${p.m.ruc.dot},${p.m.ruc.dot},${p.m.ruc.dot})` }, vien: 1 /* phủ hết điểm ảnh rìa, không thì quanh chữ có viền sáng */ }} bong={null} lop="dot" /> : null}{p.m.ruc ? <VeLop {...p} bong={null} lop="nhan" /> : null}{p.m.ruc?.san ? <VeLop {...p} bong={null} lop="san" /> : null}{p.m.ruc?.xam ? <VeLop {...p} m={{ ...p.m, ton: { dao: "#808080" } }} s={{ ...p.s, duc: 1 }} duc={1} bong={null} lop="xam" /> : null}</> : <VeLop {...p} lop="ca" />);

/** Đường cuộn đo ở mốc 103 từng khung 29/12, khung 0 = một khung sau lúc dòng ba vào. */
const CUON = [0.05, 0.48, 1.16, 2.2, 3.9, 6.4, 9.95, 15.3, 21.7, 28.2, 33.8, 38.4, 42, 45.2, 47.5, 49.5, 51.4, 53, 54.2, 55.3, 56.4, 57.2, 57.8, 58.4, 58.9, 59.2, 59.4, 59.5, 59.6, 59.7].map((x) => x / 59.7);
/** Độ rõ còn lại của dòng bị đẩy ra, khung 0 = lúc dòng mới vào. */
const CUON_MO = [1, 1, 1, 1, 1, 0.99, 0.98, 0.97, 0.94, 0.85, 0.68, 0.47, 0.27, 0.17, 0.1, 0.05, 0];
const duongCuon = (g: number) => {
  if (g < 0) return 0;
  const t = Math.min(CUON.length - 1, g);
  const i = Math.floor(t);
  return CUON[i] + ((CUON[i + 1] ?? CUON[i]) - CUON[i]) * (t - i);
};
const moCuon = (g: number) => { const t = Math.min(CUON_MO.length - 1, Math.max(0, g)); const i = Math.floor(t); return CUON_MO[i] + ((CUON_MO[i + 1] ?? 0) - CUON_MO[i]) * (t - i); };
/** Dòng thứ h (từ dòng ba trở đi) vào thì cả chồng cuộn lên một nấc, dòng h - 2 mờ đi. */
const tinhCuon = (khoi: Khoi, giay: number[], k: number) => {
  const chan = khoi.mieng.reduce<number[]>((a, m) => { a[m.hang] = m.y; return a; }, []);
  const vao = khoi.mieng.reduce<number[]>((a, m, i) => { a[m.hang] = Math.min(a[m.hang] ?? 1e9, giay[i]); return a; }, []);
  const y = chan.reduce((t, c, h) => (h < 2 ? t : t - NAC * (c - chan[h - 1]) * duongCuon(k - vao[h] - 1)), 0);
  const duc = (h: number) => (h + 2 >= chan.length ? 1 : moCuon(k - vao[h + 2]));
  return { y, duc };
};

export type HopChu = { x: number; y: number; rong: number; cao: number; can?: "trai" | "giua" | "phai"; /** canh dọc trong hộp; chữ đứng trên mái, lan can thì "duoi" */ dung?: "tren" | "giua" | "duoi" };
export type ChuMoProps = Partial<TuyChon> & {
  kieu: string;
  /** | xuống dòng · *từ khoá* · _giọng mềm_ */
  cau: string;
  hop: HopChu;
  bd: number;
  kt?: number;
  /** khung video bắt đầu của TỪNG TỪ theo thứ tự đọc, tính từ bd (lấy từ mốc lời). Phải đủ số từ. */
  moc?: number[];
  /** dán lên mặt phẳng: 4 góc [trên trái, trên phải, dưới phải, dưới trái] trên khung hình, hoặc mảng mỗi khung một bộ tính từ bd. hop chỉ còn dùng rong, cao, can */
  dan?: BonGoc | readonly BonGoc[];
  /** đỉnh đầu người trên khung hình, cho lối ra «hút về đầu»; mặc định dưới giữa khối */
  dinhDau?: [number, number];
  /** chữ bám máy quay: nhận số khung video, trả tỉ lệ phóng quanh một điểm cố định trên khung và độ dời. Nền phóng thế nào thì đưa đúng thế ấy (045) */
  bam?: (khung: number) => { tiLe?: number; quanh?: [number, number]; x?: number; y?: number; /** px nhoè dọc thêm vì cảnh chạy */ nhoeY?: number; /** nhoè dọc trên mỗi px cách `quanh`, khi máy phóng nhanh */ nhoeToa?: number };
  /** cú lắc, đung đưa của cả khối bắt đầu muộn bấy nhiêu khung (30 hình/giây): đặt bằng mốc từ nhấn khi từ nhấn nói sau, để từ nhấn mới là chữ mang cú lắc như gốc */
  khoiTre?: number;
  /** chỉ cho kiểu tra bảng màu (111): nền đang bị phủ tối thì còn bao nhiêu phần sáng ở khung này, mặc định 1 = không phủ */
  nenCon?: (khung: number) => number;
  /** false cho video minimal (UU-TIEN.md cấm chớp) */
  chop?: boolean;
};

const LE_KHUNG = 40; // px: lề khung hình dọc khi cả khối phóng to
const CO_NHO = 30; // px: dưới cỡ này trên điện thoại không đọc nổi
export const xepKhoi = (kieu: string, cau: string, rong: number, cao: number, o: TuyChon): { K: KieuMo; khoi: Khoi; soTu: number } => {
  const K = KIEU_MO[kieu];
  if (!K) throw new Error(`Không có kiểu «${kieu}». Có: ${tenKieu().join(", ")}`);
  const dong = tachCau(cau);
  if (dong.length === 0) throw new Error("ChuMo: câu rỗng");
  const khoi = vuaHop(voiGian(K.gian, () => K.dung(dong, o)), rong, cao, K.cuon);
  const nho = khoi.mieng.reduce((a, m) => (m.co < a.co ? m : a));
  if (nho.co < CO_NHO) throw new Error(`ChuMo «${kieu}»: «${nho.s}» chỉ còn ${nho.co.toFixed(0)} px trong hộp ${rong}x${cao}. Thêm | để xuống dòng, bớt chữ hoặc nới hộp`);
  const matMau = khoi.mieng.find((m) => (typeof m.ton === "string" ? m.ton !== "trang" && m.ton !== "den" : "dao" in m.ton) && /\p{Extended_Pictographic}/u.test(m.s));
  if (matMau) throw new Error(`ChuMo «${kieu}»: emoji trong «${matMau.s}» sẽ mất màu, bỏ emoji khỏi từ này`);
  return { K, khoi, soTu: demTu(dong) };
};
/** Giờ vào của từng mảnh, đơn vị khung 30 hình/giây. */
const gioVao = (K: KieuMo, khoi: Khoi, soTu: number, moc: number[] | undefined, fps: number): number[] => {
  if (!moc) return khoi.mieng.map((m, i) => K.nhip(i, m, i - khoi.mieng.findIndex((x) => x.hang === m.hang)));
  if (moc.length !== soTu) throw new Error(`ChuMo: câu có ${soTu} từ mà moc có ${moc.length} mốc`);
  if (K.nhipGoc && moc.every((t) => t === moc[0])) return gioVao(K, khoi, soTu, undefined, fps);
  const cho = chiaTu(khoi.mieng.map((m) => m.soTu));
  return khoi.mieng.map((m, i) => { const { tu, j } = cho[m.theoTruoc ? i - 1 : i]; return (moc[tu] * 30) / fps + (m.cungTu ? 0 : j); });
};

export const ChuMo: React.FC<ChuMoProps> = ({ kieu, cau, hop, bd, kt, moc, chop = true, nen = "toi", luiDuoi = 0, dan, dinhDau, bam, khoiTre = 0, nenCon }) => {
  const { fps } = useVideoConfig();
  const m60 = fps / 60;
  const khung = useCurrentFrame();
  const k = ((khung - bd) * 30) / fps; // số đo gốc theo 30 hình/giây
  const san = useFontSan();
  const { rong, cao } = hop;
  const x = useMemo(() => (san ? xepKhoi(kieu, cau, rong, cao, { nen, luiDuoi }) : null), [san, kieu, cau, rong, cao, nen, luiDuoi]);
  if (!x || k < 0) return null;
  const { K, khoi, soTu } = x;
  const giay = gioVao(K, khoi, soTu, moc, fps);
  const ho = hop.cao - khoi.cao;
  const [hx, hy] = [dan ? 0 : hop.x, (dan ? 0 : hop.y) + (hop.dung === "duoi" ? ho : hop.dung === "giua" ? ho / 2 : 0)];
  const gx = hx + (hop.can === "giua" ? (hop.rong - khoi.rong) / 2 : hop.can === "phai" ? hop.rong - khoi.rong : 0);
  const cuon = K.cuon ? tinhCuon(khoi, giay, k) : { y: 0, duc: () => 1 };
  const thay = khoi.mieng.filter((m) => cuon.duc(m.hang) > 0);
  const tam: [number, number] = [gx + khoi.rong / 2, hy + cuon.y + (Math.min(...thay.map((m) => m.y - 0.7 * m.co)) + Math.max(...thay.map((m) => m.y))) / 2];
  const ktK = kt === undefined ? undefined : ((kt - bd) * 30) / fps;
  const n = khoi.mieng.length;
  const dauTien = Math.min(...giay);
  const mat = dan ? maTran(rong, cao, gocLuc(dan, (k * fps) / 30)) : undefined;
  const may = bam?.(khung);
  const xuoi = bam && m60 ? ((bam(khung + 0.5).y ?? 0) - (bam(khung - 0.5).y ?? 0)) * m60 : 0; // px mỗi khung 60 hình/giây, dương = cảnh đang đi xuống
  const [mx, my] = may?.quanh ? may.quanh.map((q, j) => ((may.tiLe ?? 1) - 1) * (tam[j] - q)) : [0, 0]; // phóng quanh điểm khác tâm khối = phóng quanh tâm rồi dời
  const hangCuoi = Math.max(...khoi.mieng.map((m) => m.hang));
  const oKhoi = K.khoi ? { cuoi: Math.min(...giay.filter((_, i) => khoi.mieng[i].hang === hangCuoi)) - khoiTre, k: khoi.k, toiDa: Math.min(4, ...khoi.mieng.filter((m) => m.hang < hangCuoi).map((m) => { const [a, b] = [gx + m.x, gx + m.x + doChu(m.s, m.vai, m.co).rong]; return Math.min(a < tam[0] ? (tam[0] - LE_KHUNG) / (tam[0] - a) : 4, b > tam[0] ? (1080 - LE_KHUNG - tam[0]) / (b - tam[0]) : 4); })) } : undefined;
  const lac = k >= khoiTre ? K.khoi?.(k - khoiTre, ktK === undefined ? undefined : ktK - khoiTre, oKhoi) : undefined;
  const w = khoiTre > 0 ? Math.min(1, (k - khoiTre) / 3) : 1; // chữ trước đang đứng yên: vào cú lắc êm trong 3 khung, không giật
  const rieng = lac && w < 1 ? { x: (lac.x ?? 0) * w, y: (lac.y ?? 0) * w, xoay: (lac.xoay ?? 0) * w, tiLe: 1 + ((lac.tiLe ?? 1) - 1) * w } : lac;
  const ca = may ? { ...rieng, tiLe: (rieng?.tiLe ?? 1) * (may.tiLe ?? 1), x: (rieng?.x ?? 0) + mx + (may.x ?? 0), y: (rieng?.y ?? 0) + my + (may.y ?? 0) } : rieng;
  /** nhoè màn trập khi cả khối đang chạy, quay, thu nhỏ: đi theo quãng thật của từng mảnh (116) */
  const nhoeKhoi = (m: Mieng): [number, number] => {
    if (!K.nhoeKhoi || !K.khoi || !lac || w < 1) return [0, 0];
    const cx = gx + m.x + doChu(m.s, m.vai, m.co).rong / 2 - tam[0]; const cy = hy + m.y - 0.35 * m.co - tam[1];
    const cho = (t: number) => { const c = K.khoi?.(Math.max(0, t), ktK, oKhoi) ?? {}; const g = ((c.xoay ?? 0) * Math.PI) / 180; const T = c.tiLe ?? 1; return [(c.x ?? 0) + T * (cx * Math.cos(g) - cy * Math.sin(g)), (c.y ?? 0) + T * (cx * Math.sin(g) + cy * Math.cos(g))]; };
    const [a, b] = [cho(k - khoiTre - 0.5), cho(k - khoiTre + 0.5)]; const T = lac.tiLe ?? 1;
    return [(K.nhoeKhoi * Math.abs(b[0] - a[0])) / T, (K.nhoeKhoi * Math.abs(b[1] - a[1])) / T];
  };
  const manhTia = K.toa && K.theoTre ? khoi.mieng.flatMap((m, i): ManhTia[] => {
    const tre = giay[i] - dauTien; const { theoTre } = K;
    const s = theoTre && trangThai({ k: k - giay[i], vao: theoTre.vao(tre, m), ra: ktK === undefined ? undefined : { kieu: "rieng", k: ktK + K.raLech(i, n, m, tre) - giay[i], ham: (g) => theoTre.ra(g, tre, m) } });
    return s ? [{ m, s, x: gx + m.x, y: hy + m.y, t: 2 * (k - giay[i]) }] : [];
  }) : [];
  /** Trạng thái của một mảnh lúc này, cho kiểu tra bảng màu: mảnh dưới phải biết mảnh trên đang ở đâu để khoét. */
  const luc = (m: Mieng, i: number) => trangThai({ k: k - giay[i], vao: m.vao, ra: ktK === undefined || typeof K.ra !== "function" ? undefined : { kieu: "rieng", k: ktK + K.raLech(i, n, m, giay[i] - dauTien) - giay[i], ham: (g) => (K.ra as RaRieng)(g, m.hang, m.ra) } });
  const thuTu = khoi.mieng.map((m, i) => ({ m, i })).sort((a, b) => (a.m.lop ?? 0) - (b.m.lop ?? 0) || a.i - b.i);
  return (
    <>
      {(K.bongDuoi ? (["bong", "chu"] as const) : (["chu"] as const)).map((luot) => thuTu.map(({ m, i }) => {
        const kr = ktK === undefined ? undefined : ktK + K.raLech(i, n, m, giay[i] - dauTien) - giay[i];
        const tre = giay[i] - dauTien; const { theoTre } = K;
        const ra: Ra | undefined = kr === undefined ? undefined : theoTre ? { kieu: "rieng", k: kr, ham: (g) => theoTre.ra(g, tre, m) } : K.ra === "mo" ? { kieu: "mo", k: kr, dai: 5 } : typeof K.ra === "function" ? { kieu: "rieng", k: kr, ham: (g) => (K.ra as RaRieng)(g, m.hang, m.ra) } : { kieu: K.ra, k: kr, ...(K.ra === "hut" && K.hut ? { het: K.hut.length / 2 } : {}) } as Ra;
        const s0 = trangThai({ k: k - giay[i], vao: theoTre ? theoTre.vao(tre, m) : m.vao, ra });
        // cảnh trượt xuống trong lúc chữ trồi lên: nhoè theo quãng đi thật, chữ rõ sớm hơn (006 khung 66-78)
        const nhoeMay = (may?.nhoeY ?? 0) + (may?.nhoeToa ?? 0) * Math.abs(hy + m.y - 0.35 * m.co - (may?.quanh ?? tam)[1]);
        const s1 = s0 && (nhoeMay > 0 || (xuoi > 0 && s0.nhoeY > 0)) ? { ...s0, nhoeY: Math.max(0, s0.nhoeY - 0.65 * Math.max(0, xuoi)) + nhoeMay, ...(may?.nhoeToa && s0.hopX ? { hopX: Math.max(0, s0.hopX + 3.46 * may.nhoeToa * ((may.quanh ?? tam)[0] - gx - m.x - doChu(m.s, m.vai, m.co).rong / 2)) } : {}) } : s0;
        const [nx, ny] = nhoeKhoi(m);
        const s = s1 && nx + ny > 0 ? { ...s1, nhoeX: Math.hypot(s1.nhoeX, nx), nhoeY: Math.hypot(s1.nhoeY, ny) } : s1;
        const duc = cuon.duc(m.hang);
        if (!s || duc <= 0 || (chop && m.chop && dangTat(k - giay[i], typeof m.chop === "object" ? m.chop : K.chop ?? [6, 8, 10], fps, m.chopDai))) return null;
        const g = kr === undefined ? -1 : k - giay[i] - kr;
        if (K.ra === "hut" && g >= 0) {
          // bản chính mờ kèm vệt kéo về đỉnh đầu, rồi chỉ còn vệt toả tròn ngắn dần
          // chữ đang phóng theo máy (bam) thì bản hút cũng phóng y vậy; dinhDau là điểm trên khung hình nên đổi ngược về hệ của khối
          const T = may?.tiLe ?? 1, q = may?.quanh ?? tam, doi = [may?.x ?? 0, may?.y ?? 0];
          const ve = (dinhDau ? dinhDau.map((d, j) => (d - doi[j] - q[j] * (1 - T)) / T) : [gx + khoi.rong / 2, hy + khoi.cao]) as [number, number];
          const caHut = may ? { tiLe: T, x: (T - 1) * (ve[0] - q[0]) + doi[0], y: (T - 1) * (ve[1] - q[1]) + doi[1] } : undefined;
          return banHut(g, K.hut).map(([t, d], j) => <VeMieng key={`${i}-${j}`} m={m} s={{ ...s, tiLe: t }} bong={null} x={gx + m.x} y={hy + m.y} cuonY={0} duc={d} tam={ve} mat={mat} ca={caHut} />);
        }
        const bong0 = m.bong !== undefined ? m.bong : laDao(m.ton) || m.ton === "den" ? null : coBong(K.bong, Math.min(1, khoi.k));
        const bong: Bong | null = bong0 && K.bongLuc ? [bong0[0], bong0[1], bong0[2], bong0[3] * K.bongLuc(k)] : bong0;
        const mVe = typeof m.ton === "object" && "ruot" in m.ton && m.ton.doi ? { ...m, ton: { ...m.ton, ruot: m.ton.doi(k - giay[i]) } } : m;
        const p = { m: mVe, s: m.san ? { ...s, x: s.x * m.co, y: s.y * m.co } : s, x: gx + m.x, y: hy + m.y, cuonY: cuon.y, duc, tam, mat, ca: K.lacTu ? { ...ca, xoay: (ca?.xoay ?? 0) + K.lacTu(k - giay[i], m.hang === hangCuoi) } : ca };
        if (luot === "chu" && m.bangMau && !mat) {
          const tren = thuTu.slice(thuTu.findIndex((t) => t.i === i) + 1).flatMap((t): ManhBang[] => { const u = luc(t.m, t.i); return u && t.m.bangMau ? [{ m: t.m, s: u, x: gx + t.m.x, y: hy + t.m.y }] : []; });
          return <VeBang key={i} m={m} s={s} x={gx + m.x} y={hy + m.y} bang={m.bangMau} duc={duc} tren={tren} nenCon={nenCon?.(khung) ?? 1} />;
        }
        return luot === "bong" ? (bong ? <VeLop key={`b${i}`} {...p} bong={bong} lop="bong" /> : null) : <VeMieng key={i} {...p} bong={K.bongDuoi ? null : bong} />;
      }))}
      {manhTia.length ? <TiaToa manh={manhTia} /> : null}
      {K.tia ? khoi.mieng.map((m, i) => {
        if (!m.phat) return null;
        const s = trangThai({ k: k - giay[i], vao: K.theoTre ? K.theoTre.vao(giay[i] - dauTien, m) : m.vao });
        return <TiaSang key={`tia${i}`} m={m} x={gx + m.x + (s?.x ?? 0)} y={hy + m.y + (s?.y ?? 0)} k={k - giay[i]} het={ktK === undefined ? undefined : ktK - giay[i]} />;
      }) : null}
    </>
  );
};
