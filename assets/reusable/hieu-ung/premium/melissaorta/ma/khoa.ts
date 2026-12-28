// khoa.ts: khoá khối bằng mực thật. Mỗi hàng chữ có hình chiếu theo cột (px): đỉnh mực và đáy mực so với chân chữ,
// kèm cờ cột nào là DẤU tiếng Việt. Dòng dưới được kéo lên sát tới khi cột chật nhất còn đúng khe: cột có dấu luôn hở,
// cột không dấu được phép đè (chất khoá khối của tác giả). Đuôi g, y và dấu nặng tự rơi vào chỗ trống.
export type Cot = {
  x0: number;
  /** cao trên chân chữ, dương là lên; -Infinity = không có mực */ tren: Float64Array;
  /** sâu dưới chân chữ, dương là xuống */ duoi: Float64Array;
  /** 1 = đỉnh cột là dấu */ dTren: Uint8Array;
  /** 1 = đáy cột là dấu nặng */ dDuoi: Uint8Array;
  /** như `tren`, `duoi` nhưng chỉ tính thân chữ, bỏ dấu; thiếu thì coi như không có dấu */ tTren?: Float64Array; tDuoi?: Float64Array;
};
export type Loai = "thuong" | "khoa" | "mem";
export type Cum = { s: string; loai: Loai };

/** «Căn này|giá _chưa tới_|*3 tỷ*»: | xuống dòng, *từ khoá*, _giọng mềm_ (serif nghiêng, viết tay).
 * Chữ và dấu câu viết liền từ khoá, không khoảng trắng, thì nhập vào từ khoá: «(*3 tỷ*)», «*8*%/năm», «*trước*,». */
export const tachCau = (cau: string): Cum[][] =>
  cau.normalize("NFC").split("|").map((d) => {
    for (const k of ["*", "_"]) if ((d.split(k).length - 1) % 2) throw new Error(`Số dấu ${k} trong «${d}» là số lẻ`);
    const tho = [...d.matchAll(/\*([^*]+)\*|_([^_]+)_|([^*_]+)/g)].map((m): Cum => ({ s: m[1] ?? m[2] ?? m[3], loai: m[1] ? "khoa" : m[2] ? "mem" : "thuong" }));
    const cum = tho.map((c) => ({ ...c }));
    tho.forEach((c, i) => {
      if (c.loai !== "thuong") return;
      const lien = i > 0 ? /^\S+/.exec(c.s)?.[0] ?? "" : "";
      const con = c.s.slice(lien.length);
      const truoc = i < tho.length - 1 ? /\S+$/.exec(con)?.[0] ?? "" : "";
      if (lien) cum[i - 1].s = cum[i - 1].s.trimEnd() + lien;
      if (truoc) cum[i + 1].s = truoc + cum[i + 1].s.trimStart();
      cum[i].s = con.slice(0, con.length - truoc.length);
    });
    return cum.map((c) => ({ ...c, s: c.s.trim() })).filter((c) => c.s.length > 0);
  }).filter((d) => d.length > 0);

export const tuTrong = (s: string) => s.split(/\s+/).filter(Boolean);
export const demTu = (cau: Cum[][]) => cau.flat().reduce((n, c) => n + tuTrong(c.s).length, 0);
/** Từ số từ mà mỗi mảnh mở đầu (0 = ký tự tiếp theo của từ trước) ra chỉ số từ và thứ tự ký tự trong từ. */
export const chiaTu = (soTu: number[]) => {
  let tong = 0; let tu = 0; let j = 0;
  return soTu.map((n) => {
    if (n > 0) { tu = tong; j = 0; tong += n; } else j++;
    return { tu, j };
  });
};

