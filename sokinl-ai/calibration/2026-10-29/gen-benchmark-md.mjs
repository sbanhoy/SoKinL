// Render CONTENT-BENCHMARK.md from bench/results.json + human scores.
// usage: node gen-benchmark-md.mjs
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(path.join(here, "bench/results.json"), "utf8"));

const SCORES = {
  d1: { hook: 7, natural: 6, specs: 10, note: "Hook đánh vào nỗi mang nhiều củ sạc nhưng chưa chạm túi tiền; 2 câu giá đọc rõ, giữ đủ 4/4 thông số. Câu s04 bị cắt cụt (“…dùng lần”)." },
  d2: { hook: 7, natural: 5, specs: 10, note: "Hook đúng nỗi đau đứt sợi, giữ đủ 4/4 thông số (300mm/s, 1kg, 0.02mm, 280k). Nhưng văn còn máy: “đảm bảo lớp nhựa ép khít, không bong”, “trước khi khổ nhựa bị hết” sai từ, CTA “Nhấn mua ngay giờ này” gượng." },
  d3: { hook: 6, natural: 4, specs: 10, note: "Hook ổn nhưng chung; không quy 5% ra con số lãi cụ thể. Sai từ (“ăn dại”), sáo ngữ (“lãi cao ngất ngưởng”), CTA lạc (“Inbox mẹ kế tài chính”)." },
  d4: { hook: 6, natural: 3, specs: 4, note: "Worst case: s02 gãy câu “Vì M4 dùng kiến trúc đồng”; tự bịa “mười hai oát” (12W) bằng chữ nên Fact Gate không bắt; bỏ cả 16GB lẫn 14 triệu vì không nằm trong bộ đơn vị trích xuất." },
  d5: { hook: 7, natural: 7, specs: 10, note: "Tự nhiên nhất trong 5 đề; đủ 450k + các tính từ đúng đề (sánh đặc, thơm dịu, Đồng Văn). CTA “inbox” hơi quảng cáo nhưng chấp nhận được." },
};
const WEIGHTS = { hook: 0.3, natural: 0.4, specs: 0.3 };
const overall = (s) => Number((s.hook * WEIGHTS.hook + s.natural * WEIGHTS.natural + s.specs * WEIGHTS.specs).toFixed(1));
const AVERAGE = Number((data.results.reduce((a, r) => a + overall(SCORES[r.id]), 0) / data.results.length).toFixed(1));

