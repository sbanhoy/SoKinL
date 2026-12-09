#!/usr/bin/env node
// tools/night/result-check.mjs <RESULT.json>
// Kiểm RESULT.json của một run có đúng hợp đồng PROTOCOL v2 không.
// Hợp lệ khi: status ∈ done|failed|blocked · files là mảng · qc là mảng {cmd,status}.
// In lý do khi sai; exit 0 = hợp lệ, 1 = không hợp lệ, 2 = dùng sai/không đọc được file.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const ALLOWED_STATUS = ["done", "failed", "blocked"];

/**
 * @param {unknown} doc
 * @returns {{ok: boolean, errors: string[]}}
 */
export function checkResult(doc) {
  const errors = [];
  if (doc === null || typeof doc !== "object" || Array.isArray(doc)) {
    return { ok: false, errors: ["RESULT.json phải là một object JSON"] };
  }
  const r = /** @type {Record<string, unknown>} */ (doc);

  if (typeof r.status !== "string" || !ALLOWED_STATUS.includes(r.status)) {
    errors.push(
      `status phải là một trong ${ALLOWED_STATUS.join("|")} (đang là ${JSON.stringify(r.status)})`,
    );
  }

  if (!Array.isArray(r.files)) {
    errors.push("files phải là mảng đường dẫn file đã ghi");
  } else if (r.files.some((f) => typeof f !== "string" || f.trim() === "")) {
    errors.push("files chỉ được chứa chuỗi đường dẫn không rỗng");
  }

  if (!Array.isArray(r.qc)) {
    errors.push("qc phải là mảng các mục {cmd,status}");
  } else {
    if (r.qc.length === 0) errors.push("qc phải có ít nhất 1 mục {cmd,status}");
    r.qc.forEach((item, i) => {
      if (item === null || typeof item !== "object" || Array.isArray(item)) {
        errors.push(`qc[${i}] phải là object {cmd,status}`);
        return;
      }
      const q = /** @type {Record<string, unknown>} */ (item);
      if (typeof q.cmd !== "string" || q.cmd.trim() === "") {
        errors.push(`qc[${i}].cmd phải là chuỗi không rỗng`);
      }
      if (typeof q.status !== "string" || q.status.trim() === "") {
        errors.push(`qc[${i}].status phải là chuỗi không rỗng`);
      }
    });
  }

  return { ok: errors.length === 0, errors };
}

function main(argv) {
  const target = argv[2];
  if (!target) {
    console.error("usage: result-check.mjs <RESULT.json>");
    return 2;
  }
  let doc;
  try {
    doc = JSON.parse(fs.readFileSync(target, "utf8"));
  } catch (err) {
    console.error(`KHÔNG ĐỌC ĐƯỢC ${target}: ${err.message}`);
    return 2;
  }
  const { ok, errors } = checkResult(doc);
  if (ok) {
    console.log(`OK ${target} — status=${doc.status}, files=${doc.files.length}, qc=${doc.qc.length}`);
    return 0;
  }
  console.error(`KHÔNG HỢP LỆ ${target}:`);
  for (const e of errors) console.error(`  - ${e}`);
  return 1;
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (invokedDirectly) {
  process.exit(main(process.argv));
}
