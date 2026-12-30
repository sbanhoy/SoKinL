/**
 * he-thong.tsx: nguồn token + chuyển động DUY NHẤT cho thư viện hiệu ứng SoKinL (Task 4).
 * Nguồn luật: work/2026-12-18-art-direction-hieu-ung/ART-DIRECTION.md (anh Long duyệt concept + D1/D2 19/12).
 * Hu*v3.tsx KHÔNG được tự ghi mã màu hex hay `Easing.`: lấy từ TOKEN / ease / nhip ở đây
 * (checks/check_he_thong.sh chặn). common.tsx giữ nguyên cho bản cũ.
 */
import React, { useId } from "react";
import { ChuKieu, KieuChuCtx, nenTheoMau } from "./kieu-chu";
import { DongChu } from "./chu";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// ── Token (ART-DIRECTION mục 4–8) ──────────────────────────────────────────
const THEME = {
  giay: { nen: "#EEE5D1", muc: "#1F1A14", nhan: "#D4552A" },
  dem: { nen: "#121110", muc: "#ECE4D4", nhan: "#D4552A" },
  // bản vẽ kỹ thuật (blueprint, W15): nền xanh bản vẽ, nét kem, nhấn giữ nguyên
  banve: { nen: "#1D3F6E", muc: "#EAF1F8", nhan: "#D4552A" },
};
export type TenTheme = keyof typeof THEME;

const SERIF = "InstrumentSerifVN, 'Times New Roman', serif";
const THAN = "'Helvetica Neue', InterP50, BeVietnamPro, Arial, sans-serif"; // premium50
export const MONO = "JetBrainsMonoV, Menlo, monospace";

export const TOKEN = {
  mau: THEME.giay,
  theme: THEME,
  chu: {
    // L11, L13, L15: cỡ px @1080, tracking em, leading
    tieuDe: { family: SERIF, coMin: 160, coMax: 260, tracking: -0.02, leading: 0.92 },
    than: { family: THAN, coMin: 44, coMax: 60, tracking: -0.03, leading: 1.15, dam: 500, rat: 800 },
    nhan: { family: THAN, coMin: 30, coMax: 36, tracking: -0.01, leading: 1.2, dam: 500 },
    toiThieu: 30,
  },
  // ms (L14, L17, L19, L20): vào chuẩn, đứng tối đa, ra, chồng giữa 2 ý, so le
  nhip: { vao: 200, giu: 800, ra: 200, chong: 100, soLe: 120, tu: 100 },
  easing: {
    bat: [0.16, 1, 0.3, 1],
    truot: [0.65, 0, 0.35, 1],
    dung: [0.36, 0, 0.66, -0.56],
  },
  sau: {
    lop: 3, // L25
    parallax: { nen: 0.4, giua: 1, truoc: 1.6 }, // L26
    bong: { y: 24, blur: 48, dac: 0.28, yToiDa: 48 }, // L27, nguồn sáng trên-trái 30°
    anhSang: { banKinh: 0.4, dac: 0.22 }, // L28
    nghieng: { doToiDa: 14, phoiCanh: 1600 }, // L29
  },
  hau: {
    grain: { dac: 0.035, hat: 1.5 }, // L31
    canMau: { baoHoa: 0.82, ngaBong: 0.07, ngaSang: 0.04 }, // L32
    vignette: 0.12, // L33
  },
  dauTay: {
    phac: { ve: 300, giu: 200, lo: 750 }, // D1, ms
    nhan: { soLe: 120, sang: 200, duongDan: 2, cham: 8 }, // D2, ms / px
  },
} as const;

export const mauTheo = (t: TenTheme) => THEME[t];
/** Màu nhấn theo D1 của video (mặc định cam #D4552A của kit). Cả video một màu nhấn nên đổi thẳng ở bảng chung. */
export const datMauNhan = (hex: string) => {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`mauNhan phải dạng #RRGGBB, nhận: ${hex}`);
  for (const t of Object.values(THEME) as Array<{ nhan: string }>) t.nhan = hex;
};

