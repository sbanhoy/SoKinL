// kieu.ts: hợp đồng dữ liệu project.json của kit Review nhà (tour căn hộ). Toạ độ theo khung 1080×1920.
export type Nhan = { so: number; ten: string; vx: number; vy: number; x: number; y: number };
export type Kinh = { lx: number; ly: number; tx: number; ty: number; r: number; phong: number; tu: number };
/** a = giây nguồn bắt đầu; chạy `play` khung rồi DỪNG HÌNH `hold` khung (nhãn vẽ trong pha dừng). */
export type Canh = { a: number; play: number; hold: number; tieuDe?: string; whip?: boolean; nhan?: Nhan[]; kinh?: Kinh; day?: number };
export type DongSo = { nhan: string; giaTri: string; donVi?: string; nguon: string; ngay: string; gia?: boolean; thang?: string };
export type SoLieu = { tieuDe: string; dong: DongSo[] };
export type DiemViTri = { ten: string; km: number; phut: number };
export type ViTri = { tieuDe: string; nguon: string; ngay: string; diem: DiemViTri[] };
export type TourProps = {
  id: string;
  footage: string; // tên file trong assets/ (được render.mjs đưa vào public)
  nhac?: string | null;
  nhacDb?: number;
  hook: { kicker: string; ten: string; phu?: string };
  canh: Canh[];
  viTri?: ViTri | null;
  soLieu?: SoLieu | null;
  ket: { kicker: string; ten: string; ds: string[]; cta: string; lienHe?: { nhan: string; so: string } | null };
};
