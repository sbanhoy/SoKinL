#!/usr/bin/env node
/**
 * model.mjs — SoKinL Studio. MỘT nguồn số duy nhất cho báo cáo.
 *
 * Nhãn trong báo cáo:
 *   [D] số liệu công khai, có link ở §1
 *   [G] giả định của mô hình, nêu rõ lý do
 *
 * Chạy: node model.mjs  →  out/model.json
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;

// ─────────────────────────────────────────────────────────────
// A. ĐẦU VÀO
// ─────────────────────────────────────────────────────────────
export const A = {
  meta: {
    title: "SoKinL Studio",
    subtitle: "Từ 0 đến 500 USD/tháng trong 6 tháng",
    asOf: "2026-11-29",
    target: 500,
    months: 6,
    fx: 25700, // VND/USD, tỷ giá trung tâm 25.687 ngày 29/11/2026 [D]
    weeksPerMonth: 4.33,
    vndTarget: 500 * 25700, // ≈ 12,85 triệu VND/tháng
  },

  // Giá gói của dịch vụ được chọn (QA audit) [G], neo vào dải giá §1 [D]
  price: { basic: 45, standard: 85, premium: 160 },
  retainerPrice: 100,
  // Giá sau khi có 10 review: tăng theo bậc, không theo % để số vẫn tròn.
  priceAfterReviews: { standard: 99, premium: 199 },
  scopeOverageUsdPerHour: 25,

  mix: {
    cons: { basic: 0.55, standard: 0.45, premium: 0.00 },
    base: { basic: 0.20, standard: 0.55, premium: 0.25 },
    aggr: { basic: 0.10, standard: 0.50, premium: 0.40 },
  },

  // KÊNH BÁN — mỗi kênh có cơ chế riêng, không gộp thành một "phễu" chung
  // Số lượt là công suất/tháng khi đã chạy đủ (nhân với ramp ở tháng đầu)
  channels: {
    cons: {
      market:   { proposals: 40, win: 0.040, minPerProposal: 12 },
      outreach: { leads: 60,  reply: 0.0045, close: 0.20, minPerLead: 6 },
      inbound:  { leads: 5,   close: 0.25, hoursFixed: 5 },
      partner:  { newPartners: 1, refsPerPartner: 0.5, close: 0.35, hoursFixed: 4 },
    },
    base: {
      market:   { proposals: 50, win: 0.050, minPerProposal: 12 },
      outreach: { leads: 120, reply: 0.0045, close: 0.25, minPerLead: 5 },
      inbound:  { leads: 8,   close: 0.30, hoursFixed: 7 },
      partner:  { newPartners: 2, refsPerPartner: 1.0, close: 0.40, hoursFixed: 7 },
    },
    aggr: {
      market:   { proposals: 60, win: 0.055, minPerProposal: 12 },
      outreach: { leads: 160, reply: 0.0045, close: 0.30, minPerLead: 5 },
      inbound:  { leads: 16,  close: 0.35, hoursFixed: 9 },
      partner:  { newPartners: 3, refsPerPartner: 1.0, close: 0.45, hoursFixed: 9 },
    },
  },

  // Hệ số chạy đủ công suất theo tháng (tháng 1 chưa có profile, chưa có case) [G]
  ramp: { market: [0.30, 0.60, 0.85, 1.0, 1.0, 1.0], outreach: [0.25, 0.50, 0.75, 1.0, 1.0, 1.0],
          inbound: [0.0, 0.25, 0.60, 1.0, 1.0, 1.0], partner: [0.0, 0.50, 1.0, 1.0, 1.0, 1.0] },

  retainers: {
    cons: [{ from: 4, count: 1 }],
    base: [{ from: 2, count: 1 }, { from: 5, count: 2 }],
    aggr: [{ from: 2, count: 2 }, { from: 4, count: 3 }],
  },
  churn: 0.25, // [G] bi quan có chủ đích: 25%/tháng

  // Chi phí nền tảng [D]
  fee: { fiverr: 0.20, upwork: 0.10, direct: 0.04 },
  channelMix: { fiverr: 0.30, upwork: 0.25, direct: 0.45 },

  connects: { perProposal: 10, price: 0.15 }, // [D] $0,15/connect; [G] 10 connect/proposal

  // [D] Nghị định 141/2026 nâng ngưỡng không phải nộp GTGT/TNCN lên 1 tỷ đồng/năm.
  // Ở mức 500 USD/tháng (≈154 triệu VND/năm) → thuộc diện không phải nộp.
  // Vượt ngưỡng thì thuế hộ kinh doanh dịch vụ = 5% GTGT + 2% TNCN = 7% doanh thu.
  tax: 0,
  taxIfOver: 0.07,
  taxExemptUnder: 1_000_000_000,
  yearRevenueVnd: 0, // điền sau khi tính
  taxBuffer: 0.003,  // [G] làm tròn chênh lệch tỷ giá khi hạch toán

  // Dữ liệu thị trường đo được, mỗi con số trỏ về một mục trong evidence/sources.json.
  // Không tự đổi số ở đây khi chưa đọc lại nguồn: charts và bảng đều đọc từ đây.
  market: [
    { id: "data", name: "Data Operations", short: "Data Ops",
      upwork: { hour: 9, p10: 5, p90: 23, fixed: 20, fixedP10: 6, fixedP90: 208, jobs: 1188, verified: 0.88, src: "S2" },
      fiverr: { median: 20, p25: 20, p75: 20, gigs: 34, days: 1, src: "S1" },
      packaging: "Theo lô: giá tính trên 1.000 dòng, giao 1 ngày",
      src: ["S1", "S2"] },
    { id: "qa", name: "QA & Documentation", short: "QA & Docs",
      upwork: { hour: 15, p10: 8, p90: 28, fixed: 30, fixedP10: 7, fixedP90: 250, jobs: 879, verified: 0.91,
                fixedUnder100Pct: 70.3, src: "S3" },
      packaged: [{ label: "QA audit 3 bậc (DayQA)", lo: 79, mid: 199, hi: 299, days: 3, src: "S5" },
                 { label: "Gói tuần (seller mới, Contra)", lo: 199, mid: 199, hi: 199, days: 7, src: "S6" }],
      supplied: { lo: 10, hi: 35, src: "S14", note: "thù lao tester của nhà cung cấp quản lý" },
      packaging: "Theo gói: phạm vi cố định, giao kèm bằng chứng tái lập",
      src: ["S3", "S5", "S6", "S14"] },
    { id: "bi", name: "Business Intelligence", short: "BI / Research",
      upwork: { hour: 15, p10: 6, p90: 35, fixed: 60, fixedP10: 10, fixedP90: 400, jobs: 1508, verified: 0.88, src: "S4" },
      packaging: "Theo báo cáo hoặc retainer tháng",
      src: ["S4"] },
  ],

  hours: {
    byTier: { basic: 1.5, standard: 2.8, premium: 5.0 },
    retainer: 2.5,
    admin: 4.0,
    setupOnce: 14.0,
    efficiency: 0.07,
    efficiencyCap: 0.30,
  },
  hoursPerWeek: { cons: 8, base: 14, aggr: 20 },

  scenarios: [
    { id: "cons", name: "Thận trọng", tag: "Kênh đối tác không chạy, chỉ có sàn và tiếp cận" },
    { id: "base", name: "Cơ sở", tag: "Đúng kế hoạch 30 ngày: có 2 đối tác giới thiệu" },
    { id: "aggr", name: "Tích cực", tag: "3 đối tác, nội dung kéo lead, gói cao hơn" },
  ],
};

const CH = ["market", "outreach", "inbound", "partner"];

export function feeBlend(a = A) {
  const f = a.fee, m = a.channelMix;
  return m.fiverr * f.fiverr + m.upwork * f.upwork + m.direct * f.direct;
}
export function totalFee(a = A) { return feeBlend(a) + a.tax + a.taxBuffer; }

export function aov(sid, a = A) {
  const m = a.mix[sid], p = a.price;
  return m.basic * p.basic + m.standard * p.standard + m.premium * p.premium;
}

function hoursPerOrder(sid, month, a = A) {
  const m = a.mix[sid], h = a.hours;
  const raw = m.basic * h.byTier.basic + m.standard * h.byTier.standard + m.premium * h.byTier.premium;
  return raw * (1 - Math.min(h.efficiencyCap, h.efficiency * (month - 1)));
}

function retainerCount(sid, month, a = A) {
  let base = 0, since = null;
  for (const r of a.retainers[sid]) if (month >= r.from) { base = Math.max(base, r.count); since = r.from; }
  if (!base) return 0;
  return base * Math.pow(1 - a.churn, month - since);
}

/** Một tháng: đơn theo từng kênh, giờ theo từng kênh */
function month(sid, i, a = A) {
  const cfg = a.channels[sid];
  const ramp = a.ramp;
  const est = {};

  const mp = cfg.market;
  est.market = { volume: Math.round(mp.proposals * ramp.market[i]), unit: "proposal",
    orders: mp.proposals * ramp.market[i] * mp.win, hours: (mp.proposals * ramp.market[i] * mp.minPerProposal) / 60, label: "Sàn Fiverr/Upwork" };

  const ou = cfg.outreach;
  est.outreach = { volume: Math.round(ou.leads * ramp.outreach[i]), unit: "lead",
    orders: ou.leads * ramp.outreach[i] * ou.reply * ou.close, hours: (ou.leads * ramp.outreach[i] * ou.minPerLead) / 60, label: "Tiếp cận trực tiếp" };

  const ib = cfg.inbound;
  est.inbound = { volume: Math.round(ib.leads * ramp.inbound[i]), unit: "lead ấm",
    orders: ib.leads * ramp.inbound[i] * ib.close, hours: ramp.inbound[i] > 0 ? ib.hoursFixed : 0, label: "Nội dung kéo về" };

  const pa = cfg.partner;
  est.partner = { volume: Math.round(pa.newPartners * ramp.partner[i]), unit: "đối tác",
    orders: pa.newPartners * ramp.partner[i] * pa.refsPerPartner * pa.close, hours: ramp.partner[i] > 0 ? pa.hoursFixed : 0, label: "Đối tác giới thiệu" };

  const orders = CH.reduce((s, k) => s + est[k].orders, 0);
  const salesHours = CH.reduce((s, k) => s + est[k].hours, 0);
  return { est, orders, salesHours };
}

