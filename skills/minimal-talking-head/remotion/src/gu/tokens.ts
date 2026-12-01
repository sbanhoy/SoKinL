// gu-kit · tokens.ts — NGUỒN DUY NHẤT của màu, font, cỡ chữ, vùng an toàn, easing, thời gian.
// Hiện thực Rule Book 1.1 (gu/minimal/Rule Book.md). Mã luật ghi ở cuối mỗi dòng.
// Opus KHÔNG sửa số trong file này nếu chưa có lời anh Long (xem README mục "Không được sửa").
import React, {createContext, useContext} from 'react';
import {Easing, interpolate} from 'remotion';

// ───────────────────────── Khung chuẩn (Rule Book mục 0)
export const W = 1080;
export const H = 1920;
export const FPS = 30;

// ───────────────────────── Màu (L03: đúng 4 token, không thêm token thứ 5)
export type RGB = [number, number, number];
export const hexToRgb = (hex: string): RGB => {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
export const rgbToHex = (c: RGB) =>
  '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
/** Pha a về phía b theo tỉ lệ t (0–1). */
export const mix = (a: string, b: string, t: number): string => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex([0, 1, 2].map((i) => A[i] * (1 - t) + B[i] * t) as RGB);
};
/** Đổi độ trong suốt của một token (Q12 cho phép "± đổi độ trong suốt"). */
export const alpha = (hex: string, a: number) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};
const lin = (v: number) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
/** Độ chói tương đối WCAG (0–1). */
export const luminance = (c: string | RGB) => {
  const [r, g, b] = typeof c === 'string' ? hexToRgb(c) : c;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
/** Tỉ lệ tương phản WCAG giữa 2 màu (L14 bước 4, Q24). */
export const contrast = (a: string | RGB | number, b: string | RGB | number) => {
  const la = typeof a === 'number' ? a : luminance(a);
  const lb = typeof b === 'number' ? b : luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};

const rgbToHsl = ([r, g, b]: RGB): [number, number, number] => {
  const R = r / 255, G = g / 255, B = b / 255;
  const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
  const l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === R ? (G - B) / d + (G < B ? 6 : 0) : mx === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [h / 6, s, l];
};
const hslToRgb = ([h, s, l]: [number, number, number]): RGB => {
  const k = (n: number) => (n + h * 12) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
};

export type Look = {
  ACCENT_BRIGHT: string; // màu nhấn sáng: vạch, gạch chân, hộp từ khoá (L03)
  ACCENT_DARK: string; // cùng họ, độ sáng 20–35 %: nền thẻ, chuyển sắc đáy B-roll, quầng nền tối (L03, L07)
  WARM_WHITE: string; // #FFFFFF pha 6 % về màu nhấn: mọi chữ sáng (L03, L05, L09)
  WARM_BLACK: string; // #000000 pha 6 % về màu nhấn: nền tối, chuyển sắc đáy, bóng chữ (L03, L14)
};
const WARM_MIX = 0.06; // L03: pha 6 %

/** Suy 4 token từ màu nhấn (L03). accentDark nên lấy đúng tông tối có sẵn trong cảnh (L03); bỏ trống thì tự suy. */
export const makeLook = (accentBright: string, accentDark?: string): Look => {
  // QUYẾT ĐỊNH CỦA FABLE: khi không đưa accentDark, giữ sắc độ, bão hoà × 0,5, độ sáng 27 %
  // (giữa khoảng 20–35 % của L03). Áp cho #E8611E ra ~#674230, sát #613E29 của Lookbook A.
  const [h, s] = rgbToHsl(hexToRgb(accentBright));
  const dark = accentDark ?? rgbToHex(hslToRgb([h, s * 0.5, 0.27]));
  return {
    ACCENT_BRIGHT: accentBright.toUpperCase(),
    ACCENT_DARK: dark.toUpperCase(),
    WARM_WHITE: mix('#FFFFFF', accentBright, WARM_MIX),
    WARM_BLACK: mix('#000000', accentBright, WARM_MIX),
  };
};
/** Bảng màu A của Lookbook: mặc định của trang trưng bày. Mỗi video tự gọi makeLook ở D1 (L02). */
export const LOOK_A = makeLook('#E8611E', '#613E29');

const LookContext = createContext<Look>(LOOK_A);
/** Bọc cả video một lần: <LookProvider look={makeLook(...)}>. Component chỉ lấy màu qua useLook(). */
export const LookProvider: React.FC<{look: Look; children: React.ReactNode}> = ({look, children}) =>
  React.createElement(LookContext.Provider, {value: look}, children);
export const useLook = () => useContext(LookContext);

// ───────────────────────── Font (F01–F04). ĐỔI FONT CHỈ SỬA KHỐI NÀY.
export type FontDef = {
  family: string;
  file: string; // đường dẫn trong public/
  weightRange: string; // dải nét của file biến thiên, hoặc 1 số
  style: 'normal' | 'italic';
  ascent: number; // tỉ lệ so với font-size (đo bằng PIL 16/11: Urbanist 0,95 / 0,25 / 0,70)
  descent: number;
  capHeight: number;
  missing: string; // ký tự font KHÔNG có (F04): dùng tới là cảnh báo + ghi vào manifest
  /** Đỉnh mực của chữ có dấu, tỉ lệ so với font-size, tính từ đường chân (F10 tiếng Việt):
   *  [thường 1 dấu (ý ứ), thường 2 tầng dấu (ế ồ), HOA 1 dấu (Á), HOA 2 tầng (Ế)]. */
  markTop: [number, number, number, number];
  digitW: number; // bề ngang 1 chữ số (tỉ lệ font-size): bộ đếm đặt mỗi số vào ô rộng bằng nhau để không rung
};
// Urbanist: font bản gốc anh chốt (F02). THIẾU 11 ký tự tiếng Việt → video tiếng Việt chờ anh gửi bản Việt hoá.
export const URBANIST: FontDef = {
  family: 'Urbanist',
  file: 'fonts/Urbanist-wght.ttf',
  weightRange: '100 900',
  style: 'normal',
  ascent: 0.95,
  descent: 0.25,
  capHeight: 0.7,
  missing: 'ƯươờởỡợỮựĐđ', // F04
  markTop: [0.75, 0.82, 0.9, 0.97], // chưa đo riêng, lấy theo Montserrat
  digitW: 0.6,
};
// Montserrat: cũng là font SKILL.md gốc nêu tên (F02), OFL, ĐỦ dấu tiếng Việt. Số đo bằng PIL 16/11.
export const MONTSERRAT: FontDef = {
  family: 'Montserrat',
  file: 'fonts/Montserrat-wght.ttf',
  weightRange: '100 900',
  style: 'normal',
  ascent: 0.968,
  descent: 0.251,
  capHeight: 0.7,
  missing: '',
  markTop: [0.752, 0.824, 0.902, 0.974],
  digitW: 0.68,
};
// ── Thêm 30/11 (P3 lượt 2, Sonnet): font THEO VIDEO. Be Vietnam Pro (OFL, đủ dấu tiếng Việt; số đo bằng fontTools 30/11:
//    hhea 1,000 / 0,265, cap 0,74, đỉnh dấu ý 0,791 · ế 0,914 · Á 1,001 · Ế 1,125, chữ số 0,676–0,708 em). 4 file tĩnh 400/600/700/800.
//    Mặc định KHÔNG đổi: chỉ khi một video gọi setVideoFont(...) lúc dựng (lượt 2: luot2/Main.tsx) thì FONT.body/accent/accentWeight đổi.
const beViet = (weight: number): FontDef => ({
  family: 'Be Vietnam Pro',
  file: `fonts/be-vietnam-pro-${weight}.ttf`,
  weightRange: String(weight),
  style: 'normal',
  ascent: 1.0,
  descent: 0.265,
  capHeight: 0.74,
  missing: '',
  markTop: [0.791, 0.914, 1.001, 1.125],
  digitW: 0.7,
});
export const BE_VIET_FILES: FontDef[] = [400, 600, 700, 800].map(beViet);
export type VideoFont = {body: FontDef; accent: FontDef; accentWeight: number};
export const BE_VIET_VIDEO: VideoFont = {body: BE_VIET_FILES[0], accent: BE_VIET_FILES[3], accentWeight: 800};
let VIDEO_FONT: VideoFont | null = null;
/** Đặt (hoặc null = trả về mặc định Urbanist) font cho video đang dựng. Gọi ở đầu thân component gốc của video. */
export const setVideoFont = (f: VideoFont | null) => {
  VIDEO_FONT = f;
};
export const FONT = {
  /** FONT_BODY (F02). 17/11 22:3x (P3 lượt 1): Urbanist theo D1 `luot1/work/look.md` (font bản gốc, F02).
   *  Lượt 1 tiếng Anh nên không vướng 11 ký tự thiếu; video tiếng Việt: GuText vẫn cảnh báo F04 + ghi missingGlyphs.
   *  Bản trước: Montserrat (anh cho 16/11 ~18:50). Số đo Urbanist (fontTools 17/11): ascent 0,95 · descent 0,25 · cap 0,70 · x 0,50.
   *  30/11: getter — video gọi setVideoFont() thì lấy font của video, không thì Urbanist như cũ. */
  get body(): FontDef {
    return VIDEO_FONT?.body ?? URBANIST;
  },
  /** FONT_ACCENT (F03). 17/11 (P3 lượt 1): Urbanist 700 theo D1 (serif nghiêng của bản gốc chưa có file).
   *  Khi anh đưa PP Editorial New Italic: khai một FontDef mới
   *  {family:'PP Editorial New', file:'fonts/<tên file>', weightRange:'400', style:'italic', ascent, descent, capHeight, missing:'', markTop}
   *  rồi đổi dòng này + accentWeight thành 400. Không cần sửa chỗ nào khác. */
  get accent(): FontDef {
    return VIDEO_FONT?.accent ?? URBANIST;
  },
  get accentWeight(): number {
    return VIDEO_FONT?.accentWeight ?? 700;
  },
  leadWeight: 300, // F02 + L14: nét 300 trên nền tối sạch
  leadWeightBusy: 400, // L14: nét 400 trên nền nhiều chi tiết (A-roll, B-roll)
  strongWeight: 600, // F02: 600–700 cho từ khoá đậm, nhãn, tên
} as const;
export const FONT_FILES: FontDef[] = [FONT.body, FONT.accent].filter((f, i, a) => a.findIndex((g) => g.file === f.file) === i);
export type FontRole = 'body' | 'accent';

// ───────────────────────── Bảng cỡ chữ F07 (font-size px trên 1080×1920)
export const TYPE = {
  lead: 44, // chữ dẫn (40–52)
  accent: 120, // chữ nhấn (96–160) · F09: 120/44 = 2,7 lần
  accentBroll: 96, // BR1: cụm nhấn ≤ 80 % cỡ nhấn A-roll (mục 3.3)
  hook: 150, // từ khoá hook, 1 lần (120–190)
  name: 60, // thẻ tên — tên (48–76)
  role: 28, // thẻ tên — chức danh (26–34)
  label: 38, // nhãn đồ hoạ / chữ trong viên thuốc (30–46) · thẻ chuyển ý T04
  fsTitle: 82, // tiêu đề cảnh toàn màn hình, dòng đậm (64–110) · dòng kêu gọi CTA (T07)
  bigNumber: 136, // số lớn (110–180)
  ghost: 540, // số/chữ "ma" sau chủ thể (420–620)
  contact: 52, // dòng liên hệ CTA (44–60, T07)
  min: 26, // F08: không chữ nào nhỏ hơn
} as const;
/** D4 (B2 mẫu chữ trên cảnh thật) — lượt 1, Opus 5.5 đề xuất + áp 18/11 03:0x, chờ điều phối/anh sửa (±15 % bảng F07).
 *  Không đổi số TYPE ở trên; đây là cỡ dùng thật khi bảng chốt không vừa. Ảnh: luot1/qc/D4_specimen.jpg, ghi chú work/p3/D4_specimen.md. */
export const D4 = {
  hook: 120, // −20 % so chốt 150: "memory & focus?" 15 ký tự, ở 128 px (−15 %) đã rộng 945 px > 900 px vùng an toàn V01
  bigNumberSolo: 156, // +15 % so chốt 136 (gu-kit FSNumber đang 180 = +32 %): số đứng một mình, vẫn là chữ lớn nhất cảnh
  pillText: 43, // +13 % so chốt 38: viên M1 là chữ chính của cảnh (dòng 6, 27, 28)
  pillTextSmall: 33, // −13 %: viên dưới phân tử (dòng 7, 11, 23, 29), 3 viên cùng ô phải vừa 3 cột 270 px
  ghostWord: 400, // −26 % so chốt 540: "focus" mang nghĩa câu → không tràn mép (V03), rộng ≤ 900 px (V01)
} as const;
export const TRACKING = '-0.03em'; // F11: −2 … −4 %
export const LH_LEAD = 1.2;
export const LH_ACCENT = 1.0;
export const F10_GAP = 4; // F10: chân dòng dẫn cách đỉnh chữ nhấn −4 … +8 px (chữ không dấu)
export const F10_GAP_VI = 6; // F10 tiếng Việt: cách DẤU CAO NHẤT của dòng nhấn ≥ 6 px
export const F10_GAP_VI_UPPER = 8; // F10: dòng nhấn có chữ HOA mang dấu → +8 px

const LOWER_1 = /[áàảãạăâêôơưéèẻẽẹíìỉĩịóòỏõọúùủũụýỳỷỹỵ]/;
const LOWER_2 = /[ấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/;
const UPPER_1 = /[ÁÀẢÃẠĂÂÊÔƠƯÉÈẺẼẸÍÌỈĨỊÓÒỎÕỌÚÙỦŨỤÝỲỶỸỴ]/;
const UPPER_2 = /[ẤẦẨẪẬẮẰẲẴẶẾỀỂỄỆỐỒỔỖỘỚỜỞỠỢỨỪỬỮỰ]/;
/** Đỉnh mực của một dòng chữ (tỉ lệ font-size, từ đường chân) và khoảng F10 phải giữ. */
export const inkTop = (text: string, font: FontDef): {top: number; gap: number} => {
  if (UPPER_2.test(text)) return {top: font.markTop[3], gap: F10_GAP_VI_UPPER};
  if (UPPER_1.test(text)) return {top: font.markTop[2], gap: F10_GAP_VI_UPPER};
  if (LOWER_2.test(text)) return {top: Math.max(font.capHeight, font.markTop[1]), gap: F10_GAP_VI};
  if (LOWER_1.test(text)) return {top: Math.max(font.capHeight, font.markTop[0]), gap: F10_GAP_VI};
  // QUYẾT ĐỊNH CỦA FABLE: nét cao của chữ thường (b d f h k l t) nhô hơn chữ hoa ~5 % → tính theo nét cao,
  // nếu không "Stop adding" đè lên 2 chữ f của "effects" (thấy ở ảnh thử cụm 1).
  if (/[bdfhklt]/.test(text)) return {top: Math.max(font.capHeight, ASC_TOP), gap: F10_GAP};
  return {top: font.capHeight, gap: F10_GAP};
};
const ASC_TOP = 0.75;
/** Dòng dẫn có nét thòng (g j p q y) hoặc dấu nặng → dùng mép trên của F10 (+8 px) để không chạm dòng nhấn. */
export const hasDescender = (text: string) => /[gjpqyạặậẹệịọộợụựỵ]/.test(text);
export const F10_GAP_MAX = 8;

// ───────────────────────── Vùng an toàn (V01–V05) và vị trí (bảng 1.4)
export const SAFE = {
  left: 90, right: 90, top: 180, bottom: 240, // V01
  speechMaxY: 1460, // V02: không chữ lời nói / thẻ tên dưới Y 76 %
  maxTextW: 864, // V05: bề ngang khối chữ ≤ 80 % W
  chinGap: 40, // V04: mép trên khối chữ thấp hơn cằm ≥ 40 px
} as const;
export const POS = {
  speechY: 1037, speechBand: [845, 1267] as const, // chữ lời nói: tâm Y 54 %, dải 44–66 %
  nameY: 1325, nameBand: [1210, 1440] as const, nameX: 86, // thẻ tên: Y 69 %, dải 63–75 %, mép trái X 8 %
  fsTitleY: 500, fsTitleBand: [365, 691] as const, // tiêu đề toàn màn hình: Y 26 %, dải 19–36 %
  fsObjectY: 998, fsObjectBand: [634, 1498] as const, // vật chính: Y 52 %, dải 33–78 %
  ctaCallY: 845, ctaContactY: 1056, // T07: kêu gọi Y 40–48 %, liên hệ Y 52–58 %
  chinDefault: 806, // V04: cằm ≤ Y 42 % ở footage chuẩn; footage cận thì truyền chinY thật
} as const;

// ───────────────────────── Easing (mục 3, 4.1)
export const EASE = {
  outCubic: Easing.out(Easing.cubic),
  outExpo: Easing.bezier(0.16, 1, 0.3, 1),
  inOutCubic: Easing.inOut(Easing.cubic),
  linear: Easing.linear,
} as const;

// ───────────────────────── Thời gian (ms; bảng 4.1)
export const MS = {
  wordFade: 150, // mờ → rõ từng từ, tuyến tính
  lead: 67, // S01: chữ vào sớm 2 khung
  sweep: 300, // quét màu trái → phải (hộp, viên thuốc); vẽ chi tiết màu nhấn CTA
  bgBeforeText: 100, // M03: nền / đường kẻ vào trước chữ ~100 ms
  strokeShort: 200, // vẽ nét ngắn (gạch chân, mũi tên)
  strokeLong: 1000, // vẽ nét dài (biểu đồ)
  nodeLine: 300, // đường nối FS4
  stagger: 100, // so le phần tử lặp
  itemIn: 200, // mỗi phần tử: phóng 90 → 100 % + mờ → rõ 200 ms
  objectIn: 600, // vật lớn vào chỗ, outExpo
  blurIn: 250, // nhoè → nét cả khung, nhoè 16 → 0 px
  hookZoom: 600, // HOOK: thu 108 → 100 %
  graphicZoom: 500, // cảnh đồ hoạ: phóng 150 → 100 %
  nameReveal: 500, // SPK: lộ chữ bằng mặt nạ
  countSettle: 1200, // bộ đếm "cán đích" 1000–1500
  countHold: 300, // giữ số ≥ 300 ms
} as const;
export const WORD_FROM = 0.45; // từ mới: độ rõ 40–50 % → 100 %
export const BLUR_PX = 16; // nhoè vào 16 → 0 px
export const DRIFT = 0.025; // vật không đứng chết: thu/phóng 2–3 % tới hết cảnh (FS3, M05)

/** ms → số khung (có thể lẻ) ở 30 fps. */
export const fr = (ms: number) => (ms / 1000) * FPS;
/** Mốc ms của từ trong transcript → khung vào (S01: sớm 2 khung). */
export const wordFrame = (startMs: number) => Math.max(0, Math.round(fr(startMs - MS.lead)));

/** 0 → 1 từ khung `start` trong `durMs`, có easing. Dùng cho mọi động tác vào. */
export const ramp = (frame: number, start: number, durMs: number, ease: (t: number) => number = EASE.outCubic) =>
  interpolate(frame, [start, start + fr(durMs)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
/** Độ rõ của một từ theo khung (bảng 4.1 dòng 1; M01: chỉ đổi độ mờ, không đổi vị trí). */
export const wordOpacity = (frame: number, start: number) =>
  frame < start ? 0 : interpolate(frame, [start, start + fr(MS.wordFade)], [WORD_FROM, 1], {extrapolateRight: 'clamp'});
/** Hệ số trôi tuyến tính tới hết cảnh: 1 → 1 + pct (Q26). */
export const drift = (frame: number, totalFrames: number, pct: number = DRIFT) =>
  1 + pct * Math.max(0, Math.min(1, frame / Math.max(1, totalFrames - 1)));
/** Bóng mềm của chữ (F06: nhoè 12–24 px, độ rõ 25–40 %, lệch 0–2 px; L14: màu WARM_BLACK). */
export const softShadow = (look: Look) => `0 2px 18px ${alpha(look.WARM_BLACK, 0.38)}`;
