// core-apply.mjs — áp lõi pipeline dùng chung + lớp phủ Engine Motion v2 vào project vừa tạo (task c17-apply-core).
//
// Hợp đồng (check-apply-core.mjs kiểm đúng API này):
//   readCoreConfig(coreRoot)      -> đọc <coreRoot>/core.json MỖI LẦN gọi; thiếu/hỏng -> tắt hết kit.
//   applyCore(dir, kitId, opts)   -> đồng bộ, KHÔNG BAO GIỜ throw (lỗi -> {applied:false, reason}).
//
// Nguyên tắc: chỉ chép đè file mà project ĐANG CÓ (không thêm script lạ vào project), trừ file phụ thuộc
// mà file lõi import — file đó phải có mặt, thiếu thì tạo thư mục rồi chép. Lớp phủ chép đúng đường dẫn
// tương đối, bỏ roles.json (chỉ dùng để đo hình học, không thuộc project).
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP_DIR = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_DIR = path.resolve(APP_DIR, "..");
export const WORKSPACE = process.env.SOKINL_WORKSPACE
  ? path.resolve(process.env.SOKINL_WORKSPACE)
  : path.resolve(STUDIO_DIR, "..");
export const DEFAULT_CORE_ROOT = path.join(WORKSPACE, "sokinl-core");

const DEFAULT_CONFIG = { enabledKits: [], pipeline: true, overlays: true };
const SCRIPTS_ROOT = (coreRoot) => path.join(coreRoot, "pipeline", "scripts");
const OVERLAY_ROOT = (coreRoot, kitId) => path.join(coreRoot, "engines", "motion", "overlays", kitId);
const KIT_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,60}$/;

function cloneDefault() {
  return { enabledKits: [], pipeline: true, overlays: true };
}

function normaliseConfig(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return cloneDefault();
  return {
    enabledKits: Array.isArray(raw.enabledKits) ? raw.enabledKits.map((k) => String(k)) : [],
    // Cờ chỉ tắt khi ghi rõ false — thiếu khoá thì bật (mặc định an toàn như server đọc pipeline.json).
    pipeline: raw.pipeline !== false,
    overlays: raw.overlays !== false,
  };
}

/** Đọc cấu hình lõi từ <coreRoot>/core.json. Không cache: mỗi lần gọi đọc lại đĩa. */
export function readCoreConfig(coreRoot = DEFAULT_CORE_ROOT) {
  try {
    const raw = JSON.parse(readFileSync(path.join(String(coreRoot), "core.json"), "utf8"));
    return normaliseConfig(raw);
  } catch {
    return cloneDefault();
  }
}

/** Chuẩn hoá đường dẫn tương đối; trả null nếu rỗng hoặc có đoạn .. (chặn thoát khỏi project). */
function safeRel(rel) {
  const cleaned = String(rel ?? "")
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/^\/+/, "");
  if (!cleaned) return null;
  if (cleaned.split("/").some((s) => !s || s === "." || s === "..")) return null;
  return cleaned;
}

function isFile(p) {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
}

function isDir(p) {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}

/** Nguồn lõi cho một mục MANIFEST + đích trong project (cùng thứ tự ưu tiên với bộ kiểm của Claude). */
function coreSourceFor(coreRoot, entry, target) {
  const pipeline = path.join(coreRoot, "pipeline");
  const candidates = [];
  if (target) candidates.push(path.join(pipeline, target));
  if (entry.path) {
    candidates.push(path.join(pipeline, entry.path));
    candidates.push(path.join(SCRIPTS_ROOT(coreRoot), entry.path));
  }
  if (entry.name) candidates.push(path.join(SCRIPTS_ROOT(coreRoot), entry.name));
  return candidates.find((p) => isFile(p)) || null;
}

/** Đường dẫn trong project cho một file nằm dưới <core>/pipeline/scripts. */
function projectRelForCoreFile(coreRoot, coreFile) {
  const root = SCRIPTS_ROOT(coreRoot);
  const rel = path.relative(root, coreFile);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) return null;
  return safeRel(`scripts/${rel.split(path.sep).join("/")}`);
}

function copyInto(projectDir, rel, source, files) {
  const dst = path.join(projectDir, ...rel.split("/"));
  mkdirSync(path.dirname(dst), { recursive: true });
  copyFileSync(source, dst);
  files.push(rel);
}

/**
 * Áp lõi + lớp phủ vào projectDir.
 * force = "v1" -> không làm gì; "v2" -> áp; không có -> áp khi kitId nằm trong core.json enabledKits.
 */