const lines = [];
lines.push("# CONTENT-BENCHMARK — `gemma4:e4b-it-qat` sau khi dạy Few-Shot + khóa thông số");
lines.push("");
lines.push(`> Chạy ngày ${new Date().toISOString().slice(0, 10)} · engine \`ollama-llm\` (Ollama local, model 7.5B Q4_0, không cloud key) · prompt mới trong \`sokinl-ai/app/tools/simple-draft.mjs\` (4–5 cảnh nhân quả + 2 few-shot + mandatory_tokens + Fact-Preservation Gate).`);
lines.push("> Mỗi đề chạy qua đúng pipeline thật `draftProject()`; artifact gốc: `sokinl-ai/calibration/2026-10-29/bench/results.json`.");
lines.push("");
lines.push("## Bảng tổng hợp");
lines.push("");
lines.push("| Đề | Kit / intent | Engine | Số cảnh | Thông số giữ | Số bịa | Hook | Tiếng Việt | Thông số | **Tổng (30/40/30)** |");
lines.push("|---|---|---|---|---|---|---|---|---|---|");
for (const r of data.results) {
  const s = SCORES[r.id];
  const m = r.metrics;
  const specs = m.specsTotal ? `${m.specsKept}/${m.specsTotal}` : "n/a";
  lines.push(`| ${r.id.toUpperCase()} | ${r.route.selected_kit} / ${r.route.intent} | \`${r.engine}\` | ${r.scenes.length} | ${specs} | ${m.fabricated.length ? m.fabricated.join("; ") : "0"} | ${s.hook} | ${s.natural} | ${m.specsTotal ? s.specs : "n/a"} | **${overall(s)}** |`);
}
lines.push("");
lines.push(`**Điểm trung bình: ${AVERAGE}/10** (trọng số: Hook 30% · Tiếng Việt nói 40% · Giữ thông số 30%).`);
lines.push("");
lines.push("## Kịch bản đầy đủ từng đề");
lines.push("");
for (const r of data.results) {
  const s = SCORES[r.id];
  const m = r.metrics;
  lines.push(`### ${r.id.toUpperCase()} — ${r.label}`);
  lines.push("");
  lines.push(`- **Prompt:** "${r.prompt}"`);
  lines.push(`- **Route:** kit \`${r.route.selected_kit}\` · intent \`${r.route.intent}\` · style \`${r.route.style}\` · voice \`${r.route.voice}\` · runtime ${r.route.runtime}s`);
  lines.push(`- **Engine:** \`${r.engine}\` · title: "${r.title}" · thời gian draft: ${r.elapsedSec}s`);
  lines.push(`- **Storyboard types:** ${r.storyboardTypes.join(" → ")}`);
  lines.push(`- **Thông số bắt buộc:** ${m.specsTotal ? m.specsKeptRaw.map((x) => `\`${x}\``).join(", ") + ` — giữ ${m.specsKept}/${m.specsTotal}` : "không trích xuất được (đề không có giá/đơn vị đo)"}`);
  lines.push(`- **Số bịa phát hiện:** ${m.fabricated.length ? m.fabricated.join("; ") : "không (gate không thấy số bịa dạng chữ số)"}`);
  lines.push("");
  lines.push("| Cảnh | Voiceover (TTS đọc) | On-screen | Từ |");
  lines.push("|---|---|---|---|");
  for (const sc of r.scenes) lines.push(`| ${sc.id} | ${sc.voiceover} | ${sc.on_screen_text} | ${sc.words} |`);
  lines.push("");
  lines.push(`**Điểm:** Hook ${s.hook}/10 · Tiếng Việt ${s.natural}/10 · Thông số ${m.specsTotal ? s.specs : "n/a"}/10 → **${overall(s)}/10** — ${s.note}`);
  lines.push("");
}
lines.push("## Kết luận: `gemma4:e4b-it-qat` đã đủ dùng thương mại chưa?");
lines.push("");
lines.push("**Chưa.** Sau khi dạy Few-Shot + bật Fact-Preservation Gate, model đã sửa được lỗi nặng nhất — **giữ thông số**: trước calibration giữ 1/8 thông số (P1 chỉ còn 65W, P2 0/4), sau khi vá giữ **8/8 thông số giá/đo** trên 3 đề có thông số, đúng giá trị, không bịa số dạng chữ số. Nhưng chất lượng văn bản vẫn dưới ngưỡng đăng thương mại:");
lines.push("");
lines.push("1. **Câu bị cắt cụt** khi vượt 14–15 từ (d1 s04 “…dùng lần”; d2 s02/s04/s05) — dù đã ưu tiên cắt theo mệnh đề, model vẫn viết câu quá dài.");
lines.push("2. **Văn dịch máy / sáo ngữ** vẫn còn: “đảm bảo lớp nhựa ép khít, không bong”, “lãi cao ngất ngưởng”, “ăn dại”, “cấu hình khủng”.");
lines.push("3. **Câu gãy nghĩa** (d4 s02 “Vì M4 dùng kiến trúc đồng”) và **bịa số bằng chữ** (“mười hai oát” = 12W, Fact Gate chỉ bắt số dạng chữ số).");
lines.push("4. **Chiều sâu giải thích yếu**: d3 không quy 5% ra tiền lãi cụ thể; d4 không nêu 16GB/14 triệu; lập luận mới ở mức liệt kê.");
lines.push("");
lines.push("**Khuyến nghị:**");
lines.push("- Dùng `gemma4:e4b-it-qat` (tier `ollama-llm`) cho **bản nháp/offline/backup**, không dùng làm bản đăng chính.");
lines.push("- Bật **Cloud tier trả phí** cho bản thương mại: đặt `CLOUD_LLM_PROVIDER` / `CLOUD_LLM_API_KEY` / `CLOUD_LLM_MODEL` (OpenAI-compatible, OpenRouter, Anthropic hoặc Gemini) — code đã sẵn trong `simple-draft.mjs`; model cao cấp sẽ nhận cùng bộ prompt few-shot + Fact Gate này và thường xử lý câu 8–12 từ tốt hơn.");
lines.push("- Nếu buộc dùng local: hạ thanh ghi xuống **8–11 từ/cảnh** trong prompt (hiện 8–12) và bật retry siết hơn, vì lỗi cắt cụt xuất phát từ câu quá dài của model.");
lines.push("- Mở rộng Fact Gate cho **số viết bằng chữ** (mười hai, hai trăm ba mươi…) và thêm đơn vị bộ nhớ/tiền lớn (GB, TB, triệu) để bắt các trường hợp như d4.");

const out = path.resolve(here, "../../../CONTENT-BENCHMARK.md");
writeFileSync(out, lines.join("\n") + "\n");
console.log(`[saved] ${out} (${AVERAGE}/10 average)`);
