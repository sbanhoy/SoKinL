#!/usr/bin/env node
/**
 * model.mjs — Mô hình tài chính SoKinL Studio (một nguồn số duy nhất).
 *
 * Mọi con số trong báo cáo HTML lấy từ out/model.json do file này sinh ra.
 * Mọi đầu vào nằm trong `A`. Cái gì là dữ liệu thị trường thì ghi nguồn,
 * cái gì là giả định của người lập mô hình thì ghi rõ "assumption".
 *
 * Chạy: node model.mjs  → out/model.json
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

// ─────────────────────────────────────────────────────────────
// A. ĐẦU VÀO
// ─────────────────────────────────────────────────────────────
export const A = {
  meta: {
    title: "SoKinL Studio — Chiến lược 500 USD/tháng",
    asOf: "2026-11-29",
    currency: "USD",
    target: 500,
    months: 6,
    note: "Đơn vị: USD. Một tháng = 4,33 tuần.",
  },

  // Giá gói bán (định giá theo gói, không bán theo giờ) — tham chiếu dữ liệu thị trường ở §1
  price: { basic: 35, standard: 65, premium: 120 },
  retainerPrice: 120,

  // Cơ cấu gói bán ra (giả định của mô hình)
  mix: {
    cons: { basic: 0.60, standard: 0.40, premium: 0.00 },
    base: { basic: 0.25, standard: 0.60, premium: 0.15 },
    aggr: { basic: 0.15, standard: 0.50, premium: 0.35 },
  },

  // Phễu bán hàng ở trạng thái ổn định (giả định; tỉ lệ lấy từ benchmark cold outreach 2025)
  funnel: {
    cons: { touches: 180, reply: 0.05, close: 0.20, proposals: 24, win: 0.03, referrals: 0 },
    base: { touches: 240, reply: 0.06, close: 0.25, proposals: 30, win: 0.04, referrals: 1 },
    aggr: { touches: 360, reply: 0.08, close: 0.30, proposals: 40, win: 0.05, referrals: 2 },
  },

  // Hệ số tăng tốc theo tháng (tháng 1 mới chạy 18% công suất bán)
  ramp: [0.18, 0.40, 0.65, 0.85, 1.0, 1.0],

  // Khách quay lại / retainer: bắt đầu từ tháng nào, mấy khách
  retainers: {
    cons: [{ from: 4, count: 1 }],
    base: [{ from: 2, count: 1 }],
    aggr: [{ from: 2, count: 1 }, { from: 3, count: 2 }],
  },

  // Chi phí kênh (dữ liệu công khai: Fiverr thu 20% người bán; Upwork 0-15%, mặc định 10%;
  // cổng thanh toán trực tiếp ~4%)
  fee: { fiverr: 0.20, upwork: 0.10, direct: 0.04 },
  channelMix: { fiverr: 0.35, upwork: 0.25, direct: 0.40 },

  // Connects Upwork: ~$0,15/connect, 10 connect/proposal (dữ liệu công khai)
  connects: { perProposal: 10, price: 0.15 },

  // Dự phòng thuế + phí nhận ngoại tệ (KHÔNG phải tính toán thuế; cần kế toán xác nhận)
  taxBuffer: 0.08,

  // Giờ công (giả định của mô hình)
  hours: {
    byTier: { basic: 2.0, standard: 4.0, premium: 7.0 },
    retainer: 3.0,
    perTouchMin: 2.5,   // 1 lượt tiếp cận cá nhân hoá
    perProposalMin: 15, // 1 proposal sàn
    admin: 5.0,         // hợp đồng, giao file, hỗ trợ, học tool
    setupOnce: 10.0,    // dựng template, mẫu, offer (chỉ tháng 1)
    efficiency: 0.06,   // mỗi tháng giảm 6% giờ/đơn nhờ template (tối đa 25%)
    efficiencyCap: 0.25,
  },

  // Năng lực thời gian (giả định theo kịch bản)
  hoursPerWeek: { cons: 8, base: 12, aggr: 16 },

  // Kịch bản
  scenarios: [
    { id: "cons", name: "Thận trọng", tag: "Tỉ lệ chốt thấp, không retainer" },
    { id: "base", name: "Cơ sở", tag: "Đúng kế hoạch 30 ngày" },
    { id: "aggr", name: "Tích cực", tag: "Nhiều đơn hơn, gói cao hơn" },
  ],
};

// ─────────────────────────────────────────────────────────────
// B. TÍNH
// ─────────────────────────────────────────────────────────────
const r2 = (n) => Math.round(n * 100) / 100;
const r1 = (n) => Math.round(n * 10) / 10;

export function feeBlend(a = A) {
  const f = a.fee, m = a.channelMix;
  return m.fiverr * f.fiverr + m.upwork * f.upwork + m.direct * f.direct;
}

export function aov(sid, a = A) {
  const m = a.mix[sid], p = a.price;
  return m.basic * p.basic + m.standard * p.standard + m.premium * p.premium;
}

function retainerCount(sid, month, a = A) {
  let n = 0;
  for (const r of a.retainers[sid]) if (month >= r.from) n = Math.max(n, r.count);
  return n;
}

function hoursForOrders(orders, sid, month, a = A) {
  const m = a.mix[sid], h = a.hours;
  const slowdown = Math.min(h.efficiencyCap, h.efficiency * (month - 1));
  const perOrder = (m.basic * h.byTier.basic + m.standard * h.byTier.standard + m.premium * h.byTier.premium);
  return perOrder * orders * (1 - slowdown);
}

export function compute(sid, a = A) {
  const funnel = a.funnel[sid];
  const price = aov(sid, a);
  const fee = feeBlend(a);
  const rows = [];
  let cumRev = 0, cumNet = 0, cumHours = 0;

  for (let i = 0; i < a.meta.months; i++) {
    const month = i + 1;
    const ramp = a.ramp[i];
    const touches = Math.round(funnel.touches * ramp);
    const proposals = Math.round(funnel.proposals * ramp);
    const refs = month >= 2 ? funnel.referrals : 0;

    const fromOutreach = touches * funnel.reply * funnel.close;
    const fromPlatform = proposals * funnel.win;
    const orders = r2(fromOutreach + fromPlatform + refs);

    const retainers = retainerCount(sid, month, a);
    const revOneOff = orders * price;
    const revRetainer = retainers * a.retainerPrice;
    const revenue = r2(revOneOff + revRetainer);

    const platformFee = r2(revenue * fee);
    const connects = r2(proposals * a.connects.perProposal * a.connects.price);
    const taxReserve = r2(revenue * a.taxBuffer);
    const cost = r2(platformFee + connects + taxReserve);
    const net = r2(revenue - cost);

    const hOrders = hoursForOrders(orders, sid, month, a);
    const hRetainer = retainers * a.hours.retainer;
    const hSell = (touches * a.hours.perTouchMin + proposals * a.hours.perProposalMin) / 60;
    const hAdmin = a.hours.admin + (month === 1 ? a.hours.setupOnce : 0);
    const hours = r1(hOrders + hRetainer + hSell + hAdmin);

    const capacity = r1(a.hoursPerWeek[sid] * 4.33);
    cumRev = r2(cumRev + revenue);
    cumNet = r2(cumNet + net);
    cumHours = r1(cumHours + hours);

    rows.push({
      month, touches, proposals, orders, retainers,
      revOneOff: r2(revOneOff), revRetainer: r2(revRetainer), revenue,
      platformFee, connects, taxReserve, cost, net,
      marginPct: revenue ? r1((net / revenue) * 100) : 0,
      hours, capacity, utilPct: capacity ? r1((hours / capacity) * 100) : 0,
      over: r1(Math.max(0, hours - capacity)),
      effHourly: hours ? r1(net / hours) : 0,
      cumRev, cumNet,
    });
  }

  const steady = rows[a.meta.months - 1];
  const hit = rows.find((r) => r.revenue >= a.meta.target);
  const breakevenRev = r2((a.funnel[sid].proposals * a.connects.perProposal * a.connects.price) / (1 - fee - a.taxBuffer));
  const minOrders = Math.ceil(a.meta.target / price);

  return {
    id: sid, aov: r2(price), feeBlendPct: r1(fee * 100),
    rows, steady, hitMonth: hit ? hit.month : null,
    breakevenRev, minOrders,
    hoursPerWeek: a.hoursPerWeek[sid],
    totalRev: steady.cumRev, totalNet: steady.cumNet,
    avgEffHourly: r1(steady.cumNet / cumHours),
  };
}

// Kịch bản "1 gói duy nhất": cần bao nhiêu đơn để đạt target
export function singleTier() {
  return Object.entries(A.price).map(([k, p]) => ({
    tier: k, price: p, orders: Math.ceil(A.meta.target / p),
  }));
}

// ─────────────────────────────────────────────────────────────
// C. KIỂM TRA TỰ THÂN (bất biến)
// ─────────────────────────────────────────────────────────────
export function invariants(a = A) {
  const out = [];
  for (const s of a.scenarios) {
    const c = compute(s.id, a);
    c.rows.forEach((r) => {
      if (r.revenue < 0) out.push(`${s.id} M${r.month}: doanh thu âm`);
      if (r.cost > r.revenue) out.push(`${s.id} M${r.month}: chi phí > doanh thu`);
      if (Math.abs(r.revenue - (r.revOneOff + r.revRetainer)) > 0.02) out.push(`${s.id} M${r.month}: doanh thu không khớp`);
      if (Math.abs(r.net - (r.revenue - r.cost)) > 0.02) out.push(`${s.id} M${r.month}: lợi nhuận không khớp`);
    });
    const m = a.mix[s.id];
    if (Math.abs(m.basic + m.standard + m.premium - 1) > 1e-9) out.push(`${s.id}: cơ cấu gói không cộng 100%`);
    const cm = a.channelMix;
    if (Math.abs(cm.fiverr + cm.upwork + cm.direct - 1) > 1e-9) out.push(`kênh không cộng 100%`);
  }
  return out;
}

// ─────────────────────────────────────────────────────────────
// D. XUẤT
// ─────────────────────────────────────────────────────────────
if (process.argv[1] && process.argv[1].endsWith("model.mjs")) {
  const bad = invariants();
  const result = {
    meta: A.meta,
    inputs: {
      price: A.price, retainerPrice: A.retainerPrice, mix: A.mix, funnel: A.funnel,
      ramp: A.ramp, retainers: A.retainers, fee: A.fee, channelMix: A.channelMix,
      connects: A.connects, taxBuffer: A.taxBuffer, hours: A.hours,
      hoursPerWeek: A.hoursPerWeek, feeBlendPct: r1(feeBlend() * 100),
    },
    scenarios: A.scenarios.map((s) => ({
      ...compute(s.id),
      name: s.name, tag: s.tag,
    })),
    singleTier: singleTier(),
    invariants: bad,
  };
  fs.mkdirSync(path.join(HERE, "out"), { recursive: true });
  fs.writeFileSync(path.join(HERE, "out/model.json"), JSON.stringify(result, null, 2));
  console.log(`model.json: ${bad.length === 0 ? "OK" : "LỖI " + bad.join("; ")}`);
  for (const s of result.scenarios) {
    console.log(
      `  ${s.name.padEnd(11)} AOV $${s.aov.toFixed(2).padStart(6)}  ` +
      `M6 doanh thu $${s.steady.revenue.toFixed(0).padStart(4)}  ` +
      `lãi $${s.steady.net.toFixed(0).padStart(4)}  ` +
      `giờ/tháng ${s.steady.hours.toFixed(0).padStart(3)}/${s.steady.capacity.toFixed(0)}  ` +
      `$${s.steady.effHourly.toFixed(1)}/h  mốc 500: ${s.hitMonth ? "M" + s.hitMonth : "không đạt"}`
    );
  }
  process.exit(bad.length ? 1 : 0);
}
