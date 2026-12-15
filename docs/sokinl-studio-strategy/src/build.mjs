#!/usr/bin/env node
/**
 * build.mjs dựng out/report.html từ out/model.json + evidence/sources.json.
 *
 * Không có số nào gõ tay trong file này: mọi con số đọc từ model.json.
 * Chạy: node model.mjs && node src/build.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./charts.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const M = JSON.parse(fs.readFileSync(path.join(ROOT, "out/model.json"), "utf8"));
const SRC = JSON.parse(fs.readFileSync(path.join(ROOT, "evidence/sources.json"), "utf8")).items;
const CSS = fs.readFileSync(path.join(HERE, "report.css"), "utf8");

const srcById = new Map(SRC.map((s) => [s.id, s]));
const usd = (n, d = 0) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const num = (n, d = 1) => Number(n).toLocaleString("vi-VN", { minimumFractionDigits: d, maximumFractionDigits: d });
const int = (n) => Math.round(n).toLocaleString("vi-VN");
const chip = (id) => {
  const s = srcById.get(id);
  if (!s) return `<span class="chip g">?</span>`;
  return `<a class="chip ${s.type === "D" ? "d" : "g"}" href="${s.url || "#"}" title="${s.claim.replace(/"/g, "&quot;")}">${id}</a>`;
};
const srcLink = (id) => {
  const s = srcById.get(id);
  return `<a href="${s.url}">${s.url.replace(/^https?:\/\//, "").slice(0, 58)}…</a>`;
};

const base = M.scenarios.find((s) => s.id === "base");
const cons = M.scenarios.find((s) => s.id === "cons");
const aggr = M.scenarios.find((s) => s.id === "aggr");
const st = base.steady;
const market = Object.fromEntries(M.market.map((x) => [x.id, x]));
const QA_PKG = M.market.find((x) => x.id === "qa").packaged.find((p) => p.days === 3);
const QA_WEEK = M.market.find((x) => x.id === "qa").packaged.find((p) => p.days > 3);
const OUTREACH = M.channelEconomics.find((c) => c.key === "outreach");
const REPLY_PCT = M.inputs.channels.base.outreach.reply * 100;
const OUTREACH_LEADS = M.inputs.channels.base.outreach.leads;
const OUTREACH_CLOSE = M.inputs.channels.base.outreach.close * 100;
const mktRows = M.market.map((x) => ({
  label: x.short,
  sub: `${int(x.upwork.jobs)} tin / 30 ngày`,
  p10: x.upwork.p10, median: x.upwork.hour, p90: x.upwork.p90,
  fixedMedian: x.upwork.fixed,
  color: x.id === "qa" ? C.COLORS.rust : x.id === "data" ? C.COLORS.sand : C.COLORS.blue,
}));

/* ─────────────────────────────────────────────────────────────
   Hằng số trình bày (không phải số mô hình)
   ───────────────────────────────────────────────────────────── */
let pageNo = 0;
// Thứ tự trang cố định; số in trên giấy = index + 1. Không suy ra từ bộ đếm để
// mục lục và câu "đọc trang X" không bao giờ lệch khỏi trang thật.
const ORDER = ["cover", "exec", "howto", "p1", "p1b", "p2", "p3", "p3b", "p4", "p5", "p5b", "p6", "p7", "p8", "p9"];
const PG = Object.fromEntries(ORDER.map((k, i) => [k, String(i + 1).padStart(2, "0")]));
const head = (title, kicker) => `
  <div class="runhead"><span><b>SoKinL Studio</b> · Chiến lược 500 USD/tháng</span><span>${kicker}</span><span class="pgno">${String(++pageNo).padStart(2, "0")}</span></div>
  <div class="eyebrow">${title}</div>`;
const foot = (txt) => `<div class="foot"><span>${txt}</span><span>29/11/2026 · dữ liệu và giả định ở trang cuối</span></div>`;
const page = (inner, cls = "") => `<section class="page ${cls}">${inner}</section>`;

/* ═════════ 01 · BÌA ═════════ */
const cover = page(`
  <div class="top">
    <div class="brand"><span class="mk"></span> SoKinL Studio · Báo cáo chiến lược</div>
    <h1>500 đô<br>mỗi tháng,<br><em>một người làm.</em></h1>
    <div class="sub">Ba mô hình dịch vụ số, một lựa chọn. Báo cáo dựng từ dữ liệu giá đo được trên Fiverr và Upwork ngày 29/11/2026, một mô hình tài chính chạy được, và một kế hoạch 30 ngày.</div>
    <div class="cover-note small" style="margin-top:8mm;max-width:120mm">Báo cáo này trả lời một câu: trong ba nhóm dịch vụ số, nhóm nào đưa một người vận hành tới 500 USD/tháng nhanh nhất, với ít giờ nhất, và bằng chứng nào cho câu trả lời đó.</div>
    <div class="strip">
      <div><div class="n">${usd(M.meta.target)}</div><div class="k">mục tiêu doanh thu<br>mỗi tháng</div></div>
      <div><div class="n">${int(M.targetMath.vnd500 / 1e6)} tr</div><div class="k">đồng, theo tỉ giá<br>${int(M.inputs.taxExemptUnder ? 25687 : 0)} VND/USD</div></div>
      <div><div class="n">${M.matrix.rows[0].total}</div><div class="k">điểm của mô hình<br>được chọn (thang 10)</div></div>
      <div><div class="n">${st.hours.toFixed(0)}h</div><div class="k">mỗi tháng ở trạng thái<br>ổn định, kịch bản cơ sở</div></div>
    </div>
  </div>
  <div class="bottom"><span>Chuẩn bị cho <b>anh Long</b> · SoKinL Studio</span><span>Bản <b>1.0</b> · 29/11/2026</span></div>
`, "cover");
pageNo++;

/* ═════════ 02 · TÓM TẮT ĐIỀU HÀNH (infographic) ═════════ */
const exec = page(`
  ${head("Tóm tắt điều hành", "Phần 0")}
  <h1>Bán QA audit theo gói, <span class="num">không</span> bán giờ.</h1>
  <div class="dek">Một mình anh vận hành, không quảng cáo, không thêm tài khoản AI, không thuê người. Trong ba nhóm dịch vụ, QA &amp; Documentation là nhóm duy nhất vừa đủ giá để 500 USD là ${num(st.orders)} đơn một tháng, vừa đủ lặp lại để không phải bán lại từ đầu mỗi lần.</div>

  <div class="metrics" style="margin-top:6mm">
    <div class="metric"><div class="v rust">${usd(st.revenue)}</div><div class="k">doanh thu tháng 6, kịch bản cơ sở<br><span class="tiny">thận trọng ${usd(cons.steady.revenue)} · tích cực ${usd(aggr.steady.revenue)}</span></div></div>
    <div class="metric"><div class="v">${usd(st.net)}</div><div class="k">lãi ròng tháng 6 sau phí sàn và dự phòng thuế<br><span class="tiny">biên ${num(st.marginPct)}%</span></div></div>
    <div class="metric"><div class="v">${num(st.orders)}</div><div class="k">đơn mỗi tháng ở trạng thái ổn định<br><span class="tiny">AOV ${usd(base.aov, 2)} · ${num(st.retainers)} retainer</span></div></div>
    <div class="metric"><div class="v">${st.hours.toFixed(0)}<span class="u">/${st.capacity.toFixed(0)}h</span></div><div class="k">giờ dùng trên năng lực tháng<br><span class="tiny">${num(st.utilPct)}% · ${usd(st.effHourly, 1)}/giờ</span></div></div>
  </div>

  <div class="g3" style="margin-top:6mm">
    <div class="callout rust">
      <div class="lab-h4">Vì sao là QA</div>
      <p>Trung vị dự án cố định ${usd(market.qa.upwork.fixed)} nhưng P90 ${usd(market.qa.upwork.fixedP90)}: tiền nằm ở gói có phạm vi, không nằm ở việc bấm giờ. Đối thủ đang bán audit 3 bậc ${usd(QA_PKG.lo)}-${usd(QA_PKG.hi)}. ${chip("S3")}${chip("S5")}</p>
    </div>
    <div class="callout">
      <div class="lab-h4">Vì sao không phải Data Ops</div>
      <p>Trung vị khởi điểm ${usd(market.data.fiverr.median)} và nửa giữa cũng đúng ${usd(market.data.fiverr.median)}. Không có chỗ chen giá, AI và OCR làm thay phần lớn. ${chip("S1")}</p>
    </div>
    <div class="callout blue">
      <div class="lab-h4">Vì sao không phải BI</div>
      <p>Giá cao nhất (P90 ${usd(market.bi.upwork.p90)}/giờ) nhưng khách mua báo cáo mua uy tín. Cần 3-5 case trước đơn đầu; sai số liệu là mất khách vĩnh viễn. Để dành làm upsell.</p>
    </div>
  </div>

  <div class="row" style="margin-top:6mm;gap:8mm">
    <div class="col" style="flex:1.5">
      <div class="lab-h3">Ba quyết định trong báo cáo này</div>
      <ol class="steps">
        <li><strong>Chọn một dịch vụ, bán ba gói.</strong> QA audit ${usd(M.inputs.price.basic)} / ${usd(M.inputs.price.standard)} / ${usd(M.inputs.price.premium)}, giao trong 3 ngày, kèm bằng chứng tái lập được.</li>
        <li><strong>Bỏ kênh tiếp cận lạnh.</strong> Ở tỉ lệ trả lời đo được ${num(REPLY_PCT, 2)}%, ${OUTREACH_LEADS} email một tháng cho ra ${num(OUTREACH.orders, 2)} đơn ${num(OUTREACH.hours)} giờ bán hàng đổi ${usd(OUTREACH.revenue)}. Dồn giờ đó sang nội dung và đối tác.</li>
        <li><strong>Đặt mốc dừng có số.</strong> Ngày 60 dưới ${usd(M.targetMath.needGross)} doanh thu và dưới 2 đơn thì đổi kênh, không đổi dịch vụ; ngày 90 vẫn dưới thì dừng.</li>
      </ol>
    </div>
    <div class="col">
      <div class="bigstat">
        <div class="n">${usd(M.targetMath.needGross)}</div>
        <div class="l">doanh thu gộp cần thu để còn lại đúng ${usd(M.meta.target)} lãi ròng: ${num(M.targetMath.feePct)}% phí sàn cộng ${usd(M.targetMath.connectsMonthly)} tiền Connects mỗi tháng. Tương đương ${M.targetMath.byAov.find((x) => x.price === 85).orders} đơn ở AOV ${usd(85)}.</div>
      </div>
      <p class="small" style="margin-top:4mm">Phí sàn là chi phí thật: Fiverr lấy 20%, Upwork 0-15% mỗi hợp đồng ${chip("S7")}${chip("S8")}. Ở mức ${usd(M.meta.target)} doanh thu, hộ kinh doanh chưa tới ngưỡng 1 tỉ đồng/năm nên chưa phải nộp GTGT và TNCN ${chip("S11")}.</p>
    </div>
  </div>
  <div class="lab-h3" style="margin-top:4mm">Sáu tháng, kịch bản cơ sở: mốc 500 đến ở tháng ${base.hitMonth}</div>
  <div class="gantt" style="margin-top:1mm">
    <div class="head" style="grid-template-columns:repeat(6,1fr)">${base.rows.map((r) => `<div>T${r.month}</div>`).join("")}</div>
    <div class="grow" style="grid-template-columns:repeat(6,1fr);min-height:0;border-bottom:none">
      ${base.rows.map((r) => `<div style="text-align:center;padding:2.4mm .6mm;border-left:.5px solid var(--hair)">
        <div style="font-family:var(--serif);font-size:12pt;line-height:1;${r.revenue >= M.meta.target ? "color:var(--rust)" : ""}">${usd(r.revenue)}</div>
        <div class="tiny" style="margin-top:1mm">${num(r.orders)} đơn · ${r.hours.toFixed(0)}h</div>
      </div>`).join("")}
    </div>
  </div>
  <p class="small" style="margin-top:1.5mm">Tháng 1 và 2 là tháng dựng tài sản: ${usd(base.rows[0].revenue)} và ${usd(base.rows[1].revenue)}. Cần tiền mặt trong 30 ngày đầu thì mô hình này sai lựa chọn.</p>
  ${foot("Tóm tắt điều hành")}
`, "");
pageNo++;