// ── Easing + nhịp ──────────────────────────────────────────────────────────
const bz = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);
export const ease = {
  bat: bz(TOKEN.easing.bat),
  truot: bz(TOKEN.easing.truot),
  dung: bz(TOKEN.easing.dung),
};
export const msToF = (ms: number, fps: number) => Math.max(1, Math.round((ms / 1000) * fps));

/** Tiến độ 0..1 của một nhịp bắt đầu ở frame 0 (frame tương đối), easing đúng loại nhịp. */
export function nhip(frame: number, fps: number, kieu: "vao" | "giu" | "ra", ms?: number): number {
  const d = msToF(ms ?? TOKEN.nhip[kieu], fps);
  const fn = kieu === "vao" ? ease.bat : kieu === "ra" ? ease.dung : ease.truot;
  return interpolate(frame, [0, d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: fn });
}

/** L17: danh sách mốc có chuyển động (frame) → các quãng đứng > maxMs. */
export function quangDung(moc: number[], fps: number, tong: number, maxMs = 800): Array<[number, number]> {
  const m = [0, ...moc.slice().sort((a, b) => a - b), tong];
  const out: Array<[number, number]> = [];
  for (let i = 1; i < m.length; i++) if (((m[i] - m[i - 1]) / fps) * 1000 > maxMs) out.push([m[i - 1], m[i]]);
  return out;
}
export function useKhongDungIm(moc: number[], maxMs = 800): Array<[number, number]> {
  const { fps, durationInFrames } = useVideoConfig();
  const q = quangDung(moc, fps, durationInFrames, maxMs);
  if (q.length && useCurrentFrame() === 0) console.warn(`[he-thong] đứng > ${maxMs} ms ở frame`, q);
  return q;
}

// ── Font ───────────────────────────────────────────────────────────────────
const ff = (fam: string, file: string, w: string, s = "normal") =>
  `@font-face{font-family:'${fam}';src:url(${staticFile(`fonts/bylucus/${file}`)}) format('truetype');font-weight:${w};font-style:${s};}`;
export const FontHeThong: React.FC = () => (
  <style>
    {[
      ff("InstrumentSerifVN", "InstrumentSerifVN-Regular.ttf", "400"),
      ff("InstrumentSerifVN", "InstrumentSerifVN-Italic.ttf", "400", "italic"),
      ff("BeVietnamPro", "BeVietnamPro-Medium.ttf", "500"),
      ff("BeVietnamPro", "BeVietnamPro-Bold.ttf", "700"),
      ff("BeVietnamPro", "BeVietnamPro-ExtraBold.ttf", "800"),
      ff("JetBrainsMonoV", "JetBrainsMono-Medium.ttf", "500"),
    ].join("")}
  </style>
);

// ── Bóng, quầng, nhoè chuyển động ──────────────────────────────────────────
/** L27: bóng mềm một nguồn sáng trên-trái; doCao 0..1 đẩy bóng xa tới yToiDa. */
export const bong = (doCao = 0.5, mau: string = TOKEN.mau.muc): string => {
  const b = TOKEN.sau.bong;
  const y = b.y + (b.yToiDa - b.y) * doCao;
  return `drop-shadow(${Math.round(y * 0.58)}px ${Math.round(y)}px ${b.blur / 2}px ${hexA(mau, b.dac)})`;
};
export function hexA(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** L28: 1 quầng màu nhấn sau vật chính. */
export const QuangSang: React.FC<{ x: number; y: number; mau?: string }> = ({ x, y, mau = TOKEN.mau.nhan }) => {
  const { width } = useVideoConfig();
  const r = width * TOKEN.sau.anhSang.banKinh;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%",
      background: `radial-gradient(circle, ${hexA(mau, TOKEN.sau.anhSang.dac)} 0%, ${hexA(mau, 0)} 70%)` }} />
  );
};

