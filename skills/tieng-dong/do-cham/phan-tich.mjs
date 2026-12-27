// phan-tich.mjs: từ vị trí từng mẩu chữ ở từng khung, tìm khung HIỆN và khung CHẠM của mỗi mẩu. Hàm thuần.
// Chạm = khung đầu tiên sau cú lao mà chữ (a) tới hoặc vượt chỗ yên, hoặc (b) còn đi chậm hơn 1/5 tốc độ lớn nhất. Chữ hiện tại chỗ: chạm = khung nhìn rõ nửa độ đậm.
const RO = 0.5, CHAM = 0.2, DI_IT = 14, CUA_VAO = 24; // px; khung 30 hình/giây

/** khung[f] = [[mã, chữ, x, y, rộng, cao, đục, nhoè], ...] → các mẩu theo thứ tự hiện. Không dựa vào mã thẻ: chữ chớp bị gỡ khỏi trang rồi gắn lại thành thẻ mới. */
export const theoMau = (khung) => {
  const mau = [];
  khung.forEach((ds, f) => {
    const gon = []; // chữ đảo màu vẽ nhiều lớp chồng đúng chỗ: chỉ tính một
    for (const [, chu, x, y, rong, cao, duc, nhoe] of ds) {
      const cu = gon.find((o) => o.chu === chu && Math.abs(o.x - x) < 14 && Math.abs(o.y - y) < 14);
      if (cu) cu.duc = Math.max(cu.duc, duc); else gon.push({ chu, f, x, y, rong, cao, duc, nhoe });
    }
    for (const o of gon) {
      const hop = mau.filter((m) => m.chu === o.chu && m.v.at(-1).f < f && f - m.v.at(-1).f <= 3 && Math.hypot(m.v.at(-1).x - o.x, m.v.at(-1).y - o.y) < 420).sort((a, b) => Math.hypot(a.v.at(-1).x - o.x, a.v.at(-1).y - o.y) - Math.hypot(b.v.at(-1).x - o.x, b.v.at(-1).y - o.y))[0];
      if (hop) hop.v.push(o); else mau.push({ chu: o.chu, v: [o] });
    }
  });
  return mau.filter((x) => x.v.length >= 3);
};
const xa = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) + Math.abs(a.rong - b.rong) / 2;