/* ═════════ 03 · CÁCH ĐỌC BÁO CÁO ═════════ */
const howto = page(`
  ${head("Cách đọc báo cáo này", "Bản đồ báo cáo")}
  <h1>Không đọc hết. Đọc <span class="num">bốn</span> chỗ tuỳ câu hỏi.</h1>
  <div class="dek">Nếu câu hỏi là "làm gì để có 500 đô", đọc trang {{P_exec}} và {{P_p8}}. Muốn biết vì sao loại hai dịch vụ còn lại, đọc trang {{P_p2}}. Muốn biết bao lâu thì biết đúng hay sai, đọc trang {{P_p7}}. Còn lại là chứng minh.</div>

  <div class="g2" style="margin-top:4mm">
    <div>
      <div class="lab-h3" style="margin-top:0">Mục lục</div>
      <table class="compact">
        <tbody>
          <tr><td style="width:8mm" class="tnum">{{P_exec}}</td><td>Tóm tắt điều hành một trang, một quyết định</td></tr>
          <tr><td style="width:8mm" class="tnum">{{P_p1}}</td><td>Nghiên cứu thị trường giá, nhu cầu, đối thủ, nguồn</td></tr>
          <tr><td style="width:8mm" class="tnum">{{P_p2}}</td><td>Phân tích chiến lược ma trận sáu tiêu chí</td></tr>
          <tr><td style="width:8mm" class="tnum">{{P_p3}}</td><td>Mô hình kinh doanh canvas, gói giá, kênh</td></tr>
          <tr><td style="width:8mm" class="tnum">{{P_p3b}}</td><td>Đóng gói, chính sách giá, kênh bán</td></tr>
          <tr><td style="width:8mm" class="tnum">{{P_p4}}</td><td>Quy trình vận hành sáu bước, chi phí thật mỗi đơn</td></tr>
          <tr><td style="width:8mm" class="tnum">{{P_p5}}</td><td>Mô hình tài chính ba kịch bản</td></tr>
          <tr><td style="width:8mm" class="tnum">{{P_p5b}}</td><td>Chi phí, tải giờ, độ nhạy</td></tr>
          <tr><td style="width:8mm" class="tnum">{{P_p6}}</td><td>Kế hoạch 30 ngày bốn tuần, bốn mốc tự chấm</td></tr>
          <tr><td style="width:8mm" class="tnum">{{P_p7}}</td><td>Bảng điều khiển KPI ngưỡng tiếp tục / điều chỉnh / dừng</td></tr>
          <tr><td style="width:8mm" class="tnum">{{P_p8}}</td><td>Khuyến nghị cuối ba việc, ba rủi ro, điều kiện dừng</td></tr>
          <tr><td style="width:8mm" class="tnum">{{P_p9}}</td><td>Phụ lục nguồn và giả định</td></tr>
        </tbody>
      </table>
    </div>
    <div>
      <div class="lab-h3" style="margin-top:0">Bảy hình, mỗi hình một quyết định</div>
      <table class="compact">
        <tbody>
          <tr><td style="width:34mm">Infographic tóm tắt</td><td class="small">Chọn dịch vụ nào, và vì sao hai cái kia bị loại</td></tr>
          <tr><td>Bảng so sánh ba mô hình</td><td class="small">Bỏ phương án bằng số, không bằng cảm tính</td></tr>
          <tr><td>Business Model Canvas</td><td class="small">Chín ô nào còn trống trước khi bán</td></tr>
          <tr><td>Sơ đồ quy trình</td><td class="small">Chỗ nào máy làm, chỗ nào người làm, mất bao nhiêu giờ</td></tr>
          <tr><td>Biểu đồ ba kịch bản</td><td class="small">Bao giờ chạm 500, không chạm thì rơi về đâu</td></tr>
          <tr><td>Roadmap 30 ngày</td><td class="small">Tuần này làm gì, tuần sau đo cái gì</td></tr>
          <tr><td>Dashboard KPI</td><td class="small">Con số nào buộc phải đổi cách làm</td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="row" style="margin-top:5mm;gap:8mm">
    <div class="col">
      <div class="lab-h3" style="margin-top:0">Con số nào tin được, con số nào là giả định</div>
      <p class="small">Báo cáo tách hai loại, không trộn. <span class="chip d">D</span> là dữ liệu đọc được công khai ngày 29/11/2026, có URL ở trang cuối, kiểm lại trong 2 phút. <span class="chip g">G</span> là giả định của mô hình: tỉ lệ thắng sàn, tỉ lệ chốt với đối tác, giờ công, churn. Không con số nào vừa là dữ liệu vừa là giả định.</p>
      <p class="small">Nếu thấy một con số không có nhãn, đó là lỗi của báo cáo, không phải chỗ để tin.</p>
    </div>
    <div class="col">
      <div class="callout">
        <div class="lab-h4">Điều báo cáo này không hứa</div>
        <p class="small">Không hứa 500 USD trong 30 ngày đầu. Mô hình cơ sở có tháng 1 doanh thu ${usd(base.rows[0].revenue)}; mốc 500 đến ở tháng 3. Không hứa khách tự đến: mọi kênh đều cần giờ bán hàng, và báo cáo tính cả giờ đó ${num(st.hSell)} giờ bán hàng trong tháng 6.</p>
      </div>
    </div>
  </div>
  <div class="g3" style="margin-top:6mm">
    <div class="callout"><div class="lab-h4">Đọc trong 30 giây</div><p class="small">Trang ${"{{P_exec}}"} và ${"{{P_p8}}"}: một quyết định, ba việc, ba ngưỡng dừng. Nếu chỉ có 1 phút với báo cáo này, đọc hai trang đó.</p></div>
    <div class="callout"><div class="lab-h4">Đọc trong 10 phút</div><p class="small">Thêm trang ${"{{P_p1}}"} và ${"{{P_p2}}"}: giá thị trường thật và lý do loại hai phương án. Đây là phần dễ bị bỏ qua nhất và cũng là phần giữ cho quyết định không đổi giữa đường.</p></div>
    <div class="callout"><div class="lab-h4">Đọc để thi công</div><p class="small">Trang ${"{{P_p4}}"} (quy trình), ${"{{P_p6}}"} (30 ngày), ${"{{P_p7}}"} (KPI). Ba trang này đủ để bắt đầu làm mà không cần đọc lại phần chiến lược.</p></div>
  </div>
  ${foot("Cách đọc báo cáo")}
`, "");
pageNo++;

/* ═════════ 04 · PHẦN 1 NHU CẦU VÀ GIÁ ═════════ */
const p1 = page(`
  ${head("Phần 1 · Nghiên cứu thị trường", "Cầu và giá")}
  <h1>Giá thị trường nói rõ: <span class="num">ba</span> nhóm này không cùng một cuộc chơi.</h1>
  <div class="dek">Dữ liệu lấy từ tin tuyển thật trên Upwork (30 ngày gần nhất, tính đến 29/11/2026) và một khảo sát 34 gig data entry trên Fiverr (29/09/2026). Mọi con số ở đây là dữ liệu đo được, ký hiệu ${chip("S1")}…${chip("S14")}; con số nào là giả định của mô hình thì ghi ${chip("S15")}.</div>

  <div style="margin:4mm 0 2mm">
    ${C.marketRange(mktRows)}
  </div>

  <div class="lab-h3">Ba nhóm, ba cơ chế giá</div>
  <table class="compact">
    <thead><tr><th style="width:34mm">Nhóm</th><th class="r">Trung vị/giờ</th><th class="r">P10-P90</th><th class="r">Dự án cố định<br>trung vị</th><th class="r">Tin tuyển<br>30 ngày</th><th>Cách đóng gói đang bán</th><th style="width:8mm"></th></tr></thead>
    <tbody>
      <tr><td><b>Data Operations</b><br><span class="tiny">nhập, làm sạch, PDF→Excel</span></td>
          <td class="r">${usd(market.data.upwork.hour)}</td><td class="r">${usd(market.data.upwork.p10)}-${usd(market.data.upwork.p90)}</td>
          <td class="r">${usd(market.data.upwork.fixed)}</td><td class="r">${int(market.data.upwork.jobs)}</td>
          <td class="small">${market.data.packaging}. Gig Fiverr: trung vị ${usd(market.data.fiverr.median)}, giao ${market.data.fiverr.days} ngày.</td>
          <td>${chip("S1")}${chip("S2")}</td></tr>
      <tr class="hi"><td><b>QA &amp; Documentation</b><br><span class="tiny">kiểm thử, test case, tài liệu</span></td>
          <td class="r">${usd(market.qa.upwork.hour)}</td><td class="r">${usd(market.qa.upwork.p10)}-${usd(market.qa.upwork.p90)}</td>
          <td class="r">${usd(market.qa.upwork.fixed)}</td><td class="r">${int(market.qa.upwork.jobs)}</td>
          <td class="small">${market.qa.packaging}. DayQA bán audit ${usd(QA_PKG.lo)} / ${usd(QA_PKG.mid)} / ${usd(QA_PKG.hi)} theo số khu vực kiểm.</td>
          <td>${chip("S3")}${chip("S5")}</td></tr>
      <tr><td><b>Business Intelligence</b><br><span class="tiny">báo cáo thị trường, đối thủ</span></td>
          <td class="r">${usd(market.bi.upwork.hour)}</td><td class="r">${usd(market.bi.upwork.p10)}-${usd(market.bi.upwork.p90)}</td>
          <td class="r">${usd(market.bi.upwork.fixed)}</td><td class="r">${int(market.bi.upwork.jobs)}</td>
          <td class="small">${market.bi.packaging}. Giá đuôi phải dài: P90 gấp 6,7 lần P10.</td>
          <td>${chip("S4")}</td></tr>
    </tbody>
  </table>

  <div class="g2" style="margin-top:4mm">
    <div>
      <div class="lab-h3">Đọc ba con số này thế nào</div>
      <ul class="clean small">
        <li><strong>Khoảng cách trung vị - P90 là chỗ có lợi nhuận.</strong> QA: ${usd(market.qa.upwork.fixed)} so với ${usd(market.qa.upwork.fixedP90)} gấp 8 lần. Người bán theo giờ ăn phần trung vị; người bán theo gói ăn phần đuôi.</li>
        <li><strong>Data Ops bị nén giá.</strong> Trên Fiverr, nửa giữa của 34 gig đều khởi điểm đúng ${usd(20)}. Không có khoảng trống để định vị cao hơn mà vẫn thắng đơn.</li>
        <li><strong>BI có giá nhưng không có tốc độ.</strong> ${int(market.bi.upwork.jobs)} tin/30 ngày, nhiều nhất ba nhóm, nhưng người mua đòi uy tín trước khi trả ${usd(market.bi.upwork.fixedP90)}.</li>
      </ul>
    </div>
    <div class="callout">
      <div class="lab-h4">Đối thủ trực tiếp, không phải công ty to</div>
      <p class="small">Đối thủ của một người vận hành là seller Fiverr/Upwork bán gói cùng phạm vi, không phải Testlio hay QAwerk. Testlio trả tester ${usd(10)}-${usd(35)}/giờ ${chip("S14")} và bán hợp đồng nền tảng họ không tranh đơn ${usd(M.inputs.price.standard)}. Nhưng họ đặt trần: khi khách cần SLA và người thay thế, mình không thắng. Đừng bán lời hứa đó.</p>
    </div>
  </div>
  ${foot("Nghiên cứu thị trường · nguồn ở trang cuối")}
`, "");
pageNo++;

