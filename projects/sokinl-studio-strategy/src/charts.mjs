/**
 * charts.mjs - sinh SVG cho báo cáo. Không phụ thuộc thư viện ngoài.
 * Mọi hàm nhận dữ liệu đã tính, trả về chuỗi SVG (đặt được trong HTML tĩnh).
 * Cỡ chữ đặt cho khổ A4 in (trang 180mm): đừng nhỏ hơn 11px trong viewBox 1120.
 */

const C = {
  ink: "#17181A",
  soft: "#6E7076",
  hair: "#DFDBD3",
  paper: "#FBFAF7",
  rust: "#9B3B24",
  blue: "#2F5D74",
  sand: "#C9B79C",
  green: "#4A6B4F",
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const n = (v) => (Math.round(v * 100) / 100).toString();

/** Thang tuyến tính → hàm map */
function scale(d0, d1, r0, r1) {
  const k = (r1 - r0) / (d1 - d0 || 1);
  return (v) => r0 + (v - d0) * k;
}

/* ── 1. Khoảng giá thị trường ──────────────────────────────── */
export function marketRange(rows) {
  const W = 1120, L = 210, R = 210, T = 46, rowH = 74;
  const H = T + rows.length * rowH + 58;
  const x = scale(0, 40, L, W - R);
  const ticks = [0, 10, 20, 30, 40];

  const grid = ticks
    .map((t) => `<line x1="${n(x(t))}" y1="${T - 10}" x2="${n(x(t))}" y2="${T + rows.length * rowH - 22}" stroke="${C.hair}" stroke-width="1" stroke-dasharray="2 4"/>
      <text x="${n(x(t))}" y="${T + rows.length * rowH - 2}" text-anchor="middle" class="ax">$${t}/h</text>`)
    .join("");

  const body = rows
    .map((r, i) => {
      const y = T + i * rowH;
      const cy = y + 26;
      return `
      <g>
        <text x="0" y="${cy - 4}" class="lbl">${esc(r.label)}</text>
        <text x="0" y="${cy + 16}" class="sub">${esc(r.sub)}</text>
        <line x1="${n(x(r.p10))}" y1="${cy}" x2="${n(x(r.p90))}" y2="${cy}" stroke="${r.color}" stroke-width="9" stroke-opacity="0.16" stroke-linecap="round"/>
        <line x1="${n(x(r.p10))}" y1="${cy}" x2="${n(x(r.median))}" y2="${cy}" stroke="${r.color}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="${n(x(r.median))}" cy="${cy}" r="7" fill="${r.color}"/>
        <text x="${n(x(r.median))}" y="${cy - 17}" text-anchor="middle" class="val" fill="${r.color}">$${r.median}</text>
        <text x="${W - R + 30}" y="${cy - 4}" class="val" fill="${C.ink}">$${r.fixedMedian}</text>
        <text x="${W - R + 30}" y="${cy + 16}" class="sub">dự án cố định</text>
      </g>`;
    })
    .join("");

  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Khoảng giá theo giờ của ba nhóm dịch vụ">
    <text x="${W - R + 30}" y="${T - 26}" class="ax">GIÁ DỰ ÁN</text>
    ${grid}
    ${body}
    <text x="0" y="${H - 10}" class="ax">Nguồn: UpAlerts, tin tuyển Upwork 30 ngày, cập nhật 29/11/2026 · P10-P90 · chấm = trung vị</text>
  </svg>`;
}

/* ── 2. Ba kịch bản doanh thu theo tháng ───────────────────── */
export function revenueLines(scenarios, target) {
  const W = 1120, H = 440, L = 84, R = 210, T = 34, B = 62;
  const months = scenarios[0].rows.map((r) => r.month);
  const maxV = Math.max(...scenarios.flatMap((s) => s.rows.map((r) => r.revenue)), target * 1.2);
  const step = maxV > 1200 ? 500 : maxV > 600 ? 250 : 100;
  const top = Math.ceil(maxV / step) * step;
  const x = scale(1, months.length, L, W - R);
  const y = scale(0, top, H - B, T);
  const ty = y(target);
  const yt = [];
  for (let v = 0; v <= top; v += step) yt.push(v);

  const grid = yt
    .map((v) => `<line x1="${L}" y1="${n(y(v))}" x2="${W - R}" y2="${n(y(v))}" stroke="${C.hair}" stroke-width="1"/>
      <text x="${L - 14}" y="${n(y(v) + 5)}" text-anchor="end" class="ax2">${v >= 1000 ? "$" + n(v / 1000) + "k" : "$" + v}</text>`)
    .join("");

  const xlab = months
    .map((m) => `<text x="${n(x(m))}" y="${H - B + 26}" text-anchor="middle" class="ax">T${m}</text>`)
    .join("");

  const colors = { cons: C.sand, base: C.rust, aggr: C.blue };
  const paths = scenarios
    .map((s) => {
      const pts = s.rows.map((r) => `${n(x(r.month))},${n(y(r.revenue))}`).join(" ");
      const last = s.rows[s.rows.length - 1];
      return `
      <polyline points="${pts}" fill="none" stroke="${colors[s.id]}" stroke-width="${s.id === "base" ? 3.4 : 2.2}" stroke-linejoin="round"/>
      ${s.rows.map((r) => `<circle cx="${n(x(r.month))}" cy="${n(y(r.revenue))}" r="3.8" fill="${C.paper}" stroke="${colors[s.id]}" stroke-width="1.8"/>`).join("")}
      <text x="${n(x(last.month) + 16)}" y="${n(y(last.revenue) + 2)}" class="val" fill="${colors[s.id]}">${s.name}</text>
      <text x="${n(x(last.month) + 16)}" y="${n(y(last.revenue) + 18)}" class="val2" fill="${colors[s.id]}">$${Math.round(last.revenue)}/tháng</text>`;
    })
    .join("");

  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Doanh thu ba kịch bản theo tháng">
    ${grid}
    <line x1="${L}" y1="${n(ty)}" x2="${W - R}" y2="${n(ty)}" stroke="${C.ink}" stroke-width="1.4" stroke-dasharray="7 5"/>
    <text x="${W - R - 6}" y="${n(ty - 10)}" text-anchor="end" class="ax" style="fill:#17181A">mốc $${target} doanh thu</text>
    ${paths}
    ${xlab}
    <text x="${L}" y="${H - 12}" class="ax">Doanh thu gộp, chưa trừ phí kênh · nguồn: out/model.json</text>
  </svg>`;
}

/* ── 3. Thác nước: doanh thu gộp → lãi ròng ────────────────── */
export function waterfall({ gross, channelFee, tax, net, labels }) {
  const W = 1120, H = 340, T = 30, B = 96;
  const y = scale(0, gross * 1.12, H - B, T);
  const bars = [
    { x0: 90, w: 170, from: 0, to: gross, color: C.ink, label: labels.gross, val: gross, sign: 1 },
    { x0: 330, w: 130, from: gross - channelFee, to: gross, color: C.rust, label: labels.fee, val: -channelFee, sign: -1, at: gross },
    { x0: 520, w: 130, from: gross - channelFee - tax, to: gross - channelFee, color: C.rust, label: labels.tax, val: -tax, sign: -1, at: gross - channelFee },
    { x0: 710, w: 170, from: 0, to: net, color: C.green, label: labels.net, val: net, sign: 1 },
  ];
  const body = bars
    .map((b) => {
      const yTop = y(Math.max(b.from, b.to));
      const yBot = y(Math.min(b.from, b.to));
      return `
      <rect x="${b.x0}" y="${n(yTop)}" width="${b.w}" height="${n(Math.max(2, yBot - yTop))}" fill="${b.color}" opacity="${b.sign < 0 ? 0.24 : 1}"/>
      <text x="${b.x0 + b.w / 2}" y="${n(yTop - 12)}" text-anchor="middle" class="val" fill="${b.sign < 0 ? C.rust : b.color}">${b.val > 0 ? "$" + Math.round(b.val) : "−$" + Math.round(-b.val)}</text>
      <text x="${b.x0 + b.w / 2}" y="${H - B + 30}" text-anchor="middle" class="lbl-sm">${esc(b.label)}</text>`;
    })
    .join("");
  const connectors = [
    { x1: 260, x2: 330, yy: y(gross) },
    { x1: 460, x2: 520, yy: y(gross - channelFee) },
    { x1: 650, x2: 710, yy: y(net) },
  ]
    .map((c) => `<line x1="${c.x1}" y1="${n(c.yy)}" x2="${c.x2}" y2="${n(c.yy)}" stroke="${C.soft}" stroke-width="1" stroke-dasharray="4 4"/>`)
    .join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Từ doanh thu gộp đến lãi ròng">
    ${body}${connectors}
    <text x="90" y="${H - 30}" class="ax">Tháng 6, kịch bản cơ sở · phí sàn gồm Fiverr 20%, Upwork 10%, direct 4% theo tỉ lệ kênh</text>
  </svg>`;
}

/* ── 4. Giờ vận hành so với năng lực ───────────────────────── */
export function loadBars(rows) {
  const W = 1120, L = 150, R = 150, T = 26, rowH = 78;
  const H = T + rows.length * rowH + 46;
  const maxV = Math.max(...rows.map((r) => Math.max(r.hours, r.capacity))) * 1.18;
  const x = scale(0, maxV, L, W - R);

  const body = rows
    .map((r, i) => {
      const y = T + i * rowH;
      const over = r.hours > r.capacity;
      const col = over ? C.rust : C.green;
      const capX = x(r.capacity);
      return `
      <g>
        <text x="0" y="${y + 26}" class="lbl">${esc(r.label)}</text>
        <text x="0" y="${y + 46}" class="sub">năng lực ${n(r.capacity)}h</text>
        <rect x="${L}" y="${y + 6}" width="${n(capX - L)}" height="30" fill="${C.hair}" opacity="0.55"/>
        <rect x="${L}" y="${y + 6}" width="${n(x(r.hours) - L)}" height="30" fill="${col}" opacity="0.88"/>
        <line x1="${n(capX)}" y1="${y + 2}" x2="${n(capX)}" y2="${y + 40}" stroke="${C.ink}" stroke-width="1.4"/>
        <text x="${n(x(r.hours) + 12)}" y="${y + 28}" class="val" fill="${col}">${n(r.hours)}h</text>
        <text x="${L}" y="${y + 58}" class="sub">${over ? `vượt ${n(r.hours - r.capacity)}h → phải tăng giá hoặc bỏ bớt` : `còn ${n(r.capacity - r.hours)}h dự phòng`}</text>
      </g>`;
    })
    .join("");

  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Giờ vận hành so với năng lực">
    ${body}
    <text x="0" y="${H - 8}" class="ax">Tháng 6 · giờ gồm bán hàng, giao hàng, hành chính · vạch đứng = năng lực</text>
  </svg>`;
}

/* ── 5. Sparkline cho dashboard KPI ────────────────────────── */
export function spark(values, color = C.ink, w = 150, h = 40) {
  const min = Math.min(...values), max = Math.max(...values);
  const x = scale(0, values.length - 1, 4, w - 4);
  const y = scale(min, max, h - 5, 5);
  const pts = values.map((v, i) => `${n(x(i))},${n(y(v))}`).join(" ");
  return `<svg viewBox="0 0 ${w} ${h}" class="spark" aria-hidden="true">
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="${n(x(values.length - 1))}" cy="${n(y(values[values.length - 1]))}" r="3" fill="${color}"/>
  </svg>`;
}

export const COLORS = C;
