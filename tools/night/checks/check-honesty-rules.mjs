#!/usr/bin/env node
// Bộ kiểm: AGENTS.md phải giữ đủ các luật trung thực + kiểm theo rủi ro.
// 08/12/2026 (anh Long lệnh "Sửa bộ kiểm"): AGENTS.md gọt 04/12 chỉ giữ tên luật, nên mốc thang
// kiểm và luật "sửa trước, giải thích sau" được dò trong bản đầy đủ (cột thứ tư = "note").
// Tác giả: DSH (chỉ huy), 29/11/2026. Worker KHÔNG được sửa file này (gate-lock).
//
//   node tools/night/checks/check-honesty-rules.mjs
//
// Vì sao: repo system_prompts_leaks cho thấy ba hãng đều có luật cấm làm giả màu xanh
// (amp-code: "don't suppress failing checks to manufacture a green result"), luật kiểm
// theo blast radius, và luật im lặng khi việc suôn sẻ. AGENTS.md cũ thiếu cả ba.
// Luật không có máy kiểm thì lần gọn file sau sẽ bị cắt mất.
//
// Exit 0 = đủ, 1 = thiếu luật, 2 = không thấy file.
// Chỉ đọc file, không gọi mạng, không gọi LLM.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS = path.resolve(HERE, "..", "..", "..");
const AGENTS = path.join(WS, "AGENTS.md");
const NOTE = path.join(WS, "map/quy-trinh/trung-thuc-va-nghiem-thu.md");

if (!fs.existsSync(AGENTS)) {
  console.error(`không thấy ${AGENTS}`);
  process.exit(2);
}

const s = fs.readFileSync(AGENTS, "utf8");
const nText = fs.existsSync(NOTE) ? fs.readFileSync(NOTE, "utf8") : "";

// Mỗi mục: [tên, regex, vì sao không được mất, nơi dò ("note" = bản đầy đủ, bỏ trống = AGENTS.md)]
const CAN = [
  [
    "báo cáo trung thực",
    /báo (cáo )?đúng sự thật/i,
    "không có thì agent lại báo xanh khi output đỏ",
  ],
  [
    "cấm ép màu xanh",
    /hard-code[^.\n]{0,40}ép xanh|hard-code[^.\n]{0,40}ép ra màu xanh/i,
    "không có thì agent sửa test cho khớp code sai",
  ],
  [
    "cấm gọi việc dở là xong",
    /cấm gọi việc dở là xong|gọi việc dở/i,
    "không có thì 'xong' mất nghĩa",
  ],
  [
    "kiểm theo độ rủi ro",
    /kiểm theo độ rủi ro/i,
    "không có thì agent kiểm quá tay mọi việc hoặc bỏ kiểm việc rủi ro",
  ],
  ["nêu mốc chính tả", /chính tả khỏi kiểm|chính tả[^\n]*Không cần/i, "mất mốc thấp nhất của thang", "note"],
  ["nêu mốc cục bộ", /cục bộ kiểm hẹp|cục bộ[^\n]*check hẹp/i, "mất mốc giữa của thang", "note"],
  ["nêu mốc rộng", /hợp đồng chung kiểm rộng|hợp đồng chung mới kiểm rộng|hợp đồng chung[^\n]*Kiểm rộng/i, "mất mốc cao của thang", "note"],
  [
    "không tường thuật việc suôn sẻ",
    /không tường thuật việc suôn sẻ/i,
    "không có thì agent kể lại mọi bước thành công, tốn token",
  ],
  [
    "nhận lỗi không tự hạ",
    /nhận lỗi, không tự hạ/i,
    "không có thì agent xin lỗi tràn lan hoặc giải thích thay vì sửa (nguồn: OpenAI, Anthropic)",
  ],
  [
    "sửa trước, giải thích sau",
    /anh chỉ ra sai|anh muốn sửa/i, 
    "không có thì agent coi lời sửa của anh là câu hỏi rồi ngồi giải thích",
    "note",
  ],
  [
    "luật chống tự bịa",
    /không tự bịa luật/i,
    "không có thì agent tự dựng rào cản rồi khen mình cẩn thận",
  ],
  [
    "con trỏ tới bản đầy đủ",
    /trung-thuc-va-nghiem-thu\.md/,
    "mất con trỏ thì bản giải thích dài thành mồ côi",
  ],
];

let thieu = 0;
for (const [ten, rx, viSao, noi] of CAN) {
  const ok = rx.test(noi === "note" ? nText : s);
  console.log(`${ok ? "PASS" : "FAIL"} ${ten}${ok ? "" : ` — ${viSao}`}`);
  if (!ok) thieu++;
}

// Bản đầy đủ phải tồn tại và có 4 mục.
let noteOk = false;
if (fs.existsSync(NOTE)) {
  const n = fs.readFileSync(NOTE, "utf8");
  const muc = (n.match(/^## /gm) || []).length;
  noteOk = muc >= 4;
  console.log(`${noteOk ? "PASS" : "FAIL"} bản đầy đủ có ${muc} mục (cần ≥4)`);
} else {
  console.log("FAIL không thấy map/quy-trinh/trung-thuc-va-nghiem-thu.md");
}
if (!noteOk) thieu++;

console.log(`KẾT LUẬN: ${thieu === 0 ? "PASS" : "FAIL"} (${thieu} thiếu)`);
process.exit(thieu === 0 ? 0 : 1);