export function compute(sid, a = A) {
  const price = aov(sid, a);
  const feePct = totalFee(a);
  const rows = [];
  let cumRev = 0, cumNet = 0, cumHours = 0;

  for (let i = 0; i < a.meta.months; i++) {
    const m = month(sid, i, a);
    const retainers = retainerCount(sid, i + 1, a);
    const revOneOff = m.orders * price;
    const revRetainer = retainers * a.retainerPrice;
    const revenue = revOneOff + revRetainer;

    const platformFee = revenue * feeBlend(a);
    const proposals = Math.round(a.channels[sid].market.proposals * a.ramp.market[i]);
    const connects = proposals * a.connects.perProposal * a.connects.price;
    const tax = revenue * (a.tax + a.taxBuffer);
    const cost = platformFee + connects + tax;
    const net = revenue - cost;

    const hDeliver = m.orders * hoursPerOrder(sid, i + 1, a);
    const hRetainer = retainers * a.hours.retainer;
    const hours = hDeliver + hRetainer + m.salesHours + a.hours.admin + (i === 0 ? a.hours.setupOnce : 0);
    const capacity = a.hoursPerWeek[sid] * a.meta.weeksPerMonth;

    cumRev += revenue; cumNet += net; cumHours += hours;

    rows.push({
      month: i + 1,
      channels: Object.fromEntries(CH.map((k) => [k, {
        volume: m.est[k].volume, orders: r2(m.est[k].orders), hours: r1(m.est[k].hours),
        revenue: r2(m.est[k].orders * price), label: m.est[k].label,
      }])),
      orders: r2(m.orders), ordersFromOutreach: r2(m.est.outreach.orders + m.est.market.orders),
      retainers: r1(retainers),
      revOneOff: r2(revOneOff), revRetainer: r2(revRetainer), revenue: r2(revenue),
      platformFee: r2(platformFee), connects: r2(connects), tax: r2(tax), cost: r2(cost), net: r2(net),
      marginPct: revenue ? r1((net / revenue) * 100) : 0,
      hours: r1(hours), hDeliver: r1(hDeliver), hSell: r1(m.salesHours), capacity: r1(capacity),
      utilPct: capacity ? r1((hours / capacity) * 100) : 0,
      over: r1(Math.max(0, hours - capacity)),
      effHourly: hours ? r1(net / hours) : 0,
      cumRev: r2(cumRev), cumNet: r2(cumNet),
    });
  }

  const steady = rows[rows.length - 1];
  const hit = rows.find((r) => r.revenue >= a.meta.target);
  const need = a.meta.target / (1 - feePct);
  const beOrders = need / price;

  return {
    id: sid, aov: r2(price), feePct: r1(feePct * 100),
    rows, steady, hitMonth: hit ? hit.month : null,
    needGross: r2(need), beOrders: r2(beOrders),
    minOrders: Math.ceil(need / price),
    hoursPerWeek: a.hoursPerWeek[sid],
    totalRev: steady.cumRev, totalNet: steady.cumNet,
    avgEffHourly: r1(steady.cumNet / cumHours),
    overloaded: rows.filter((r) => r.over > 0).map((r) => r.month),
  };
}

