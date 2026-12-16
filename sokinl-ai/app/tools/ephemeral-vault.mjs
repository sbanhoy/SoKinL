/**
 * SOKINL STUDIO — CLIENT-OWNED STORAGE & EPHEMERAL MAC MINI VAULT ENGINE
 * ----------------------------------------------------------------------
 * Triết lý:
 * - "Không giữ data vĩnh viễn tại Mac mini nữa — Data phải nằm ở máy tính, laptop,
 *    điện thoại hoặc Cloud riêng của người dùng!"
 * - Mac mini chỉ đóng vai trò "Trạm Render Tạm Thời (Ephemeral Compute Node)":
 *   1. Khi người dùng nhập thông tin & bấm Tạo Video -> Studio đóng gói thành 1 Project riêng.
 *   2. Toàn bộ cấu trúc Project (data/intake.json, data/plan.json, review/framejam-store,
 *      out/versions/v1.mp4, sub.srt, poster.jpg) được đóng gói thành gói `.sokinl-project.zip`
 *      và/hoặc `client-vault-package.json` để trình duyệt lưu ngay vào:
 *      - IndexedDB (`SoKinLClientVault`) trên máy tính / laptop / điện thoại của người dùng
 *      - Thư mục ổ cứng máy người dùng (qua File System Access API `showDirectoryPicker`)
 *      - File `.sokinl.zip` tải trực tiếp về máy hoặc đẩy lên Google Drive / iCloud / S3 riêng.
 *   3. Khi người dùng muốn mở lại Project để chỉnh sửa trên trình dựng SoKinL AI mà Mac mini đã dọn
 *      bộ nhớ tạm, trình duyệt/MCP chỉ cần gửi gói `importProjectBundle` lên để Mac mini
 *      khôi phục (re-hydrate) tức thì vào vùng nhớ tạm, mở trình dựng SoKinL AI và tự xóa sau TTL!
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

// Mặc định 2 giờ theo Luật Bất Biến #2 của BIG UPDATE v12 (quét mỗi 5 phút trong server.mjs).
const DEFAULT_EPHEMERAL_TTL_MS = 2 * 60 * 60 * 1000;
const ephemeralRegistry = new Map();

/**
 * Sổ đăng ký project tạm được ghi xuống `data/ephemeral.json` để sống sót qua lần restart.
 * Không có file này thì sau khi restart Mac mini sẽ "quên" project cũ và không bao giờ dọn
 * chúng nữa — trái với luật Zero Permanent Server Retention.
 */
const STATE_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "data", "ephemeral.json");

function loadRegistryFromDisk() {
  try {
    if (!fs.existsSync(STATE_FILE)) return;
    const raw = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
    const entries = Array.isArray(raw?.projects) ? raw.projects : [];
    for (const e of entries) {
      if (!e || !e.projectId || !e.projectDir) continue;
      ephemeralRegistry.set(e.projectId, {
        projectId: e.projectId,
        projectDir: e.projectDir,
        touchedAt: Number(e.touchedAt) || Date.now(),
        expiresAt: Number(e.expiresAt) || Date.now() + DEFAULT_EPHEMERAL_TTL_MS,
      });
    }
  } catch (err) {
    console.warn("[EphemeralVault] Không đọc được sổ project tạm:", err.message);
  }
}

function persistRegistryToDisk() {
  try {
    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    const payload = {
      updatedAt: new Date().toISOString(),
      ttlMs: DEFAULT_EPHEMERAL_TTL_MS,
      projects: [...ephemeralRegistry.values()].map((e) => ({
        projectId: e.projectId,
        projectDir: e.projectDir,
        touchedAt: e.touchedAt,
        expiresAt: e.expiresAt,
      })),
    };
    fs.writeFileSync(STATE_FILE, JSON.stringify(payload, null, 2), "utf8");
  } catch (err) {
    console.warn("[EphemeralVault] Không ghi được sổ project tạm:", err.message);
  }
}

loadRegistryFromDisk();

/**
 * Đánh dấu 1 project là tạm thời (ephemeral) trên Mac mini để tự động dọn dẹp
 */
export function registerEphemeralProject(projectId, projectDir, ttlMs = DEFAULT_EPHEMERAL_TTL_MS) {
  if (!projectId || !projectDir) return;
  const expiresAt = Date.now() + Math.max(60_000, Number(ttlMs) || DEFAULT_EPHEMERAL_TTL_MS);
  ephemeralRegistry.set(projectId, {
    projectId,
    projectDir,
    touchedAt: Date.now(),
    expiresAt
  });
  persistRegistryToDisk();
}