export const motMau = ({ chu, v }, fps) => {
  const r = fps / 30, dau = v[0], song = v.at(-1).f - dau.f;
  // chữ sống ngắn: cửa sổ đo phải dừng trước cú rời đi (khoảng 10 khung cuối), nếu không sẽ nhầm cú rời thành cú vào.
  // Có rời đi = khung cuối còn đang lao, mờ đi hoặc nhoè thêm. Chữ đứng yên tới lúc cắt (đếm số) thì đo trọn.
  const [k1, k2] = v.slice(-2), roi = k2 && ((xa(k1, k2) / (k2.f - k1.f)) * r > 2.5 || k2.duc < 0.85 * Math.max(...v.map((o) => o.duc)) || k2.nhoe > k1.nhoe + 0.3);
  const cua = Math.max(3, Math.round(roi ? Math.min(CUA_VAO * r, Math.max(song * 0.6, song - 10 * r)) : CUA_VAO * r)), vao = v.filter((o) => o.f - dau.f <= cua);
  const toc = vao.slice(1).map((o, i) => ({ f: o.f, t: xa(o, vao[i]) / (o.f - vao[i].f) }));
  const dinh = toc.reduce((a, b) => (b.t > a.t ? b : a), { f: dau.f, t: 0 });
  const yen = vao.at(-1), quang = Math.max(...vao.map((o) => xa(o, yen))); let cham = null;
  const ro = vao.find((o) => o.duc >= RO)?.f ?? dau.f;
  if (quang * 1 >= DI_IT && dinh.t * r > 2.5) {
    const cham1 = toc.find((o) => o.f > dinh.f && o.t <= CHAM * dinh.t)?.f ?? yen.f;
    // vượt chỗ yên: hướng lao ở khung nhanh nhất, chữ đi qua hình chiếu của chỗ yên
    const i = vao.findIndex((o) => o.f === dinh.f), a = vao[Math.max(0, i - 1)], b = vao[i], h = [b.x - a.x, b.y - a.y], d = Math.hypot(...h);
    const qua = d > 4 ? vao.find((o, j) => j >= i && (yen.x - o.x) * h[0] + (yen.y - o.y) * h[1] <= 0)?.f : undefined;
    cham = Math.max(ro, Math.min(cham1, qua ?? Infinity));
  } else cham = ro;
  const [dx, dy, dr] = [yen.x - dau.x, yen.y - dau.y, (yen.rong - dau.rong) / Math.max(1, yen.rong)];
  const kieu = quang < DI_IT ? "hien" : Math.abs(dr) > 0.18 ? (dr > 0 ? "lon" : "co") : Math.abs(dx) > Math.abs(dy) ? "ngang" : dy < 0 ? "len" : "xuong";
  const thay = new Set(v.map((o) => o.f)), chop = []; for (let f = dau.f; f <= v.at(-1).f; f++) if (!thay.has(f) && thay.has(f - 1)) chop.push(f);
  return { chu, hien: dau.f, cham, nhanh: dinh.f, quang: Math.round(quang), kieu, co: Math.round(yen.cao), dt: Math.round(yen.rong * yen.cao), x: Math.round(yen.x), het: v.at(-1).f, chop };
};
/** ra: khung mẩu to nhất bắt đầu rời đi và khung biến mất */
const luotRa = (v, r) => { const cuoi = v.at(-1), moc = v.filter((o) => cuoi.f - o.f >= 26 * r).at(-1) ?? v[0]; const bd = v.find((o) => o.f >= moc.f && (xa(o, moc) > 12 || o.duc < 0.9 * moc.duc)); return { bd: bd?.f ?? cuoi.f, kt: cuoi.f + 1 }; };
const chuan = (s) => s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}.,]+/gu, " ").trim();
/** Từ khoá của câu: phần *nhấn* trong kế hoạch; không có thì phần có chữ số; không có nữa thì để máy lấy mẩu to nhất. */
export const tuKhoa = (cau) => { const c = String(cau ?? "").replaceAll("|", " "), n = [...c.matchAll(/\*([^*]+)\*/g)].map((m) => m[1]); return (n.length ? n : c.split(/\s+/).filter((x) => /\d/.test(x))).map(chuan); };
const laKhoa = (chu, khoa) => { const c = ` ${chuan(chu)} `; return khoa.some((k) => c.includes(` ${k} `) || ` ${k} `.includes(c)); };
export const phanTich = (khung, fps, khoa = []) => {
  const maus = theoMau(khung), mau = maus.map((m) => ({ ...motMau(m, fps), ra: luotRa(m.v, fps / 30) })).sort((a, b) => a.hien - b.hien || a.cham - b.cham);
  if (!mau.length) return null;
  const ung = mau.filter((m) => laKhoa(m.chu, khoa)), so = ung.filter((m) => /\d/.test(m.chu)); // có con số được nhấn thì con số là chữ chính
  const to = (so.length ? so : ung.length ? ung : mau).reduce((a, b) => (b.dt > a.dt ? b : a));
  // các cú chạm gộp trong 2 khung (30 hình/giây) thành một nhịp
  const nhip = []; for (const m of [...mau].sort((a, b) => a.cham - b.cham)) { const n = nhip.at(-1); if (n && m.cham - n.f <= 2 * (fps / 30)) { n.chu.push(m.chu); n.dt += m.dt; if (m === to) n.to = true; } else nhip.push({ f: m.cham, chu: [m.chu], dt: m.dt, to: m === to }); }
  return { hien: mau[0].hien, to: { chu: to.chu, hien: to.hien, cham: to.cham, nhanh: to.nhanh, kieu: to.kieu, quang: to.quang }, nhip, chop: [...new Set(mau.flatMap((m) => m.chop))].sort((a, b) => a - b), ra: to.ra, mau };
};
