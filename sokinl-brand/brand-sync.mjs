#!/usr/bin/env node
// brand-sync.mjs — đẩy bộ logo SoKinL Studio từ một nguồn (sokinl-brand/assets)
// vào mọi kit đang dùng, để video TẠO MỚI tự có logo mới. Không render gì cả.
//
//   node sokinl-brand/brand-sync.mjs --check   # chỉ báo, không ghi
//   node sokinl-brand/brand-sync.mjs           # ghi (có backup từng file trước khi sửa)
//
// Nguồn sự thật: sokinl-brand/assets/{logo-light-bg,logo-dark-bg,logo-mark,watermark}.png
// Đổi logo sau này: thay ảnh gốc trong assets/source, chạy make-logo-assets.sh, rồi chạy file này.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));          // sokinl-brand/
const ROOT = path.resolve(HERE, "..");                              // workspace
const ASSETS = path.join(HERE, "assets");
const SKILLS = process.env.SKILLS || path.join(os.homedir(), ".claude", "skills");
const WS_KITS = path.join(ROOT, "sokinl-ai", "kits");
const CHECK = process.argv.includes("--check");
const STAMP = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, 14);
const BACKUP = path.join(ROOT, "agentvid-kits-2026-10", "backup", `brand-sync-${STAMP}`);

const ASSET_FILES = ["logo-light-bg.png", "logo-dark-bg.png", "logo-mark.png"];
const BRAND_TAGLINE = "Làm video từ những gì bạn có.";
const NEW = {
  name: "SoKinL Studio",
  signature: "SoKinL Studio",
  tagline: "Create · Automate · Inspire",
  hudLabel: "SOKINL STUDIO",
  url: "studio.kimminso.com",
};
const OLD_URLS = new Set(["editor.kimminso.com", "sokinl.ai"]);

const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };
const exists = (p) => fs.existsSync(p);
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

let wrote = 0;
const report = [];
const touched = [];