/** Kinh tế từng kênh ở trạng thái ổn định (tháng 6) — đơn/giờ bán hàng */
export function channelEconomics(sid = "base", a = A) {
  const c = compute(sid, a);
  const r = c.steady;
  return CH.map((k) => {
    const ch = r.channels[k];
    const perHour = ch.hours > 0 ? ch.orders / ch.hours : 0;
    return {
      key: k, label: ch.label, volume: ch.volume, orders: ch.orders, hours: ch.hours,
      revenue: ch.revenue,
      revPerSalesHour: r1(ch.hours > 0 ? ch.revenue / ch.hours : ch.revenue),
      ordersPerSalesHour: r2(perHour),
      // doanh thu/giờ sau khi trừ giờ giao hàng
      revPerTotalHour: r1(ch.revenue / (ch.hours + ch.orders * hoursPerOrder(sid, 6, a))),
      share: r1((ch.revenue / r.revenue) * 100),
    };
  });
}

/**
 * Đếm ngược từ mục tiêu: cần bao nhiêu đơn ở từng mức giá.
 * Connects là chi phí cố định theo số proposal, không theo doanh thu, nên phải
 * cộng riêng; nếu bỏ qua thì mốc 500 bị hạ giá khoảng 75 đô mỗi tháng.
 */
