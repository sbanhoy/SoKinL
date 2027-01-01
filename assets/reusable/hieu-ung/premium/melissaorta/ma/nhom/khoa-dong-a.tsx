// khoa-dong-a.tsx: bốn kiểu «Khoá hai, ba dòng» nhóm khoa-dong-a, học từ @melissaortarealtor.
// Số đo: assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md; ảnh gốc: work/2026-12-24-chu-melissaorta/day/<mốc>/{vao,giua,net,ra}.jpg.
// Gọi qua ChuMo: loose-to-tight-type-mix, number-with-raised-light-unit, light-lead-in-then-bold-lockup.
// Component: DoiFont (in-place-font-swap: ba cụm thay nhau tại cùng chỗ).
import { type RaRieng, type Vao, VAO } from "../dong";
import { type HangXep, type Mieng, chu, doc, ngang } from "../xep";
import { type Cum, tuTrong } from "../khoa";
import { type KieuMo, themKieu } from "../kieu";
import { khepDan } from "../khep-dan";
import { soDonVi } from "../so-don-vi";
import { nheDam } from "../nhe-dam";
import { type TenVai, VAI, type Vai } from "../phong";

/* ---------- vai chữ thêm (phong.ts chưa có; tên kda để không đụng nhóm khác) ---------- */
const VAI_THEM = {
  kdaMont3: { ho: "MoMontserrat", net: 260, gian: -0.075 },
  kdaMont8: { ho: "MoMontserrat", net: 800, gian: -0.07 },
  kdaGrot4: { ho: "MoInterTight", net: 400, gian: -0.035 },
  kdaGrot3: { ho: "MoInterTight", net: 350, gian: -0.06 },
  kdaGrot5: { ho: "MoInterTight", net: 500, gian: -0.02 },
  kdaGrot8N: { ho: "MoInterTight", net: 800, nghieng: true, gian: -0.055 },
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

// ───────── 1. loose-to-tight-type-mix: đo lại 30/12, mã ở ../khep-dan.ts ─────────

// ───────── 2. number-with-raised-light-unit: đo lại 31/12, mã ở ../so-don-vi.ts ─────────

// ───────── 3. light-lead-in-then-bold-lockup: đo lại 01/01, mã ở ../nhe-dam.ts ─────────
const VANG_LUA = "linear-gradient(92deg,#FFEB55 0%,#FFE551 32%,#F9CF45 62%,#F8D24A 80%,#FFEB55 100%)";

// Cụm nhấn đứng TRƯỚC câu mảnh (114 «This is / a Listing / Video?», 27/12): trắng 500 · vàng nghiêng đậm · trắng nghiêng đậm; bật vào gần như ngay, ra bị giật vọt lên thành vệt dọc.
const VAO_BAT: Vao = { ...VAO.hien, tuDo: () => ({}) }; // cả dòng bật ra trong một khung, đặc ngay
/** Lấy đà nhích lên 10 khung, rồi rơi XUỐNG nhoè dọc, đi xuyên sau câu mảnh (đo từng khung 27/12). */
const raGiat: RaRieng = (g) => (g >= 17 ? null : { y: tra([0, -2, -5, -9, -14, -20, -27, -34, -40, -44, -40, 25, 130, 270, 430, 600, 780], g), nhoeY: tra([0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 6, 20, 34, 46, 56, 64, 70], g), duc: tra([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.95, 0.85, 0.75, 0.62, 0.5, 0.36, 0.2], g) });
/** Cả khối trôi lên chậm dần trong lúc các dòng bật ra. */
const TROI_NHAN = [83, 71, 62, 53, 44, 38, 31, 26, 21, 17, 13, 10, 7, 5, 3, 2, 1, 0] as const;
const nhanDau: KieuMo = {
  nguon: "114 «This is / a Listing / Video?», bản tiếng Việt",
  dung: (cau) => doc(cau.map((d, i): HangXep => {
    const vang = d.some((c) => c.loai === "khoa");
    const co = vang ? 205 : i === 0 ? 178 : 205;
    const cac = tuTrong(loi(d)).map((t) => chu(t, i === 0 && !vang ? v("kdaGrot5") : v("kdaGrot8N"), co, VAO_BAT, { ton: vang ? { ruot: VANG_LUA, chay: 1.1 } : "trang", soTu: 1, tre: [0, 2, 10][Math.min(i, 2)], lop: vang ? 1 : 3 } as Partial<Mieng>));
    return { n: ngang(cac, 0.16 * co), khe: 6, de: i ? 0.12 * co : 0, cat: i ? 6 : undefined, buoc: 0.72 * co, lui: [70, 0, 34][Math.min(i, 2)] };
  })),
  nhip: (_i, m) => treOf(m), ra: raGiat, raLech: () => 0, bong: [2, 4, 6, 0.3], khoi: (k) => ({ y: tra(TROI_NHAN, k) }),
};

export const KIEU: Record<string, KieuMo> = {
  "bold-hook-before-light-line": nhanDau,
  "loose-to-tight-type-mix": khepDan,
  "number-with-raised-light-unit": soDonVi,
  "light-lead-in-then-bold-lockup": nheDam,
};
themKieu(KIEU);

// ───────── 4. in-place-font-swap: đo lại 01/01, mã ở ../doi-font.tsx ─────────
export { DoiFont, type DoiFontProps } from "../doi-font";