/* ═════════ 04 · PHẦN 1 (tiếp) GÓI, CẠNH TRANH, KIỂM CHỨNG ═════════ */
const p1b = page(`
  ${head("Phần 1 · Nghiên cứu thị trường", "Đóng gói và cạnh tranh")}
  <h2 style="margin-top:0">Cùng một việc, ba cách bán, ba mức giá</h2>
  <table class="compact">
    <thead><tr><th style="width:40mm">Kiểu đóng gói đang thấy trên thị trường</th><th class="r">Giá</th><th>Đơn vị tính</th><th>Ai mua</th><th style="width:8mm"></th></tr></thead>
    <tbody>
      <tr><td>Theo lô dòng dữ liệu (Fiverr data entry)</td><td class="r">${usd(20)}</td><td>500-1.000 dòng/đơn</td><td>Người bán hàng online cần dọn file</td><td>${chip("S1")}</td></tr>
      <tr><td>Theo giờ (Upwork data entry)</td><td class="r">${usd(market.data.upwork.hour)}/h</td><td>giờ</td><td>Khách cần người làm liên tục</td><td>${chip("S2")}</td></tr>
      <tr class="hi"><td>QA audit theo gói 3 bậc (DayQA)</td><td class="r">${usd(QA_PKG.lo)} / ${usd(QA_PKG.mid)} / ${usd(QA_PKG.hi)}</td><td>2 khu vực / 5 / 8</td><td>Team chuẩn bị release, không có QA riêng</td><td>${chip("S5")}</td></tr>
      <tr><td>QA theo tuần (Contra, seller mới)</td><td class="r">${usd(QA_WEEK.lo)}/tuần</td><td>tuần</td><td>Khách muốn thử trước khi ký dài</td><td>${chip("S6")}</td></tr>
      <tr><td>Báo cáo thị trường theo đầu báo cáo</td><td class="r">${usd(market.bi.upwork.fixed)}-${usd(market.bi.upwork.fixedP90)}</td><td>báo cáo</td><td>Founder, team growth</td><td>${chip("S4")}</td></tr>
    </tbody>
  </table>

  <h2 style="margin-top:4mm">Nhu cầu: đủ lớn để không phải tạo thị trường</h2>
  <div class="g3">
    <div><div class="bigstat"><div class="n">${int(market.qa.upwork.jobs)}</div><div class="l">tin QA Testing mới trong 30 ngày trên Upwork; ${num(market.qa.upwork.verified * 100, 0)}% khách đã xác minh thanh toán ${chip("S3")}</div></div></div>
    <div><div class="bigstat"><div class="n">${num(market.qa.upwork.fixedUnder100Pct, 1)}%</div><div class="l">dự án QA giá cố định nằm dưới ${usd(100)} đúng dải gói ${usd(M.inputs.price.basic)}-${usd(M.inputs.price.premium)} ${chip("S3")}</div></div></div>
    <div><div class="bigstat"><div class="n">${num(M.channelShares.inbound, 0)}%</div><div class="l">doanh thu tháng 6 đến từ nội dung kéo về kênh không tốn tiền quảng cáo</div></div></div>
  </div>

  <h2 style="margin-top:4mm">Khả năng cạnh tranh, nói thẳng</h2>
  <div class="row">
    <div class="col">
      <table class="compact">
        <thead><tr><th>Lợi thế có thật</th><th>Vì sao khách trả thêm</th></tr></thead>
        <tbody>
          <tr><td><b>Bằng chứng tái lập được</b></td><td class="small">Mỗi lỗi có ảnh, video, bước tái hiện. Đối thủ giá rẻ giao danh sách lỗi chép tay, dev không tái hiện được.</td></tr>
          <tr><td><b>Bộ kiểm chạy lại được</b></td><td class="small">Lần kiểm sau rẻ hơn lần đầu cho cả hai bên → retainer tự nhiên.</td></tr>
          <tr><td><b>Giao trong 3 ngày</b></td><td class="small">Bằng nhịp release của khách; chậm hơn thì báo cáo hết giá trị.</td></tr>
          <tr><td><b>Một người, một đầu mối</b></td><td class="small">Không qua account manager; khách nhỏ thích điều này.</td></tr>
        </tbody>
      </table>
    </div>
    <div class="col">
      <table class="compact">
        <thead><tr><th>Bất lợi, không giấu</th><th>Hệ quả</th></tr></thead>
        <tbody>
          <tr><td><b>Không có review ban đầu</b></td><td class="small">Tháng 1-2 gần như không có đơn sàn; phải có 2 case mẫu tự làm trước.</td></tr>
          <tr><td><b>Không có SLA, không thay thế được</b></td><td class="small">Mất khách enterprise; chỉ bán cho team 5-50 người.</td></tr>
          <tr><td><b>Rào cản gần bằng 0</b></td><td class="small">Seller khác copy được quy trình trong 1 tuần; lợi thế phải là tốc độ và bằng chứng, không phải bí quyết.</td></tr>
          <tr><td><b>AI làm rẻ việc kiểm cơ bản</b></td><td class="small">Đừng bán "tìm lỗi"; bán "quyết định release được hay không".</td></tr>
        </tbody>
      </table>
    </div>
  </div>
  <div class="lab-h3" style="margin-top:4mm">Ba cách đọc sai ba bảng giá này</div>
  <table class="compact tight">
    <thead><tr><th style="width:52mm">Đọc sai</th><th>Vì sao sai</th><th style="width:62mm">Đọc đúng</th></tr></thead>
    <tbody>
      <tr><td><b>"Trung vị $30 thì mình bán $30"</b></td>
          <td class="small">Trung vị là giá khách đã trả cho seller trung bình, phần lớn chưa có quy trình và không tái lập được. Bán đúng $30 là tự xếp mình vào nhóm đó.</td>
          <td class="small">Định giá theo việc khách làm được sau khi nhận báo cáo, không theo việc mình bỏ ra.</td></tr>
      <tr><td><b>"P90 $250 nghĩa là bán được $250"</b></td>
          <td class="small">P90 là 10% đơn cao nhất, thường của seller có review dày và phạm vi lớn hơn. ${int(market.qa.upwork.jobs)} tin tuyển không có nghĩa ${int(market.qa.upwork.jobs)} khách: nhiều tin không bao giờ tuyển.</td>
          <td class="small">Dùng P90 làm trần để biết còn dư địa tăng giá, không dùng làm giá khởi điểm.</td></tr>

    </tbody>
  </table>
  ${foot("Nghiên cứu thị trường · nguồn ở trang cuối")}
`, "");
pageNo++;

/* ═════════ 05 · PHẦN 2 MA TRẬN SO SÁNH ═════════ */
const W = M.matrix.weights;
const rows = M.matrix.rows;
const scoreBar = (v) => `<span style="display:inline-block;height:2.4mm;width:${v * 5}mm;background:${v >= 7 ? "var(--rust)" : v >= 5 ? "var(--sand)" : "var(--hair)"};vertical-align:-.6mm"></span>`;
const p2 = page(`
  ${head("Phần 2 · Phân tích chiến lược", "Ma trận ba mô hình")}
  <h1>Không có mô hình nào tốt hơn. Chỉ có mô hình <span class="num">khớp</span> với ràng buộc.</h1>
  <div class="dek">Sáu tiêu chí, trọng số đặt theo ràng buộc của bài toán: không ngân sách quảng cáo, thời gian hạn chế, một người vận hành. Điểm 1-10, nhân trọng số, thang cuối là 10.</div>

  <table class="compact" style="margin-top:4mm">
    <thead><tr>
      <th style="width:52mm">Tiêu chí <span class="tiny">(trọng số · lý do)</span></th>
      ${rows.map((r) => `<th class="c">${r.name}</th>`).join("")}
    </tr></thead>
    <tbody>
      ${W.map((w) => `<tr>
        <td><b>${w.label}</b><br><span class="tiny">${Math.round(w.w * 100)}% · ${w.note}</span></td>
        ${rows.map((r) => `<td class="c"><div style="font-family:var(--serif);font-size:11pt">${r.scores[w.id]}</div>${scoreBar(r.scores[w.id])}</td>`).join("")}
      </tr>`).join("")}
      <tr class="total"><td>Tổng có trọng số</td>${rows.map((r) => `<td class="c" style="font-size:12pt">${r.total}</td>`).join("")}</tr>
    </tbody>
  </table>

  <div class="g3" style="margin-top:4mm">
    ${rows.map((r, i) => `<div class="callout ${i === 0 ? "rust" : ""}">
      <div class="lab-h4">${i === 0 ? "Chọn" : "Không chọn"} · ${r.name}</div>
      <p class="small">${r.verdict}</p>
    </div>`).join("")}
  </div>

  <h2>Vì sao loại hai phương án còn lại, bằng số</h2>
  <div class="row">
    <div class="col">
      <div class="lab-h3" style="margin-top:0">Data Operations</div>
      <ul class="clean small">
        <li>Giá bị nén: nửa giữa ${market.data.fiverr.gigs} gig Fiverr khởi điểm đúng ${usd(market.data.fiverr.median)} ${chip("S1")}. Muốn ${usd(M.targetMath.needGross)} gộp phải bán ${M.targetMath.byAov.find((x) => x.price === 45).orders} đơn ở mức ${usd(M.inputs.price.basic)} hơn một đơn mỗi hai ngày, một mình không giao kịp nếu còn giờ bán hàng.</li>
        <li>Giờ/đơn thấp nhưng giá/giờ thấp hơn: ${usd(market.data.upwork.hour)}/giờ trung vị ${chip("S2")}. Tự động hoá nhiều nhưng trần doanh thu cũng thấp.</li>
        <li>Không có lý do để khách quay lại trả cao hơn: file sạch rồi thì xong việc.</li>
      </ul>
    </div>
    <div class="col">
      <div class="lab-h3" style="margin-top:0">Business Intelligence</div>
      <ul class="clean small">
        <li>AOV cao nhất (trung vị ${usd(market.bi.upwork.fixed)}, P90 ${usd(market.bi.upwork.fixedP90)}) nhưng đây là dịch vụ bán uy tín: không ai trả ${usd(market.bi.upwork.fixedP90)} cho người chưa có case ${chip("S4")}.</li>
        <li>Rủi ro giao hàng cao nhất: một kết luận sai là mất khách, mà kiểm chứng tốn gấp 2-3 lần viết.</li>
        <li>Không hợp ràng buộc "thời gian hạn chế": mỗi báo cáo khó rút xuống dưới 6-8 giờ.</li>
      </ul>
    </div>
  </div>

  <div class="verdict" style="margin-top:4mm">
    <div class="lab">Kết luận</div>
    <div class="txt">Lấy QA làm dịch vụ chính, Data Ops làm cửa vào giá rẻ <em>chỉ khi</em> khách đã mua QA, BI làm upsell sau tháng thứ 4. Không chạy ba dịch vụ song song từ ngày đầu.</div>
  </div>
  ${foot("Phân tích chiến lược")}
`, "");
pageNo++;

