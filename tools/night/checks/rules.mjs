// rules.mjs — trích "mệnh đề luật" từ một file luật, để so trước/sau khi rút gọn.
// Mỗi dòng có nội dung quy phạm → chuẩn hoá (bỏ markdown, gộp khoảng trắng) → lấy dấu vân tay.
import fs from "node:fs";
import crypto from "node:crypto";

const KW = /(cấm|Cấm|CẤM|không|Không|KHÔNG|phải|chỉ|bắt buộc|luôn|Đừng|đừng|duyệt|giữ)/;

export function rules(file) {
  const out = [];
  for (const ln of fs.readFileSync(file, "utf8").split("\n")) {
    let t = ln.trim();
    if (!t || t.startsWith("#") || t.startsWith("|") || t.startsWith("```") || t === "---") continue;
    if (!KW.test(t)) continue;
    t = t
      .replace(/^[-*>]\s*/, "")
      .replace(/^\d+\.\s*/, "")
      .replace(/`/g, "")
      .replace(/\*\*/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (t.length < 8) continue;
    out.push(t);
  }
  return out;
}

// Từ khoá nhận diện: bỏ dấu, chỉ chữ+số, lấy token >=4 ký tự.
export function tokens(text) {
  return new Set(
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s/._-]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4)
  );
}

if (process.argv[2] === "--json") {
  console.log(JSON.stringify(rules(process.argv[3]), null, 1));
}