/** Dời hình chiếu: dx sang phải, dy xuống dưới. */
export const doiCot = (c: Cot, dx: number, dy: number): Cot => ({ ...c, x0: c.x0 + Math.round(dx), tren: c.tren.map((v) => v - dy), duoi: c.duoi.map((v) => v + dy), tTren: (c.tTren ?? c.tren).map((v) => v - dy), tDuoi: (c.tDuoi ?? c.duoi).map((v) => v + dy) });

export const chongCot = (cs: Cot[]): Cot => {
  const x0 = Math.min(...cs.map((c) => c.x0));
  const n = Math.max(...cs.map((c) => c.x0 + c.tren.length)) - x0;
  const ra: Cot = { x0, tren: new Float64Array(n).fill(-Infinity), duoi: new Float64Array(n).fill(-Infinity), dTren: new Uint8Array(n), dDuoi: new Uint8Array(n), tTren: new Float64Array(n).fill(-Infinity), tDuoi: new Float64Array(n).fill(-Infinity) };
  const rT = ra.tTren as Float64Array; const rD = ra.tDuoi as Float64Array;
  for (const c of cs) for (let i = 0; i < c.tren.length; i++) {
    const j = c.x0 - x0 + i;
    rT[j] = Math.max(rT[j], (c.tTren ?? c.tren)[i]); rD[j] = Math.max(rD[j], (c.tDuoi ?? c.duoi)[i]);
    if (c.tren[i] > ra.tren[j]) { ra.tren[j] = c.tren[i]; ra.dTren[j] = c.dTren[i]; }
    if (c.duoi[i] > ra.duoi[j]) { ra.duoi[j] = c.duoi[i]; ra.dDuoi[j] = c.dDuoi[i]; }
  }
  return ra;
};

export type CachKhoa = {
  /** cột không dấu được đè chừng này px; bỏ trống = cột nào cũng giữ khe */ de?: number;
  /** đuôi g, y, p của hàng trên chỉ tính sâu tối đa chừng này px, trừ chỗ có dấu; chỉ dùng khi hai hàng khác màu */ cat?: number;
  /** dấu trên của hàng dưới được đè lên thân hàng trên chừng này px (anh Long 28/12: dòng khít như gốc, dấu đè nhẹ được) */ deDau?: number;
  /** dấu nặng của hàng trên được chìm xuống hàng dưới chừng này px */ deNang?: number;
};
/** Khoảng từ chân hàng trên xuống chân hàng dưới sao cho cột chật nhất còn đúng khe. `noi`: xét cả cột lân cận. */
export const khoaHang = (tren: Cot, duoi: Cot, khe: number, noi: number, { de, cat = Infinity, deDau = 0, deNang = 0 }: CachKhoa = {}): number => {
  let buoc = -Infinity;
  for (let i = 0; i < duoi.tren.length; i++) {
    if (duoi.tren[i] === -Infinity) continue;
    for (let j = i - noi; j <= i + noi; j++) {
      const t = duoi.x0 + j - tren.x0;
      if (t < 0 || t >= tren.duoi.length || tren.duoi[t] === -Infinity) continue;
      const coDau = tren.dDuoi[t] === 1 || duoi.dTren[i] === 1;
      // thân gặp thân: khít đúng mức của kiểu, như chữ không dấu ở bản gốc
      const than = Math.min((tren.tDuoi ?? tren.duoi)[t], cat) + (duoi.tTren ?? duoi.tren)[i] + (de === undefined ? khe : -de);
      if (than > buoc) buoc = than;
      if (!coDau) continue;
      // gặp dấu: đuôi g, y tính đủ («gần» không được thành «gân»), dấu chỉ được đè tới mức cho phép
      const nhuong = Math.min(duoi.dTren[i] === 1 ? deDau : Infinity, tren.dDuoi[t] === 1 ? deNang : Infinity);
      buoc = Math.max(buoc, tren.duoi[t] + duoi.tren[i] + khe - nhuong);
    }
  }
  return buoc;
};

export const beNgang = (c: Cot) => ({ trai: c.x0, phai: c.x0 + c.tren.length });
