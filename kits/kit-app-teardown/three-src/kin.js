// Số thật, một nguồn: sổ tay kỹ thuật ổ cứng 3,5 inch 100402369 rev F, bảng 1 (bản 750 GB): 4 đĩa, 8 đầu đọc,
// 7.200 vòng/phút, 146,99 x 101,6 x 26,1 mm; lỗ bắt vít hông cách mép 28,5 mm và cách nhau 101,6 mm (hình 6).
// Các kích thước còn lại (vị trí trục, tầm cần đọc) đo theo ảnh tham chiếu trong ref/. Không import three ở đây.
export const DIM = {L: 146.99, W: 101.6, H: 26.1, DISCS: 4, HEADS: 8, RPM: 7200, SIDE1: 28.5, SIDEGAP: 101.6};
export const SLOW = 120; // 7.200 vòng/phút = 120 vòng/giây; chiếu chậm 120 lần = 1 vòng/giây trên hình
export const SPIN = {x: 0, z: -20.5}; // tâm trục quay
export const PIV = {x: 14, z: 34.5}; // tâm trục cần đọc
export const RD = 47.5; // bán kính đĩa
export const RH = 12.5; // lỗ giữa đĩa
export const LA = 50; // từ trục cần tới đầu đọc
export const discY = (i) => 8 + i * 3.9; // 0 = đĩa dưới cùng
export const armY = (i) => 6.05 + i * 3.9; // 5 tay đòn kẹp 4 đĩa

const dx = SPIN.x - PIV.x;
const dz = SPIN.z - PIV.z;
const DIST = Math.hypot(dx, dz);
const A0 = Math.atan2(dx, -dz); // hướng từ trục cần về tâm đĩa, đo từ -z sang +x
/** Góc cần (rad, từ -z sang +x) để đầu đọc nằm ở bán kính r: định lý cos. */
export const armFor = (r) => A0 + Math.acos((DIST * DIST + LA * LA - r * r) / (2 * DIST * LA));
export const ARM_OUT = A0 + (74 * Math.PI) / 180; // gạt hẳn ra ngoài đĩa khi tháo
/** Vị trí đầu đọc theo góc cần. */
export const headXZ = (a) => [PIV.x + LA * Math.sin(a), PIV.z - LA * Math.cos(a)];
/** Góc đĩa (rad) tại giây t trên hình. Nhìn từ trên: ngược chiều kim đồng hồ, mặt đĩa đi từ gốc cần ra đầu đọc. */
export const discAngle = (t) => ((DIM.RPM / 60 / SLOW) * t * Math.PI * 2);