function backupFile(file, label) {
  if (CHECK) return;
  const rel = label ? path.join(label, path.basename(file)) : path.basename(file);
  const dest = path.join(BACKUP, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(file, dest);
}

// Chỉ đổi DANH TÍNH, không đụng colors/signatureAt/outroLine…
function patchIdentity(obj) {
  const changed = [];
  const set = (k, v) => {
    if (obj[k] !== v) { obj[k] = v; changed.push(k); }
  };
  const isOurBrand = [obj.name, obj.signature, obj.hudLabel].some((v) => typeof v === "string" && /sokinl/i.test(v));
  if (!isOurBrand) return { changed, own: true };
  if (obj.name !== NEW.name) set("name", NEW.name);
  if (typeof obj.signature === "string" && obj.signature !== "" && obj.signature !== NEW.signature) set("signature", NEW.signature);
  if (obj.tagline === BRAND_TAGLINE) set("tagline", NEW.tagline);
  if (typeof obj.hudLabel === "string" && /SOKINL AI/i.test(obj.hudLabel)) set("hudLabel", NEW.hudLabel);
  if (OLD_URLS.has(obj.url)) set("url", NEW.url);
  return { changed, own: false };
}

function writeJson(file, obj, label) {
  backupFile(file, label);
  if (!CHECK) fs.writeFileSync(file, JSON.stringify(obj, null, 2) + "\n");
  wrote++;
  touched.push(file);
}

function copyAsset(src, dest, label) {
  if (!exists(dest)) return false;
  const a = fs.readFileSync(src);
  const b = exists(dest) ? fs.readFileSync(dest) : null;
  if (b && a.equals(b)) return false;
  backupFile(dest, label);
  if (!CHECK) fs.copyFileSync(src, dest);
  wrote++;
  touched.push(dest);
  return true;
}

function walk(dir, depth, out = []) {
  if (depth < 0 || !isDir(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    if (name.startsWith(".") || name === "node_modules") continue;
    const full = path.join(dir, name);
    if (isDir(full)) walk(full, depth - 1, out);
    else out.push(full);
  }
  return out;
}

function patchHardcodedFile(file, label) {
  const txt = fs.readFileSync(file, "utf8");
  if (!txt.includes("SoKinL AI")) return false;
  backupFile(file, label);
  if (!CHECK) fs.writeFileSync(file, txt.split("SoKinL AI").join("SoKinL Studio"));
  wrote++;
  touched.push(file);
  return true;
}

function syncKit(dir, name) {
  const slots = [path.join(dir, "template", "assets", "brand"), path.join(dir, "assets", "brand")].filter(isDir);
  const jsons = [path.join(dir, "brand.default.json"), path.join(dir, "brand.json")].filter(exists);
  const label = path.basename(dir);

  if (slots.length === 0 && jsons.length === 0) {
    report.push(["THIẾU SLOT", name, "không có thư mục logo, không có brand.json"]);
    return;
  }

  const row = [];
  for (const slot of slots) {
    for (const f of ASSET_FILES) copyAsset(path.join(ASSETS, f), path.join(slot, f), label) && row.push(f.replace(".png", ""));
    // watermark: chỉ copy vào đúng chỗ kit đã có watermark
    const wms = walk(dir, 3).filter((p) => path.basename(p) === "watermark.png" && p.startsWith(slot));
    for (const wm of wms) copyAsset(path.join(ASSETS, "watermark.png"), wm, label) && row.push("watermark");
  }
  for (const wm of walk(dir, 3).filter((p) => path.basename(p) === "watermark.png")) {
    if (!wm.includes(`${path.sep}template${path.sep}assets${path.sep}brand${path.sep}`)) {
      copyAsset(path.join(ASSETS, "watermark.png"), wm, label);
    }
  }

  let ownBrand = false, changedKeys = [];
  for (const jf of jsons) {
    const obj = readJson(jf);
    const { changed, own } = patchIdentity(obj);
    if (own) ownBrand = true;
    if (changed.length) { writeJson(jf, obj, label); changedKeys.push(...changed); }
  }

  let hard = 0;
  for (const f of walk(path.join(dir, "template"), 4)) {
    if (!/\.(js|mjs|cjs|jsx|ts|tsx|html|json|css)$/.test(f)) continue;
    if (patchHardcodedFile(f, label)) hard++;
  }

  if (ownBrand && slots.length === 0) {
    report.push(["BRAND RIÊNG", name, "giữ danh tính riêng, chỉ cập nhật nếu có logo"]);
  } else if (ownBrand) {
    report.push(["LOGO ONLY", name, "kit có brand riêng, đã thay logo PNG, giữ tên riêng"]);
  } else if (slots.length === 0) {
    report.push(["JSON ONLY", name, `đổi danh tính (${[...new Set(changedKeys)].join(",") || "không đổi"}), không có slot logo`]);
  } else {
    report.push(["SYNC", name, `logo ${[...new Set(row)].join("+") || "đã khớp"}; json ${[...new Set(changedKeys)].join(",") || "đã khớp"}${hard ? `; hardcode ${hard}` : ""}`]);
  }
}

function syncWorkspaceKit(dir, name) {
  const slot = path.join(dir, "engine", "assets", "brand");
  const json = path.join(dir, "engine", "brand.json");
  if (!isDir(slot) && !exists(json)) {
    report.push(["THIẾU SLOT", name, "workspace kit không có logo/brand"]);
    return;
  }
  const label = path.basename(dir);
  const row = [];
  if (isDir(slot)) for (const f of ASSET_FILES) copyAsset(path.join(ASSETS, f), path.join(slot, f), label) && row.push(f.replace(".png", ""));
  let changedKeys = [];
  if (exists(json)) {
    const obj = readJson(json);
    const { changed } = patchIdentity(obj);
    if (changed.length) { writeJson(json, obj, label); changedKeys = changed; }
  }
  let hard = 0;
  for (const f of walk(path.join(dir, "engine"), 3).filter((p) => /\.(js|mjs|jsx|ts|tsx|html)$/.test(p))) {
    if (patchHardcodedFile(f, label)) hard++;
  }
  report.push(["SYNC", name, `logo ${[...new Set(row)].join("+") || "đã khớp"}; json ${changedKeys.join(",") || "đã khớp"}${hard ? `; hardcode ${hard}` : ""}`]);
}

// ---------------------------------------------------------------- chạy
if (!exists(path.join(ASSETS, "logo-light-bg.png"))) {
  console.error("✗ thiếu asset. Chạy trước: bash sokinl-brand/make-logo-assets.sh");
  process.exit(1);
}

console.log(CHECK ? "CHẾ ĐỘ KIỂM TRA (không ghi file)\n" : `GHI THẬT (backup: ${path.relative(ROOT, BACKUP)})\n`);

const KIT_RE = /^(agentvid-|sokinl-kit-)/;
if (isDir(SKILLS)) {
  for (const name of fs.readdirSync(SKILLS).sort()) {
    const dir = path.join(SKILLS, name);
    if (!isDir(dir)) continue;
    if (!KIT_RE.test(name) && name !== "explainer-ai-for-business-music") continue;
    if (name.startsWith("sokinl-kit-")) {
      // sokinl-kit-* là playbook, template nằm ở kit agentvid tương ứng
      const hasTemplate = isDir(path.join(dir, "template"));
      if (!hasTemplate) continue;
    }
    syncKit(dir, name);
  }
}

if (isDir(WS_KITS)) {
  for (const name of fs.readdirSync(WS_KITS).sort()) {
    const dir = path.join(WS_KITS, name);
    if (!isDir(dir) || name.startsWith("_")) continue;
    syncWorkspaceKit(dir, `sokinl-ai/kits/${name}`);
  }
}

const width = Math.max(...report.map((r) => r[0].length));
for (const [status, name, detail] of report) console.log(`${status.padEnd(width)}  ${name.padEnd(40)}  ${detail}`);
const count = (s) => report.filter((r) => r[0] === s).length;
console.log(
  `\n${CHECK ? "sẽ ghi" : "đã ghi"} ${CHECK ? "" : touched.length + " file, "}${count("SYNC")} kit sync · ${count("LOGO ONLY")} kit brand riêng · ${count("JSON ONLY")} kit chỉ json · ${count("THIẾU SLOT")} kit thiếu slot`
);
console.log("Lưu ý: video ĐÃ render không đổi. Video tạo mới sau lệnh này mới lấy logo mới.");
