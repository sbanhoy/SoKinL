// lich.ts: mốc khung của video tour từ project.json (dùng chung cho calculateMetadata, Tour, Tieng).
import type { DongSo, TourProps } from "./kieu";

export const FPS = 30;
export const KET = 150;
export const NHAN_TRE = 8; // nhãn đầu vào sau khi dừng 8 khung
export const NHAN_SOLE = 14; // các nhãn so le 14 khung
export const DAI_CANH = (c: { play: number; hold: number }) => c.play + c.hold;

const coChu = (s?: string | null) => typeof s === "string" && s.trim().length > 0;
/** Một dòng số chỉ hợp lệ khi có nguồn + ngày; dòng giá phải ghi «tham khảo» + tháng (luật kit cũ, giữ nguyên). */
export const dongHopLe = (d: DongSo) => coChu(d.nguon) && coChu(d.ngay) && coChu(d.giaTri) && (!d.gia || (/tham khảo/i.test(d.nhan) && coChu(d.thang)));
export const coViTri = (p: TourProps) => !!p.viTri && coChu(p.viTri.nguon) && coChu(p.viTri.ngay) && p.viTri.diem.length > 0;
export const coSoLieu = (p: TourProps) => !!p.soLieu && p.soLieu.dong.length > 0 && p.soLieu.dong.every(dongHopLe);
export const daiViTri = (p: TourProps) => (coViTri(p) ? Math.min(165, 75 + 18 * p.viTri!.diem.length) : 0);
export const daiSoLieu = (p: TourProps) => (coSoLieu(p) ? Math.min(165, 75 + 20 * p.soLieu!.dong.length) : 0);

export function lich(p: TourProps) {
  const moc = p.canh.reduce<number[]>((acc, c) => [...acc, acc[acc.length - 1] + DAI_CANH(c)], [0]);
  const hetCanh = moc[moc.length - 1];
  const vt = daiViTri(p);
  const sl = daiSoLieu(p);
  const mocViTri = hetCanh;
  const mocSoLieu = mocViTri + vt;
  const mocKet = mocSoLieu + sl;
  return { moc, hetCanh, vt, sl, mocViTri, mocSoLieu, mocKet, tong: mocKet + KET };
}