export function applyCore(projectDir, kitId, { coreRoot = DEFAULT_CORE_ROOT, force } = {}) {
  const empty = { applied: false, reason: "", scripts: [], overlays: [], engine: null };
  try {
    const root = path.resolve(String(coreRoot || DEFAULT_CORE_ROOT));
    const dir = path.resolve(String(projectDir || ""));
    if (!projectDir || !isDir(dir)) return { ...empty, reason: "project không tồn tại hoặc không phải thư mục" };
    if (force === "v1") return { ...empty, reason: "engine v1 — không áp lõi" };
    if (force !== undefined && force !== "v2") return { ...empty, reason: `force "${String(force)}" không hợp lệ` };
    const kit = String(kitId || "");
    const cfg = readCoreConfig(root);
    if (force !== "v2" && !cfg.enabledKits.includes(kit)) {
      return { ...empty, reason: `kit "${kit}" chưa bật trong core.json` };
    }

    const manifestPath = path.join(root, "pipeline", "MANIFEST.json");
    const manifestRaw = readFileSync(manifestPath, "utf8");
    const manifest = JSON.parse(manifestRaw);
    const entries = Array.isArray(manifest.files) ? manifest.files : [];
    const coreSha = createHash("sha256").update(manifestRaw).digest("hex");

    const files = [];
    const copied = new Set(); // đích tương đối đã chép
    const pending = []; // file lõi cần dò import (để chép file phụ thuộc)

    // (a1) File họ script theo `targets`: chỉ chép đè khi project đang có đúng đường dẫn đó.
    if (cfg.pipeline) {
      for (const entry of entries) {
        for (const target of Array.isArray(entry.targets) ? entry.targets : []) {
          const rel = safeRel(target);
          if (!rel || copied.has(rel)) continue;
          if (!isFile(path.join(dir, ...rel.split("/")))) continue; // không thêm script project chưa có
          const source = coreSourceFor(root, entry, target);
          if (!source) continue;
          copyInto(dir, rel, source, files);
          copied.add(rel);
          pending.push(source);
        }
      }

      // (a2) File phụ (role=dep) đã có sẵn trong project: đồng bộ theo lõi.
      for (const entry of entries) {
        if (Array.isArray(entry.targets) && entry.targets.length) continue;
        const rel = safeRel(entry.path);
        if (!rel) continue;
        const dstRel = rel.startsWith("scripts/") ? rel : `scripts/${rel}`;
        if (copied.has(dstRel)) continue;
        if (!isFile(path.join(dir, ...dstRel.split("/")))) continue;
        const source = coreSourceFor(root, entry, null);
        if (!source) continue;
        copyInto(dir, dstRel, source, files);
        copied.add(dstRel);
        pending.push(source);
      }

      // (a3) File phụ mà file lõi import: phải có mặt, thiếu thư mục thì tạo rồi chép (đệ quy).
      while (pending.length) {
        const coreFile = pending.pop();
        let text = "";
        try {
          text = readFileSync(coreFile, "utf8");
        } catch {
          continue;
        }
        for (const m of text.matchAll(/["'](\.{1,2}\/[^"'\n]+)["']/g)) {
          const spec = m[1].split("?")[0].split("#")[0];
          const abs = path.resolve(path.dirname(coreFile), spec);
          if (!isFile(abs)) continue;
          const rel = projectRelForCoreFile(root, abs);
          if (!rel || copied.has(rel)) continue;
          copyInto(dir, rel, abs, files);
          copied.add(rel);
          pending.push(abs);
        }
      }
    }

    // (b) Lớp phủ Engine Motion v2: chép đúng cây tương đối, trừ roles.json (chỉ dùng để đo).
    const overlays = [];
    const overlayRoot = OVERLAY_ROOT(root, kit);
    if (cfg.overlays && KIT_RE.test(kit) && isDir(overlayRoot)) {
      const walk = (base, relBase) => {
        for (const e of readdirSync(path.join(base, relBase), { withFileTypes: true })) {
          const rel = relBase ? `${relBase}/${e.name}` : e.name;
          const full = path.join(base, rel);
          if (e.isDirectory()) {
            walk(base, rel);
          } else if (e.isFile() && e.name !== "roles.json") {
            const relSafe = safeRel(rel);
            if (!relSafe) continue;
            copyInto(dir, relSafe, full, overlays);
          }
        }
      };
      walk(overlayRoot, "");
    }

    // (c) Dấu engine: đọc được bằng máy, biết project đang chạy lõi nào.
    const engine = {
      engine: "motion-v2",
      core: coreSha,
      kit,
      files,
      at: new Date().toISOString(),
    };
    mkdirSync(path.join(dir, "data"), { recursive: true });
    writeFileSync(path.join(dir, "data", "engine.json"), JSON.stringify(engine, null, 2) + "\n");

    return {
      applied: true,
      reason: force === "v2" ? "ép engine v2" : `kit "${kit}" bật trong core.json`,
      scripts: files,
      overlays,
      engine,
    };
  } catch (err) {
    return { ...empty, reason: err?.message || String(err) };
  }
}