/** L18: nhoè theo hướng bay = 50% quãng dịch của khung (vx, vy px/khung). */
export const NhoeHuong: React.FC<{ vx: number; vy: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ vx, vy, children, style }) => {
  const id = useId().replace(/:/g, "");
  const sx = Math.abs(vx) > 40 ? Math.abs(vx) * 0.25 : 0;
  const sy = Math.abs(vy) > 40 ? Math.abs(vy) * 0.25 : 0;
  return (
    <div style={{ ...style, filter: sx || sy ? `url(#nh${id})` : undefined }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id={`nh${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={`${sx} ${sy}`} />
        </filter>
      </svg>
      {children}
    </div>
  );
};

// ── Lớp chiều sâu ──────────────────────────────────────────────────────────
/** L25–L26: lớp nền/giữa/trước; camX/camY là độ trôi camera ảo của lớp giữa (px). */
export const LopSau: React.FC<{ lop: "nen" | "giua" | "truoc"; camX?: number; camY?: number; children: React.ReactNode }> = ({ lop, camX = 0, camY = 0, children }) => {
  const k = TOKEN.sau.parallax[lop];
  return (
    <AbsoluteFill style={{ transform: `translate(${camX * k}px, ${camY * k}px)`, filter: lop === "nen" ? "blur(10px)" : lop === "truoc" ? bong(0.8) : bong(0.3) }}>
      {children}
    </AbsoluteFill>
  );
};

// ── Nền chất liệu + hậu kỳ ─────────────────────────────────────────────────
export const NenChatLieu: React.FC<{ theme?: TenTheme }> = ({ theme = "giay" }) => {
  const m = THEME[theme];
  return (
    <AbsoluteFill style={{ background: m.nen }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 22% 12%, ${hexA(theme === "giay" ? "#FFFFFF" : m.muc, 0.16)} 0%, ${hexA(m.nen, 0)} 60%)` }} />
      <svg width="100%" height="100%" style={{ position: "absolute", opacity: theme === "giay" ? 0.22 : 0.1, mixBlendMode: "multiply" }}>
        <filter id="giayxo"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.04" numOctaves={2} seed={7} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#giayxo)" />
      </svg>
    </AbsoluteFill>
  );
};

/** L31: hạt 1,5 px, đổi mỗi khung. */
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const g = TOKEN.hau.grain;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: g.dac * 4, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%">
        <filter id={`hat${f}`}><feTurbulence type="fractalNoise" baseFrequency={1 / g.hat / 1.2} numOctaves={1} seed={f % 997} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter={`url(#hat${f})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** L32: cân màu footage về theme (bọc quanh video/ảnh). */
export const CanMau: React.FC<{ theme?: TenTheme; children: React.ReactNode }> = ({ theme = "giay", children }) => {
  const c = TOKEN.hau.canMau;
  const m = THEME[theme];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `saturate(${c.baoHoa}) contrast(1.03)` }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ background: m.nhan, mixBlendMode: "soft-light", opacity: c.ngaBong }} />
      <AbsoluteFill style={{ background: THEME.giay.nen, mixBlendMode: "screen", opacity: c.ngaSang }} />
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${TOKEN.hau.vignette * 2.5}) 100%)` }} />
);

// ── Chữ (L11–L14) ──────────────────────────────────────────────────────────
/** Tiêu đề (premium50), 3 kiểu đã được anh Long duyệt 22/12:
 *  nghieng → serif nghiêng cỡ lớn (đi với câu dẫn mảnh ở trên) · xep → hai tầng: từ đầu nét rất mảnh, từ chốt nét đậm to · mặc định → mảnh + đậm trên một dòng.
 *  `serif` = tên báo: giữ serif đứng. Từ chốt luôn có vệt màu chạy trong ruột chữ. */
