// Đọc/ghi kho chủ đề kit video trên đĩa.
// Ghi atomic (file tạm rồi đổi tên) và giữ bản trước ở <file>.bak.json.
// Thuần, không gọi mạng, không phụ thuộc ngoài.

import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

/** Kho rỗng hợp lệ khi file chưa có. */
export function emptyBank() {
  return { schemaVersion: 1, updatedAt: new Date().toISOString(), kits: {} };
}

/**
 * Đọc kho từ file JSON.
 * File chưa có thì trả emptyBank(); file hỏng thì ném lỗi để không mất dấu vết.
 * @param {string} file
 * @returns {object}
 */
export function readBank(file) {
  let raw;
  try {
    raw = readFileSync(file, "utf8");
  } catch (err) {
    if (err && err.code === "ENOENT") return emptyBank();
    throw err;
  }
  const bank = JSON.parse(raw);
  if (!bank || typeof bank !== "object" || Array.isArray(bank)) {
    throw new Error(`kho chủ đề không hợp lệ (không phải object): ${file}`);
  }
  return bank;
}

/**
 * Ghi kho xuống file: giữ bản cũ ở <file>.bak.json, ghi file tạm rồi đổi tên.
 * Không sửa object truyền vào.
 * @param {string} file
 * @param {object} bank
 */
export function writeBank(file, bank) {
  const dir = dirname(file);
  mkdirSync(dir, { recursive: true });

  // Giữ bản cũ trước khi ghi đè (lần ghi đầu chưa có file thì bỏ qua).
  let previous = null;
  try {
    previous = readFileSync(file, "utf8");
  } catch (err) {
    if (!(err && err.code === "ENOENT")) throw err;
  }
  if (previous !== null) writeFileSync(`${file}.bak.json`, previous);

  const payload = `${JSON.stringify(bank, null, 2)}\n`;
  const tmp = `${file}.tmp`;
  try {
    writeFileSync(tmp, payload);
    renameSync(tmp, file);
  } finally {
    rmSync(tmp, { force: true });
  }
}