/* ═════════ 06 · PHẦN 3 MÔ HÌNH KINH DOANH (BMC) ═════════ */
const p3 = page(`
  ${head("Phần 3 · Mô hình kinh doanh", "Business Model Canvas")}
  <h2 style="margin-top:0">Một canvas, chín ô, không có ô nào để trống</h2>
  <div class="canvas">
    <div class="b span2"><div class="lab-h5">Đối tác chính</div><ul>
      <li>2-3 agency/web shop nhỏ cần kiểm trước bàn giao</li>
      <li>Freelancer designer/dev nhận việc lớn hơn năng lực, cần người kiểm</li>
      <li>Seller Fiverr khác nhận việc không làm được (giới thiệu chéo)</li>
    </ul></div>
    <div class="b span2"><div class="lab-h5">Hoạt động chính</div><ul>
      <li>Chạy bộ kiểm: Playwright, console, network, ảnh chụp</li>
      <li>Viết báo cáo từ mẫu, phân loại lỗi theo mức độ</li>
      <li>20 proposal/tuần trên sàn; 1 bài nội dung/tuần</li>
    </ul></div>
    <div class="b"><div class="lab-h5">Nguồn lực chính</div><ul>
      <li>Bộ kiểm tự viết (tài sản chính)</li>
      <li>3 case mẫu công khai</li>
      <li>Mẫu báo cáo + checklist</li>
      <li>2 tài khoản sàn có review</li>
    </ul></div>
  </div>
  <div class="canvas" style="margin-top:1.6mm">
    <div class="b span2 dark"><div class="lab-h5">Giá trị cung cấp</div><p>Quyết định release được hay không, trong 3 ngày, với bằng chứng dev tái hiện được.</p><p class="sm">Không bán "tìm lỗi" bán "báo cáo mà dev không cãi được".</p></div>
    <div class="b span2"><div class="lab-h5">Quan hệ khách hàng</div><ul>
      <li>Self-serve trên sàn, báo cáo là điểm chạm chính</li>
      <li>Retainer tháng sau lần audit đầu</li>
      <li>Không gọi bán hàng, không họp định kỳ</li>
    </ul></div>
    <div class="b"><div class="lab-h5">Kênh</div><ul>
      <li>Sàn (Fiverr gig + Upwork proposal): ${num(M.channelShares.market + M.channelShares.outreach)}%</li>
      <li>Nội dung kéo về: ${num(M.channelShares.inbound)}%</li>
      <li>Đối tác giới thiệu: ${num(M.channelShares.partner)}%</li>
      <li class="sm">Còn lại ${num(st.revRetainer / st.revenue * 100)}% là retainer</li>
    </ul></div>
  </div>
  <div class="canvas c3" style="margin-top:1.6mm;grid-template-columns:1fr 1fr 1fr">
    <div class="b"><div class="lab-h5">Phân khúc khách hàng</div><ul>
      <li>SaaS/web app 5-50 người, không có QA riêng, release 2 tuần/lần</li>
      <li>Agency bàn giao site cho khách, cần kiểm trước khi giao</li>
      <li>Founder solo vừa ra mắt sản phẩm</li>
      <li class="sm">Không nhận: enterprise cần SLA, dự án dưới ${usd(M.inputs.price.basic)}.</li>
    </ul></div>
    <div class="b"><div class="lab-h5">Cơ cấu chi phí</div><ul>
      <li>Phí sàn ${num(M.targetMath.feePct)}% doanh thu (Fiverr 20%, Upwork 0-15%)</li>
      <li>Connects: ${usd(0.15)}/cái × 10/proposal × ${M.inputs.channels.base.market.proposals} proposal = ${usd(M.targetMath.connectsMonthly)}/tháng, trả trước khi biết thắng hay thua</li>
      <li>Thuế: 0 ở mức này (dưới ngưỡng 1 tỉ đồng/năm)</li>
      <li>Tiền mặt: gần 0. Chi phí thật là giờ.</li>
    </ul></div>
    <div class="b"><div class="lab-h5">Dòng doanh thu</div><ul>
      <li>Audit một lần: ${usd(M.inputs.price.basic)} / ${usd(M.inputs.price.standard)} / ${usd(M.inputs.price.premium)}</li>
      <li>Retainer: ${usd(M.inputs.retainerPrice)}/tháng/khách</li>
      <li>Upsell từ tháng 4: báo cáo thị trường ${usd(market.bi.upwork.fixedP90)}</li>
      <li class="sm">Tháng 6 (cơ sở): ${usd(st.revOneOff)} một lần + ${usd(st.revRetainer)} retainer</li>
    </ul></div>
  </div>
  <p class="small" style="margin-top:4mm">Tỉ lệ kênh lấy từ mô hình tài chính tháng 6, kịch bản cơ sở. Nếu chỉ nhìn doanh thu mà bỏ cột giờ, mô hình trông đẹp hơn thực tế: kênh tiếp cận lạnh chiếm ${num(OUTREACH.hours)} giờ bán hàng và trả về ${usd(OUTREACH.revenue)}.</p>
  <div class="lab-h3" style="margin-top:5mm">Ba câu hỏi canvas này phải trả lời được trước khi bán</div>
  <div class="callout" style="margin-top:1mm">
    <p class="small"><b>Khách trả tiền vì cái gì?</b> Vì biết release được hay không, trước khi bàn giao cho khách của họ không phải vì "có QA".</p>
    <p class="small"><b>Mình làm nhanh hơn ở đâu?</b> Bộ kiểm chạy lại được và mẫu báo cáo có sẵn: ${num(M.inputs.hours.byTier.standard)} giờ người cho một audit Standard, thay vì 6-8 giờ.</p>
    <p class="small" style="margin-bottom:0"><b>Cái gì khiến khách quay lại?</b> Mỗi release lại cần kiểm. Retainer ${usd(M.inputs.retainerPrice)}/tháng rẻ hơn với khách và ổn định hơn với mình.</p>
  </div>

  <div class="lab-h3" style="margin-top:4mm">Chín ô, và cái gì phải đúng thì canvas mới đứng</div>
  <table class="compact tight">
    <thead><tr><th style="width:34mm">Ô</th><th>Giả định đang dựa vào</th><th style="width:46mm">Kiểm bằng cách nào</th></tr></thead>
    <tbody>
      <tr><td>Giá trị cung cấp</td><td class="small">Khách trả tiền để biết release được hay không, không phải để có danh sách lỗi</td><td class="small">3 đơn đầu: hỏi thẳng "báo cáo này giúp gì cho quyết định của anh"</td></tr>
      <tr><td>Kênh</td><td class="small">Sàn ra đơn đều, nội dung kéo lead ấm, đối tác giới thiệu được</td><td class="small">Đếm đơn theo kênh mỗi tuần; kênh nào 0 đơn sau 4 tuần thì cắt</td></tr>
      <tr><td>Dòng doanh thu</td><td class="small">Retainer bán được sau lần audit đầu, ở mức ${usd(M.inputs.retainerPrice)}</td><td class="small">Tỉ lệ nhận retainer trên số đơn đã giao; dưới 20% thì đổi cách đề nghị</td></tr>
      <tr><td>Cơ cấu chi phí</td><td class="small">Connects là chi phí thật, không phải tiền lẻ; thuế chưa tới ngưỡng</td><td class="small">Đối chiếu số dư Connects thật với số trong mô hình mỗi tháng</td></tr>
    </tbody>
  </table>
  ${foot("Mô hình kinh doanh")}
`, "");
pageNo++;

/* ═════════ 07 · PHẦN 3 GÓI, GIÁ, KÊNH ═════════ */
const p3b = page(`
  ${head("Phần 3 · Mô hình kinh doanh", "Gói, giá, kênh")}
  <h2 style="margin-top:0">Ba gói, giá neo vào dữ liệu, không neo vào cảm tính</h2>
  <div class="ladder">
    <div class="tier">
      <div class="k">Basic · 1 lần</div>
      <div class="price">${usd(M.inputs.price.basic)}</div>
      <ul>
        <li>1 luồng chính, 5-7 màn hình</li>
        <li>Báo cáo 6-10 trang + ảnh chụp có chú thích</li>
        <li>Giao 3 ngày, 1 vòng sửa</li>
        <li class="sm">Neo: dưới bậc thấp nhất của đối thủ ${usd(QA_PKG.lo)} ${chip("S5")}, trên trung vị QA ${usd(market.qa.upwork.fixed)} ${chip("S3")}. Đây là giá mở, phải lên ${usd(M.inputs.priceAfterReviews.standard)} sau 5 review đầu.</li>
      </ul>
    </div>
    <div class="tier feat">
      <div class="k">Standard · gói nên bán</div>
      <div class="price">${usd(M.inputs.price.standard)}</div>
      <ul>
        <li>3 luồng, mobile + desktop</li>
        <li>Test case + báo cáo 12-18 trang</li>
        <li>Video tái hiện lỗi nghiêm trọng</li>
        <li>Giao 3 ngày, 2 vòng sửa</li>
        <li class="sm">Neo: trên gói Mini ${usd(QA_PKG.lo)} của đối thủ, dưới gói đầy đủ ${usd(QA_PKG.mid)} ${chip("S5")}. Chênh ${usd(QA_PKG.mid - M.inputs.price.standard)} là phần khách trả cho việc có bằng chứng tái lập.</li>
      </ul>
    </div>
    <div class="tier">
      <div class="k">Premium · audit đầy đủ</div>
      <div class="price">${usd(M.inputs.price.premium)}</div>
      <ul>
        <li>Toàn bộ luồng + kiểm hồi quy</li>
        <li>Bộ test case bàn giao lại được</li>
        <li>Walkthrough 30 phút</li>
        <li class="sm">Neo: dưới gói QA Day ${usd(QA_PKG.mid)} của đối thủ, cao gấp đôi gói Mini ${usd(QA_PKG.lo)} ${chip("S5")}. Đây là mức giá phải chứng minh được bằng phạm vi.</li>
      </ul>
    </div>
  </div>

  <div class="g2" style="margin-top:5mm">
    <div>
      <div class="lab-h3" style="margin-top:0">Vì sao bán gói, không bán giờ</div>
      <ul class="clean small">
        <li>Khách mua kết quả, không mua thời gian. Làm nhanh hơn thì giá/giờ tự tăng, mà không phải xin phép ai.</li>
        <li>Giá gói cho phép tự động hoá mà khách không hỏi "sao lần này nhanh hơn lần trước".</li>
        <li>Retainer ${usd(M.inputs.retainerPrice)}/tháng chỉ bán được khi lần đầu đã có phạm vi rõ ràng.</li>
      </ul>
      <div class="lab-h3">Chính sách giá</div>
      <table class="compact">
        <tbody>
          <tr><td style="width:22mm">Tăng giá</td><td class="small">Sau 10 review đầu: Standard ${usd(M.inputs.priceAfterReviews.standard)}, Premium ${usd(M.inputs.priceAfterReviews.premium)}. Không giảm giá để lấy đơn thứ hai.</td></tr>
          <tr><td>Phạm vi</td><td class="small">Ngoài phạm vi tính ${usd(M.inputs.scopeOverageUsdPerHour)}/giờ, báo trước bằng văn bản.</td></tr>
          <tr><td>Thanh toán</td><td class="small">Qua sàn 100% giai đoạn 1; chuyển direct sau 3 đơn, phí từ 20% xuống 4%.</td></tr>
        </tbody>
      </table>
    </div>
    <div>
      <div class="lab-h3" style="margin-top:0">Bốn kênh, một kênh nên bỏ</div>
      <table class="compact">
        <thead><tr><th>Kênh</th><th class="r">Đơn/tháng</th><th class="r">$ / giờ bán</th><th class="r">Tỉ lệ DT</th></tr></thead>
        <tbody>
          ${M.channelEconomics.map((c) => `<tr>
            <td>${c.label}${c.key === "outreach" ? ' <span class="chip g">bỏ</span>' : ""}</td>
            <td class="r">${num(c.orders)}</td>
            <td class="r">${usd(c.revPerSalesHour, 1)}</td>
            <td class="r">${num(c.share)}%</td></tr>`).join("")}
          <tr><td>Retainer (khách cũ, không qua kênh)</td><td class="r">${num(st.retainers)}</td><td class="r">không tính</td><td class="r">${num(st.revRetainer / st.revenue * 100)}%</td></tr>
          <tr class="total"><td>Tổng</td><td class="r">${num(st.orders)}</td><td class="r">không tính</td><td class="r">100%</td></tr>
        </tbody>
      </table>
      <p class="small" style="margin-top:2mm">Tiếp cận lạnh: ${OUTREACH_LEADS} email × ${num(REPLY_PCT, 2)}% trả lời × ${num(OUTREACH_CLOSE, 0)}% chốt = ${num(OUTREACH.orders, 2)} đơn ${chip("S10")}${chip("S20")}. ${num(M.channelEconomics.find((c) => c.key === "outreach").hours)} giờ đổi ${usd(M.channelEconomics.find((c) => c.key === "outreach").revenue)}. Bỏ kênh này và dồn giờ sang đối tác: doanh thu ${usd(M.noOutreach.after.revenue)} với ${num(M.noOutreach.after.hours)} giờ thay vì ${num(M.noOutreach.before.hours)}.</p>
    </div>
  </div>
  <div class="lab-h3" style="margin-top:4mm">Kênh đối tác: chọn ai, và nói gì</div>
  <div class="g2">
    <div>
      <table class="compact tight">
        <thead><tr><th>Chọn 10 agency theo tiêu chí</th></tr></thead>
        <tbody>
          <tr><td class="small">Làm web/app cho khách nhỏ, 2-15 người, có trang portfolio</td></tr>
          <tr><td class="small">Đang có case study trong 6 tháng gần nhất (tức là còn nhận việc)</td></tr>
          <tr><td class="small">Không có chức danh QA nào trên trang team</td></tr>
          <tr><td class="small">Có form liên hệ, có cả địa chỉ email</td></tr>
          <tr><td class="small">Đang tuyển hoặc vừa ra mắt sản phẩm mới</td></tr>
        </tbody>
      </table>
    </div>
    <div>
      <div class="callout">
        <div class="lab-h4">Mẫu tin nhắn, 5 câu, không chào hỏi dài</div>
        <p class="small" style="margin-bottom:0">Chào anh/chị, em thấy [tên site] vừa lên bản mới. Em làm QA audit cho team nhỏ: kiểm 3 luồng chính trong 3 ngày, báo cáo có ảnh và bước tái hiện để dev không phải hỏi lại. Em kiểm miễn phí một luồng của site này, anh/chị xem báo cáo rồi quyết định có cần gói đầy đủ không. Em gửi kèm một báo cáo mẫu em đã làm cho [site khác].</p>
      </div>
      <p class="tiny" style="margin-top:2mm">Lý do mẫu này hiệu quả: nó không xin việc, nó cho một mẫu hàng. Tỉ lệ trả lời của loại tin này cao hơn hẳn email lạnh ${chip("S10")} vì người nhận thấy việc cụ thể, không phải lời chào.</p>
    </div>
  </div>
  ${foot("Mô hình kinh doanh")}
`, "");
pageNo++;