/**
 * Gia hạn thời gian sống tạm thời khi người dùng đang mở trình dựng SoKinL AI edit dở
 */
export function touchEphemeralProject(projectId, ttlMs = DEFAULT_EPHEMERAL_TTL_MS) {
  const entry = ephemeralRegistry.get(projectId);
  if (entry) {
    entry.touchedAt = Date.now();
    entry.expiresAt = Date.now() + Math.max(60_000, Number(ttlMs) || DEFAULT_EPHEMERAL_TTL_MS);
    persistRegistryToDisk();
  }
}

/**
 * Xóa ngay lập tức dữ liệu Project khỏi ổ cứng Mac mini (sau khi người dùng đã lưu về máy/Cloud)
 */
export function purgeProjectFromServerDisk(projectId, workspaceDir) {
  const safeId = String(projectId || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!safeId) return { ok: false, error: "Invalid projectId" };
  // QC-1000 TC-0023: thiếu workspaceDir phải trả lỗi có kiểm soát, không ném TypeError ra ngoài.
  if (typeof workspaceDir !== "string" || !workspaceDir.trim()) {
    return { ok: false, error: "Thiếu workspaceDir" };
  }
  const targetDir = path.join(workspaceDir, safeId);
  ephemeralRegistry.delete(safeId);
  persistRegistryToDisk();
  // Dọn luôn gói zip xuất khẩu còn sót trong /tmp của chính project (QC-1000 TC-0090).
  try {
    const leftoverZip = portableZipPath(safeId);
    if (fs.existsSync(leftoverZip)) fs.unlinkSync(leftoverZip);
  } catch {
    /* không dọn được thì thôi, không chặn việc xoá project */
  }
  try {
    if (fs.existsSync(targetDir)) {
      fs.rmSync(targetDir, { recursive: true, force: true });
      return { ok: true, purged: true, projectId: safeId, message: "Đã giải phóng 100% dung lượng project trên Mac mini. Dữ liệu an toàn trên thiết bị của bạn." };
    }
    return { ok: true, purged: false, projectId: safeId, message: "Project không còn lưu trên Mac mini." };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

/**
 * Định kỳ dọn dẹp các project tạm thời đã hết hạn TTL trên Mac mini
 */
export function sweepExpiredEphemeralProjects(workspaceDir) {
  const now = Date.now();
  const purgedIds = [];
  for (const [projectId, info] of ephemeralRegistry.entries()) {
    if (now >= info.expiresAt) {
      const res = purgeProjectFromServerDisk(projectId, workspaceDir);
      if (res.ok) purgedIds.push(projectId);
    }
  }
  if (purgedIds.length) persistRegistryToDisk();
  return { sweptAt: new Date(now).toISOString(), purgedCount: purgedIds.length, purgedIds };
}

/**
 * QC-1000 TC-0176: gói xuất về máy khách không được mang đường dẫn tuyệt đối của Mac mini.
 * Store SoKinL AI ghi `videoPath`/`panelsDir` tuyệt đối để server tự dùng; khi rời máy chủ
 * phải đổi thành đường dẫn tương đối trong project.
 */
function stripServerPaths(value, projectDir, workspaceDir) {
  if (typeof value === "string") {
    // Ưu tiên base dài (projectDir nằm trong workspaceDir) để đường dẫn trong project
    // đổi thành tương đối theo project, không phải theo workspace.
    const bases = [projectDir, workspaceDir]
      .filter((base) => typeof base === "string" && base)
      .sort((a, b) => b.length - a.length);
    let out = value;
    for (const base of bases) {
      const posixBase = `${base}/`;
      const winBase = `${base}\\`;
      if (out === base) {
        out = ".";
        continue;
      }
      if (out.startsWith(posixBase) || out.startsWith(winBase)) {
        out = path.relative(base, out).split(path.sep).join("/");
        continue;
      }
      // TC-0176: đường dẫn tuyệt đối có thể bị nhúng trong chuỗi khác
      // (vd projectKey "panels:/Users/.../snapshots"); cắt tiền tố máy chủ để thành tương đối.
      if (out.includes(posixBase)) out = out.split(posixBase).join("");
      if (out.includes(winBase)) out = out.split(winBase).join("");
    }
    // Chốt chặn cuối: không để sót đường dẫn tuyệt đối nào ngoài cây project/workspace.
    return out.replace(
      /\/(?:Users|home|private|Applications|Volumes|opt|srv)\/[^\s"']*/g,
      "[đường dẫn máy chủ]"
    );
  }
  if (Array.isArray(value)) return value.map((v) => stripServerPaths(v, projectDir, workspaceDir));
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = stripServerPaths(v, projectDir, workspaceDir);
    return out;
  }
  return value;
}

/**
 * Đóng gói toàn bộ dữ liệu cốt lõi của Project thành JSON Manifest gọn nhẹ
 * để lưu trực tiếp vào IndexedDB trên máy tính / điện thoại của người dùng
 * hoặc đồng bộ lên Cloud cá nhân (Google Drive / iCloud / S3).
 */
function resolveVaultProjectDir(workspaceDir, safeId) {
  const studioDir = path.join(workspaceDir, "work", "studio", safeId);
  if (fs.existsSync(studioDir)) return studioDir;
  const legacyDir = path.join(workspaceDir, safeId);
  if (fs.existsSync(legacyDir)) return legacyDir;
  return studioDir;
}

export function buildClientVaultSnapshot(projectId, workspaceDir) {
  const safeId = String(projectId || "").replace(/[^a-zA-Z0-9_-]/g, "");
  const projectDir = resolveVaultProjectDir(workspaceDir, safeId);
  if (!fs.existsSync(projectDir)) {
    throw new Error(`Không tìm thấy project ${safeId} trong vùng đệm.`);
  }

  const readJsonSafe = (relPath) => {
    const full = path.join(projectDir, relPath);
    if (!fs.existsSync(full)) return null;
    try {
      return JSON.parse(fs.readFileSync(full, "utf8"));
    } catch {
      return null;
    }
  };

  const readTextSafe = (relPath) => {
    const full = path.join(projectDir, relPath);
    if (!fs.existsSync(full)) return null;
    try {
      return fs.readFileSync(full, "utf8");
    } catch {
      return null;
    }
  };

  const intake = readJsonSafe("data/intake.json") || {};
  const plan = readJsonSafe("data/plan.json") || {};
  const comments = readJsonSafe("review/comments.json") || [];
  const subSrt = readTextSafe("work/sub.srt") || "";

  // Thu thập dữ liệu SoKinL AI Store của project này
  const fjDir = path.join(projectDir, "review/framejam-store");
  const framejamStore = {};
  if (fs.existsSync(fjDir)) {
    for (const f of fs.readdirSync(fjDir)) {
      if (f.endsWith(".json")) {
        framejamStore[f] = readJsonSafe(path.join("review/framejam-store", f));
      }
    }
  }

  // Danh sách các phiên bản video (versions) để trình duyệt tải hoặc lưu offline
  const versionsDir = path.join(projectDir, "out/versions");
  const versions = [];
  if (fs.existsSync(versionsDir)) {
    for (const f of fs.readdirSync(versionsDir).sort()) {
      if (f.endsWith(".mp4")) {
        const stat = fs.statSync(path.join(versionsDir, f));
        versions.push({
          file: f,
          sizeBytes: stat.size,
          url: `/projects/${safeId}/out/versions/${f}`
        });
      }
    }
  }

  const hasFinalVideo = fs.existsSync(path.join(projectDir, "out/video.mp4"));
  const hasPoster = fs.existsSync(path.join(projectDir, "out/poster.jpg"));

  return {
    schema: "sokinl.client-vault.v2",
    exportedAt: new Date().toISOString(),
    storagePolicy: "client-owned-ephemeral-compute",
    projectId: safeId,
    kitId: intake.kit || plan.kit || "farm",
    title: plan.title || intake.productName || intake.topic || `Project ${safeId}`,
    playbookId: intake.playbookId || plan.playbookId || "",
    styleId: intake.styleId || plan.styleId || "",
    personaMode: intake.personaMode || "both",
    intake: stripServerPaths(intake, projectDir, workspaceDir),
    plan: stripServerPaths(plan, projectDir, workspaceDir),
    subSrt,
    comments: stripServerPaths(comments, projectDir, workspaceDir),
    framejamStore: stripServerPaths(framejamStore, projectDir, workspaceDir),
    mediaUrls: {
      videoUrl: hasFinalVideo ? `/projects/${safeId}/out/video.mp4` : (versions[versions.length - 1]?.url || null),
      posterUrl: hasPoster ? `/projects/${safeId}/out/poster.jpg` : null,
      srtUrl: subSrt ? `/projects/${safeId}/work/sub.srt` : null,
      versions
    }
  };
}

/**
 * Tạo gói nén `.sokinl.zip` hoàn chỉnh (chứa cả video, poster, phụ đề, kịch bản & dữ liệu SoKinL AI)
 * để người dùng tải 1 file duy nhất về máy tính / điện thoại / Google Drive / iCloud cá nhân.
 */
// Một nguồn duy nhất cho đường dẫn gói zip xuất khẩu /tmp (QC-1000 TC-0078).
export function portableZipPath(safeId) {
  return path.join("/tmp", `${safeId}.sokinl-project.zip`);
}

export function createPortableProjectZip(projectId, workspaceDir) {
  const safeId = String(projectId || "").replace(/[^a-zA-Z0-9_-]/g, "");
  const projectDir = resolveVaultProjectDir(workspaceDir, safeId);
  if (!fs.existsSync(projectDir)) {
    throw new Error(`Project ${safeId} không tồn tại.`);
  }

  // Ghi kèm file manifest chuẩn vào thư mục project trước khi đóng gói zip
  const snapshot = buildClientVaultSnapshot(safeId, workspaceDir);
  const manifestPath = path.join(projectDir, "sokinl-project-manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify(snapshot, null, 2), "utf8");

  const zipOutPath = portableZipPath(safeId);
  try {
    if (fs.existsSync(zipOutPath)) fs.unlinkSync(zipOutPath);
  } catch {}

  execFileSync("zip", [
    "-r",
    "-q",
    zipOutPath,
    "sokinl-project-manifest.json",
    "data",
    "review",
    "out",
    "work/sub.srt"
  ], {
    cwd: projectDir
  });

  return {
    zipPath: zipOutPath,
    filename: `${safeId}.sokinl-project.zip`,
    sizeBytes: fs.existsSync(zipOutPath) ? fs.statSync(zipOutPath).size : 0,
    snapshot
  };
}

/**
 * Khôi phục (Re-hydrate) một Project từ dữ liệu trên máy người dùng (Client Vault JSON)
 * lên vùng nhớ tạm của Mac mini khi người dùng muốn mở lại trình dựng SoKinL AI hoặc render v2/v3!
 */
export function restoreProjectFromClientSnapshot(snapshot, workspaceDir) {
  if (!snapshot || typeof snapshot !== "object") {
    throw new Error("Gói dữ liệu Project không hợp lệ.");
  }
  const safeId = String(snapshot.projectId || `restored_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, "");
  const projectDir = resolveVaultProjectDir(workspaceDir, safeId);

  fs.mkdirSync(path.join(projectDir, "data"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "review", "framejam-store"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "out", "versions"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "work"), { recursive: true });
  fs.mkdirSync(path.join(projectDir, "assets", "raw"), { recursive: true });

  if (snapshot.intake) {
    fs.writeFileSync(path.join(projectDir, "data", "intake.json"), JSON.stringify(snapshot.intake, null, 2), "utf8");
  }
  if (snapshot.plan) {
    fs.writeFileSync(path.join(projectDir, "data", "plan.json"), JSON.stringify(snapshot.plan, null, 2), "utf8");
  }
  if (Array.isArray(snapshot.comments)) {
    fs.writeFileSync(path.join(projectDir, "review", "comments.json"), JSON.stringify(snapshot.comments, null, 2), "utf8");
  }
  if (typeof snapshot.subSrt === "string" && snapshot.subSrt.trim()) {
    fs.writeFileSync(path.join(projectDir, "work", "sub.srt"), snapshot.subSrt, "utf8");
  }
  if (snapshot.framejamStore && typeof snapshot.framejamStore === "object") {
    for (const [fname, content] of Object.entries(snapshot.framejamStore)) {
      const safeName = path.basename(fname);
      if (safeName.endsWith(".json") && content) {
        fs.writeFileSync(path.join(projectDir, "review", "framejam-store", safeName), JSON.stringify(content, null, 2), "utf8");
      }
    }
  }

  registerEphemeralProject(safeId, projectDir);
  // QC-1000 TC-0177: đường dẫn tuyệt đối của Mac mini không được rời khỏi máy chủ.
  return {
    ok: true,
    projectId: safeId,
    restoredAt: new Date().toISOString()
  };
}