export const ChuTieuDe: React.FC<{ chu: string; co?: number; nghieng?: boolean; xep?: boolean; serif?: boolean; batDau?: number; mau?: string; rongChu?: number; style?: React.CSSProperties }> = ({ chu, co = 220, nghieng, xep, serif, batDau = 0, mau = TOKEN.mau.muc, rongChu = 860, style }) => {
  const f = useCurrentFrame();
  const t = TOKEN.chu.tieuDe;
  const cd = Math.max(t.coMin, Math.min(t.coMax, co));
  const tu = chu.split(" ");
  const motDong = nghieng || serif || tu.length === 1;
  const dau = tu.slice(0, -1).join(" ");
  const chot = tu[tu.length - 1];
  const giua = style?.textAlign === "center" ? "center" : undefined;
  const kieu = React.useContext(KieuChuCtx); // người dùng chọn kiểu chữ khác cho hiệu ứng này
  if (kieu) return <div style={style}><ChuKieu kieu={kieu} dan={nghieng || serif ? "" : dau} chot={nghieng || serif ? chu : chot} co={cd * (xep ? 1.5 : 1.05)} bd={batDau} nen={nenTheoMau(mau)} rong={rongChu} cao={cd * (xep ? 2.23 : 1.12)} /></div>;
  return (
    <div style={{ display: "flex", flexDirection: xep ? "column" : "row", alignItems: xep ? "flex-start" : "baseline", gap: xep ? 0 : cd * 0.17, lineHeight: t.leading, whiteSpace: "nowrap", justifyContent: giua, ...style }}>
      {motDong && !xep ? (
        <DongChu d={{ s: chu, net: serif ? "vua" : nghieng ? "serif" : "dam", co: cd * (nghieng ? 1.14 : 1), sang: true }} f={f} bd={batDau} bo={serif ? "serif" : "helvetica"} mau={mau} />
      ) : (
        <>
          <DongChu d={{ s: dau, net: "manh", co: cd * (xep ? 0.86 : 0.9) }} f={f} bd={batDau} mau={mau} />
          <DongChu d={{ s: chot, net: "dam", co: cd * (xep ? 1.5 : 0.9), keo: xep ? -0.06 : 0, sang: true }} f={f} bd={batDau + 4} mau={mau} />
        </>
      )}
    </div>
  );
};

/** Câu dẫn (premium50): nét mảnh, to hơn bản cũ 1,25 lần. */
export const ChuThan: React.FC<{ chu: string; co?: number; dam?: number; batDau?: number; mau?: string; style?: React.CSSProperties }> = ({ chu, co = 48, batDau = 0, mau = TOKEN.mau.muc, style }) => {
  const f = useCurrentFrame();
  return <div style={style}><DongChu d={{ s: chu, net: "vua", co: co * 1.25 }} f={f} bd={batDau} mau={mau} style={{ lineHeight: 1.05 }} /></div>;
};