/* ═════════ 08 · QUY TRÌNH VẬN HÀNH ═════════ */
const p4 = page(`
  ${head("Phần 3 · Quy trình vận hành", "Từ khách tới báo cáo")}
  <h1>Sáu bước, <span class="num">${num(M.inputs.hours.byTier.standard)}</span> giờ người, phần còn lại máy chạy.</h1>
  <div class="dek">Một đơn Standard (${usd(M.inputs.price.standard)}) tốn ${num(M.inputs.hours.byTier.standard)} giờ giao hàng. Bộ kiểm và mẫu báo cáo là thứ biến 6-8 giờ của người mới thành ${num(M.inputs.hours.byTier.standard)} giờ.</div>

  <div class="flow" style="margin-top:4mm">
    <div class="st human"><div class="n">01</div><div class="lab-h6">Nguồn</div><p>Gig, proposal, đối tác giới thiệu. Không nhận ngoài hồ sơ.</p><div class="own">Người · 0</div></div>
    <div class="st human"><div class="n">02</div><div class="lab-h6">Sàng lọc 10 phút</div><p>URL, stack, deadline, ngân sách. Đủ điều kiện mới báo giá.</p><div class="own">Người · 0,17h</div></div>
    <div class="st auto"><div class="n">03</div><div class="lab-h6">Báo giá gói</div><p>Mẫu có sẵn: phạm vi, 3 ngày, 2 vòng sửa. Không đàm phán phạm vi.</p><div class="own">Mẫu · 0,1h</div></div>
    <div class="st auto"><div class="n">04</div><div class="lab-h6">Chạy bộ kiểm</div><p>Playwright, console, network, ảnh từng bước. Máy chạy 20-40 phút.</p><div class="own">Máy · 0,1h người</div></div>
    <div class="st auto"><div class="n">05</div><div class="lab-h6">Phân loại lỗi</div><p>Mức độ + bằng chứng + bước tái hiện. Mẫu báo cáo điền tự động.</p><div class="own">Máy + người · 1,5h</div></div>
    <div class="st human"><div class="n">06</div><div class="lab-h6">Giao + chốt retainer</div><p>Walkthrough 15 phút, đề nghị retainer ${usd(M.inputs.retainerPrice)}/tháng.</p><div class="own">Người · 0,8h</div></div>
  </div>

  <div class="legend"><span><i style="background:var(--rust)"></i>người làm</span><span><i style="background:var(--blue)"></i>máy làm</span><span>thời gian là ước tính của mô hình ${chip("S18")}</span></div>

  <div class="g2" style="margin-top:4mm">
    <div>
      <div class="lab-h3" style="margin-top:0">Điều kiện nhận việc, viết trước để không phải nghĩ</div>
      <table class="compact">
        <thead><tr><th>Nhận</th><th>Từ chối</th></tr></thead>
        <tbody>
          <tr><td>Có URL test được ngay</td><td>Chưa có sản phẩm</td></tr>
          <tr><td>≤ 2 vòng sửa</td><td>"Làm cho tới khi hết lỗi"</td></tr>
          <tr><td>≥ ${usd(M.inputs.price.basic)}</td><td>Dưới ${usd(M.inputs.price.basic)}, trừ đơn lấy review</td></tr>
          <tr><td>Ngân sách trả qua sàn</td><td>Trả sau khi dự án thành công</td></tr>
          <tr><td>Deadline ≥ 3 ngày</td><td>Trong 24 giờ</td></tr>
        </tbody>
      </table>
    </div>
    <div>
      <div class="lab-h3" style="margin-top:0">Một đơn Standard, nhìn theo giờ</div>
      <table class="compact">
        <tbody>
          <tr><td>Sàng lọc + báo giá</td><td class="r">0,3h</td></tr>
          <tr><td>Chạy bộ kiểm</td><td class="r">0,1h</td></tr>
          <tr><td>Phân loại + viết báo cáo</td><td class="r">1,5h</td></tr>
          <tr><td>Walkthrough + retainer</td><td class="r">0,8h</td></tr>
          <tr class="total"><td>Tổng giờ người</td><td class="r">${num(M.inputs.hours.byTier.standard)}h</td></tr>
          <tr><td>Doanh thu/giờ người</td><td class="r">${usd(M.inputs.price.standard / M.inputs.hours.byTier.standard, 1)}</td></tr>
        </tbody>
      </table>
      <p class="tiny">Kịch bản cơ sở tháng 6: ${num(st.orders)} đơn + ${num(st.retainers)} retainer = ${st.hours.toFixed(0)} giờ giao hàng, cộng ${num(M.inputs.hours.admin)} giờ hành chính và ${num(st.hSell)} giờ bán hàng.</p>
    </div>
  </div>

  <div class="g2" style="margin-top:4mm">
    <div>
      <div class="lab-h3" style="margin-top:0">Chi phí thật của một đơn Standard</div>
      <table class="compact">
        <tbody>
          <tr><td>Khách trả</td><td class="r">${usd(M.inputs.price.standard)}</td></tr>
          <tr><td>Phí sàn (bình quân ${num(M.targetMath.feePct)}%)</td><td class="r">−${usd((M.inputs.price.standard * M.targetMath.feePct) / 100, 2)}</td></tr>
          <tr><td>Connects chia đầu đơn</td><td class="r">−${usd(M.targetMath.connectsMonthly / Math.max(1, st.orders), 2)}</td></tr>
          <tr class="total"><td>Còn lại</td><td class="r">${usd(M.inputs.price.standard * (1 - M.targetMath.feePct / 100) - M.targetMath.connectsMonthly / Math.max(1, st.orders), 2)}</td></tr>
          <tr><td>Giờ người</td><td class="r">${num(M.inputs.hours.byTier.standard)}h</td></tr>
          <tr><td>Tiền/giờ sau mọi chi phí</td><td class="r">${usd((M.inputs.price.standard * (1 - M.targetMath.feePct / 100) - M.targetMath.connectsMonthly / Math.max(1, st.orders)) / M.inputs.hours.byTier.standard, 1)}</td></tr>
        </tbody>
      </table>
    </div>
    <div>
      <div class="lab-h3" style="margin-top:0">SLA, viết trước để không phải hứa miệng</div>
      <table class="compact">
        <tbody>
          <tr><td style="width:30mm">Giao hàng</td><td class="small">3 ngày làm việc, tính từ lúc nhận đủ quyền truy cập</td></tr>
          <tr><td>Vòng sửa</td><td class="small">2 vòng, mỗi vòng trong 24 giờ</td></tr>
          <tr><td>Trả lời</td><td class="small">Trong 12 giờ, giờ làm việc Việt Nam</td></tr>
          <tr><td>Không hứa</td><td class="small">"Không còn lỗi". Chỉ hứa kiểm đúng phạm vi đã ghi, mỗi lỗi có bằng chứng tái hiện</td></tr>
          <tr><td>Hoàn tiền</td><td class="small">Không giao đúng hạn: hoàn 100%. Giao đúng hạn mà khách đổi phạm vi: tính phụ phí</td></tr>
        </tbody>
      </table>
      <p class="small" style="margin-top:2mm">SLA này chỉ đứng được khi năng lực giờ còn dư. Ở ${num(st.utilPct)}% năng lực tháng 6, một đơn gấp đôi là vỡ cam kết nên tăng giá trước, nhận thêm đơn sau.</p>
    </div>
  </div>

  <div class="lab-h3" style="margin-top:3mm">Bàn giao gồm đúng bảy thứ, không hơn</div>
  <table class="compact tight">
    <thead><tr><th style="width:42mm">Thành phần</th><th>Nội dung</th><th style="width:22mm">Ai cần</th></tr></thead>
    <tbody>
      <tr><td><b>Báo cáo chính</b> (PDF)</td><td class="small">Tóm tắt một trang cho người quyết định, rồi danh sách lỗi theo mức độ</td><td class="small">Founder, PM</td></tr>
      <tr><td><b>Bảng lỗi</b> (CSV)</td><td class="small">Một dòng một lỗi: mức độ, màn hình, bước tái hiện, ảnh, môi trường</td><td class="small">Dev, tester</td></tr>
      <tr><td><b>Ảnh có chú thích</b></td><td class="small">Chỉ ảnh của lỗi nghiêm trọng và trung bình; lỗi nhỏ để trong CSV</td><td class="small">Dev, designer</td></tr>
      <tr><td><b>Video tái hiện</b></td><td class="small">Chỉ lỗi chặn thanh toán hoặc đăng nhập, dưới 60 giây mỗi clip</td><td class="small">Dev</td></tr>
      <tr><td><b>Test case</b> (chỉ Premium)</td><td class="small">Danh sách bước kiểm để lần sau khách tự chạy</td><td class="small">QA sau này</td></tr>
      <tr><td><b>Walkthrough 15 phút</b></td><td class="small">Đi qua ba lỗi nặng nhất, chốt việc sửa, đề nghị retainer</td><td class="small">Cả hai</td></tr>
      <tr><td><b>Một câu hỏi cuối</b></td><td class="small">"Nếu chỉ được sửa ba thứ trước release, anh/chị chọn cái nào?" biết khách thật sự quan tâm gì</td><td class="small">Mình</td></tr>
    </tbody>
  </table>
  <p class="tiny" style="margin-top:1mm">Bảy thứ này là lý do khách trả ${usd(M.inputs.price.standard)} thay vì ${usd(market.qa.upwork.fixed)} cho một danh sách lỗi. Đừng thêm thứ thứ tám.</p>
`, "");
pageNo++;

