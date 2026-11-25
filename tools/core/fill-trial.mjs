// fill-trial.mjs — viết thử "điền lại bảng hình" bằng LLM thật + duyệt nội dung, KHÔNG dựng. Chạy trong WS:
//   node tools/core/fill-trial.mjs --out /tmp/fill [--only kit,kit] [--patch]
import { mkdirSync, cpSync, existsSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import path from "node:path";
const arg = (n, d = "") => { const i = process.argv.indexOf("--" + n); return i > -1 ? process.argv[i + 1] : d; };
const OUT = arg("out", "/tmp/fill"), only = arg("only") ? arg("only").split(",") : null;
const T = [
  ["hiring", "Tuyển phụ bếp cho quán cơm tấm quận 7. Lương 8 triệu, bao ăn 2 bữa, làm ca sáng. Cần chăm, sạch sẽ. Nhắn Zalo để nộp, hạn 30/11."],
  ["hiring", "Tuyển nhân viên trực page cho shop quần áo"],
  ["product-launch", "Ra mắt bình giữ nhiệt tre 500 ml giá 220 nghìn. Giữ nóng 8 tiếng, nắp tre tự nhiên. Đặt qua Zalo."],
  ["product-launch", "Ra mắt nến thơm quế cam làm tay, 150k một hũ, đặt qua Zalo"],
  ["learning-path", "Lộ trình tự học Excel 4 tuần cho người mới"],
  ["learning-path", "Lộ trình tập plank cho người ngồi văn phòng"],
  ["myth-busting", "Uống nước đá sau khi ăn có hại dạ dày không?"],
  ["myth-busting", "Tắt máy lạnh rồi bật lại có tốn điện hơn để chạy liên tục không?"],
  ["system-decode", "Một khoản chuyển tiền liên ngân hàng đi qua những bước nào"],
  ["system-decode", "Nước máy từ sông tới vòi nhà mình đi qua đâu"],
  ["whiteboard-draw", "Giải thích lãi kép bằng ví dụ gửi tiết kiệm"],
  ["whiteboard-draw", "Vì sao quỹ khẩn cấp quan trọng"],
  ["animated-lecture", "Cách đọc nhanh mà vẫn nhớ"],
  ["animated-lecture", "Cách lập ngân sách chi tiêu gia đình"],
].filter(([k]) => !only || only.includes(k));
const one = async ([kit, prompt], i) => {
  const dir = path.join(OUT, `${kit}-${i}`); rmSync(dir, { recursive: true, force: true }); mkdirSync(path.join(dir, "data"), { recursive: true });
  cpSync(`kits/kit-${kit}/data`, path.join(dir, "data"), { recursive: true });
  const { BOARD_SPECS } = await import(path.resolve("sokinl-ai/app/tools/board-specs.mjs"));
  const { fillProject } = await import(path.resolve("sokinl-ai/app/tools/board-fill.mjs"));
  const { reviewDraft } = await import(path.resolve("sokinl-ai/app/tools/content-review.mjs"));
  const t0 = Date.now(); let facts = "-";
  if (BOARD_SPECS[kit].mode === "knowledge") { const { spawn } = await import("node:child_process"); await new Promise((r) => spawn("node", ["sokinl-ai/app/tools/research.mjs", "--project", dir, "--prompt", prompt, "--kit", kit], { stdio: "ignore", timeout: 90000 }).on("close", r)); try { facts = JSON.parse((await import("node:fs")).readFileSync(path.join(dir, "data/research.json"))).facts?.length ?? 0; } catch {} }
  try {
    const r = await fillProject({ dir, kit, prompt });
    const t1 = Date.now();
    let v = await reviewDraft({ dir, prompt, kitId: kit }), first = v.verdict;
    if (v.verdict === "block" || v.verdict === "fail" || v.blocking?.length) {
      try { await fillProject({ dir, kit, prompt, feedback: `Bản trước bị duyệt nội dung chặn: ${v.blocking.join("; ")}`.slice(0, 1500) }); const b1 = v.blocking; v = await reviewDraft({ dir, prompt, kitId: kit }); v.b1 = b1; } catch (e) { v = { ...v, reason: e.message }; }
    }
    return `${kit}-${i} | nguồn ${facts} | điền ${r.calls} lượt ${Math.round((t1 - t0) / 1000)}s | duyệt ${first}→${v.verdict} | "${r.title}"${v.b1 ? "\n   chặn1: " + v.b1.join(" ; ").slice(0, 500) : ""}${v.blocking?.length ? "\n   chặn2: " + v.blocking.join(" ; ").slice(0, 500) : ""}${v.reason ? "\n   lý do: " + String(v.reason).slice(0, 200) : ""}`;
  } catch (e) { return `${kit}-${i} | nguồn ${facts} | LỖI ${Math.round((Date.now() - t0) / 1000)}s: ${e.message.slice(0, 600)}`; }
};
const q = T.map((x, i) => [x, i]); const work = async () => { while (q.length) { const [x, i] = q.shift(); console.log(await one(x, i)); } };
await Promise.all([work(), work(), work()]);
console.log("XONG");