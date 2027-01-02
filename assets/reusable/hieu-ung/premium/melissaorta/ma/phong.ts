// phong.ts: nạp font (chặn chụp khung tới khi xong) và đo mực chữ bằng canvas. Chỉ dùng font kèm giấy phép OFL, chạy được cả Mac lẫn VPS.
import { useLayoutEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import type { Cot } from "./khoa";

const TEP: Array<[string, string, FontFaceDescriptors]> = [
  ["MoPoppins", "PoppinsVN-ExtraLight.ttf", { weight: "200" }], ["MoPoppins", "PoppinsVN-Light.ttf", { weight: "300" }], ["MoPoppins", "PoppinsVN-LightItalic.ttf", { weight: "300", style: "italic" }],
  ["MoPoppins", "PoppinsVN-Bold.ttf", { weight: "700" }], ["MoPoppins", "PoppinsVN-ExtraBold.ttf", { weight: "800" }],
  ["MoPoppins", "PoppinsVN-Medium.ttf", { weight: "500" }], ["MoPoppins", "PoppinsVN-SemiBold.ttf", { weight: "600" }],
  ["MoMontserrat", "Montserrat-VF.ttf", { weight: "100 900" }], ["MoMontserrat", "Montserrat-Italic-VF.ttf", { weight: "100 900", style: "italic" }], ["MoPoltawski", "PoltawskiNowy-Italic-VF.ttf", { weight: "400 700", style: "italic" }],
  ["MoInterTight", "InterTight-VF.ttf", { weight: "100 900" }], ["MoInterTight", "InterTight-Italic-VF.ttf", { weight: "100 900", style: "italic" }],
  ["MoInter", "Inter-VF.ttf", { weight: "100 900" }], ["MoLexend", "Lexend-VF.ttf", { weight: "100 900" }],
  ["MoPlayfair", "PlayfairDisplay-VF.ttf", { weight: "400 900" }], ["MoNotoSerif", "NotoSerifDisplay-Italic-VF.ttf", { weight: "100 900", style: "italic" }],
  ["MoNewsreader", "Newsreader-Medium36.ttf", { weight: "500" }], ["MoStix", "STIXTwoText-Italic-VF.ttf", { weight: "400 700", style: "italic" }], ["MoLuxurious", "LuxuriousScript-Regular.ttf", {}],
  ["MoHanken", "HankenGrotesk-VF.ttf", { weight: "100 900" }], ["MoPinyon", "PinyonScript-Regular.ttf", {}], // 042: «You'll be», «Price»
  ["MoAllura", "Allura-Regular.ttf", {}], ["MoGreatVibes", "GreatVibes-Regular.ttf", {}],
  ["MoDynaPuff", "DynaPuffVN-Medium.ttf", { weight: "500" }], ["MoInterXien", "InterXienVN-750.ttf", { weight: "750", style: "italic" }], ["MoInterXien", "InterXienVN-580.ttf", { weight: "580", style: "italic" }], ["MoCastoro", "CastoroVN-Italic.ttf", { weight: "400", style: "italic" }], // 092, đúng font gốc, đã thêm dấu Việt
  ["MoStix", "STIXTwoText-VF.ttf", { weight: "400 700" }], ["MoJakartaXien", "JakartaXienVN-600.ttf", { weight: "600", style: "italic" }], // 040
  ["MoInterKhia", "InterKhiaVN-600.ttf", { weight: "600" }], // 025
  ["MoLexendGia", "LexendGiaVN-600.ttf", { weight: "600" }], // 052: thân Lexend Exa, số Manrope (assets/reusable/fonts/lexend-gia)
  ["MoKhoiMoc", "KhoiMocVN-170.ttf", { weight: "170" }], ["MoKhoiMoc", "KhoiMocVN-750.ttf", { weight: "750" }], ["MoKhoiMoc", "KhoiMocVN-Italic-670.ttf", { weight: "670", style: "italic" }], // 045: Inter Tight, chữ t vẽ theo khung gốc: cụt tay trái, chân vòng thành móc (assets/reusable/fonts/khoi-moc)
  ["MoKhoiDuoi", "KhoiDuoiVN-280.ttf", { weight: "280" }], ["MoKhoiDuoi", "KhoiDuoiVN-780.ttf", { weight: "780" }], // 089: Inter Tight, chữ l có đuôi, chấm i đặt lại (assets/reusable/fonts/khoi-duoi)
  ["MoKhoiCong", "KhoiCongVN-545.ttf", { weight: "545" }], // 024: Inter Tight, chữ l đuôi cong, o rộng, chấm i to (assets/reusable/fonts/khoi-cong)
  ["MoKhoiHep", "KhoiHepVN-520.ttf", { weight: "520" }], ["MoKhoiHep", "KhoiHepVN-Italic-540.ttf", { weight: "540", style: "italic" }], // 113: Inter Tight, S và o rộng hơn, t nghiêng cao bằng h (assets/reusable/fonts/khoi-hep)
  ["MoKhoiDung", "KhoiDungVN-600.ttf", { weight: "600" }], // 110: Inter Tight, c e o rộng hơn, t cao bằng l, l có đuôi; U+E000 = t thấp (assets/reusable/fonts/khoi-dung)
  ["MoKhoiTho", "KhoiThoVN-900.ttf", { weight: "900" }], // 006: thân Outfit, N Be Vietnam Pro, c Gabarito, g t vẽ theo khung gốc (assets/reusable/fonts/khoi-tho)
  ["MoKhoiTho", "KhoiThoVN-530.ttf", { weight: "530" }], // 072 «A bunch»: cùng họ, nét mảnh, chữ tròn nới 1,1 (cùng thư mục khoi-tho)
  ["MoKhoiTho", "KhoiThoVN-540.ttf", { weight: "540" }], ["MoKhoiTho", "KhoiThoVN-110.ttf", { weight: "110" }], // 015 «The plans of the diligent», «Proverbs 21:5»: cùng họ, đo từng chữ cái (khoi-tho/lam-015.py)
  ["MoKhoiTron", "KhoiTronVN-255.ttf", { weight: "255" }], ["MoKhoiTron", "KhoiTronVN-620.ttf", { weight: "620" }], ["MoKhoiTron", "KhoiTronVN-830.ttf", { weight: "830" }], // 079: thân Lexend, f r w e t vẽ lại theo khung gốc (assets/reusable/fonts/khoi-tron)
  ["MoKhoiPhang", "KhoiPhangVN-330.ttf", { weight: "330" }], ["MoKhoiPhang", "KhoiPhangVN-395.ttf", { weight: "395" }], // 082 «I», «that»: Roboto Flex, chữ a có đuôi, chữ t cao (assets/reusable/fonts/khoi-phang)
  ["MoKhoiVuong", "KhoiVuongVN-445.ttf", { weight: "445" }], ["MoKhoiVuong", "KhoiVuongVN-650.ttf", { weight: "650" }], ["MoKhoiVuong", "KhoiVuongVN-786.ttf", { weight: "786" }], // 081: Inter Tight, chấm i và dấu nặng vuông (assets/reusable/fonts/khoi-vuong)
  ["MoKhoiCao", "KhoiCaoVN-750.ttf", { weight: "750", style: "italic" }], // 114: Inter Tight nghiêng, chữ t cao bằng h, dấu nháy tròn (assets/reusable/fonts/khoi-cao)
  ["MoKhoiBac", "KhoiBacVN-VF.ttf", { weight: "100 900" }], // 030: Inter, chữ l có đuôi cong (assets/reusable/fonts/khoi-bac)
  ["MoNem", "NemSerifVN-900.ttf", { weight: "900", style: "italic" }], // 088: Source Serif 4 Black Italic, chữ S vót nhọn chân nêm theo gốc (assets/reusable/fonts/nem-serif)
  ["MoSapChay", "SapChayVN.ttf", {}], ["MoXoanOc", "XoanOcVN.ttf", {}], // 054: chữ sáp chảy và serif có O xoắn ốc, H đuôi vẩy, vẽ theo khung gốc (assets/reusable/fonts/sap-chay, xoan-oc)
  ["MoTiro", "TiroVN-Italic.ttf", { weight: "400", style: "italic" }], // 097 «Buyers»: Tiro Italic, đúng font gốc, đã thêm dấu Việt (assets/reusable/fonts/tiro-vn)
  ["MoKhoiSan", "KhoiSanVN-900.ttf", { weight: "900" }], // 066: thân Kumbh Sans 900 làm đậm thêm, G và S dáng Montserrat (assets/reusable/fonts/khoi-san)
  ["MoKhoiDao", "KhoiDaoVN-600.ttf", { weight: "600" }], ["MoKhoiDao", "KhoiDaoVN-Italic-620.ttf", { weight: "620", style: "italic" }], // 020: thân Inter Tight, từng chữ cái đo theo gốc; e c cắt ngang, l đuôi cong, chấm i to (assets/reusable/fonts/khoi-dao)
  ["MoNemXien", "NemXienVN-800.ttf", { weight: "800", style: "italic" }], // 071 «my / land»: nét dò từ khung gốc, chữ còn lại từ Newsreader Italic 800 (assets/reusable/fonts/nem-xien)
  ["MoKhoiNguc", "KhoiNgucVN-900.ttf", { weight: "900" }], // 011 «¡Atención / Lehigh / Acres»: thân Khối Thô, nét ngang dày hơn, s League Spartan, khe từng cặp chữ đo theo gốc (assets/reusable/fonts/khoi-nguc)
  ["MoSoNguc", "SoNguc-900.ttf", { weight: "900" }], // 011: chỉ có chữ số, vẽ theo khung gốc (assets/reusable/fonts/so-nguc-melissa)
  ["MoKhoiMat", "KhoiMatVN-Italic-300.ttf", { weight: "300", style: "italic" }], ["MoKhoiMat", "KhoiMatVN-600.ttf", { weight: "600" }], // 027 «primary / bath»: Inter, nét đứng và chữ t hạ bằng nhau, nghiêng 10 độ (assets/reusable/fonts/khoi-mat)
  ["MoKhoiTuong", "KhoiTuongVN-Italic-700.ttf", { weight: "700", style: "italic" }], // 028 «3 / bathrooms»: Stack Sans Text nghiêng, t cao ngang h, số dáng Archivo, tự thêm dấu Việt (assets/reusable/fonts/khoi-tuong)
  ["MoKhoiMai", "KhoiMaiVN-770.ttf", { weight: "770" }], ["MoKhoiMai", "KhoiMaiVN-Italic-500.ttf", { weight: "500", style: "italic" }], // 111 «Duplex», «Lehigh»: Inter và Inter Tight, chữ e g cắt ngang, khe từng chữ đo theo gốc (assets/reusable/fonts/khoi-mai)
  ["MoBaloo", "Baloo2-ExtraBold.ttf", { weight: "800" }], ["MoOswald", "Oswald-VF.ttf", { weight: "200 700" }], ["MoBodoni", "LibreBodoni-Italic-VF.ttf", { weight: "400 700", style: "italic" }],
];

/** Vai chữ: họ, nét, giãn chữ (em) đã thử với tiếng Việt. */
export type Vai = { ho: string; net: number; nghieng?: boolean; gian: number; /** khe từ cộng thêm, em */ gianTu?: number; /** ép ngang, 1 = nguyên */ ep?: number };
export const VAI = {
  tuongDam: { ho: "MoKhoiTuong", net: 700, nghieng: true, gian: -0.071, gianTu: 0.04 }, // 028
  matManh: { ho: "MoKhoiMat", net: 300, nghieng: true, gian: -0.055, gianTu: 0.015 }, matDam: { ho: "MoKhoiMat", net: 600, gian: -0.055 }, // 027
  popDam: { ho: "MoPoppins", net: 800, gian: -0.05 }, popDam7: { ho: "MoPoppins", net: 700, gian: -0.052 },
  khoiThoSit: { ho: "MoKhoiTho", net: 900, gian: -0.076 }, // 010 «The Lehigh»: cùng font 006, siết hơn
  khoiTho: { ho: "MoKhoiTho", net: 900, gian: -0.053 }, // 006: chữ thường to 0,77 chữ hoa, đuôi ngắn
  khoiThoManh: { ho: "MoKhoiTho", net: 530, gian: -0.095 }, // 072 dòng một
  tichDam: { ho: "MoKhoiTho", net: 540, gian: -0.0585 }, tichManh: { ho: "MoKhoiTho", net: 110, gian: -0.071 }, // 015
  khepManh: { ho: "MoMontserrat", net: 276, gian: -0.08 }, khepSit: { ho: "MoMontserrat", net: 274, gian: -0.116 }, khepDam: { ho: "MoMontserrat", net: 818, gian: -0.059 }, castoroKhep: { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.029 }, phang: { ho: "MoKhoiPhang", net: 395, gian: -0.047 }, phangManh: { ho: "MoKhoiPhang", net: 330, gian: -0.047 }, // 082
  vuongManh: { ho: "MoKhoiVuong", net: 445, gian: -0.036 }, vuongVua: { ho: "MoKhoiVuong", net: 650, gian: -0.01 }, vuongDam: { ho: "MoKhoiVuong", net: 786, gian: -0.081 }, vuongDamThoang: { ho: "MoKhoiVuong", net: 786, gian: -0.052, gianTu: 0.07 }, castoroTia: { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.057 }, // 081
  tronManh: { ho: "MoKhoiTron", net: 255, gian: -0.023 }, tronManhSit: { ho: "MoKhoiTron", net: 255, gian: -0.0575 }, tronDam: { ho: "MoKhoiTron", net: 620, gian: -0.065 }, tronRatDam: { ho: "MoKhoiTron", net: 830, gian: -0.0355 }, // 079
  popVua: { ho: "MoPoppins", net: 500, gian: -0.02 }, popDam6: { ho: "MoPoppins", net: 600, gian: -0.04 },
  popManh: { ho: "MoPoppins", net: 300, gian: -0.035 }, popRatManh: { ho: "MoPoppins", net: 200, gian: -0.035 },
  grotManh: { ho: "MoInterTight", net: 300, gian: -0.045 }, grotVua: { ho: "MoInterTight", net: 500, gian: -0.02 },
  grotDam: { ho: "MoInterTight", net: 700, gian: -0.045 }, grotNghieng: { ho: "MoInterTight", net: 680, nghieng: true, gian: -0.045 },
  lexManh: { ho: "MoLexend", net: 250, gian: -0.045 }, lexDam: { ho: "MoLexend", net: 680, gian: -0.027 }, lexRatDam: { ho: "MoLexend", net: 800, gian: -0.022 },
  serifDam: { ho: "MoPlayfair", net: 700, gian: -0.043 }, serifThuong: { ho: "MoPlayfair", net: 400, gian: -0.04 },
  serifDung: { ho: "MoPlayfair", net: 680, gian: -0.037, ep: 0.984 }, serifGiua: { ho: "MoPlayfair", net: 715, gian: -0.039, ep: 0.985 }, serifCuoi: { ho: "MoPlayfair", net: 700, gian: -0.036 }, serifManh: { ho: "MoPlayfair", net: 430, gian: -0.042 }, tayKhit: { ho: "MoAllura", net: 400, gian: -0.0317, ep: 0.99 }, // 001
  serifNghieng: { ho: "MoNotoSerif", net: 500, nghieng: true, gian: -0.055 }, serifNghiengDam: { ho: "MoNotoSerif", net: 650, nghieng: true, gian: -0.055 },
  poltawski: { ho: "MoPoltawski", net: 400, nghieng: true, gian: -0.055 }, // gần font gốc nhất ở 127, 082, 072 (chữ w tròn), chưa phải đúng font
  montVua: { ho: "MoMontserrat", net: 550, gian: -0.045 }, montManh: { ho: "MoMontserrat", net: 300, gian: -0.045 }, montNghieng: { ho: "MoMontserrat", net: 400, nghieng: true, gian: -0.045 }, montDamNghieng: { ho: "MoMontserrat", net: 800, nghieng: true, gian: -0.045 }, // 088
  castoro: { ho: "MoCastoro", net: 400, nghieng: true, gian: -0.068 },
  thanh: { ho: "MoInter", net: 700, gian: -0.005 }, // chữ khoét trong thanh (041)
  grotThuong: { ho: "MoInterTight", net: 400, gian: -0.035 }, grotManhNghieng: { ho: "MoInterTight", net: 300, nghieng: true, gian: -0.04 },
  sanDam: { ho: "MoKhoiSan", net: 900, gian: 0.014 }, sanXa: { ho: "MoKhoiSan", net: 900, gian: 0.14 }, // nằm sàn (066): dòng gần, dòng xa
  hepSo: { ho: "MoInterTight", net: 700, gian: -0.02, ep: 0.845 }, hepDonVi: { ho: "MoInterTight", net: 700, gian: -0.01, ep: 0.887 }, oswald: { ho: "MoOswald", net: 400, gian: 0.02 }, // 101
  sapChay: { ho: "MoSapChay", net: 400, gian: 0 }, xoanOc: { ho: "MoXoanOc", net: 400, gian: 0 }, // 054
  daoDung: { ho: "MoKhoiDao", net: 600, gian: -0.045 }, daoXien: { ho: "MoKhoiDao", net: 620, nghieng: true, gian: -0.045 }, // 020
  lexVuaKinh: { ho: "MoLexend", net: 470, gian: -0.012 }, // 080
  neon: { ho: "MoInterTight", net: 700, gian: -0.05 }, // 029
  bodoni: { ho: "MoBodoni", net: 600, nghieng: true, gian: -0.03 }, bodoniManh: { ho: "MoBodoni", net: 400, nghieng: true, gian: -0.03 },
  allura: { ho: "MoAllura", net: 400, gian: -0.02 }, greatVibes: { ho: "MoGreatVibes", net: 400, gian: -0.03, gianTu: 0.12 },
} as const satisfies Record<string, Vai>;
export type TenVai = keyof typeof VAI;
/** Chữ HOA Poppins siết sát thì «THUẾ ĐẤT» dính nhau, nên nới khe từ. */
export const kheTu = (s: string, v: Vai) => (v.gianTu ?? 0) + (v.ho === "MoPoppins" && s === s.toLocaleUpperCase("vi") ? 0.08 : 0);

let daNap = false;
const nap: Promise<void> | null = typeof document === "undefined" ? null : (() => {
  const cho = delayRender("font melissaorta");
  return Promise.all(TEP.map(([ho, tep, d]) => new FontFace(ho, `url(${staticFile(`melissaorta/fonts/${tep}`)})`, d).load().then((x) => document.fonts.add(x))))
    .then(() => { daNap = true; continueRender(cho); }).catch((e) => cancelRender(e));
})();

/** true khi font đã sẵn. Chưa sẵn thì không được đo: đo bằng font dự phòng ra khối sai. Khung chỉ được chụp sau khi khối đã vẽ lại. */
export const useFontSan = () => {
  const [san, datSan] = useState(daNap);
  useLayoutEffect(() => {
    if (san) return;
    const cho = delayRender("đo chữ melissaorta");
    let con = true;
    nap?.then(() => { if (con) datSan(true); });
    return () => { con = false; continueRender(cho); };
  }, [san]);
  return san;
};

export type SoDo = { cot: Cot; rong: number; len: number; xuong: number };
const NHO = new Map<string, SoDo>();
const TI_LE = 0.5; // đo ở nửa cỡ rồi nhân đôi: chính xác 2 px, nhanh gấp 4
const THANH_MU = /[\u0300-\u0303\u0306\u0309\u0323]/g; // không gồm móc ơ ư: móc là một phần thân

type Muc = { /** 1 = điểm có mực */ o: Uint8Array; /** hàng mực đầu và cuối của từng cột; -1 = cột trống */ a: Int32Array; b: Int32Array };
const quetMuc = (x: CanvasRenderingContext2D, w: number, h: number): Muc => {
  const { data } = x.getImageData(0, 0, w, h);
  const o = new Uint8Array(w * h);
  const a = new Int32Array(w).fill(-1); const b = new Int32Array(w).fill(-1);
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (data[(j * w + i) * 4 + 3] > 96) { o[j * w + i] = 1; if (a[i] < 0) a[i] = j; b[i] = j; }
  return { o, a, b };
};
/** Cột i có mực của dấu trong khoảng hàng [tu, den) không. Xét cả cột chứ không chỉ mép: dấu nặng có thể nằm trên vòng đuôi g của font viết tay. */
const coDau = (du: Muc, tran: Muc, w: number, i: number, tu: number, den: number) => {
  let n = 0;
  for (let j = tu; j < den; j++) if (du.o[j * w + i] && !tran.o[j * w + i] && ++n >= 2) return 1;
  return 0;
};

/** Đo mực từng cột của một cụm chữ, kể cả khi xoay. Gốc: x = điểm đặt bút, y = chân chữ. */
export const doChu = (s: string, tenVai: TenVai, co: number, xoay = 0): SoDo => {
  const khoa = `${s}|${tenVai}|${co.toFixed(1)}|${xoay}`;
  const cu = NHO.get(khoa);
  if (cu) return cu;
  const v: Vai = VAI[tenVai];
  const c = co * TI_LE;
  const x = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!x) throw new Error("không mở được canvas để đo chữ");
  const dat = () => { x.font = `${v.nghieng ? "italic " : ""}${v.net} ${c}px ${v.ho}`; x.letterSpacing = `${v.gian * c}px`; x.wordSpacing = `${kheTu(s, v) * c}px`; x.textBaseline = "alphabetic"; };
  dat();
  const m = x.measureText(s);
  const le = Math.ceil(c * 0.6);
  const rongChu = m.width * (v.ep ?? 1);
  const w = Math.ceil(rongChu) + le * 2;
  const chan = Math.ceil(c * 1.7 + Math.abs(Math.sin((xoay * Math.PI) / 180)) * rongChu);
  const h = Math.ceil(chan * 2);
  x.canvas.width = w; x.canvas.height = h;
  const ve = (chu: string): Muc => {
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, w, h);
    x.translate(le, chan);
    x.rotate((xoay * Math.PI) / 180);
    x.scale(v.ep ?? 1, 1);
    dat();
    x.fillText(chu, 0, 0);
    return quetMuc(x, w, h);
  };
  const du = ve(s);
  const tran = ve(s.normalize("NFD").replace(THANH_MU, "").normalize("NFC"));
  let i0 = 0; let i1 = w;
  while (i0 < i1 && du.a[i0] < 0) i0++;
  while (i1 > i0 && du.a[i1 - 1] < 0) i1--;
  const gap = 1 / TI_LE;
  const n = (i1 - i0) * gap;
  const cot: Cot = { x0: (i0 - le) * gap, tren: new Float64Array(n).fill(-Infinity), duoi: new Float64Array(n).fill(-Infinity), dTren: new Uint8Array(n), dDuoi: new Uint8Array(n), tTren: new Float64Array(n).fill(-Infinity), tDuoi: new Float64Array(n).fill(-Infinity) };
  for (let i = i0; i < i1; i++) {
    if (du.a[i] < 0) continue;
    const dTren = coDau(du, tran, w, i, 0, chan); const dDuoi = coDau(du, tran, w, i, chan, h);
    for (let g = 0; g < gap; g++) {
      const t = (i - i0) * gap + g;
      cot.tren[t] = (chan - du.a[i]) * gap;
      cot.duoi[t] = (du.b[i] + 1 - chan) * gap;
      cot.dTren[t] = dTren;
      cot.dDuoi[t] = dDuoi;
      if (tran.a[i] >= 0) { (cot.tTren as Float64Array)[t] = (chan - tran.a[i]) * gap; (cot.tDuoi as Float64Array)[t] = (tran.b[i] + 1 - chan) * gap; }
    }
  }
  const ra: SoDo = { cot, rong: rongChu * gap, len: m.fontBoundingBoxAscent * gap, xuong: m.fontBoundingBoxDescent * gap };
  NHO.set(khoa, ra);
  return ra;
};
