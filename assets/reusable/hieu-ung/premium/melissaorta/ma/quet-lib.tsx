// quet-lib.tsx: quét câu tiếng Việt ngẫu nhiên qua mọi kiểu, vẽ lại mực từng hàng rồi đo ĐỘC LẬP với khoaHang (đếm điểm ảnh, không dùng hình chiếu cột).
//   node src/melissaorta/anh-tinh.mjs src/melissaorta/quet.tsx quet 0 /tmp/quet 1 '{"soCau":120}'
// In dòng «QUET ...»: số ca dấu bị hàng khác đè, tràn hộp, ném lỗi. Có ca nào là hỏng.
// Đối chứng: thêm "pha":24 (kéo mọi hàng dưới lên 24 px) thì số ca bị đè phải vọt lên; không vọt là phép đo hỏng.
import React, { useMemo } from "react";
import { xepKhoi } from "./ChuMo";
import { VAI, type Vai, kheTu, useFontSan } from "./phong";
import { type Mieng, sac } from "./xep";

const TU = "nhà đất giá rẻ kỹ kẹt mẹ được việc ấm ẩm ẵm gần tâm ngay nghỉ ngân để ổ ấp ủ chạy gấp thuế trả góp lãi suất phố căn hộ tỷ quyền sổ đỏ mặt tiền hẻm rộng vượt nỗi sợ đừng ký vội trang cuối hợp đồng những điều thật sự bền vững yên ổn quỹ dự phòng giữ tiền mỗi tháng nợ ngập đẹp".split(" ");
const HOP = { rong: 700, cao: 560 };
const LE = 150;

/** mulberry32: cùng hạt thì cùng dãy, không lặp vòng. */
const ngauNhien = (hat: number) => () => {
  hat = (hat + 0x6d2b79f5) | 0;
  let t = Math.imul(hat ^ (hat >>> 15), 1 | hat);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const taoCau = (r: () => number) => {
  const tu = () => TU[Math.floor(r() * TU.length)];
  const n = 2 + Math.floor(r() * 3);
  return Array.from({ length: n }, () => {
    const s = Array.from({ length: 1 + Math.floor(r() * 3) }, tu).join(" ");
    const x = r();
    return x < 0.35 ? `*${s}*` : x < 0.6 ? `_${s}_` : s;
  }).join("|");
};

type Mat = Uint8Array;
const RONG = HOP.rong + LE * 2; const CAO = HOP.cao + LE * 2;
const bang = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d", { willReadFrequently: true });
/** Mực thật của vài mảnh trên khung lớn hơn hộp; boDau = vẽ bản đã bỏ thanh, mũ. */
const veMuc = (ms: Mieng[], boDau: boolean, dy: number): Mat => {
  const x = bang!;
  x.canvas.width = RONG; x.canvas.height = CAO;
  for (const m of ms) {
    const v: Vai = VAI[m.vai];
    x.save();
    x.translate(LE + m.x, LE + m.y - dy);
    x.rotate(((m.xoay ?? 0) * Math.PI) / 180);
    x.scale(v.ep ?? 1, 1);
    x.font = `${v.nghieng ? "italic " : ""}${v.net} ${m.co}px ${v.ho}`;
    x.letterSpacing = `${v.gian * m.co}px`; x.wordSpacing = `${kheTu(m.s, v) * m.co}px`;
    x.fillText(boDau ? m.s.normalize("NFD").replace(/[̀-̣̃̆̉]/g, "").normalize("NFC") : m.s, 0, 0);
    x.restore();
  }
  const { data } = x.getImageData(0, 0, RONG, CAO);
  return Uint8Array.from({ length: RONG * CAO }, (_, i) => (data[i * 4 + 3] > 96 ? 1 : 0));
};

const soiCau = (kieu: string, cau: string, pha: number) => {
  const { K, khoi: goc } = xepKhoi(kieu, cau, HOP.rong, HOP.cao, { nen: "sang", luiDuoi: 0 });
  const khoi = { ...goc, mieng: goc.mieng.map((m) => ({ ...m, y: m.y - pha * m.hang })) };
  const soHang = Math.max(...khoi.mieng.map((m) => m.hang)) + 1;
  const chan = Array.from({ length: soHang }, (_, h) => khoi.mieng.find((m) => m.hang === h)!.y);
  const day = K.cuon && soHang > 2 ? chan[soHang - 1] - chan[1] : 0; // lúc đã cuộn xong
  const hien = khoi.mieng.filter((m) => !K.cuon || m.hang >= soHang - 2);
  const hang = [...new Set(hien.map((m) => m.hang))].map((h) => { const ms = hien.filter((m) => m.hang === h); return { du: veMuc(ms, false, day), tran: veMuc(ms, true, day), sac: ms.map((m) => sac(m.ton)), lop: Math.max(...ms.map((m) => m.lop ?? 0)) }; });
  let de = 0; let ngoai = 0; let che = 0;
  for (let i = 0; i < RONG * CAO; i++) {
    hang.forEach((h, a) => { if (h.du[i] && !h.tran[i] && hang.some((g, b) => b !== a && g.du[i])) { const g = hang.findIndex((x, b) => b !== a && x.du[i]); if (hang[g].sac.some((x) => h.sac.includes(x))) de++; else if (hang[g].lop > h.lop || (hang[g].lop === h.lop && g > a)) che++; } });
    const px = (i % RONG) - LE; const py = Math.floor(i / RONG) - LE;
    if (hang.some((h) => h.du[i]) && (px < -4 || px > HOP.rong + 4 || py < -4 || py > HOP.cao + 4)) ngoai++;
  }
  return { de, ngoai, che };
};

export const Quet: React.FC<{ soCau: number; pha: number; cac: string[] }> = ({ soCau, pha, cac }) => {
  const san = useFontSan();
  const dong = useMemo(() => (san ? cac.map((kieu) => {
    const r = ngauNhien(20261225);
    const hong: string[] = []; let de = 0; let tran = 0; let loi = 0; let che = 0;
    for (let i = 0; i < soCau; i++) {
      const cau = taoCau(r);
      try {
        const x = soiCau(kieu, cau, pha);
        if (x.de >= 15) { de++; hong.push(`đè ${x.de} «${cau}»`); }
        if (x.che >= 150) { che++; hong.push(`che ${x.che} «${cau}»`); }
        if (x.ngoai >= 10) { tran++; hong.push(`tràn ${x.ngoai} «${cau}»`); }
      } catch (e) { loi++; hong.push(String(e)); }
    }
    return `QUET ${kieu}: ${soCau} câu, dấu cùng màu bị đè ${de}, dấu bị che ${che}, tràn hộp ${tran}, ném lỗi ${loi}${hong.length ? " · " + hong.slice(0, 4).join(" · ") : ""}`;
  }) : []), [san, soCau, pha, cac]);
  dong.forEach((d) => console.log(d));
  return <div style={{ font: "20px MoInterTight", padding: 20, background: "#fff" }}>{dong.map((d) => <p key={d}>{d}</p>)}</div>;
};
