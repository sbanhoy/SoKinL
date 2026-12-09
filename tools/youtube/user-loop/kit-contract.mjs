// kit-contract.mjs — Cổng hợp đồng kit cho vòng lặp "người dùng thật" (ca 06h/17h).
//
// Vì sao có file này: vòng lặp mở Chrome dựng video cho kit của ngày. Nếu kit khai 16:9
// (`profile-intro`, `website-build-reel`) hoặc thiếu tài nguyên bắt buộc (`photos`, `clip`,
// `transcript`…), ta KHÔNG được dựng rồi kéo giãn thành 9:16 — phải chặn trước khi mở Chrome,
// ghi lý do, để ca 00h xoay sang kit kế.
//
// Nguồn dữ liệu (đọc thật, không bịa):
//   1. `sokinl-ai/app/kits.mjs`  → KITS[kitId].aspect, voiceDefault, requiredAssets
//   2. `sokinl-ai/data/kit-videos.json` → aspect của bản đã xuất bản (nguồn thứ hai, chỉ để đối chiếu)
//   3. thư mục tài nguyên của kit → có ảnh / clip / transcript thật hay không
//
// Toàn bộ hàm ở đây là hàm thuần (đọc file, không gọi mạng) để test offline bằng `node --test`.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { KITS } from "../../../sokinl-ai/app/kits.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

/** Kit khai 16:9 nhưng registry có thể chưa kịp cập nhật — danh sách dự phòng. */
export const HORIZONTAL_KITS = new Set(["profile-intro", "website-build-reel"]);

/**
 * Loại tài nguyên → đuôi file được coi là "đã có".
 * `requiredAssets` trong kits.mjs dùng đúng các khoá này; chuỗi mô tả dài (vd science-paper)
 * không khớp khoá nào nên bị coi là thiếu — cố ý bảo thủ: kit đó cần người chuẩn bị tay.
 */
export const ASSET_MATCHERS = {
  photos: [".jpg", ".jpeg", ".png", ".webp", ".heic", ".avif", ".gif"],
  clip: [".mp4", ".mov", ".m4v", ".webm"],
  footage: [".mp4", ".mov", ".m4v", ".webm"],
  transcript: [".srt", ".vtt", ".txt", ".md"],
  mascot: [".jpg", ".jpeg", ".png", ".webp", ".glb", ".gltf"],
};

/** Thư mục tài nguyên mặc định của kit (kho mẫu dùng chung, chỉ đọc). */
export function defaultSamplesDir(root, kitId) {
  return path.join(root, "kits", "kit-samples-1103", kitId, "assets", "raw");
}

function readJsonIf(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/** Quét đệ quy, trả về tập đuôi file (chữ thường, có dấu chấm). Không ném khi thư mục không có. */
export function extensionsIn(dir) {
  const out = new Set();
  const walk = (d) => {
    let entries;
    try {
      entries = fs.readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) out.add(path.extname(e.name).toLowerCase());
    }
  };
  walk(dir);
  return out;
}

function hasAssetKind(exts, kind) {
  const wanted = ASSET_MATCHERS[kind];
  if (!wanted) return false;
  for (const ext of wanted) if (exts.has(ext)) return true;
  return false;
}

/**
 * Hợp đồng của một kit.
 *
 * @param {string} kitId
 * @param {{ root?: string, kitsFile?: string, samplesDir?: string }} [opts]
 * @returns {{ kitId:string, ok:boolean, aspect:string, needAudio:boolean,
 *             missingAssets:string[], reason:string|null, voiceDefault:unknown,
 *             requiredAssets:string[], samplesDir:string, sources:string[] }}
 */
export function contractFor(kitId, opts = {}) {
  const root = opts.root ? path.resolve(opts.root) : ROOT;
  const kitsFile = opts.kitsFile ? path.resolve(opts.kitsFile) : path.join(root, "sokinl-ai", "data", "kit-videos.json");
  const samplesDir = opts.samplesDir ? path.resolve(opts.samplesDir) : defaultSamplesDir(root, kitId);

  const registryKit = KITS?.[kitId] || null;
  const published = readJsonIf(kitsFile)?.[kitId] || null;
  const known = Boolean(registryKit || published);
  const sources = [];
  if (registryKit) sources.push("sokinl-ai/app/kits.mjs");
  if (published) sources.push("sokinl-ai/data/kit-videos.json");

  // aspect: registry thắng, rồi bản đã xuất bản, rồi danh sách dự phòng, cuối cùng mặc định dọc.
  let aspect = registryKit?.aspect || published?.aspect || null;
  if (!aspect) aspect = HORIZONTAL_KITS.has(kitId) ? "16:9" : "9:16";

  const voiceDefault = registryKit ? registryKit.voiceDefault : null;
  const requiredAssets = Array.isArray(registryKit?.requiredAssets) ? registryKit.requiredAssets.slice() : [];
  // Chỉ kit khai tường minh voiceDefault === null mới được phép không tiếng (§7.6 của thiết kế).
  const needAudio = voiceDefault != null;

  const exts = extensionsIn(samplesDir);
  const missingAssets = [];
  for (const asset of requiredAssets) {
    const kind = String(asset);
    if (ASSET_MATCHERS[kind]) {
      if (!hasAssetKind(exts, kind)) missingAssets.push(kind);
    } else {
      // Chuỗi mô tả dài (vd "Một bài báo thật, mở được (DOI hoặc PDF)..."): không tự động xác nhận được.
      missingAssets.push(kind);
    }
  }

  let ok = true;
  let reason = null;
  if (!known) {
    ok = false;
    reason = "unknown_kit";
  } else if (aspect !== "9:16") {
    ok = false;
    reason = "aspect_not_vertical";
  } else if (missingAssets.length) {
    ok = false;
    reason = "missing_assets";
  }

  return {
    kitId,
    ok,
    aspect,
    needAudio,
    missingAssets,
    reason,
    voiceDefault,
    requiredAssets,
    samplesDir,
    sources,
  };
}
