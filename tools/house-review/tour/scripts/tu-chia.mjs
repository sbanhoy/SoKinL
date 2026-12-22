// tu-chia.mjs: chia cảnh tự động cho footage CHƯA được đặt nhãn (project.json còn "mau": true).
// Toạ độ nhãn của mẫu Diamond Sky không đúng trên video khác → bỏ hết nhãn, tên phòng, kính lúp; chỉ cắt đều footage.
const FPS = 30, HOOK = 90, DOAN = 75, TOI_DA = 9;

export function tuChiaCanh(giay) {
  if (!(giay >= 3.2)) throw new Error(`footage dài ${Number(giay || 0).toFixed(1)} s, cần tối thiểu 3,2 s`);
  const cuoi = giay - 0.1;
  const conLai = cuoi - HOOK / FPS;
  const n = Math.min(TOI_DA, Math.floor(conLai / (DOAN / FPS)));
  const buoc = n > 0 ? conLai / n : 0;
  const canh = [{ a: 0, play: HOOK, hold: 0 }];
  for (let i = 0; i < n; i++) canh.push({ a: Math.floor((HOOK / FPS + i * buoc) * 100) / 100, play: DOAN, hold: 0 });
  return canh;
}

/** Chữ hook/thẻ kết còn nguyên của mẫu → không được render lên video người khác. */
export const conChuMau = (p) => /diamond sky/i.test(`${p?.hook?.ten ?? ""} ${p?.ket?.ten ?? ""}`);