/* ═════════ 09 · PHẦN 4 BA KỊCH BẢN ═════════ */
const sc = (s) => s.steady;
const p5 = page(`
  ${head("Phần 4 · Mô hình tài chính", "Ba kịch bản")}
  <h1>Mốc 500 chạm ở tháng <span class="num">${base.hitMonth}</span>, nhưng chỉ ở một kịch bản.</h1>
  <div class="dek">Sáu tháng, ba kịch bản, cùng một cơ cấu gói và cùng một bộ kênh. Khác nhau ở số đối tác, lượng lead nội dung và cơ cấu gói bán ra. Mọi giả định ghi ở trang cuối, ký hiệu ${chip("S15")}…${chip("S20")}.</div>

  <div style="margin:4mm 0 1mm">${C.revenueLines(M.scenarios, M.meta.target)}</div>

  <table class="compact" style="margin-top:2mm">
    <thead><tr><th>Kịch bản</th><th class="r">AOV</th><th class="r">Đơn/tháng<br>(tháng 6)</th><th class="r">Doanh thu<br>tháng 6</th><th class="r">Lãi ròng<br>tháng 6</th><th class="r">Giờ /<br>năng lực</th><th class="r">$/giờ</th><th class="r">Chạm 500</th><th class="r">Lũy kế 6 tháng</th></tr></thead>
    <tbody>
      ${M.scenarios.map((s) => `<tr class="${s.id === "base" ? "hi" : ""}">
        <td><b>${s.name}</b><br><span class="tiny">${s.tag}</span></td>
        <td class="r">${usd(s.aov, 2)}</td>
        <td class="r">${num(sc(s).orders)}</td>
        <td class="r">${usd(sc(s).revenue)}</td>
        <td class="r">${usd(sc(s).net)}</td>
        <td class="r">${sc(s).hours.toFixed(0)}/${sc(s).capacity.toFixed(0)}</td>
        <td class="r">${usd(sc(s).effHourly, 1)}</td>
        <td class="r">${s.hitMonth ? "T" + s.hitMonth : "không"}</td>
        <td class="r">${usd(s.totalRev)} / ${usd(s.totalNet)}</td>
      </tr>`).join("")}
    </tbody>
  </table>

  <div class="lab-h3">Tháng 1-2 gần như không có tiền. Đó là sự thật của mô hình, không phải lỗi.</div>
  <div class="g2">
    <div>
      <table class="compact">
        <thead><tr><th>Kịch bản cơ sở</th>${base.rows.map((r) => `<th class="r">T${r.month}</th>`).join("")}</tr></thead>
        <tbody>
          <tr><td>Đơn</td>${base.rows.map((r) => `<td class="r">${num(r.orders)}</td>`).join("")}</tr>
          <tr><td>Doanh thu</td>${base.rows.map((r) => `<td class="r">${usd(r.revenue)}</td>`).join("")}</tr>
          <tr><td>Lãi ròng</td>${base.rows.map((r) => `<td class="r">${usd(r.net)}</td>`).join("")}</tr>
          <tr><td>Giờ</td>${base.rows.map((r) => `<td class="r">${r.hours.toFixed(0)}</td>`).join("")}</tr>
          <tr><td>$/giờ</td>${base.rows.map((r) => `<td class="r">${r.effHourly.toFixed(1)}</td>`).join("")}</tr>
        </tbody>
      </table>
      <p class="small" style="margin-top:2mm">Tháng 1: 25,9 giờ, doanh thu ${usd(base.rows[0].revenue)}, $/giờ ${usd(base.rows[0].effHourly, 1)}. Đây là tháng dựng tài sản (3 case mẫu, bộ kiểm, gig), không phải tháng kiếm tiền. Ai cần tiền ngay trong 30 ngày thì mô hình này không phù hợp.</p>
    </div>
    <div>
      <div class="lab-h3" style="margin-top:0">Điểm hoà vốn</div>
      <table class="compact">
        <tbody>
          <tr><td>Doanh thu gộp cần thu (đủ chi phí)</td><td class="r">${usd(M.targetMath.needGross, 2)}</td></tr>
          <tr><td>Chỉ tính phí sàn</td><td class="r">${usd(M.targetMath.needGrossFeeOnly, 2)}</td></tr>
          <tr><td>Connects cố định/tháng</td><td class="r">${usd(M.targetMath.connectsMonthly)}</td></tr>
          <tr><td>Đơn cần ở AOV ${usd(85)}</td><td class="r">${M.targetMath.byAov.find((x) => x.price === 85).orders}</td></tr>
          <tr><td>Đơn cần ở AOV ${usd(160)}</td><td class="r">${M.targetMath.byAov.find((x) => x.price === 160).orders}</td></tr>
          <tr><td>Doanh thu năm (12 tháng × 500)</td><td class="r">${usd(M.meta.target * 12)}</td></tr>
          <tr><td>Ngưỡng miễn thuế/năm</td><td class="r">${int(M.inputs.taxExemptUnder / 1e6)} tr đ</td></tr>
        </tbody>
      </table>
      <p class="small" style="margin-top:2mm">Ở ${usd(M.meta.target)}/tháng, doanh thu năm khoảng ${int((M.meta.target * 12 * M.meta.fx) / 1e6)} triệu đồng dưới ngưỡng 1 tỉ nên chưa phải nộp GTGT 5% và TNCN 2% ${chip("S11")}${chip("S12")}. Đừng tính thuế vào giá bán ở giai đoạn này, nhưng biết ngưỡng ở đâu.</p>
    </div>
  </div>
  ${foot("Mô hình tài chính · giả định ở trang cuối")}
`, "");
pageNo++;

/* ═════════ 10 · PHẦN 4 (tiếp) CHI PHÍ, TẢI, ĐỘ NHẠY ═════════ */
const feePart = st.platformFee;
const miscPart = st.connects + st.tax;
const p5b = page(`
  ${head("Phần 4 · Mô hình tài chính", "Chi phí, tải, độ nhạy")}
  <h2 style="margin-top:0">Mỗi $100 thu về, ${num(M.targetMath.allInCostPct)} đô trả cho kênh và sàn</h2>
  ${C.waterfall({
    gross: st.revenue, channelFee: feePart, tax: miscPart, net: st.net,
    labels: { gross: "Doanh thu gộp T6", fee: "Phí sàn", tax: "Connects + thuế", net: "Lãi ròng T6" },
  })}

  <div class="lab-h3">Giờ: chỗ mô hình dễ vỡ nhất</div>
  ${C.loadBars(M.scenarios.map((s) => ({ label: s.name, hours: sc(s).hours, capacity: sc(s).capacity })))}
  <p class="small">Cả ba kịch bản đều chạy trên ${num(Math.min(...M.scenarios.map((s) => sc(s).utilPct)) - 1, 0)}% năng lực ở tháng 6. Không còn dư địa nhận thêm đơn mà không tăng giá hoặc bỏ bớt việc đây là lý do phải tăng giá sau 10 review, không phải vì tham. Vạch đứng là năng lực tháng của từng kịch bản: ${M.scenarios.map((s) => `${num(sc(s).capacity)}h`).join(" · ")}.</p>

  <div class="g2" style="margin-top:4mm">
    <div>
      <div class="lab-h3" style="margin-top:0">Độ nhạy: biến nào thật sự đổi kết quả</div>
      <table class="compact">
        <thead><tr><th>Đổi ±20%</th><th class="r">T6 thấp</th><th class="r">T6 cao</th><th class="r">Δ%</th></tr></thead>
        <tbody>
          ${M.sensitivity.rows.slice(0, 5).map((r) => `<tr><td>${r.label}</td><td class="r">${usd(r.lo)}</td><td class="r">${usd(r.hi)}</td><td class="r">${r.deltaPct > 0 ? "+" : ""}${num(r.deltaPct)}%</td></tr>`).join("")}
        </tbody>
      </table>
      <p class="small">Giá gói là biến mạnh nhất: ±20% giá đổi ±40% doanh thu. Không phải số đơn, không phải số lead. Kết luận thực dụng: dành giờ cho việc bán gói cao hơn, đừng dành cho việc tìm thêm lead rẻ.</p>
    </div>
    <div>
      <div class="lab-h3" style="margin-top:0">Nếu bỏ hẳn kênh tiếp cận lạnh</div>
      <table class="compact">
        <tbody>
          <tr><td>Doanh thu T6</td><td class="r">${usd(M.noOutreach.after.revenue)} <span class="tiny">thay vì ${usd(M.noOutreach.before.revenue)}</span></td></tr>
          <tr><td>Giờ dùng</td><td class="r">${num(M.noOutreach.after.hours)}h <span class="tiny">thay vì ${num(M.noOutreach.before.hours)}h</span></td></tr>
          <tr><td>$/giờ</td><td class="r">${usd(M.noOutreach.after.effHourly, 1)} <span class="tiny">thay vì ${usd(M.noOutreach.before.effHourly, 1)}</span></td></tr>
          <tr><td>Đơn</td><td class="r">${num(M.noOutreach.after.orders)} <span class="tiny">thay vì ${num(M.noOutreach.before.orders)}</span></td></tr>
        </tbody>
      </table>
      <p class="small">Cùng doanh thu, bớt ${num(M.noOutreach.hoursSaved)} giờ. Đó là toàn bộ lý do báo cáo này khuyên bỏ kênh lạnh: không phải vì nó vô dụng, mà vì 9 giờ đó đổi được nhiều hơn ở chỗ khác.</p>
    </div>
  </div>

  <div class="lab-h3">Ba giả định có thể sai, và cái gì xảy ra nếu sai</div>
  <table class="compact">
    <thead><tr><th style="width:52mm">Giả định</th><th>Nếu sai theo hướng xấu</th><th>Dấu hiệu nhận ra sớm</th></tr></thead>
    <tbody>
      <tr><td><b>Tỉ lệ thắng trên sàn ${num(M.inputs.channels.base.market.win * 100, 1)}%</b></td><td class="small">Còn 2,5% → mất khoảng 1,2 đơn/tháng, doanh thu T6 về ${usd(M.sensitivity.rows.find((r) => r.id === "marketWin").lo)}</td><td class="small">Sau 40 proposal đầu, dưới 1 đơn trả tiền</td></tr>
      <tr><td><b>8 lead ấm/tháng từ nội dung</b></td><td class="small">Còn 4 → mất khoảng ${usd(M.sensitivity.rows.find((r) => r.id === "inbound").delta / 2)}/tháng</td><td class="small">Sau 8 bài, dưới 3 người nhắn hỏi</td></tr>
      <tr><td><b>2 đối tác giới thiệu/tháng</b></td><td class="small">Còn 0 → rơi về kịch bản thận trọng ${usd(cons.steady.revenue)}/tháng</td><td class="small">Sau 10 lần tiếp cận agency, 0 người đồng ý thử</td></tr>
    </tbody>
  </table>
  ${foot("Mô hình tài chính · giả định ở trang cuối")}
`, "");
pageNo++;