/** Chấm 8 px ở vật (vx,vy) → đường 2 px vẽ dần tới (x,y) → nhãn mono «01 TÊN» đứng phía XA vật so với điểm (x,y) để đường không cắt chữ, xám → mực trong 200 ms. */
export const ChuNhan: React.FC<{ so?: number; ten: string; phu?: string; vx: number; vy: number; x: number; y: number; batDau?: number; mau?: string; mauNhan?: string; tiLe?: number }> = ({ ten, phu, vx, vy, x, y, batDau = 0, mau = TOKEN.mau.muc, mauNhan = TOKEN.mau.nhan, tiLe = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = TOKEN.dauTay.nhan;
  const pDuong = nhip(f - batDau, fps, "vao", d.sang);
  const pChu = nhip(f - batDau - msToF(d.sang * 0.5, fps), fps, "vao", d.sang);
  const dai = Math.hypot(x - vx, y - vy);
  const n = TOKEN.chu.nhan;
  const mauChu = pChu < 1 ? `color-mix(in srgb, ${mau} ${Math.round(pChu * 100)}%, ${hexA(mau, 0.35)})` : mau;
  return (
    <>
      <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
        <circle cx={vx} cy={vy} r={(d.cham / 2) * Math.min(1, pDuong * 2)} fill={mauNhan} />
        <line x1={vx} y1={vy} x2={x} y2={y} stroke={mau} strokeWidth={d.duongDan} strokeDasharray={dai} strokeDashoffset={dai * (1 - pDuong)} />
      </svg>
      <div style={{ position: "absolute", left: x - 4, top: vy < y ? y + 10 : y - (phu ? n.coMax + n.coMin : n.coMax) * n.leading * tiLe - 10, transform: `scale(${tiLe})`, transformOrigin: vy < y ? "0 0" : "0 100%", fontFamily: n.family, fontWeight: n.dam, letterSpacing: `${n.tracking}em`, lineHeight: n.leading, opacity: pChu }}>
        <span style={{ color: mauChu, fontWeight: 700, letterSpacing: "-0.04em", fontSize: n.coMax }}>{ten}</span>
        {phu ? <div style={{ color: hexA(mau, 0.8), fontWeight: 300, letterSpacing: "-0.03em", fontSize: n.coMin }}>{phu}</div> : null}
      </div>
    </>
  );
};

// ── Dấu tay D1: phác rồi thật ──────────────────────────────────────────────
/**
 * Ảnh hiện bằng nét phác (dò cạnh từ chính ảnh) vẽ dần từ trên xuống trong `ve` ms,
 * giữ `giu` ms, rồi ảnh thật lộ theo MẶT NẠ ĐỘ SÁNG + nhiễu trong `lo` ms (sáng lộ trước). Không crossfade.
 */
export const PhacRoiThat: React.FC<{ src: string; w: number; h: number; batDau?: number; theme?: TenTheme; style?: React.CSSProperties }> = ({ src, w, h, batDau = 0, theme = "giay", style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = useId().replace(/:/g, "");
  const d = TOKEN.dauTay.phac;
  const m = THEME[theme];
  const pVe = nhip(f - batDau, fps, "vao", d.ve);
  const pLo = interpolate(f - batDau - msToF(d.ve + d.giu, fps), [0, msToF(d.lo, fps)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease.truot });
  // alpha = k·(độ sáng + 0,16·nhiễu) − k·(1,16 − 1,5·p): p=0 kín, p=1 lộ hết; nhiễu chỉ làm mép lởm chởm
  const k = 9;
  const chan = -k * (1.12 - 1.45 * pLo);
  const net = theme === "giay" ? "-1" : "1";
  const nenSo = theme === "giay" ? "1" : "0";
  return (
    <div style={{ position: "relative", width: w, height: h, ...style }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={`phac${id}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" />
            <feComponentTransfer>
              <feFuncR type="linear" slope={`${Number(net) * 5}`} intercept={nenSo} />
              <feFuncG type="linear" slope={`${Number(net) * 5}`} intercept={nenSo} />
              <feFuncB type="linear" slope={`${Number(net) * 5}`} intercept={nenSo} />
            </feComponentTransfer>
          </filter>
          <linearGradient id={`ve${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset={Math.max(0, pVe - 0.08)} stopColor="#fff" />
            <stop offset={pVe} stopColor="#000" />
          </linearGradient>
          <mask id={`mve${id}`}><rect width={w} height={h} fill={`url(#ve${id})`} /></mask>
          <filter id={`lo${id}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={11} result="nhieu" />
            <feColorMatrix in="SourceGraphic" type="luminanceToAlpha" result="sang0" />
            <feGaussianBlur in="sang0" stdDeviation="10" result="sang" />
            <feComposite in="sang" in2="nhieu" operator="arithmetic" k1="0" k2="1" k3="0.12" k4="0" result="tong" />
            <feComponentTransfer in="tong" result="matna"><feFuncA type="linear" slope={k} intercept={chan} /></feComponentTransfer>
            <feComposite in="SourceGraphic" in2="matna" operator="in" />
          </filter>
        </defs>
        <rect width={w} height={h} fill={m.nen} />
        <g mask={`url(#mve${id})`} style={{ mixBlendMode: theme === "giay" ? "multiply" : "screen" }}><image href={src} width={w} height={h} preserveAspectRatio="xMidYMid slice" filter={`url(#phac${id})`} /></g>
        {pLo > 0 ? <image href={src} width={w} height={h} preserveAspectRatio="xMidYMid slice" filter={`url(#lo${id})`} /> : null}
      </svg>
    </div>
  );
};
