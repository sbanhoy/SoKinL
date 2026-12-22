// kiem.mjs: kiểm project.json của kit Review nhà (tour) TRƯỚC khi render. Trả danh sách lỗi (rỗng = đạt).
// Luật sự thật: nhãn chỉ ghi thứ nhìn thấy (người soát ảnh tĩnh); số/giá phải có nguồn + ngày, giá ghi «tham khảo» + tháng.
const W = 1080, H = 1920;
const coChu = (s) => typeof s === "string" && s.trim().length > 0;
const SO_VN = /^(\+?84|0)[\d .]{8,13}$/;

export function kiemDuAn(p, { thoiLuongNguon = Infinity } = {}) {
  const loi = [];
  const them = (o, m) => loi.push(`${o}: ${m}`);
  if (!coChu(p?.id) || !/^[a-z0-9-]+$/.test(p.id)) them("id", "bắt buộc, chỉ a-z 0-9 -");
  if (!coChu(p?.footage)) them("footage", "thiếu tên file footage trong assets/");
  if (!coChu(p?.hook?.ten)) them("hook.ten", "thiếu tên dự án/căn");
  if (!Array.isArray(p?.canh) || p.canh.length === 0) { them("canh", "cần ít nhất 1 cảnh"); return loi; }
  p.canh.forEach((c, i) => {
    const o = `canh[${i}]`;
    if (!(c.a >= 0)) them(o, "a (giây nguồn) phải ≥ 0");
    if (!(c.play >= 1) || !(c.hold >= 0)) them(o, "play ≥ 1 khung, hold ≥ 0");
    if (c.a + c.play / 30 > thoiLuongNguon + 0.05) them(o, `a + play/30 = ${(c.a + c.play / 30).toFixed(2)} s vượt độ dài footage ${thoiLuongNguon.toFixed(2)} s`);
    if (c.hold > 90) them(o, "hold > 90 khung (3 s): dừng quá lâu, người xem lướt");
    const nhan = c.nhan ?? [];
    if (nhan.length > 3) them(o, "mỗi lần dừng ≤ 3 nhãn");
    if (nhan.length && c.hold < 30) them(o, "có nhãn thì hold ≥ 30 khung để kịp đọc");
    nhan.forEach((n, j) => {
      const on = `${o}.nhan[${j}]`;
      if (!coChu(n.ten)) them(on, "thiếu tên");
      if (coChu(n.ten) && n.ten.length > 24) them(on, "tên > 24 ký tự, ô nhãn tràn khung");
      for (const [k, max] of [["vx", W], ["x", W], ["vy", H], ["y", H]]) if (!(n[k] >= 0 && n[k] <= max)) them(on, `${k} ngoài khung 0..${max}`);
      if (n.y < 330 && c.tieuDe) them(on, "nhãn đè vùng tên phòng (y < 330)");
    });
  });
  const v = p.viTri;
  if (v) {
    if (!coChu(v.nguon) || !coChu(v.ngay)) them("viTri", "thiếu nguồn hoặc ngày truy cập (chạy geo.mjs, OSRM) → cảnh sẽ bị bỏ");
    (v.diem ?? []).forEach((d, i) => { if (!(d.km > 0) || !(d.phut > 0)) them(`viTri.diem[${i}]`, "km/phút phải là số thật > 0 từ OSRM"); });
  }
  const s = p.soLieu;
  if (s) (s.dong ?? []).forEach((d, i) => {
    const o = `soLieu.dong[${i}]`;
    if (!coChu(d.nguon) || !coChu(d.ngay)) them(o, "mỗi số phải có nguồn + ngày");
    if (d.gia && (!/tham khảo/i.test(d.nhan ?? "") || !coChu(d.thang))) them(o, "giá phải ghi «tham khảo» + tháng");
  });
  const k = p.ket;
  if (!k || !coChu(k.ten) || !coChu(k.cta)) them("ket", "thiếu ten/cta");
  else {
    if (!Array.isArray(k.ds) || k.ds.length < 2 || k.ds.length > 7) them("ket.ds", "2–7 dòng tick");
    (k.ds ?? []).forEach((t, i) => { if (t.length > 28) them(`ket.ds[${i}]`, "> 28 ký tự, tràn dòng"); });
    if (k.lienHe && !SO_VN.test(k.lienHe.so ?? "")) them("ket.lienHe.so", "số điện thoại không hợp lệ");
  }
  return loi;
}