export function targetMath(a = A) {
  const feePct = totalFee(a);
  const b = compute("base", a);
  const connects = b.steady.connects;
  const needFee = a.meta.target / (1 - feePct);
  const need = (a.meta.target + connects) / (1 - feePct);
  return {
    feePct: r1(feePct * 100),
    connectsMonthly: r2(connects),
    needGrossFeeOnly: r2(needFee),
    allInCostPct: r1((b.steady.cost / b.steady.revenue) * 100),
    needGross: r2(need),
    byAov: [45, 60, 85, 100, 120, 160].map((p) => ({ price: p, orders: Math.ceil(need / p) })),
    byOrders: [4, 6, 8, 10, 12].map((n) => ({ orders: n, aov: r2(need / n) })),
    vnd500: Math.round(a.meta.target * a.meta.fx),
  };
}

/**
 * Phương án bỏ hẳn kênh tiếp cận lạnh: giờ đó dồn sang đối tác giới thiệu.
 * Trả về để báo cáo so sánh bằng số của mô hình, không phải số gõ tay.
 */
export function noOutreach(sid = "base", a = A) {
  const alt = structuredClone(a);
  alt.channels[sid].outreach.leads = 0;
  alt.channels[sid].partner.newPartners = a.channels[sid].partner.newPartners + 1;
  const before = compute(sid, a);
  const after = compute(sid, alt);
  return {
    before: { revenue: before.steady.revenue, hours: before.steady.hours, effHourly: before.steady.effHourly, orders: before.steady.orders },
    after: { revenue: after.steady.revenue, hours: after.steady.hours, effHourly: after.steady.effHourly, orders: after.steady.orders },
    hoursSaved: r1(before.steady.hours - after.steady.hours),
    revenueDelta: r2(after.steady.revenue - before.steady.revenue),
  };
}

/**
 * Tỉ trọng từng kênh trong TỔNG doanh thu tháng 6 (gồm cả retainer), cùng mẫu số với
 * channelEconomics.share — nếu lấy riêng doanh thu đơn lẻ thì hai bảng lệch nhau.
 */
export function channelShares(sid = "base", a = A) {
  const st = compute(sid, a).steady;
  return Object.fromEntries(Object.entries(st.channels).map(([k, c]) => [k, r1((c.revenue / st.revenue) * 100)]));
}