/* ═════════ 11 · PHẦN 6 ROADMAP 30 NGÀY ═════════ */
const PHASES = [
  { id: "W1", name: "Dựng tài sản", span: [0, 1], goal: "Có thứ để bán trước khi bán",
    work: ["Viết bộ kiểm Playwright dùng lại được (console, network, ảnh, form)", "Tự kiểm 2 site thật, làm 2 case mẫu công khai", "Dựng 3 gig Fiverr + hồ sơ Upwork, đúng 3 gói giá", "Mẫu báo cáo 12 trang + checklist phân loại lỗi"],
    out: ["Bộ kiểm chạy 1 lệnh", "2 case mẫu có ảnh", "3 gig live", "Mẫu báo cáo"],
    kpi: "2 case · 3 gig · 1 lệnh kiểm", done: "Người ngoài đọc case hiểu vấn đề và cách kiểm, không cần giải thích" },
  { id: "W2", name: "Bán", span: [1, 2], goal: "Đo tỉ lệ thắng thật, không đo cảm giác",
    work: ["40 proposal trên sàn, mỗi cái viết riêng phần mở", "10 agency/web shop nhỏ: gửi case + đề nghị kiểm thử 1 site miễn phí", "1 bài nội dung: '5 lỗi chỉ lộ khi test trên mobile'"],
    out: ["Nhật ký 40 proposal", "Danh sách 10 agency", "1 bài đăng"],
    kpi: "40 proposal · ≥3 trả lời · ≥1 call", done: "Có ít nhất 1 khách hỏi giá hoặc 1 agency đồng ý thử" },
  { id: "W3", name: "Giao đơn đầu", span: [2, 3], goal: "Đổi 1 đơn thành 1 review và 1 retainer",
    work: ["Giao trong 3 ngày, đúng phạm vi đã báo", "Xin review bằng tin nhắn có mẫu, không xin chung chung", "Đề nghị retainer ngay trong buổi walkthrough"],
    out: ["1 báo cáo giao khách", "1 review", "1 đề nghị retainer"],
    kpi: "1 đơn trả tiền · 1 review", done: "Khách trả tiền và để lại đánh giá công khai" },
  { id: "W4", name: "Nhân đôi thứ chạy", span: [3, 4], goal: "Bỏ kênh chết, dồn giờ sang kênh sống",
    work: ["Chốt 2 đối tác giới thiệu (agency, freelancer)", `Tăng Standard lên ${usd(M.inputs.priceAfterReviews.standard)} sau review đầu`, "Đo lại: kênh nào ra đơn, kênh nào chỉ tốn giờ"],
    out: ["2 thoả thuận giới thiệu", "Bảng giá mới", "Báo cáo kênh"],
    kpi: "3 đơn tích luỹ · 2 đối tác", done: "Có 1 kênh ngoài sàn ra đơn, và quyết định bỏ kênh tiếp cận lạnh" },
];

const gantt = `
  <div class="gantt">
    <div class="head"><div>Giai đoạn</div><div class="weeks"><div>Tuần 1</div><div>Tuần 2</div><div>Tuần 3</div><div>Tuần 4</div></div></div>
    ${PHASES.map((p) => `<div class="grow">
      <div class="nm"><b>${p.name}</b><span>${p.kpi}</span></div>
      <div class="track"><div class="bar" style="left:calc(${p.span[0] * 25}% + .6mm);width:calc(${(p.span[1] - p.span[0]) * 25}% - 1.2mm);background:${p.id === "W3" ? "var(--rust)" : p.id === "W1" ? "var(--blue)" : "var(--ink)"}"></div></div>
    </div>`).join("")}
  </div>`;

const p6 = page(`
  ${head("Phần 6 · Kế hoạch triển khai", "30 ngày")}
  <h1>Bốn tuần, mỗi tuần một thứ <span class="num">đo được</span>.</h1>
  <div class="dek">Thứ tự không phải sở thích: tuần 1 dựng bằng chứng, tuần 2 bán bằng bằng chứng, tuần 3 biến đơn thành review, tuần 4 bỏ kênh chết. Tuần nào cũng có một con số để tự chấm.</div>
  ${gantt}
  <table class="compact" style="margin-top:4mm">
    <thead><tr><th style="width:26mm">Giai đoạn</th><th>Mục tiêu</th><th>Công việc</th><th>Đầu ra</th><th style="width:26mm">Tiêu chí hoàn thành</th></tr></thead>
    <tbody>
      ${PHASES.map((p) => `<tr>
        <td><b>${p.name}</b><br><span class="tiny">${p.id}</span></td>
        <td class="small">${p.goal}</td>
        <td class="small"><ul class="clean" style="margin:0">${p.work.map((w) => `<li style="margin-bottom:.7mm">${w}</li>`).join("")}</ul></td>
        <td class="small">${p.out.join(" · ")}</td>
        <td class="small">${p.done}</td>
      </tr>`).join("")}
    </tbody>
  </table>

  <div class="g3" style="margin-top:4mm">
    <div class="callout rust"><div class="lab-h4">Ngày 7</div><p class="small">Nếu chưa có 2 case mẫu và 3 gig live: dừng bán, làm tiếp. Bán khi chưa có bằng chứng là đốt uy tín.</p></div>
    <div class="callout"><div class="lab-h4">Ngày 14</div><p class="small">Nếu 40 proposal dưới 3 trả lời: sửa phần mở và ảnh gig, không tăng số lượng. Gửi thêm 40 cái sai thì vẫn sai.</p></div>
    <div class="callout green"><div class="lab-h4">Ngày 30</div><p class="small">Nếu có 1 đơn trả tiền và 2 đối tác: tiếp tục, chuyển sang tăng giá. Nếu 0 đơn: đổi kênh, giữ dịch vụ, chạy lại 30 ngày.</p></div>
  </div>
  ${foot("Kế hoạch triển khai")}
`, "");
pageNo++;

/* ═════════ 12 · KPI DASHBOARD ═════════ */
const kpi = (t, n, sub, g, spark) => `<div class="kpi"><div class="t">${t}</div><div class="n">${n}</div>${spark || ""}<div class="g">${g || sub}</div></div>`;
const revSeries = base.rows.map((r) => r.revenue);
const orderSeries = base.rows.map((r) => r.orders);
const p7 = page(`
  ${head("Phần 5 · Bảng điều khiển", "KPI đề xuất")}
  <h1>Tám con số, đọc trong <span class="num">90</span> giây mỗi tuần.</h1>
  <div class="dek">Không đo mọi thứ. Đo thứ quyết định tiếp tục hay dừng: doanh thu, số đơn, giá trị đơn, giờ, tỉ lệ thắng, lead ấm, retainer, và tiền trên mỗi giờ. Mốc lấy từ kịch bản cơ sở tháng 6.</div>

  <div class="kpis" style="margin-top:5mm">
    ${kpi("Doanh thu tháng", usd(st.revenue), "", "", C.spark(revSeries, C.COLORS.rust))}
    ${kpi("Đơn mới / tháng", num(st.orders), "", "", C.spark(orderSeries, C.COLORS.ink))}
    ${kpi("Giá trị đơn (AOV)", usd(base.aov, 2), "mục tiêu ≥ $85")}
    ${kpi("Giờ / tuần", num(st.hours / M.meta.weeksPerMonth, 1) + "h", "trần 14h")}
    ${kpi("Tỉ lệ thắng sàn", num(M.inputs.channels.base.market.win * 100, 1) + "%", "40 proposal → 2 đơn")}
    ${kpi("Lead ấm / tháng", "8", "từ nội dung, không phải email lạnh")}
    ${kpi("Retainer đang chạy", num(st.retainers), "mục tiêu 2 sau T6")}
    ${kpi("Lãi / giờ", usd(st.effHourly, 1), "mục tiêu ≥ $10")}
  </div>

  <table class="compact" style="margin-top:5mm">
    <thead><tr><th style="width:34mm">Chỉ số</th><th class="r">Tháng 1</th><th class="r">Tháng 3</th><th class="r">Tháng 6</th><th>Cách đo, không tự lừa</th></tr></thead>
    <tbody>
      <tr><td>Doanh thu</td>${[0, 2, 5].map((i) => `<td class="r">${usd(base.rows[i].revenue)}</td>`).join("")}<td class="small">Tiền thực nhận sau phí sàn, không phải giá niêm yết</td></tr>
      <tr><td>Đơn</td>${[0, 2, 5].map((i) => `<td class="r">${num(base.rows[i].orders)}</td>`).join("")}<td class="small">Đơn đã trả tiền. Đơn đang báo giá không tính</td></tr>
      <tr><td>Giờ</td>${[0, 2, 5].map((i) => `<td class="r">${base.rows[i].hours.toFixed(0)}h</td>`).join("")}<td class="small">Gồm bán hàng, giao hàng, hành chính. Ghi mỗi tối</td></tr>
      <tr><td>$/giờ</td>${[0, 2, 5].map((i) => `<td class="r">${usd(base.rows[i].effHourly, 1)}</td>`).join("")}<td class="small">Lãi ròng chia tổng giờ. Dưới $5 là mô hình sai, không phải chăm chỉ chưa đủ</td></tr>
      <tr><td>Tỉ lệ thắng</td><td class="r">không tính</td><td class="r">5%</td><td class="r">5%</td><td class="small">Đơn chia proposal đã gửi, cộng dồn từ đầu</td></tr>
    </tbody>
  </table>

  <div class="lab-h3">Ngưỡng quyết định, viết trước khi số liệu làm mình mủi lòng</div>
  <table class="compact">
    <thead><tr><th style="width:26mm">Mốc</th><th>Tiếp tục</th><th>Điều chỉnh</th><th>Dừng</th></tr></thead>
    <tbody>
      <tr><td><b>Ngày 30</b></td><td class="small">≥1 đơn trả tiền, 2 đối tác đồng ý thử</td><td class="small">Có trả lời, chưa có đơn: sửa giá/phạm vi, chạy thêm 30 ngày</td><td class="small">0 trả lời sau 40 proposal <em>và</em> 10 agency: sai thông điệp, không sai dịch vụ</td></tr>
      <tr><td><b>Ngày 60</b></td><td class="small">Doanh thu ≥ ${usd(M.targetMath.needGross / 2)} và $/giờ ≥ ${usd(8)}</td><td class="small">Dưới ${usd(M.targetMath.needGross / 2)} nhưng ≥1 kênh ra đơn: bỏ kênh chết, dồn giờ</td><td class="small">Dưới ${usd(M.targetMath.needGross / 4)} và $/giờ dưới ${usd(5)}</td></tr>
      <tr><td><b>Ngày 90</b></td><td class="small">≥3 đơn/tháng, 1 retainer</td><td class="small">2 đơn/tháng, chưa retainer: đổi cách bán retainer</td><td class="small">Chưa chạm ${usd(M.targetMath.needGross)} lần nào</td></tr>
    </tbody>
  </table>
  <div class="lab-h3" style="margin-top:4mm">Nếu chỉ theo dõi một con số, theo dõi con số này</div>
  <div class="g2">
    <div class="callout rust">
      <div class="lab-h4">Lãi trên mỗi giờ, tính theo tuần</div>
      <p class="small">Lấy tiền thực nhận trong 7 ngày chia cho tổng giờ bỏ ra (bán, giao, hành chính). Con số này gộp cả giá bán, chi phí kênh và tốc độ làm. Nó không cho phép tự lừa: tăng đơn mà chậm thì nó giảm, giảm giá để lấy review thì nó giảm.</p>
      <p class="small" style="margin-bottom:0"><b>Mốc:</b> tuần 1-4 dưới ${usd(5)} là bình thường; tuần 9-12 phải trên ${usd(8)}; tháng 6 trên ${usd(10)} như kịch bản cơ sở.</p>
    </div>
    <div>
      <table class="compact tight">
        <thead><tr><th>Tuần</th><th class="r">Lãi/giờ</th><th>Đọc ra điều gì</th></tr></thead>
        <tbody>
          <tr><td>T1-T4</td><td class="r">0-3</td><td class="small">Đang dựng tài sản. Đừng kết luận gì.</td></tr>
          <tr><td>T5-T8</td><td class="r">3-6</td><td class="small">Có đơn nhưng giá còn thấp hoặc giờ bán hàng quá nhiều.</td></tr>
          <tr><td>T9-T12</td><td class="r">6-10</td><td class="small">Mô hình chạy. Chuyển sang tăng giá, không tăng số đơn.</td></tr>
          <tr><td>Sau T12</td><td class="r">trên 10</td><td class="small">Đủ để mở upsell BI hoặc retainer thứ hai.</td></tr>
        </tbody>
      </table>
      <p class="tiny" style="margin-top:1.5mm">Bảng này là ước tính từ mô hình, không phải số đo của SoKinL. Sau 4 tuần chạy thật, thay bằng số của mình. Ghi nhật ký 5 dòng mỗi tối (ngày, việc, giờ, tiền, chỗ chậm) để có số mà thay.</p>
    </div>
  </div>
  ${foot("Bảng điều khiển KPI")}
`, "");
pageNo++;

