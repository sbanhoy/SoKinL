#!/usr/bin/env node
// nhan_m3.mjs: tách nhãn giây trong câu M3 trả về ("5.28s", "0.5s", "12s").
//
// Lỗi cũ ở tu_duyet_m3.mjs: /\d+(?:\.\d)?s/g chỉ cho 1 chữ số thập phân, nên "5.28s"
// khớp "28s" rồi bị coi là nhãn bịa (ok=false). Ở đây giữ nguyên nhãn như viết.
//
// Hàm thuần: không đọc file, không gọi mạng, không in gì.
//
// Nhãn hợp lệ = số (phần nguyên + phần thập phân tuỳ ý) rồi chữ "s", đứng riêng:
//  - không dính chữ/số phía trước: "P05s", "x5s" không phải nhãn;
//  - không dính chữ/số phía sau: "3seconds", "5.28sx" không phải nhãn;
//  - không cắt giữa số: "5.28s" ra "5.28s" (không ra "28s" hay "8s").
const NHAN = /(?<![\w.])\d+(?:\.\d+)?s(?!\w)/g;

/**
 * @param {string} chuoi câu M3 trả về (có thể null/rỗng)
 * @returns {string[]} nhãn giây theo đúng thứ tự xuất hiện, mỗi nhãn một lần
 */
export function trichNhan(chuoi) {
  if (typeof chuoi !== "string" || !chuoi) return [];
  const ra = [];
  const da = new Set();
  for (const m of chuoi.matchAll(NHAN)) {
    if (da.has(m[0])) continue;
    da.add(m[0]);
    ra.push(m[0]);
  }
  return ra;
}