/** Phân tích độ nhạy: đổi từng biến ±20%, xem doanh thu tháng 6 đổi bao nhiêu */
export function sensitivity(sid = "base", a = A) {
  const base = compute(sid, a).steady.revenue;
  const knobs = [
    { id: "price", label: "Giá gói (AOV)", apply: (x, k) => { x.price = Object.fromEntries(Object.entries(a.price).map(([t, p]) => [t, p * k])); x.retainerPrice = a.retainerPrice * k; } },
    { id: "partner", label: "Số đối tác / tháng", apply: (x, k) => { x.channels[sid].partner.newPartners = a.channels[sid].partner.newPartners * k; } },
    { id: "inbound", label: "Lead từ nội dung", apply: (x, k) => { x.channels[sid].inbound.leads = a.channels[sid].inbound.leads * k; } },
    { id: "close", label: "Tỉ lệ chốt với đối tác", apply: (x, k) => { x.channels[sid].partner.close = Math.min(0.95, a.channels[sid].partner.close * k); } },
    { id: "marketWin", label: "Tỉ lệ thắng trên sàn", apply: (x, k) => { x.channels[sid].market.win = Math.min(0.5, a.channels[sid].market.win * k); } },
    { id: "retainer", label: "Giá retainer", apply: (x, k) => { x.retainerPrice = a.retainerPrice * k; } },
    { id: "churn", label: "Tỉ lệ khách rời", apply: (x, k) => { x.churn = Math.min(0.9, a.churn * k); } },
    { id: "outreachReply", label: "Tỉ lệ trả lời khi tiếp cận", apply: (x, k) => { x.channels[sid].outreach.reply = Math.min(0.5, a.channels[sid].outreach.reply * k); } },
  ];
  const out = knobs.map((kn) => {
    const lo = structuredClone(a), hi = structuredClone(a);
    kn.apply(lo, 0.8); kn.apply(hi, 1.2);
    const loRev = compute(sid, lo).steady.revenue;
    const hiRev = compute(sid, hi).steady.revenue;
    return { id: kn.id, label: kn.label, lo: r2(loRev), hi: r2(hiRev),
      delta: r2(hiRev - loRev), deltaPct: r1(((hiRev - loRev) / base) * 100) };
  });
  return { base: r2(base), rows: out.sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta)) };
}

/** So sánh ba mô hình: điểm có trọng số (thang 1-10) */
export const MATRIX = {
  weights: [
    { id: "speed", label: "Có đơn đầu tiên nhanh", w: 0.20, note: "Không có ngân sách ads, cần tiền mặt sớm" },
    { id: "aov", label: "Giá trị mỗi đơn", w: 0.20, note: "AOV quyết định số đơn phải bán" },
    { id: "auto", label: "Tự động hoá được", w: 0.20, note: "Giờ công/đơn là chi phí thật của mô hình" },
    { id: "repeat", label: "Khách lặp lại", w: 0.15, note: "Retainer giảm chi phí bán hàng" },
    { id: "moat", label: "Khó bị thay thế", w: 0.15, note: "Rào cản trước seller giá rẻ và AI" },
    { id: "risk", label: "Rủi ro giao hàng thấp", w: 0.10, note: "Một đơn hỏng làm mất uy tín" },
  ],
  services: [
    { id: "data", name: "Data Operations", scores: { speed: 9, aov: 4, auto: 9, repeat: 7, moat: 2, risk: 9 },
      why: {
        speed: "Giao được ngay hôm nay, khách không cần tin tưởng thương hiệu",
        aov: "Trung vị $20/dự án; một nửa số gig bắt đầu đúng $20 (Fiverr 09/2026)",
        auto: "Script + Excel là phần lớn công việc",
        repeat: "Dữ liệu bẩn sinh ra liên tục",
        moat: "Không có: giá sàn $5, AI và OCR làm thay",
        risk: "Sai một ô là khách thấy ngay, nhưng sửa được",
      },
      verdict: "Tốt để lấy review đầu, xấu để xây doanh nghiệp" },
    { id: "qa", name: "QA & Documentation", scores: { speed: 7, aov: 7, auto: 8, repeat: 8, moat: 6, risk: 7 },
      why: {
        speed: "1-2 tuần có đơn đầu nếu có 2 case mẫu",
        aov: "Trung vị $30/dự án, $15/giờ; gói audit $85 đứng trên mặt bằng",
        auto: "Bộ kiểm chạy lại được: Playwright, console, network, ảnh chụp",
        repeat: "Mỗi bản release cần kiểm lại; retainer tự nhiên",
        moat: "Bằng chứng tái lập được + quy trình, không phải danh sách lỗi chép tay",
        risk: "Bỏ sót lỗi nghiêm trọng là rủi ro nghề, giảm bằng phạm vi rõ",
      },
      verdict: "Điểm cân bằng tốt nhất cho người vận hành một mình" },
    { id: "bi", name: "Business Intelligence", scores: { speed: 4, aov: 9, auto: 5, repeat: 7, moat: 5, risk: 4 },
      why: {
        speed: "Khách mua báo cáo đòi uy tín; cần 3-5 case trước khi có đơn",
        aov: "Trung vị $60/dự án, P90 $35/giờ — cao nhất trong ba nhóm",
        auto: "Thu thập tự động được, nhưng kết luận vẫn là công sức người",
        repeat: "Báo cáo tháng là retainer tự nhiên",
        moat: "Trung bình: ai cũng viết được báo cáo, ít ai viết đúng",
        risk: "Cao: sai số liệu hoặc kết luận rỗng là mất khách vĩnh viễn",
      },
      verdict: "Biên cao nhưng chậm và rủi ro; để dành làm upsell" },
  ],
};