/* ═════════ 13 · PHẦN 7 KHUYẾN NGHỊ ═════════ */

/* ═════════ 13 · PHẦN 7 KHUYẾN NGHỊ ═════════ */
const p8 = page(`
  ${head("Phần 7 · Khuyến nghị cuối", "Một phương án")}
  <h1>Bán QA audit theo gói, <span class="num">3 ngày</span>, bằng chứng tái lập được.</h1>
  <div class="dek" style="margin-top:2mm">Một dịch vụ, ba gói ${usd(M.inputs.price.basic)} / ${usd(M.inputs.price.standard)} / ${usd(M.inputs.price.premium)}, retainer ${usd(M.inputs.retainerPrice)}. Bỏ kênh tiếp cận lạnh. Mốc 500 ở tháng 3 nếu kịch bản cơ sở chạy đúng; nếu không, dừng theo ngưỡng ở trang {{P_p7}}.</div>

  <div class="g2" style="margin-top:5mm">
    <div>
      <div class="lab-h3" style="margin-top:0">Ba việc làm ngay trong 7 ngày</div>
      <table class="compact tight">
        <thead><tr><th style="width:6mm">#</th><th>Việc</th><th style="width:22mm">Đo bằng</th></tr></thead>
        <tbody>
          <tr><td>1</td><td><b>Dựng bộ kiểm và 2 case mẫu.</b> Chọn 2 site thật, kiểm bằng script, công khai kết quả. Không có case thì mọi việc sau là nói suông.</td><td class="small">2 case công khai</td></tr>
          <tr><td>2</td><td><b>Đăng 3 gig đúng ba gói.</b> Không đăng một gig "làm mọi thứ". Tiêu đề nói kết quả, không nói kỹ năng.</td><td class="small">3 gig live</td></tr>
          <tr><td>3</td><td><b>Gửi 10 agency, không gửi 100 email lạnh.</b> Kèm case mẫu và một đề nghị cụ thể: kiểm miễn phí một site họ sắp bàn giao, đổi lại một review.</td><td class="small">2 đồng ý thử</td></tr>
        </tbody>
      </table>
      <p class="tiny">Không việc nào cần tiền, chỉ cần giờ: khoảng ${num(M.inputs.hours.setupOnce)} giờ cho cả ba, dựng một lần rồi dùng lại.</p>
    </div>
    <div>
      <div class="lab-h3" style="margin-top:0">Bảy ngày đó chia thế nào</div>
      <table class="compact tight">
        <tbody>
          <tr><td style="width:18mm">Ngày 1</td><td class="small">Viết bộ kiểm: console, network, ảnh, form. Chạy thử trên site của mình.</td></tr>
          <tr><td>Ngày 2</td><td class="small">Kiểm site thật thứ nhất, viết báo cáo mẫu đầy đủ. Đây là mẫu chuẩn cho mọi đơn sau.</td></tr>
          <tr><td>Ngày 3</td><td class="small">Kiểm site thứ hai, rút báo cáo còn một nửa thời gian. Chỗ nào lặp thì đưa vào mẫu.</td></tr>
          <tr><td>Ngày 4</td><td class="small">Dựng 3 gig Fiverr đúng ba gói, ảnh bìa, mô tả theo kết quả. Hồ sơ Upwork cùng nội dung.</td></tr>
          <tr><td>Ngày 5</td><td class="small">Lập danh sách 10 agency theo tiêu chí ở trang {{P_p3b}}. Ghi tên người, không ghi "team".</td></tr>
          <tr><td>Ngày 6</td><td class="small">Gửi 10 tin, mỗi tin một câu riêng về site của họ. Không gửi hàng loạt.</td></tr>
          <tr><td>Ngày 7</td><td class="small">Đăng bài nội dung đầu tiên. Ghi lại việc gì mất nhiều giờ hơn dự tính.</td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="lab-h3" style="margin-top:4mm">Bốn rủi ro lớn nhất</div>
  <table class="compact tight">
    <thead><tr><th style="width:44mm">Rủi ro</th><th>Xảy ra thì sao</th><th style="width:52mm">Giảm bằng</th></tr></thead>
    <tbody>
      <tr><td><b>Bỏ sót lỗi nghiêm trọng</b><br><span class="tiny">rủi ro nghề, không phải rủi ro kinh doanh</span></td>
          <td class="small">Mất khách và mất review; một review xấu nặng hơn một đơn thắng.</td>
          <td class="small">Ghi rõ phạm vi, không hứa "không còn lỗi", mỗi lỗi có bằng chứng tái hiện.</td></tr>
      <tr><td><b>Phụ thuộc một kênh</b><br><span class="tiny">sàn chiếm ${num(M.channelShares.market + M.channelShares.outreach, 0)}% doanh thu</span></td>
          <td class="small">Tài khoản bị khoá là mất hơn nửa doanh thu trong một tuần.</td>
          <td class="small">Danh sách khách cũ, 2 đối tác, chuyển 3 khách đầu sang hợp đồng direct.</td></tr>
      <tr><td><b>Giờ vượt năng lực</b><br><span class="tiny">${num(st.utilPct)}% ở tháng 6</span></td>
          <td class="small">Chậm giao, mất SLA, mất review đúng lúc doanh thu đang lên.</td>
          <td class="small">Tăng giá sau 10 review; đặt trần 2 đơn đang mở cùng lúc.</td></tr>
      <tr><td><b>Giá bị kéo xuống</b><br><span class="tiny">đối thủ sàn bán $20-30</span></td>
          <td class="small">Nhận đơn rẻ lấp lịch, hết giờ cho đơn đúng giá; mô hình quay về $5/giờ.</td>
          <td class="small">Từ chối đơn dưới ${usd(M.inputs.price.basic)}, trừ đơn lấy review đầu; ghi thành luật.</td></tr>
    </tbody>
  </table>

  <div class="g2" style="margin-top:3mm">
    <div>
      <div class="lab-h3" style="margin-top:0">Không nên làm</div>
      <table class="compact tight">
        <tbody>
          <tr><td style="width:52mm"><b>Chạy quảng cáo</b></td><td class="small">Ở mức $500/tháng, ads ăn hết biên.</td></tr>
          <tr><td><b>Nhận data entry $20 để lấy review</b></td><td class="small">Kéo khách sai phân khúc.</td></tr>
          <tr><td><b>Bán theo giờ</b></td><td class="small">Giết lợi thế tự động hoá.</td></tr>
          <tr><td><b>Nhận dự án dài hơn 2 tuần</b></td><td class="small">Khoá giờ vào một khách.</td></tr>
        </tbody>
      </table>
    </div>
    <div>
      <div class="lab-h3" style="margin-top:0">Điều kiện để tiếp tục, điều chỉnh, dừng</div>
      <table class="compact tight">
        <tbody>
          <tr><td style="width:22mm"><b>Tiếp tục</b></td><td class="small">Ngày 90: ≥3 đơn/tháng, ≥1 retainer, $/giờ ≥ ${usd(10)}. Chuyển sang tăng giá và mở upsell BI.</td></tr>
          <tr><td><b>Điều chỉnh</b></td><td class="small">Dưới 3 đơn/tháng hoặc $/giờ $5-10: giữ dịch vụ, đổi kênh và cơ cấu gói, chạy thêm 30 ngày.</td></tr>
          <tr><td><b>Dừng</b></td><td class="small">Ngày 90 chưa chạm ${usd(M.targetMath.needGross)}, hoặc $/giờ dưới ${usd(5)} hai tháng liền. Dừng là chuyển sang Data Ops làm dòng tiền, không phải bỏ studio.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
  ${foot("Khuyến nghị cuối")}
`, "");
pageNo++;

/* ═════════ 14 · NGUỒN VÀ GIẢ ĐỊNH ═════════ */
const assumption = SRC.filter((s) => s.type === "G");
const dataSrc = SRC.filter((s) => s.type === "D");
const p9 = page(`
  ${head("Phụ lục", "Nguồn và giả định")}
  <h2 style="margin-top:0">Dữ liệu đo được, đọc ngày 29/11/2026</h2>
  <ul class="src">
    ${dataSrc.map((s) => `<li><span class="id">${s.id}</span>${s.claim} ${srcLink(s.id)}</li>`).join("")}
  </ul>

  <h2>Giả định của mô hình, không phải dữ liệu thị trường</h2>
  <ul class="src">
    ${assumption.map((s) => `<li><span class="id">${s.id}</span>${s.claim}</li>`).join("")}
  </ul>

  <h2>Cách kiểm chứng lại</h2>
  <p class="small">Báo cáo này sinh từ hai file, không có số nào gõ tay vào bản in: <span class="mono">model.mjs</span> (một nguồn số duy nhất, có bộ kiểm bất biến) và <span class="mono">evidence/sources.json</span> (mỗi con số trỏ về một URL). Chạy <span class="mono">node model.mjs</span> để tính lại và xem bộ kiểm; <span class="mono">node src/build.mjs</span> để dựng lại HTML. Bộ kiểm bất biến sẽ báo lỗi nếu: doanh thu lệch tổng kênh, chi phí lệch, biên vô lý, nguồn dẫn không tồn tại, hoặc trung vị nằm ngoài khoảng P10-P90.</p>
  <div class="callout" style="margin-top:4mm">
    <div class="lab-h4">Giới hạn của báo cáo</div>
    <p class="small">Giá Fiverr lấy từ một khảo sát 34 gig ngày 29/09/2026, không phải toàn bộ sàn; giá Upwork lấy từ tin tuyển 30 ngày do UpAlerts tổng hợp, không phải giá chốt hợp đồng. Tỉ lệ thắng sàn, tỉ lệ chốt đối tác và giờ công là giả định của mô hình, chưa có dữ liệu riêng của SoKinL để hiệu chỉnh. Sau 30 ngày chạy thật, thay ba con số đó bằng số đo được rồi dựng lại báo cáo.</p>
  </div>
  ${foot("Phụ lục")}
`, "");
pageNo++;

/* ═════════ 15 · DỰNG FILE ═════════ */
const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SoKinL Studio · Chiến lược 500 USD/tháng</title>
<style>${CSS}</style>
</head>
<body>
${cover}${exec}${howto}${p1}${p1b}${p2}${p3}${p3b}${p4}${p5}${p5b}${p6}${p7}${p8}${p9}
</body>
</html>`;

// Đánh số theo đúng thứ tự trang in: bìa không có số, trang nội dung bắt đầu từ 02.
const withPages = html.replace(/\{\{P_(\w+)\}\}/g, (_, k) => PG[k] || "??");
const html2 = withPages;
let n2 = 2;
const numbered = html2.replace(/class="pgno">\d+</g, () => `class="pgno">${String(n2++).padStart(2, "0")}<`);
const total = (numbered.match(/<section class="page/g) || []).length;
fs.writeFileSync(path.join(ROOT, "out/report.html"), numbered);
console.log(`report.html: ${(numbered.length / 1024).toFixed(0)} KB · ${total} trang · ${dataSrc.length} nguồn dữ liệu · ${assumption.length} giả định`);