export function matrixTotals(m = MATRIX) {
  return m.services.map((s) => ({
    id: s.id, name: s.name, verdict: s.verdict, scores: s.scores,
    total: r1(m.weights.reduce((sum, w) => sum + s.scores[w.id] * w.w, 0) * 10) / 10,
  })).sort((x, y) => y.total - x.total);
}

export function invariants(a = A) {
  const out = [];
  for (const s of a.scenarios) {    const c = compute(s.id, a);
    const m = a.mix[s.id];
    if (Math.abs(m.basic + m.standard + m.premium - 1) > 1e-9) out.push(`${s.id}: cơ cấu gói ≠ 100%`);
    c.rows.forEach((r) => {
      if (r.revenue <= 0) out.push(`${s.id} M${r.month}: doanh thu ≤ 0`);
      if (Math.abs(r.revenue - (r.revOneOff + r.revRetainer)) > 0.05) out.push(`${s.id} M${r.month}: doanh thu lệch`);
      if (Math.abs(r.net - (r.revenue - r.cost)) > 0.05) out.push(`${s.id} M${r.month}: lãi lệch`);
      const sumCost = r.platformFee + r.connects + r.tax;
      if (Math.abs(sumCost - r.cost) > 0.05) out.push(`${s.id} M${r.month}: chi phí lệch`);
      const chSum = Object.values(r.channels).reduce((x, ch) => x + ch.revenue, 0);
      if (Math.abs(chSum - r.revOneOff) > 0.1) out.push(`${s.id} M${r.month}: doanh thu kênh không cộng khớp`);
      if (r.marginPct > 100 || r.marginPct < -100) out.push(`${s.id} M${r.month}: biên vô lý`);
      if (r.hours < 0) out.push(`${s.id} M${r.month}: giờ âm`);
    });
    if (c.rows[5].revenue < c.rows[0].revenue) out.push(`${s.id}: doanh thu không tăng theo thời gian`);
  }
  const cm = a.channelMix;
  if (Math.abs(cm.fiverr + cm.upwork + cm.direct - 1) > 1e-9) out.push("kênh nhận tiền ≠ 100%");
  const mt = matrixTotals();
  const top = mt[0].id;
  if (top !== "qa") out.push(`ma trận chọn ${top}, không phải qa — sửa lại lập luận`);

  // Sổ bằng chứng: mọi nguồn dẫn trong mô hình phải tồn tại thật, có URL đọc được.
  const srcFile = path.join(HERE, "evidence", "sources.json");
  if (!fs.existsSync(srcFile)) out.push("thiếu evidence/sources.json");
  else {
    const srcs = JSON.parse(fs.readFileSync(srcFile, "utf8")).items;
    const byId = new Map(srcs.map((s) => [s.id, s]));
    const refs = new Set();
    for (const m of a.market) {
      for (const id of m.src) refs.add(id);
      if (m.upwork?.src) refs.add(m.upwork.src);
      if (m.fiverr?.src) refs.add(m.fiverr.src);
      if (m.supplied?.src) refs.add(m.supplied.src);
      for (const p of m.packaged || []) if (p.src) refs.add(p.src);
    }
    for (const id of refs) {
      const s = byId.get(id);
      if (!s) { out.push(`nguồn ${id} không có trong sources.json`); continue; }
      if (s.type === "D" && !/^https?:\/\//.test(s.url || "")) out.push(`nguồn dữ liệu ${id} thiếu URL`);
    }
    for (const m of a.market) {
      if (m.upwork && (m.upwork.p10 > m.upwork.hour || m.upwork.p90 < m.upwork.hour)) out.push(`${m.id}: trung vị giờ nằm ngoài P10-P90`);
      if (m.upwork && m.upwork.fixedP10 > m.upwork.fixed || m.upwork.fixedP90 < m.upwork.fixed) out.push(`${m.id}: trung vị giá cố định nằm ngoài P10-P90`);
    }
  }
  return out;
}

if (process.argv[1] && process.argv[1].endsWith("model.mjs")) {
  const bad = invariants();
  const out = {
    meta: A.meta,
    inputs: {
      price: A.price, retainerPrice: A.retainerPrice,
      priceAfterReviews: A.priceAfterReviews, scopeOverageUsdPerHour: A.scopeOverageUsdPerHour, mix: A.mix, channels: A.channels,
      ramp: A.ramp, retainers: A.retainers, churn: A.churn, fee: A.fee, channelMix: A.channelMix,
      connects: A.connects, tax: A.tax, taxBuffer: A.taxBuffer, taxExemptUnder: A.taxExemptUnder,
      hours: A.hours, hoursPerWeek: A.hoursPerWeek, feeBlendPct: r1(feeBlend() * 100),
    },
    targetMath: targetMath(),
    market: A.market,
    matrix: { weights: MATRIX.weights, rows: matrixTotals() },
    channelEconomics: channelEconomics(),
    channelShares: channelShares(),
    noOutreach: noOutreach(),
    sensitivity: sensitivity(),
    scenarios: A.scenarios.map((s) => ({ ...compute(s.id), name: s.name, tag: s.tag })),
    invariants: bad,
  };
  fs.mkdirSync(path.join(HERE, "out"), { recursive: true });
  fs.writeFileSync(path.join(HERE, "out/model.json"), JSON.stringify(out, null, 2));

  console.log(`invariants: ${bad.length ? "FAIL → " + bad.join(" | ") : "OK"}`);
  for (const s of out.scenarios) {
    const r = s.steady;
    console.log(`  ${s.name.padEnd(10)} AOV $${s.aov.toFixed(2).padStart(6)} | M6 đơn ${r.orders.toFixed(1).padStart(4)} | ` +
      `DT $${String(Math.round(r.revenue)).padStart(4)} | lãi $${String(Math.round(r.net)).padStart(4)} | ` +
      `${r.hours.toFixed(0).padStart(3)}/${r.capacity.toFixed(0)}h | $${r.effHourly.toFixed(1)}/h | mốc 500: ${s.hitMonth ? "M" + s.hitMonth : "không"}`);
  }
  console.log(`  phí+thuế ${out.targetMath.feePct}% → cần thu $${out.targetMath.needGross} ≈ ${out.targetMath.byAov.find(b=>b.price===85).orders} đơn ở AOV $85`);
  console.log("  kênh (tháng 6):");
  for (const c of out.channelEconomics) console.log(`    ${c.label.padEnd(20)} ${String(c.volume).padStart(3)} lượt → ${c.orders.toFixed(1).padStart(4)} đơn | ${c.hours.toFixed(1).padStart(4)}h | $${String(Math.round(c.revenue)).padStart(4)} | $${c.revPerSalesHour}/giờ bán | ${c.share}%`);
  console.log("  độ nhạy (doanh thu M6, ±20%):");
  for (const s of out.sensitivity.rows.slice(0, 4)) console.log(`    ${s.label.padEnd(26)} ${s.deltaPct > 0 ? "+" : ""}${s.deltaPct}%`);
  console.log(`  ma trận: ${out.matrix.rows.map((r) => r.name + " " + r.total).join(" · ")}`);
  process.exit(bad.length ? 1 : 0);
}
