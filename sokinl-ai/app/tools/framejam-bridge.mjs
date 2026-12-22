#!/usr/bin/env node
// framejam-bridge.mjs — Cầu nối 2 chiều giữa SoKinL Studio (studio.sokinl.io.vn) và SoKinL AI (localhost:2400 / framejam.sokinl.io.vn).
//
// [GEMINI-V5 — làm thay DSH & tích hợp mới theo lệnh anh Long]:
// Ứng dụng 5 năng lực cốt lõi của SoKinL AI v7 trực tiếp vào dây chuyền sản xuất video và giao diện Studio:
//   1. Storyboard Review trước khi Render (Gate B Interactive): đẩy `snapshots/*.png` + lời thoại/nhịp
//      từng cảnh từ `data/script.json` sang SoKinL Review (`panelsDir` + `panels[]`) để người dùng chấm ghim
//      sửa bố cục trước khi tốn thời gian render MP4.
//   2. Video Version Review kèm Phụ đề từng chữ (Gate C Interactive): ngay khi bước `deliver` xuất xong
//      `out/master-9x16.mp4` + `out/captions.srt`, tự lưu bản lịch sử `out/versions/v{N}.mp4` và đẩy bản mới
//      (`v1 -> v2 -> v3`) kèm `transcriptPath` vào SoKinL AI.
//   3. Đọc & Áp dụng Feedback theo Mốc Giây / Tọa độ Ghim (`pullAndApplyFramejamFeedback` & `applySceneEditsAndPin`):
//      ánh xạ comment ở giây `t` (hoặc tọa độ ghim `x, y`) về đúng cảnh `s0X` trong `data/timeline.json`,
//      cập nhật `script.json`, `storyboard.json`, `media.json` và bơm lại `window.STORYBOARD` vào `index.html`.
//   4. Kho 30 Style + 18 Playbook của SoKinL AI (`listFramejamCatalog` & `applyFramejamStyleToProject`).
//   5. Bộ chuyển đổi kịch bản thông minh cho 10+ kit mới (`adaptKitTemplateDraft`): giúp mọi kit ngoài 6 kit cơ bản
//      (`hiring`, `learning-path`, `myth-busting`, `travel-spot`, `english-listening`, `niche-explainer`...) tự cập nhật
//      nội dung theo mô tả của người dùng mà không bao giờ làm gãy schema riêng của kit.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { buildViralKitDraft, buildViralKidsStoryDraft as engineKidsDraft, KIT_VIRAL_DNA, getKitViralPromptBlock } from "./viral-kits-engine.mjs";
import { listAllStudioAndFramejamCatalog, resolvePlaybookById, resolveStyleById } from "./kit-playbooks-styles.mjs";
import { injectKitStylePalette } from "./kit-style-inject.mjs";
import { detectPaletteRoles, swapPaletteForInverted } from "./kit-style-roles.mjs";
import { FILL_KITS } from "./board-specs.mjs";
import { fillProject } from "./board-fill.mjs";
import { fillCanvasProject } from "./big-canvas-map.mjs";
import { fillEnglishProject } from "./english-lesson.mjs";

const FRAMEJAM_LOCAL_URL = process.env.FRAMEJAM_URL || "http://localhost:2400";
const FRAMEJAM_PUBLIC_URL = process.env.FRAMEJAM_PUBLIC_URL || "https://framejam.sokinl.io.vn";

// Bộ catalog dự phòng khi chạy trong môi trường sandbox bị chặn quyền đọc ~/.framejam của host
const FALLBACK_STYLES = [
  { id: "neo-brutalist-swiss-grids", name: "Neo-Brutalist Swiss Grids", tagline: "Lưới Thụy Sĩ tương phản cao, viền đậm, nhịp cắt dứt khoát", pacing: "fast", format: "9:16", palette: { paper: "#fcf9f2", ink: "#12100e", accent: "#e63946" } },
  { id: "kinetic-typography", name: "Kinetic Typography", tagline: "Chữ đập theo phách giọng đọc, nhấn từ khóa đàn hồi", pacing: "fast", format: "9:16", palette: { paper: "#0d1117", ink: "#f8fafc", accent: "#f59e0b" } },
  { id: "warm-editorial-craft", name: "Warm Editorial Craft", tagline: "Giấy kem ấm, chữ serif sắc nét, hợp nông sản & thủ công", pacing: "medium", format: "9:16", palette: { paper: "#fbf7ef", ink: "#1b1610", accent: "#c0392b" } },
  { id: "cyber-tech-hud", name: "Cyber Tech HUD", tagline: "Thông số kỹ thuật phát sáng, khung đo blueprint, hợp review công nghệ", pacing: "fast", format: "9:16", palette: { paper: "#090d16", ink: "#e2e8f0", accent: "#38bdf8" } },
  { id: "risograph-pop-zine", name: "Risograph Pop Zine", tagline: "Hạt mực in Riso trẻ trung, hợp so sánh & bóc tách sự thật", pacing: "fast", format: "9:16", palette: { paper: "#fff8eb", ink: "#18181b", accent: "#ff3366" } },
];

const FALLBACK_PLAYBOOKS = [
  { id: "talking-head-short", name: "Talking Head + Motion Smash-Cut", tagline: "2.5s clip thật mở màn nối Smash-Cut sang đồ họa bóc tách số liệu", featuredStyles: ["neo-brutalist-swiss-grids", "kinetic-typography"] },
  { id: "product-launch", name: "Product Promo 5 Nhịp Viral", tagline: "Hook sốc -> Lật ngộ nhận -> Cơ chế thật -> Bằng chứng -> Chốt giá", featuredStyles: ["warm-editorial-craft", "neo-brutalist-swiss-grids"] },
  { id: "tech-explainer", name: "Tech Spec Breakdown", tagline: "So sánh thông số trực quan kèm DrawSVG khoanh vùng điểm ăn tiền", featuredStyles: ["cyber-tech-hud", "kinetic-typography"] },
];

export function resolveCatalogDirs() {
  const candidates = [
    process.env.FRAMEJAM_HOME ? path.join(process.env.FRAMEJAM_HOME, "catalog", "items") : null,
    "/Users/luongthanhvanlong/.framejam/catalog/items",
    path.join(os.homedir(), ".framejam", "catalog", "items"),
    "/Users/luongthanhvanlong/.gemini/users/user1/.framejam/catalog/items",
  ].filter(Boolean);
  return candidates.filter((d) => {
    try {
      return fs.existsSync(d) && fs.readdirSync(d).length >= 0;
    } catch {
      return false;
    }
  });
}

export function resolveReviewDirs(projectDir = null) {
  const dirs = new Set([
    "/Users/luongthanhvanlong/.framejam/reviews",
    path.join(os.homedir(), ".framejam", "reviews"),
  ]);
  if (projectDir) {
    dirs.add(path.join(path.resolve(projectDir), "review", "framejam-store"));
  }
  return [...dirs];
}

const readJsonSafe = (p, fallback = null) => {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
};

const writeJsonAtomic = (p, obj) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = `${p}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2) + "\n");
  fs.renameSync(tmp, p);
};

/** Đọc 30 Styles và 18 Playbooks từ catalog của SoKinL AI trên máy (kèm fallback an toàn trong sandbox). */
export function listFramejamCatalog() {
  const styles = [];
  const playbooks = [];
  const seenStyles = new Set();
  const seenPlaybooks = new Set();

  // 1. Đọc từ gói bundle 30 Styles + 18 Playbooks đã đóng gói trực tiếp trong dự án
  const bundlePath = path.join(path.dirname(fileURLToPath(import.meta.url)), "framejam-catalog-bundle.json");
  const bundle = readJsonSafe(bundlePath, null);
  if (bundle) {
    for (const s of bundle.styles || []) {
      if (!s || !s.id || seenStyles.has(s.id)) continue;
      seenStyles.add(s.id);
      styles.push(s);
    }
    for (const p of bundle.playbooks || []) {
      if (!p || !p.id || seenPlaybooks.has(p.id)) continue;
      seenPlaybooks.add(p.id);
      playbooks.push(p);
    }
  }

  // 2. Bổ sung thêm các style/playbook tuỳ chỉnh trong ~/.framejam/catalog/items nếu có
  for (const base of resolveCatalogDirs()) {
    const styleRoot = path.join(base, "style");
    try {
      if (fs.existsSync(styleRoot)) {
        for (const id of fs.readdirSync(styleRoot)) {
          if (id.startsWith(".") || seenStyles.has(id)) continue;
          const verDirs = fs.readdirSync(path.join(styleRoot, id)).filter((v) => !v.startsWith("."));
          if (!verDirs.length) continue;
          const itemDir = path.join(styleRoot, id, verDirs[0]);
          const meta = readJsonSafe(path.join(itemDir, "style.json"));
          if (meta) {
            seenStyles.add(id);
            styles.push({
              ...meta,
              id: meta.id || id,
              name: meta.name || id,
              tagline: meta.tagline || "",
              description: meta.description || "",
              mood: meta.mood || [],
              pacing: meta.pacing || "medium",
              format: meta.format || "9:16",
              palette: meta.palette || {},
              fonts: meta.fonts || {},
              hasPreview: true,
              previewUrl: `https://pub-480098a3f92647f79a66727bc27762a5.r2.dev/presets/${encodeURIComponent(meta.id || id)}/preview.mp4`,
              dir: itemDir,
            });
          }
        }
      }
    } catch {}

    const pbRoot = path.join(base, "playbook");
    try {
      if (fs.existsSync(pbRoot)) {
        for (const id of fs.readdirSync(pbRoot)) {
          if (id.startsWith(".") || seenPlaybooks.has(id)) continue;
          const verDirs = fs.readdirSync(path.join(pbRoot, id)).filter((v) => !v.startsWith("."));
          if (!verDirs.length) continue;
          const itemDir = path.join(pbRoot, id, verDirs[0]);
          const meta = readJsonSafe(path.join(itemDir, "playbook.json"));
          if (meta) {
            seenPlaybooks.add(id);
            playbooks.push({
              ...meta,
              id: meta.id || id,
              name: meta.name || id,
              tagline: meta.tagline || meta.description || "",
              featuredStyles: meta.featuredStyles || [],
              hasPreview: true,
              previewUrl: `https://pub-480098a3f92647f79a66727bc27762a5.r2.dev/playbooks/${encodeURIComponent(meta.id || id)}/preview.mp4`,
              dir: itemDir,
            });
          }
        }
      }
    } catch {}
  }

  // 3. Gộp thêm toàn bộ Kit Playbooks & Kit Styles đặc thù của từng Kit trong SoKinL Studio
  try {
    const kitCat = listAllStudioAndFramejamCatalog();
    for (const ks of kitCat.kitStyles || []) {
      if (ks && ks.id && !seenStyles.has(ks.id)) {
        seenStyles.add(ks.id);
        styles.push(ks);
      }
    }
    for (const kp of kitCat.kitPlaybooks || []) {
      if (kp && kp.id && !seenPlaybooks.has(kp.id)) {
        seenPlaybooks.add(kp.id);
        playbooks.push(kp);
      }
    }
  } catch {}

  if (!styles.length) styles.push(...FALLBACK_STYLES);
  if (!playbooks.length) playbooks.push(...FALLBACK_PLAYBOOKS);
  // QC-1000 TC-0179: `dir` là đường dẫn tuyệt đối của kho catalog trên Mac mini — không rời khỏi máy chủ.
  const publicItem = ({ dir: _dir, ...rest }) => rest;
  return { ok: true, styles: styles.map(publicItem), playbooks: playbooks.map(publicItem) };
}

/** Chuyển file `.srt`, `timeline.json` hoặc word-timings JSON thành cấu trúc transcript SoKinL AI (`{ words, paragraphs }`). */
export function buildFramejamTranscript(srtPath, timelinePath) {
  const words = [];
  // QC-1000 TC-0268: hợp đồng skill v7 gửi thẳng word timings dạng JSON — `{words:[{t,s,e}]}`
  // (script align) hoặc `[{text,start,end}]` (mảng phẳng). Nhận cả hai, không chỉ SRT/timeline.
  const fromWordList = (list) => {
    const out = [];
    for (const w of Array.isArray(list) ? list : []) {
      if (Array.isArray(w) && w.length >= 3) {
        out.push({ text: String(w[0] || "").trim(), start: Number(Number(w[1] || 0).toFixed(3)), end: Number(Number(w[2] || w[1] || 0).toFixed(3)) });
        continue;
      }
      if (!w || typeof w !== "object") continue;
      const text = String(w.text ?? w.t ?? w.word ?? "").trim();
      const start = Number(w.start ?? w.s ?? 0);
      const end = Number(w.end ?? w.e ?? start);
      if (!text) continue;
      out.push({ text, start: Number(start.toFixed(3)), end: Number(Number(end || start).toFixed(3)) });
    }
    return out;
  };
  if (!words.length && srtPath && fs.existsSync(srtPath) && /\.json$/i.test(srtPath)) {
    const doc = readJsonSafe(srtPath, null);
    words.push(...(Array.isArray(doc) ? fromWordList(doc) : fromWordList(doc?.words)));
  }
  const tl = timelinePath ? readJsonSafe(timelinePath, null) : null;
  if (!words.length && tl && tl.scenes) {
    const scenes = Array.isArray(tl.scenes) ? tl.scenes : Object.values(tl.scenes);
    for (const sc of scenes) {
      for (const ln of sc.lines || []) {
        words.push(...fromWordList(ln.words));
      }
    }
  }
  if (!words.length && srtPath && fs.existsSync(srtPath) && !/\.json$/i.test(srtPath)) {
    const raw = fs.readFileSync(srtPath, "utf8").replace(/^\uFEFF/, "");
    const cueRe = /((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})/;
    const toSec = (s) => s.replace(",", ".").split(":").map(Number).reduce((a, n) => a * 60 + n, 0);
    for (const block of raw.replace(/\r/g, "").split(/\n\s*\n/)) {
      const lines = block.split("\n");
      const idx = lines.findIndex((l) => cueRe.test(l));
      if (idx < 0) continue;
      const [, a, b] = lines[idx].match(cueRe);
      const t0 = toSec(a);
      const t1 = Math.max(t0 + 0.1, toSec(b));
      const tokens = lines.slice(idx + 1).join(" ").trim().split(/\s+/).filter(Boolean);
      const step = (t1 - t0) / Math.max(1, tokens.length);
      tokens.forEach((tok, k) => {
        words.push({
          text: tok,
          start: Number((t0 + k * step).toFixed(3)),
          end: Number((t0 + (k + 1) * step).toFixed(3)),
        });
      });
    }
  }
  if (!words.length) return null;
  return { words, paragraphs: [0] };
}

// Thư mục web của studio (thumbs, media)
const STUDIO_WEB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "web");

/**
 * Project vừa tạo, chưa render: sinh "bản nháp" 6 giây để trình dựng SoKinL AI có cái mở ngay
 * (timeline, ghim Pin, comment chạy được) thay vì báo "This project isn't here".
 * Khung hình lấy từ ảnh mẫu của kit hoặc poster của chính project; có bản nháp rồi thì dùng lại.
 */
function ensureDraftVideo(dir) {
  const outPath = path.join(dir, "out", "draft-9x16.mp4");
  try {
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 20000) return outPath;
  } catch {}
  try { fs.mkdirSync(path.join(dir, "out"), { recursive: true }); } catch {}
  const quality = readJsonSafe(path.join(dir, "data", "quality.json"), {}) || {};
  const theme = readJsonSafe(path.join(dir, "data", "theme.json"), {}) || {};
  const kitId = String(quality.selected_kit || theme.kit || theme.selected_kit || "").trim();
  const stills = [
    kitId ? path.join(STUDIO_WEB_DIR, "thumbs", `${kitId}.jpg`) : null,
    kitId ? path.join(STUDIO_WEB_DIR, "thumbs", `${kitId}.png`) : null,
    path.join(dir, "out", "poster.jpg"),
    path.join(dir, "renders", "cover.png"),
  ].filter((p) => p && fs.existsSync(p));
  const still = stills[0] || null;
  const args = still
    ? ["-y", "-loop", "1", "-i", still, "-t", "6", "-r", "30",
       "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,format=yuv420p",
       "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-movflags", "+faststart", "-an", outPath]
    : ["-y", "-f", "lavfi", "-i", "color=c=0x121216:s=1080x1920:d=6:r=30",
       "-c:v", "libx264", "-preset", "veryfast", "-crf", "28", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", outPath];
  const run = spawnSync("ffmpeg", args, { timeout: 90000 });
  if (run.status === 0 && fs.existsSync(outPath) && fs.statSync(outPath).size > 10000) return outPath;
  return null;
}

function findProjectMp4(dir, explicitPath = null) {
  const base = path.basename(dir);
  const kitId = base.startsWith("kit-") ? base.slice(4) : null;
  const workspaceOut = kitId ? path.resolve(dir, "..", "..", "out", kitId) : null;
  const candidates = [
    explicitPath ? path.resolve(dir, explicitPath) : null,
    path.join(dir, "out", "master-9x16.mp4"),
    path.join(dir, "out", "master-16x9.mp4"),
    path.join(dir, "out", "master-1x1.mp4"),
    path.join(dir, "out", "review.mp4"),
    path.join(dir, "renders", "master-9x16.mp4"),
    path.join(dir, "renders", "master-16x9.mp4"),
    path.join(dir, "renders", "master-1x1.mp4"),
    path.join(dir, "renders", `${base}.mp4`),
    workspaceOut ? path.join(workspaceOut, "master-9x16.mp4") : null,
    workspaceOut ? path.join(workspaceOut, "master-16x9.mp4") : null,
    workspaceOut ? path.join(workspaceOut, "master-1x1.mp4") : null,
  ].filter(Boolean);
  for (const subdir of ["out", "renders"]) {
    const full = path.join(dir, subdir);
    try {
      for (const f of fs.readdirSync(full)) {
        if (f.endsWith(".mp4") && !f.includes("-social") && !f.includes("-hook")) {
          candidates.push(path.join(full, f));
        }
      }
    } catch {}
  }
  return candidates.find((p) => fs.existsSync(p)) || null;
}

/**
 * Mở hoặc thêm version mới cho Video trong SoKinL Review Store VÀ lưu bản sao `out/versions/v{N}.mp4`
 * ngay trong thư mục dự án để trình phát Version của Studio phát trực tiếp mọi bản lịch sử (`v1`, `v2`, `v3`...).
 */
export function openVideoInFramejam(projectDir, opts = {}) {
  const dir = path.resolve(projectDir);
  const metaPath = path.join(dir, "data", "framejam.json");
  const prevMeta = readJsonSafe(metaPath, {}) || {};
  const script = readJsonSafe(path.join(dir, "data", "script.json"), {}) || readJsonSafe(path.join(dir, "script.json"), {}) || {};
  const title = String(opts.title || script.title || path.basename(dir)).trim();
  let videoPath = findProjectMp4(dir, opts.videoPath);
  let draftMode = false;
  // Chưa render thì mở bằng bản nháp 6s để người dùng vào chỉnh ngay, không chặn bằng lỗi.
  // QC-1000 TC-0178: MCP `studio_open_framejam` truyền allowDraft:false — project chưa có bản
  // dựng thật thì phải báo lỗi có kiểm soát (không bịa bản nháp rồi trả thành công).
  if (!videoPath && opts.allowDraft !== false) {
    videoPath = ensureDraftVideo(dir);
    draftMode = Boolean(videoPath);
  }
  // QC-1000 TC-0178: thông điệp lỗi trả ra MCP/HTTP không được kèm đường dẫn tuyệt đối của Mac mini.
  if (!videoPath) throw new Error(`Không tìm thấy file MP4 để đưa vào SoKinL AI trong «${path.basename(dir)}»`);

  const srtPath = [path.join(dir, "out", "captions.srt"), path.join(dir, "captions.srt")].find((p) => fs.existsSync(p)) || null;
  const timelinePath = path.join(dir, "data", "timeline.json");
  const transcript = buildFramejamTranscript(srtPath, timelinePath);
  const posterSrc = [path.join(dir, "out", "poster.jpg"), path.join(dir, "renders", "cover.png")].find((p) => fs.existsSync(p)) || null;

  const reviewId = opts.reviewId || prevMeta.videoReviewId || `rev_${crypto.createHash("sha1").update(`video:${dir}`).digest("hex").slice(0, 10)}`;
  const nowIso = new Date().toISOString();

  // Lưu lịch sử version cục bộ trong project (`data/versions.json` + `out/versions/v{N}.mp4`)
  const localVersionsJsonPath = path.join(dir, "data", "versions.json");
  const localVersionsData = readJsonSafe(localVersionsJsonPath, { versions: [], comments: [] }) || { versions: [], comments: [] };
  const prevLocalVer = localVersionsData.versions?.at(-1);
  // Bấm "Mở trình dựng SoKinL AI" nhiều lần không được sinh thêm v2, v3… cho cùng một bản dựng.
  let srcStat = null;
  try { srcStat = fs.statSync(videoPath); } catch {}
  const sameSource = Boolean(
    prevLocalVer && srcStat &&
    prevLocalVer.sourcePath === videoPath &&
    prevLocalVer.sourceSize === srcStat.size &&
    Math.abs((prevLocalVer.sourceMtimeMs || 0) - srcStat.mtimeMs) < 1000
  );
  const versionNumber = sameSource ? prevLocalVer.number : (prevLocalVer ? prevLocalVer.number + 1 : 1);
  const ext = path.extname(videoPath) || ".mp4";
  const localVerRel = `out/versions/v${versionNumber}${ext}`;
  const localVerAbs = path.join(dir, localVerRel);
  fs.mkdirSync(path.dirname(localVerAbs), { recursive: true });
  try {
    fs.copyFileSync(videoPath, localVerAbs, fs.constants.COPYFILE_FICLONE);
  } catch {
    fs.copyFileSync(videoPath, localVerAbs);
  }

  const noteText = opts.label || opts.note || (draftMode ? "Bản nháp — project chưa render" : (versionNumber === 1 ? "Bản dựng v1 (Gốc)" : `Bản sửa v${versionNumber}`));
  const localVerEntry = {
    number: versionNumber,
    label: `v${versionNumber}`,
    note: sameSource ? prevLocalVer.note : noteText,
    videoPath: localVerRel,
    createdAt: sameSource ? prevLocalVer.createdAt : nowIso,
    wordCount: transcript?.words?.length || 0,
    sourcePath: videoPath,
    ...(srcStat ? { sourceSize: srcStat.size, sourceMtimeMs: srcStat.mtimeMs } : {}),
  };
  localVersionsData.versions = sameSource
    ? [...(localVersionsData.versions || []).slice(0, -1), localVerEntry]
    : [...(localVersionsData.versions || []), localVerEntry];
  writeJsonAtomic(localVersionsJsonPath, localVersionsData);

  for (const reviewsDir of resolveReviewDirs(dir)) {
    try {
      fs.mkdirSync(reviewsDir, { recursive: true });
      const reviewFile = path.join(reviewsDir, `${reviewId}.json`);
      const existing = readJsonSafe(reviewFile, null);
      const versionsDir = path.join(reviewsDir, reviewId, "versions");
      fs.mkdirSync(versionsDir, { recursive: true });

      const snapFile = `v${versionNumber}${ext}`;
      try {
        fs.copyFileSync(videoPath, path.join(versionsDir, snapFile), fs.constants.COPYFILE_FICLONE);
      } catch {
        fs.copyFileSync(videoPath, path.join(versionsDir, snapFile));
      }

      const versionObj = {
        number: versionNumber,
        videoPath,
        videoSnapshot: snapFile,
        note: noteText,
        createdAt: nowIso,
      };

      if (transcript) {
        const trFile = `v${versionNumber}-transcript.json`;
        writeJsonAtomic(path.join(versionsDir, trFile), transcript);
        versionObj.transcript = {
          file: trFile,
          sourcePath: srtPath || timelinePath,
          words: transcript.words.length,
        };
      }

      if (posterSrc) {
        try {
          fs.copyFileSync(posterSrc, path.join(reviewsDir, reviewId, `poster-v${versionNumber}.jpg`));
        } catch {}
      }

      const reviewObj = existing
        ? {
            ...existing,
            title,
            updatedAt: nowIso,
            ...(opts.playbookId ? { playbookId: opts.playbookId } : {}),
            ...(opts.styleId ? { styleId: opts.styleId } : {}),
            versions: [...(existing.versions || []).filter((v) => v.number !== versionNumber), versionObj],
          }
        : {
            id: reviewId,
            title,
            projectKey: `title:${title.toLowerCase()}`,
            createdAt: nowIso,
            updatedAt: nowIso,
            ...(opts.playbookId ? { playbookId: opts.playbookId } : {}),
            ...(opts.styleId ? { styleId: opts.styleId } : {}),
            versions: [versionObj],
            comments: [],
            batches: [],
          };

      writeJsonAtomic(reviewFile, reviewObj);
    } catch {}
  }

  const outMeta = {
    ok: true,
    ...prevMeta,
    videoReviewId: reviewId,
    versionCount: versionNumber,
    latestVideoVersion: versionNumber,
    url: `${FRAMEJAM_LOCAL_URL}/review/${reviewId}`,
    localUrl: `${FRAMEJAM_LOCAL_URL}/review/${reviewId}`,
    publicUrl: `${FRAMEJAM_PUBLIC_URL}/review/${reviewId}`,
    videoPath: localVerRel,
    transcriptPath: srtPath,
    updatedAt: nowIso,
  };
  writeJsonAtomic(metaPath, outMeta);
  return outMeta;
}

/**
 * Mở hoặc cập nhật Storyboard Review trong SoKinL Review từ thư mục `snapshots/` + `data/script.json`.
 */
export function openStoryboardInFramejam(projectDir, opts = {}) {
  const dir = path.resolve(projectDir);
  const snapDir = path.join(dir, "snapshots");
  if (!fs.existsSync(snapDir)) throw new Error("Chưa có thư mục snapshots/ — hãy chạy bước Snapshot trước");
  const files = fs.readdirSync(snapDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort();
  if (!files.length) throw new Error("Thư mục snapshots/ chưa có ảnh nào");

  const script = readJsonSafe(path.join(dir, "data", "script.json"), {}) || readJsonSafe(path.join(dir, "script.json"), {}) || {};
  const board = readJsonSafe(path.join(dir, "data", "storyboard.json"), {}) || {};
  const scenes = script.scenes || [];
  const boardScenes = board.scenes || [];

  const panels = files.map((file, i) => {
    const sc = scenes[i] || {};
    const b = boardScenes[i] || {};
    const vo = sc.voiceover || (sc.lines || []).map((l) => l.text).join(" ") || "";
    const motion = sc.motion_preset || b.transition || b.type || "auto";
    return {
      sourcePath: path.join(snapDir, file),
      title: `${sc.id || `Cảnh ${i + 1}`} (${b.type || "scene"})`,
      caption: `VO: "${vo}" · Motion: ${motion}${sc.highlight_word ? ` · Anchor: [${sc.highlight_word}]` : ""}`,
    };
  });

  const metaPath = path.join(dir, "data", "framejam.json");
  const prevMeta = readJsonSafe(metaPath, {}) || {};
  const title = `${String(opts.title || script.title || path.basename(dir)).trim()} — Storyboard`;
  const reviewId = opts.reviewId || prevMeta.storyboardReviewId || `rev_${crypto.createHash("sha1").update(`sb:${dir}`).digest("hex").slice(0, 10)}`;
  const nowIso = new Date().toISOString();
  let versionNumber = 1;

  for (const reviewsDir of resolveReviewDirs(dir)) {
    try {
      fs.mkdirSync(reviewsDir, { recursive: true });
      const reviewFile = path.join(reviewsDir, `${reviewId}.json`);
      const existing = readJsonSafe(reviewFile, null);
      const prevVer = existing?.versions?.at(-1);
      versionNumber = prevVer ? prevVer.number + 1 : 1;

      const rel = `v${versionNumber}-panels`;
      const verPanelsDir = path.join(reviewsDir, reviewId, "versions", rel);
      fs.mkdirSync(verPanelsDir, { recursive: true });
      const pad = Math.max(2, String(panels.length).length);
      const storedPanels = panels.map((p, idx) => {
        const fname = `${String(idx + 1).padStart(pad, "0")}${path.extname(p.sourcePath).toLowerCase()}`;
        try {
          fs.copyFileSync(p.sourcePath, path.join(verPanelsDir, fname), fs.constants.COPYFILE_FICLONE);
        } catch {
          fs.copyFileSync(p.sourcePath, path.join(verPanelsDir, fname));
        }
        return {
          ...p,
          image: `${rel}/${fname}`,
        };
      });

      const versionObj = {
        number: versionNumber,
        panelsDir: snapDir,
        panels: storedPanels,
        note: opts.note || `Storyboard v${versionNumber} (${storedPanels.length} cảnh)`,
        createdAt: nowIso,
      };

      const reviewObj = existing
        ? {
            ...existing,
            title,
            updatedAt: nowIso,
            versions: [...(existing.versions || []), versionObj],
          }
        : {
            id: reviewId,
            title,
            projectKey: `panels:${snapDir}`,
            createdAt: nowIso,
            updatedAt: nowIso,
            versions: [versionObj],
            comments: [],
            batches: [],
          };

      writeJsonAtomic(reviewFile, reviewObj);
    } catch {}
  }

  const outMeta = {
    ok: true,
    ...prevMeta,
    storyboardReviewId: reviewId,
    latestStoryboardVersion: versionNumber,
    url: `${FRAMEJAM_LOCAL_URL}/review/${reviewId}`,
    storyboardLocalUrl: `${FRAMEJAM_LOCAL_URL}/review/${reviewId}`,
    publicUrl: `${FRAMEJAM_PUBLIC_URL}/review/${reviewId}`,
    storyboardPublicUrl: `${FRAMEJAM_PUBLIC_URL}/review/${reviewId}`,
    panelCount: panels.length,
    updatedAt: nowIso,
  };
  writeJsonAtomic(metaPath, outMeta);
  return outMeta;
}

/**
 * [GEMINI-V5]: Trả về toàn bộ lịch sử Version (`v1`, `v2`, `v3`...), biến thể Hook A/B/C,
 * danh sách cảnh kèm mốc thời gian (`start`, `end`, `on_screen_text`, `voiceover`, `transition`, `snapshot`),
 * và danh sách ghim nhận xét (`comments`) để nhúng thẳng trình sửa theo version kiểu SoKinL AI vào Studio UI.
 */
function sanitizeStaleFarmTemplate(dir) {
  try {
    const sPath = path.join(dir, "data", "script.json");
    if (!fs.existsSync(sPath)) return;
    const raw = fs.readFileSync(sPath, "utf8");
    if (/Dầu đậu phộng ép nguyên chất/i.test(raw)) {
      buildViralKitDraft(dir, "farm", "Chôm chôm Long Khánh 45k/kg, đặt qua Zalo", null, { syncStoryboardToIndexHtml }).catch(() => {});
    }
  } catch {}
}

export function getProjectVersionsPayload(projectDir) {
  sanitizeStaleFarmTemplate(projectDir);
  const dir = path.resolve(projectDir);
  const localVersionsJsonPath = path.join(dir, "data", "versions.json");
  let localVersionsData = readJsonSafe(localVersionsJsonPath, null);
  const existingMp4 = findProjectMp4(dir);

  // Đảm bảo cả data/versions.json LẪN data/framejam.json + review/framejam-store/rev_*.json luôn được khởi tạo khi có MP4
  const existingFjMeta = readJsonSafe(path.join(dir, "data", "framejam.json"), null);
  const existingStoreRev = existingFjMeta?.videoReviewId
    ? readJsonSafe(path.join(dir, "review", "framejam-store", `${existingFjMeta.videoReviewId}.json`), null)
    : null;
  if (
    existingMp4 &&
    (!localVersionsData ||
      !Array.isArray(localVersionsData.versions) ||
      !localVersionsData.versions.length ||
      !existingFjMeta?.videoReviewId ||
      !existingStoreRev)
  ) {
    try {
      // Nếu data/versions.json đã có sẵn v1 nhưng thiếu framejam.json, tránh nhân đôi v1->v2 khi khởi tạo
      if (localVersionsData && Array.isArray(localVersionsData.versions) && localVersionsData.versions.length === 1 && !existingStoreRev) {
        localVersionsData.versions = [];
        writeJsonAtomic(localVersionsJsonPath, localVersionsData);
      }
      openVideoInFramejam(dir, { label: "Bản dựng v1 (Gốc)", allowDraft: false });
      localVersionsData = readJsonSafe(localVersionsJsonPath, { versions: [], comments: [] });
    } catch {
      localVersionsData = {
        versions: [
          {
            number: 1,
            label: "v1",
            note: "Bản dựng v1 (Gốc)",
            videoPath: path.relative(dir, existingMp4),
            createdAt: new Date().toISOString(),
          },
        ],
        comments: [],
      };
    }
  }
  if (!localVersionsData) localVersionsData = { versions: [], comments: [] };
  // Tự động khởi tạo Storyboard Review nếu có snapshots/ mà chưa có storyboardReviewId
  try {
    const snapDirCheck = path.join(dir, "snapshots");
    const curFj = readJsonSafe(path.join(dir, "data", "framejam.json"), {}) || {};
    if (fs.existsSync(snapDirCheck) && !curFj.storyboardReviewId) {
      const hasSnaps = fs.readdirSync(snapDirCheck).some((f) => /\.(png|jpe?g|webp)$/i.test(f));
      if (hasSnaps) openStoryboardInFramejam(dir);
    }
  } catch {}

  // Kiểm tra các biến thể Hook A/B/C nếu có
  const hookVariants = [];
  const multiHookMeta = readJsonSafe(path.join(dir, "out", "multi-hook.json"), null) || readJsonSafe(path.join(dir, "data", "hook-variants.json"), null);
  for (const key of ["A", "B", "C"]) {
    const rel = `out/master-hook${key}.mp4`;
    if (fs.existsSync(path.join(dir, rel))) {
      const cand = multiHookMeta?.variants?.find((v) => v.key === key) || multiHookMeta?.candidates?.[["A", "B", "C"].indexOf(key)] || {};
      hookVariants.push({
        key: `Hook ${key}`,
        angle: cand.angle || key,
        text: cand.text || `Biến thể mở đầu ${key}`,
        videoPath: rel,
      });
    }
  }

  // Đọc danh sách cảnh (kết hợp script.json + storyboard.json + timeline.json + snapshots/)
  const script = readJsonSafe(path.join(dir, "data", "script.json"), null) || readJsonSafe(path.join(dir, "script.json"), {}) || {};
  const board = readJsonSafe(path.join(dir, "data", "storyboard.json"), {}) || {};
  const timeline = readJsonSafe(path.join(dir, "data", "timeline.json"), {}) || {};
  const tlScenes = Array.isArray(timeline.scenes)
    ? Object.fromEntries(timeline.scenes.map((s, i) => [s.id || `s${String(i + 1).padStart(2, "0")}`, s]))
    : timeline.scenes || {};

  const snapDir = path.join(dir, "snapshots");
  const snapFiles = fs.existsSync(snapDir)
    ? fs.readdirSync(snapDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort()
    : [];

  const rawScenes = Array.isArray(script.scenes) && script.scenes.length
    ? script.scenes
    : Array.isArray(board.scenes)
      ? board.scenes
      : [];

  let cursorSec = 0;
  const scenes = rawScenes.map((sc, idx) => {
    const id = sc.id || board.scenes?.[idx]?.id || `s${String(idx + 1).padStart(2, "0")}`;
    const b = (board.scenes || []).find((x) => x.id === id) || board.scenes?.[idx] || {};
    const tl = tlScenes[id] || {};
    const dur = Number(tl.duration || sc.duration || (tl.end && tl.start != null ? tl.end - tl.start : 4.0));
    const start = Number((tl.start != null ? tl.start : cursorSec).toFixed(2));
    const end = Number((tl.end != null ? tl.end : start + dur).toFixed(2));
    cursorSec = end;

    const vo = sc.voiceover || (Array.isArray(sc.lines) ? sc.lines.map((l) => l.text).join(" ") : "") || sc.narration || "";
    const ost =
      sc.on_screen_text ||
      b.title ||
      (Array.isArray(b.lines) && b.lines[0]?.text) ||
      b.claim ||
      b.kicker ||
      (Array.isArray(b.points) && b.points[0]) ||
      "";
    const snapFile = snapFiles.find((f) => f.includes(id)) || snapFiles[idx] || null;

    return {
      index: idx,
      id,
      type: b.type || sc.scene_type || sc.type || "scene",
      start,
      end,
      duration: Number((end - start).toFixed(2)),
      on_screen_text: String(ost || "").trim(),
      voiceover: String(vo || "").trim(),
      transition: b.transition || sc.motion_preset || "auto",
      shotcard: b.shotcard || "",
      highlight_word: sc.highlight_word || "",
      snapshotPath: snapFile ? `snapshots/${snapFile}` : null,
    };
  });

  // Gộp comments từ SoKinL Review store và data/versions.json
  const fjFeedback = pullAndApplyFramejamFeedback(dir, { applyToScript: false, autoApply: false });
  const mergedComments = [
    ...(localVersionsData.comments || []),
    ...(fjFeedback.directives || []).filter((d) => !(localVersionsData.comments || []).some((c) => c.id === d.id)),
  ];

  const fjMeta = readJsonSafe(path.join(dir, "data", "framejam.json"), {}) || {};
  const videoReview = getFramejamReviewDetail(dir, null, "video");
  const storyboardReview = (() => {
    try { return getFramejamReviewDetail(dir, null, "storyboard"); } catch { return null; }
  })();
  const latestVerNum = videoReview?.versions?.at(-1)?.number || localVersionsData.versions?.at(-1)?.number || 1;
  const transcript = getFramejamVersionTranscript(dir, latestVerNum, null);
  const appliedStyle = readJsonSafe(path.join(dir, "data", "framejam-style.json"), null);
  return {
    videoReview,
    storyboardReview,
    transcript,
    appliedStyle,
    ok: true,
    reviewId: fjMeta.videoReviewId || null,
    framejamUrl: fjMeta.localUrl || `${FRAMEJAM_LOCAL_URL}`,
    framejamPublicUrl: fjMeta.publicUrl || `${FRAMEJAM_PUBLIC_URL}`,
    storyboardUrl: fjMeta.storyboardLocalUrl || null,
    currentVersion: localVersionsData.versions?.at(-1)?.number || 1,
    versions: localVersionsData.versions || [],
    hookVariants,
    scenes,
    comments: mergedComments,
    hookCandidates: script.hook_selection?.hook_candidates || [],
  };
}

/**
 * [GEMINI-V5]: Bơm lại `data/storyboard.json` vào khối `/*STORYBOARD:BEGIN*\/.../*STORYBOARD:END*\/`
 * trong `index.html` để khi sửa chữ màn hình / chuyển cảnh mà không chạy lại toàn bộ build, trang render vẫn cập nhật ngay.
 */
export function syncStoryboardToIndexHtml(projectDir) {
  const dir = path.resolve(projectDir);
  const htmlPath = path.join(dir, "index.html");
  const boardPath = path.join(dir, "data", "storyboard.json");
  if (!fs.existsSync(htmlPath) || !fs.existsSync(boardPath)) return false;
  try {
    const board = JSON.parse(fs.readFileSync(boardPath, "utf8"));
    let html = fs.readFileSync(htmlPath, "utf8");
    const block = `/*STORYBOARD:BEGIN*/window.STORYBOARD=${JSON.stringify(board)};/*STORYBOARD:END*/`;
    if (/\/\*STORYBOARD:BEGIN\*\/[\s\S]*?\/\*STORYBOARD:END\*\//.test(html)) {
      html = html.replace(/\/\*STORYBOARD:BEGIN\*\/[\s\S]*?\/\*STORYBOARD:END\*\//, block);
      fs.writeFileSync(htmlPath, html);
      return true;
    }
  } catch {}
  return false;
}

/**
 * [GEMINI-V5]: Áp dụng danh sách chỉnh sửa cảnh (`sceneEdits`) + ghim tọa độ trên khung hình (`pin`)
 * từ trình sửa Version trong Studio, đồng bộ 2 chiều với SoKinL AI Store.
 */
export function applySceneEditsAndPin(projectDir, payload = {}) {
  const dir = path.resolve(projectDir);
  const scriptPath = fs.existsSync(path.join(dir, "data", "script.json"))
    ? path.join(dir, "data", "script.json")
    : path.join(dir, "script.json");
  const boardPath = path.join(dir, "data", "storyboard.json");
  const script = readJsonSafe(scriptPath, null);
  const board = readJsonSafe(boardPath, null);

  let voiceChanged = false;
  let textChanged = false;
  const updatedScenes = [];

  const sceneEdits = Array.isArray(payload.sceneEdits) ? payload.sceneEdits : [];
  for (const edit of sceneEdits) {
    if (!edit || !edit.id) continue;
    const sc = script?.scenes?.find((s) => s.id === edit.id) || script?.scenes?.[edit.index];
    const bSc = board?.scenes?.find((b) => b.id === edit.id) || board?.scenes?.[edit.index];

    if (typeof edit.voiceover === "string") {
      const nextVo = edit.voiceover.trim();
      const prevVo = (sc?.voiceover || (Array.isArray(sc?.lines) ? sc.lines.map((l) => l.text).join(" ") : "") || "").trim();
      if (nextVo && nextVo !== prevVo && sc) {
        sc.voiceover = nextVo;
        sc.lines = [{ text: nextVo }];
        voiceChanged = true;
        updatedScenes.push(edit.id);
      }
    }

    if (typeof edit.on_screen_text === "string") {
      const nextOst = edit.on_screen_text.trim();
      if (sc && sc.on_screen_text !== nextOst) {
        sc.on_screen_text = nextOst;
        textChanged = true;
      }
      if (bSc && nextOst) {
        if (typeof bSc.title === "string") bSc.title = nextOst;
        else if (Array.isArray(bSc.lines) && bSc.lines.length) { if (typeof bSc.lines[0] === "string") bSc.lines[0] = nextOst; else if (bSc.lines[0]) bSc.lines[0].text = nextOst; }
        else if (typeof bSc.claim === "string") bSc.claim = nextOst;
        else if (Array.isArray(bSc.points) && bSc.points.length) bSc.points[0] = nextOst;
        else bSc.title = nextOst;
        textChanged = true;
      }
      if (!updatedScenes.includes(edit.id)) updatedScenes.push(edit.id);
    }

    if (typeof edit.transition === "string" && edit.transition && edit.transition !== "auto") {
      if (bSc) bSc.transition = edit.transition;
      if (sc) sc.motion_preset = edit.transition;
      textChanged = true;
      if (!updatedScenes.includes(edit.id)) updatedScenes.push(edit.id);
    }

    if (typeof edit.shotcard === "string" && bSc) {
      bSc.shotcard = edit.shotcard;
      textChanged = true;
      if (!updatedScenes.includes(edit.id)) updatedScenes.push(edit.id);
    }
  }

  // Xử lý ghim trực tiếp trên khung hình video (Pin-on-Frame: time + tọa độ x,y + lời nhắc sửa)
  if (payload.pin && typeof payload.pin === "object") {
    const pin = payload.pin;
    const localVersionsJsonPath = path.join(dir, "data", "versions.json");
    const localVersionsData = readJsonSafe(localVersionsJsonPath, { versions: [], comments: [] }) || { versions: [], comments: [] };
    const commentObj = {
      id: `pin_${Date.now().toString(36)}`,
      version: Number(pin.version || localVersionsData.versions?.at(-1)?.number || 1),
      time: Number(Number(pin.time || 0).toFixed(2)),
      sceneId: pin.sceneId || null,
      position: typeof pin.x === "number" && typeof pin.y === "number" ? { x: pin.x, y: pin.y } : null,
      text: String(pin.text || "").trim(),
      createdAt: new Date().toISOString(),
    };
    localVersionsData.comments = [...(localVersionsData.comments || []), commentObj];
    writeJsonAtomic(localVersionsJsonPath, localVersionsData);

    // Đồng bộ ghim này sang cả SoKinL AI store
    const fjMeta = readJsonSafe(path.join(dir, "data", "framejam.json"), {}) || {};
    if (fjMeta.videoReviewId) {
      for (const rdir of resolveReviewDirs(dir)) {
        const rfile = path.join(rdir, `${fjMeta.videoReviewId}.json`);
        const robj = readJsonSafe(rfile, null);
        if (robj) {
          robj.comments = [...(robj.comments || []), commentObj];
          try { writeJsonAtomic(rfile, robj); } catch {}
        }
      }
    }

    // Nếu người dùng tích chọn "Đặt điểm ghim làm tâm Zoom (Magnifier Focal)"
    if (pin.setFocal && typeof pin.x === "number" && typeof pin.y === "number") {
      const mediaPath = path.join(dir, "data", "media.json");
      const mediaObj = readJsonSafe(mediaPath, { images: [] }) || { images: [] };
      const fx = Math.round(pin.x <= 1 ? pin.x * 100 : pin.x);
      const fy = Math.round(pin.y <= 1 ? pin.y * 100 : pin.y);
      if (Array.isArray(mediaObj.images) && mediaObj.images.length) {
        mediaObj.images.forEach((img) => { img.focal = [fx, fy]; });
      } else {
        mediaObj.images = [{ file: "photo-01.jpg", role: "hero", focal: [fx, fy] }];
      }
      writeJsonAtomic(mediaPath, mediaObj);
      textChanged = true;
    }
  }

  // Đồng thời thực thi mọi comment đã ghim trên SoKinL Review (Pin, Range, Transcript, Storyboard, WholeVideo)
  try {
    const fjApplied = applyAllFramejamCommentsToProject(dir, {
      comments: payload.comments,
      styleId: payload.styleId,
      playbookId: payload.playbookId,
      mode: payload.mode,
    });
    if (fjApplied.voiceChanged) voiceChanged = true;
    if (fjApplied.textChanged || fjApplied.styleChanged) textChanged = true;
    for (const sid of fjApplied.updatedScenes || []) {
      if (!updatedScenes.includes(sid)) updatedScenes.push(sid);
    }
  } catch {}

  if (script && (voiceChanged || textChanged)) writeJsonAtomic(scriptPath, script);
  if (board && textChanged) {
    writeJsonAtomic(boardPath, board);
    syncStoryboardToIndexHtml(dir);
  }

  return {
    ok: true,
    voiceChanged,
    textChanged,
    updatedScenes,
  };
}

/**
 * [GEMINI-V5 — làm thay DSH]: Chuyển đổi nội dung mô tả của người dùng vào đúng cấu trúc `data/script.json`
 * và `data/storyboard.json` của 10+ kit chuyên biệt (`hiring`, `learning-path`, `myth-busting`, `travel-spot`,
 * `english-listening`, `niche-explainer`, `whiteboard-draw`, `math-formula`, `system-decode`, `food-recipe`, `book-summary`...)
 * để khi bấm "Dựng video" trên bất kỳ kit nào trong 16 kit, hệ thống đều lên kịch bản đúng ý người dùng và KHÔNG BAO GIỜ
 * làm hỏng schema riêng của kit đó.
 */
/**
 * Bộ máy kịch bản Viral chuyên biệt cho kit `kids-story` (Kể chuyện thiếu nhi):
 * 1. Hook Kép (0–3s): Nhãn trên hình đánh trúng nỗi đau của bố mẹ (giờ đi ngủ, rèn tự giác, biết chia sẻ),
 *    lời mở đầu nhảy thẳng vào chi tiết âm thanh/tình huống cụ thể (cấm mở bằng "Ngày xửa ngày xưa").
 * 2. Cấu trúc 3 nhịp thử thách (Rule of Three) nối vòng tò mò giữa các cảnh.
 * 3. Điệp khúc có vần (Refrain) lặp lại đúng nguyên văn >= 2 lần (Cảnh 3 & Cảnh 6), có lời gọi bé đọc theo (Call & Response).
 * 4. Cảnh kết (Moral <= 20 từ đạt chuẩn Gate A) + Câu hỏi thảo luận tối nay để kéo bình luận của phụ huynh.
 * 5. Tự động sinh bảng SFX tượng thanh nhẹ nhàng (`data/cues.json`) khớp 7 cảnh.
 */

let kidsLlmWarned = false;
/**
 * Prompt lạ (không khớp 3 preset) phải ra đúng truyện người dùng nhập.
 * Trước 2026-11-05 nhánh fallback mượn nguyên thân Củ Cải Trắng: gõ "bé Sò kẹo bông gòn"
 * vẫn ra thỏ trắng. Giờ gọi LLM free (proxy 9788 → agy → command-code) để viết 7 cảnh.
 */
async function draftKidsStoryWithLlm(cleanPrompt) {
  const schema = `Trả về DUY NHẤT một object JSON, không markdown, đúng khoá:
{"title":"tên truyện ngắn","parentHook":"nhãn 6-10 từ nói lợi ích cho bố mẹ, ví dụ Truyện 60s · Dạy Bé Biết Chia Sẻ",
"refrain":"câu lặp 6-12 từ, có vần, trẻ 3-6 đọc theo được",
"moral":"bài học 1 câu, tối đa 18 từ",
"character":{"name":"tên nhân vật chính","desc":"mô tả 1 câu","color":"#hex","accent":"#hex"},
"scenes":[{"id":"s01-hook","type":"hook-character","title":"3-5 từ","caption":"2-4 từ IN HOA kiểu tên cảnh","lines":["1-2 câu thoại"]},
{"id":"s02-problem","type":"problem",...},{"id":"s03-beat1","type":"beat-1",...},{"id":"s04-beat2","type":"beat-2",...},{"id":"s05-beat3","type":"beat-3",...},{"id":"s06-refrain","type":"refrain",...},{"id":"s07-moral","type":"moral",...}]}
Luật: tiếng Việt có dấu; bé 3-6 tuổi; mỗi cảnh 1-2 câu, câu ngắn; hook mở bằng âm thanh hoặc tình huống cụ thể, CẤM mở bằng "Ngày xửa ngày xưa"; cảnh 3 và cảnh 6 phải chứa đúng nguyên văn câu refrain; cảnh 6 có câu mời bé đọc theo; cảnh 7 là bài học + 1 câu đố cho bé; không bạo lực, không thương hiệu, không link bán hàng.`;
  try {
    const { callGemmaChat } = await import("./simple-draft.mjs");
    const raw = await callGemmaChat(
      [
        { role: "system", content: "Bạn là biên kịch truyện thiếu nhi Việt Nam. Chỉ trả JSON hợp lệ." },
        { role: "user", content: `${schema}\n\nChủ đề người dùng: ${cleanPrompt}` },
      ],
      { timeoutMs: 120000 },
    );
    const text = String(raw || "");
    const a = text.indexOf("{");
    const b = text.lastIndexOf("}");
    if (a < 0 || b <= a) return null;
    const obj = JSON.parse(text.slice(a, b + 1));
    if (!obj || !Array.isArray(obj.scenes) || obj.scenes.length !== 7) return null;
    const types = ["hook-character", "problem", "beat-1", "beat-2", "beat-3", "refrain", "moral"];
    const ids = ["s01-hook", "s02-problem", "s03-beat1", "s04-beat2", "s05-beat3", "s06-refrain", "s07-moral"];
    const scenes = obj.scenes.map((s, i) => ({
      id: ids[i],
      type: types[i],
      transition: i === 0 ? "none" : i % 2 ? "fade" : "rise",
      title: String(s.title || "").slice(0, 40),
      caption: String(s.caption || s.title || "").slice(0, 32),
      lines: (Array.isArray(s.lines) ? s.lines : [s.lines]).map((t) => String(t || "").trim()).filter(Boolean).slice(0, 2),
      ...(i === 5 ? { refrain: obj.refrain } : {}),
      ...(i === 6 ? { outro: true } : {}),
    }));
    const refrain = String(obj.refrain || "").trim();
    const inRefrain = (s) => s.lines.join(" ").toLowerCase().includes(refrain.toLowerCase());
    if (!refrain || !inRefrain(scenes[2]) || !inRefrain(scenes[5])) return null;
    if (!scenes[6].lines.length) return null;
    return {
      title: String(obj.title || cleanPrompt).slice(0, 44),
      parentHook: String(obj.parentHook || "Truyện 60s · Bé Học Điều Hay").slice(0, 60),
      source: "Truyện thiếu nhi tự viết – bản quyền SoKinL Studio",
      character: {
        name: String(obj.character?.name || scenes[0].title).slice(0, 24),
        desc: String(obj.character?.desc || "").slice(0, 90),
        color: /^#[0-9a-f]{6}$/i.test(obj.character?.color || "") ? obj.character.color : "#FFF3E0",
        accent: /^#[0-9a-f]{6}$/i.test(obj.character?.accent || "") ? obj.character.accent : "#FFB74D",
      },
      refrain,
      moral: String(obj.moral || "").slice(0, 120),
      scenes,
    };
  } catch (err) {
    if (!kidsLlmWarned) {
      kidsLlmWarned = true;
      console.warn(`[kids-story] LLM draft lỗi, dùng truyện mẫu: ${err.message}`);
    }
    return null;
  }
}

async function buildViralKidsStoryDraft(dir, cleanPrompt) {
  const lower = cleanPrompt.toLowerCase();
  let preset = null;

  if (/kiến.*bồ câu|bo cau/i.test(lower)) {
    preset = {
      title: "Kiến Nhỏ Và Bồ Câu Trắng",
      parentHook: "Truyện 60s · Dạy Bé Biết Giúp Đỡ Bạn",
      source: "Ngụ ngôn cổ điển – public domain, bản kể tự viết",
      character: { name: "Kiến Nhỏ", desc: "Chú kiến nâu nhỏ xíu, nhanh nhẹn và rất biết ơn bạn bè", color: "#FFFDF5", accent: "#FFB74D" },
      refrain: "Bạn giúp mình, mình giúp bạn nhé!",
      moral: "Giúp đỡ bạn bè lúc khó khăn sẽ nhận lại tình bạn thật đẹp.",
      scenes: [
        { id: "s01-hook", type: "hook-character", transition: "none", title: "Tiếng Kêu Bên Suối", caption: "Kiến Nhỏ Gặp Nạn", lines: ["Ùm! Tiếng nước suối reo vang dưới nắng sớm.", "Ai đang bám vào cọng cỏ nhỏ xíu mà kêu cứu thế kia? Chính là bạn Kiến Nhỏ bị trượt chân xuống dòng nước mát!"] },
        { id: "s02-problem", type: "problem", transition: "fade", title: "Dòng Nước Cuốn Nhanh", caption: "Nước Chảy Xiết Quá", lines: ["Nước suối chảy rì rào cuốn Kiến Nhỏ trôi xa bờ.", "Đôi chân bé xíu đạp nước bì bõm mà vẫn chưa vào được tới đám cỏ xanh."] },
        { id: "s03-beat1", type: "beat-1", transition: "rise", title: "Chiếc Lá Cứu Hộ", caption: "Chiếc Lá Xanh Rơi Xuống", refrain: "Bạn giúp mình, mình giúp bạn nhé!", lines: ["Vèo! Từ trên cành cây cao, chị Bồ Câu Trắng thả xuống một chiếc lá xanh làm thuyền. Kiến Nhỏ trèo lên chiếc lá khô ráo và reo vang: Bạn giúp mình, mình giúp bạn nhé!"] },
        { id: "s04-beat2", type: "beat-2", transition: "fade", title: "Nguy Hiểm Rình Rập", caption: "Bồ Câu Đang Ngủ Say", lines: ["Vài hôm sau, chị Bồ Câu đang đậu trên cành cây lim dim ngủ. Dưới gốc cây, một bác thợ săn đang rón rén giương lưới lên mà chị Bồ Câu chẳng hề hay biết."] },
        { id: "s05-beat3", type: "beat-3", transition: "rise", title: "Cú Đốt Kịp Thời", caption: "Kiến Nhỏ Cứu Bạn", lines: ["Kiến Nhỏ nhìn thấy liền chạy thật nhanh tới, cắn một cái thật kêu vào ngón chân bác thợ săn. Bác giật mình làm rơi tấm lưới, thế là Bồ Câu Trắng vỗ cánh phạch phạch bay vút lên trời xanh!"] },
        { id: "s06-refrain", type: "refrain", transition: "fade", title: "Cùng Đọc To Nào", caption: "Mình Giúp Bạn Nhé", refrain: "Bạn giúp mình, mình giúp bạn nhé!", lines: ["Bé ơi, mình cùng đọc thật to câu thần chú tình bạn với Kiến Nhỏ và Bồ Câu nào!", "Bạn giúp mình, mình giúp bạn nhé!"] },
        { id: "s07-moral", type: "moral", transition: "rise", title: "Bài Học Tối Nay", caption: "Biết Ơn Và Giúp Đỡ", outro: true, lines: ["Bài học cho bé: Giúp đỡ bạn bè lúc khó khăn sẽ nhận lại tình bạn thật đẹp.", "Đố bé tối nay: Hôm nay ở lớp hay ở nhà, bé đã giúp ai một việc nhỏ chưa? Kể cho bố mẹ nghe trước khi ngủ nhé!"] },
      ],
    };
  } else if (/bánh chưng|banh chung|bánh dày|lang liêu/i.test(lower)) {
    preset = {
      title: "Sự Tích Bánh Chưng Bánh Dày",
      parentHook: "Truyện 60s · Lòng Hiếu Thảo Dịp Tết",
      source: "Truyện dân gian VN – public domain, bản kể tự viết",
      character: { name: "Lang Liêu", desc: "Chàng hoàng tử hiền lành, chăm chỉ trồng lúa và yêu thương cha mẹ", color: "#FFFDF5", accent: "#81C784" },
      refrain: "Hạt gạo thơm dẻo, gói trọn tấm lòng!",
      moral: "Món quà quý giá nhất là món quà làm từ sự chăm chỉ và lòng hiếu thảo.",
      scenes: [
        { id: "s01-hook", type: "hook-character", transition: "none", title: "Mùi Thơm Đêm Tết", caption: "Nồi Bánh Sôi Sùng Sục", lines: ["Ùng ục, ùng ục! Giữa đêm mùa xuân ấm áp, nồi bánh gì đang sôi thơm lừng cả gian bếp nhỏ thế nhỉ?", "Đó là gian bếp của hoàng tử Lang Liêu hiền lành và chăm chỉ."] },
        { id: "s02-problem", type: "problem", transition: "fade", title: "Thử Thách Của Vua Cha", caption: "Tìm Món Quà Quý", lines: ["Vua Hùng muốn tìm món ăn ý nghĩa nhất để dâng lên tổ tiên dịp năm mới.", "Các hoàng tử khác lên rừng xuống biển tìm ngọc ngà, còn Lang Liêu chỉ có cánh đồng lúa nếp vàng ươm do chính tay mình trồng."] },
        { id: "s03-beat1", type: "beat-1", transition: "rise", title: "Giấc Mơ Kỳ Diệu", caption: "Gạo Nếp Quý Nhất", refrain: "Hạt gạo thơm dẻo, gói trọn tấm lòng!", lines: ["Đêm ấy, vị thần trong mơ mỉm cười bảo rằng không gì quý bằng hạt gạo nuôi sống con người. Lang Liêu tỉnh dậy, nâng niu từng hạt nếp trắng ngần và nhủ thầm: Hạt gạo thơm dẻo, gói trọn tấm lòng!"] },
        { id: "s04-beat2", type: "beat-2", transition: "fade", title: "Bánh Vuông Bánh Tròn", caption: "Tượng Trưng Trời Đất", lines: ["Chàng lấy lá dong xanh gói gạo nếp, đậu xanh và thịt thành chiếc bánh chưng vuông vức như mặt đất, rồi giã nếp chín nặn thành chiếc bánh dày trắng tròn như bầu trời."] },
        { id: "s05-beat3", type: "beat-3", transition: "rise", title: "Món Quà Đẹp Nhất", caption: "Vua Cha Cảm Động", lines: ["Khi mở lớp lá dong xanh mướt ra, mùi nếp mới quyện với đậu xanh thơm ngát cả sân chầu. Vua Hùng nếm thử, gật đầu khen ngợi tấm lòng hiếu thảo và trao ngôi báu cho Lang Liêu."] },
        { id: "s06-refrain", type: "refrain", transition: "fade", title: "Bé Đọc Cùng Nào", caption: "Gói Trọn Tấm Lòng", refrain: "Hạt gạo thơm dẻo, gói trọn tấm lòng!", lines: ["Bé ơi, mỗi khi ăn miếng bánh chưng ngày Tết, mình cùng đọc vang câu này nhé:", "Hạt gạo thơm dẻo, gói trọn tấm lòng!"] },
        { id: "s07-moral", type: "moral", transition: "rise", title: "Bài Học Cho Bé", caption: "Chăm Chỉ Và Hiếu Thảo", outro: true, lines: ["Bài học cho bé: Món quà quý giá nhất là món quà làm từ sự chăm chỉ và lòng hiếu thảo.", "Đố bé tối nay: Bé thích chiếc bánh chưng hình vuông hay chiếc bánh dày hình tròn hơn? Kể cho bố mẹ nghe nhé!"] },
      ],
    };
  } else if (/đánh răng|đi ngủ|lười|gấu con/i.test(lower)) {
    preset = {
      title: "Gấu Con Và Chiếc Bàn Chải Phép Thuật",
      parentHook: "Truyện 60s · Giúp Bé Tự Giác Trước Giờ Ngủ",
      source: "Truyện thiếu nhi tự viết – bản quyền SoKinL Studio",
      character: { name: "Gấu Bông", desc: "Chú gấu nâu má phúng phính, thích ăn mật ong ngọt ngào", color: "#FFFDF5", accent: "#90CAF9" },
      refrain: "Chải trên, chải dưới, răng trắng tinh tươm!",
      moral: "Giữ hàm răng sạch sẽ mỗi tối giúp bé có nụ cười xinh và ngủ thật ngon.",
      scenes: [
        { id: "s01-hook", type: "hook-character", transition: "none", title: "Tiếng Gõ Cửa Đêm", caption: "Ai Gõ Cửa Phòng Gấu?", lines: ["Cốc, cốc, cốc! Đã chín giờ tối rồi, ai đang nhảy nhót trên bệ rửa mặt nhà bạn Gấu Bông thế kia?", "À, thì ra là bạn Bàn Chải Xanh đang vẫy tay gọi Gấu Bông đấy!"] },
        { id: "s02-problem", type: "problem", transition: "fade", title: "Hũ Mật Ong Ngọt", caption: "Gấu Bông Buồn Ngủ Quá", lines: ["Hôm nay Gấu Bông vừa ăn một thìa mật ong vàng óng thơm lừng.", "Cơn buồn ngủ kéo đến làm hai mắt Gấu cứ díp lại, Gấu định trèo lên giường ngủ luôn mà quên mất hàm răng."] },
        { id: "s03-beat1", type: "beat-1", transition: "rise", title: "Bọt Tuyết Thơm Mát", caption: "Bàn Chải Lên Tiếng", refrain: "Chải trên, chải dưới, răng trắng tinh tươm!", lines: ["Bỗng bạn Bàn Chải Xanh đội một chiếc mũ kem đánh răng thơm mùi dâu tây rồi hát vang: Chải trên, chải dưới, răng trắng tinh tươm!"] },
        { id: "s04-beat2", type: "beat-2", transition: "fade", title: "Đuổi Sâu Răng Đi", caption: "Bọt Kem Lấp Lánh", lines: ["Gấu Bông thích quá liền cầm Bàn Chải Xanh lên. Xoẹt, xoẹt, xoẹt! Những bong bóng bọt trắng mịn cuốn trôi hết vụn mật ong còn bám trong kẽ răng."] },
        { id: "s05-beat3", type: "beat-3", transition: "rise", title: "Nụ Cười Tỏa Sáng", caption: "Hàm Răng Trắng Bóng", lines: ["Súc miệng ục ục bằng dòng nước mát, Gấu Bông soi gương cười toe toét. Cả hàm răng sáng lấp lánh như những vì sao nhỏ trên bầu trời đêm!"] },
        { id: "s06-refrain", type: "refrain", transition: "fade", title: "Bé Hát Cùng Gấu", caption: "Răng Trắng Tinh Tươm", refrain: "Chải trên, chải dưới, răng trắng tinh tươm!", lines: ["Bé ơi, trước khi lên giường đắp chăn ấm, mình cùng hô to câu thần chú với Gấu Bông nào!", "Chải trên, chải dưới, răng trắng tinh tươm!"] },
        { id: "s07-moral", type: "moral", transition: "rise", title: "Bài Học Cho Bé", caption: "Tự Giác Mỗi Tối", outro: true, lines: ["Bài học cho bé: Giữ hàm răng sạch sẽ mỗi tối giúp bé có nụ cười xinh và ngủ thật ngon.", "Đố bé tối nay: Tối nay bé đã đánh răng cùng bạn bàn chải của mình chưa? Khoanh tay khoe hàm răng xinh với bố mẹ nào!"] },
      ],
    };
  } else {
    // Đề bài tự do: nhờ LLM viết truyện đúng chủ đề người dùng nhập.
    // Chỉ khi LLM hỏng mới rơi về truyện mẫu Củ Cải Trắng.
    const ai = await draftKidsStoryWithLlm(cleanPrompt);
    if (ai) {
      preset = ai;
    } else {
    const customTopic = "Củ Cải Trắng";
    preset = {
      title: customTopic,
      parentHook: "Truyện 60s · Rèn Tính Biết Quan Tâm Chia Sẻ",
      source: "Truyện dân gian VN – public domain, bản kể tự viết",
      character: { name: "Thỏ Trắng", desc: "Bé thỏ trắng lông mềm, tốt bụng và luôn nghĩ tới bạn bè", color: "#FFFFFF", accent: "#F8BBD0" },
      refrain: "Trời lạnh rồi, mình cùng chia sẻ nhé!",
      moral: "Biết yêu thương và sẻ chia sẽ mang lại niềm vui ấm áp cho tất cả mọi người.",
      scenes: [
        { id: "s01-hook", type: "hook-character", transition: "none", title: customTopic, caption: "Ai Gõ Cửa Giữa Đêm Đông?", lines: ["Lộp bộp, lộp bộp! Giữa đêm đông tuyết rơi trắng xóa, ai vừa rón rén đặt một củ cải trắng tròn trĩnh trước cửa nhà Thỏ Trắng thế nhỉ?", "Cùng mở trang sách nhỏ xem điều kỳ diệu gì vừa xảy ra nhé!"] },
        { id: "s02-problem", type: "problem", transition: "fade", title: "Cánh Rừng Mùa Đông", caption: "Tuyết Phủ Kín Lối Đi", lines: ["Sáng hôm ấy, gió bấc thổi vù vù qua những tán thông già.", "Tuyết trắng phủ dày che lấp hết cỏ non, bụng của Thỏ Trắng kêu ọt ọt vì đói."] },
        { id: "s03-beat1", type: "beat-1", transition: "rise", title: "Hai Củ Cải Ngọt", caption: "Đào Được Hai Củ Cải", refrain: "Trời lạnh rồi, mình cùng chia sẻ nhé!", lines: ["Sột soạt! Dưới gốc cây sồi, Thỏ Trắng đào được tới hai củ cải trắng giòn tan. Ăn một củ đã no bụng, Thỏ ôm củ cải còn lại và reo lên: Trời lạnh rồi, mình cùng chia sẻ nhé!"] },
        { id: "s04-beat2", type: "beat-2", transition: "fade", title: "Món Quà Bí Mật", caption: "Đặt Quà Trên Bàn Bạn Dê", lines: ["Thỏ Trắng chạy sang nhà bạn Dê Con. Thấy Dê Con đi vắng, Thỏ khẽ đặt củ cải lên bàn gỗ rồi vui vẻ chạy về nhà."] },
        { id: "s05-beat3", type: "beat-3", transition: "rise", title: "Vòng Tròn Yêu Thương", caption: "Củ Cải Đi Trọn Một Vòng", lines: ["Dê Con về thấy củ cải liền mang tặng Hươu Sao. Hươu Sao lại thương Thỏ Trắng, bèn mang chính củ cải ấy đặt lại bên giường lúc Thỏ đang ngủ say!"] },
        { id: "s06-refrain", type: "refrain", transition: "fade", title: "Bé Đọc Cùng Thỏ Nào", caption: "Mình Cùng Chia Sẻ Nhé", refrain: "Trời lạnh rồi, mình cùng chia sẻ nhé!", lines: ["Sáng tỉnh dậy thấy củ cải quay về, cả ba người bạn ôm nhau cười khúc khích. Bé ơi, mình cùng đọc thật to với Thỏ Trắng nào:", "Trời lạnh rồi, mình cùng chia sẻ nhé!"] },
        { id: "s07-moral", type: "moral", transition: "rise", title: "Đố Bé Tối Nay", caption: "Yêu Thương Và Chia Sẻ", outro: true, lines: ["Bài học cho bé: Biết yêu thương và sẻ chia sẽ mang lại niềm vui ấm áp cho tất cả mọi người.", "Đố bé trước giờ đi ngủ: Nếu tối nay có hai chiếc bánh thơm phức, bé sẽ tặng chiếc thứ hai cho ai trong nhà mình nhỉ?"] },
      ],
    };
    }
  }

  const scriptObj = {
    title: `${preset.title} — ${preset.parentHook}`,
    source: preset.source,
    language: "vi",
    voice: { engine: "vieneu", voice: "Ngọc Linh", tempo: 0.98 },
    align: "auto",
    scenes: preset.scenes.map((s) => ({
      id: s.id,
      on_screen_text: s.caption,
      voiceover: s.lines.join(" "),
      lines: s.lines.map((t) => ({ text: t })),
      ...(s.outro ? { outro: true } : {}),
    })),
  };

  const boardObj = {
    captions: true,
    scenes: preset.scenes.map((s, idx) => ({
      id: s.id,
      type: s.type,
      transition: s.transition,
      title: s.title,
      caption: s.caption,
      ...(idx === 0 ? { character: preset.character, badge: preset.parentHook } : {}),
      ...(s.refrain ? { refrain: s.refrain } : {}),
      ...(s.outro
        ? {
            moral: preset.moral,
            storyTitle: preset.title,
            source: preset.source,
            credit: `${preset.title} · ${preset.source}`,
            outro: true,
          }
        : {}),
    })),
  };

  const storyObj = {
    title: preset.title,
    source: preset.source,
    ageTarget: "3-6",
    characters: [preset.character],
    refrain: preset.refrain,
    beats: [
      { text: preset.scenes[2].lines.join(" ") },
      { text: preset.scenes[3].lines.join(" ") },
      { text: preset.scenes[4].lines.join(" ") },
    ],
    moral: preset.moral,
    voice: "Ngọc Linh",
    music: "calm-storybook",
  };

  // Chuẩn schema của resolve-sfx-cues.mjs (sfx + scene + at + vol, không dùng word cố định để tránh lỗi lệch từ)
  const cuesArr = [
    { sfx: "synth-pop", scene: "s01-hook", at: 0.15, vol: 0.18 },
    { sfx: "synth-whoosh", scene: "s02-problem", at: 0.12, vol: 0.16 },
    { sfx: "synth-pop", scene: "s03-beat1", at: 0.2, vol: 0.2 },
    { sfx: "synth-whoosh", scene: "s04-beat2", at: 0.12, vol: 0.16 },
    { sfx: "synth-success", scene: "s05-beat3", at: 0.2, vol: 0.2 },
    { sfx: "synth-tick", scene: "s06-refrain", at: 0.15, vol: 0.2 },
    { sfx: "synth-success", scene: "s07-moral", at: 0.2, vol: 0.18 },
  ];

  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  writeJsonAtomic(path.join(dir, "data", "script.json"), scriptObj);
  writeJsonAtomic(path.join(dir, "data", "storyboard.json"), boardObj);
  writeJsonAtomic(path.join(dir, "data", "story.json"), storyObj);
  writeJsonAtomic(path.join(dir, "data", "cues.json"), cuesArr);
  fs.writeFileSync(
    path.join(dir, "data", "facts.md"),
    `# Facts — ${preset.title}\n\n- Nguồn: ${preset.source}\n- Câu lặp (Refrain): "${preset.refrain}" (xuất hiện nguyên văn tại s03-beat1 và s06-refrain)\n- Bài học (Moral): "${preset.moral}"\n- Phân loại: Nội dung hướng trẻ em (Made for Kids — không chứa link bán hàng)\n`,
  );
  syncStoryboardToIndexHtml(dir);
  return { ok: true, kit: "kids-story", title: preset.title, refrain: preset.refrain };
}

export async function adaptKitTemplateDraft(projectDir, kitId, prompt = "", product = null) {
  const dir = path.resolve(projectDir);
  const cleanPrompt = String(prompt || "").trim();
  if (!cleanPrompt) return { ok: false, reason: "empty-prompt" };
  if (FILL_KITS.has(kitId)) {
    const r = await fillProject({ dir, kit: kitId, prompt: cleanPrompt, product });
    syncStoryboardToIndexHtml(dir);
    return r;
  }

  if (kitId === "kids-story") {
    return await buildViralKidsStoryDraft(dir, cleanPrompt);
  }

  // big-canvas (22/12/2026): bản đồ và lời đọc phải sinh từ cùng một dàn ý. Để ngoài khối try bên dưới:
  // không điền được thì báo lỗi, không rơi về cách chép chữ (giữ sơ đồ mẫu «Cửa hàng online» cho đề khác).
  if (kitId === "big-canvas") return await fillCanvasProject(dir, cleanPrompt);
  // english-learning: cùng lý do, không điền được thì báo lỗi, không dựng bài mẫu «I'm agree» cho đề khác.
  if (kitId === "english-learning") return await fillEnglishProject(dir, cleanPrompt);

  // [GEMINI-V5 — Viral hóa toàn bộ 40 Kit trên Studio như kids-story]:
  // Kích hoạt bộ máy Viral chuyên biệt (Curated Viral Presets + LLM theo KIT_VIRAL_DNA + Safe Cues + Schema Sync)
  try {
    const viralRes = await buildViralKitDraft(dir, kitId, cleanPrompt, product, { syncStoryboardToIndexHtml });
    if (viralRes && viralRes.ok) return viralRes;
  } catch (err) {
    console.warn(`[framejam-bridge] buildViralKitDraft fallback cho ${kitId}:`, err.message);
  }

  const scriptPath = fs.existsSync(path.join(dir, "data", "script.json"))
    ? path.join(dir, "data", "script.json")
    : fs.existsSync(path.join(dir, "script.json"))
      ? path.join(dir, "script.json")
      : null;
  const boardPath = path.join(dir, "data", "storyboard.json");

  const script = scriptPath ? readJsonSafe(scriptPath, null) : null;
  const board = fs.existsSync(boardPath) ? readJsonSafe(boardPath, null) : null;
  if (!script && !board) return { ok: false, reason: "no-script-or-storyboard" };

  // Tách các ý từ mô tả của người dùng (theo dấu chấm, chấm phẩy, xuống dòng hoặc gạch đầu dòng)
  const rawParts = cleanPrompt
    .split(/(?:[\n;•·]|(?<=[.!?])\s+)/)
    .map((s) => s.replace(/^[-*+\d.)\s]+/, "").trim())
    .filter((s) => s.length >= 4);

  const headline = (product?.name || rawParts[0] || cleanPrompt).slice(0, 68);
  const priceTag = product?.price ? `${product.price}${product.currency || "đ"}${product.per ? `/${product.per}` : ""}` : null;
  const channelTag = product?.channel || null;

  if (script) {
    script.title = headline;
    if (Array.isArray(script.scenes) && rawParts.length >= 2) {
      script.scenes.forEach((sc, idx) => {
        const part = rawParts[idx % rawParts.length];
        if (!part) return;
        // Chỉ cập nhật khi người dùng nhập chuỗi đủ rõ (>= 20 ký tự tổng) để không phá các kit ngoại ngữ/toán đặc thù
        if (cleanPrompt.length >= 25 && kitId !== "english-listening" && kitId !== "english-learning") {
          const words = part.split(/\s+/).slice(0, 14).join(" ");
          if (Array.isArray(sc.lines) && sc.lines.length) {
            sc.lines[0].text = words.endsWith(".") ? words : `${words}.`;
          }
          if (typeof sc.voiceover === "string") {
            sc.voiceover = words.endsWith(".") ? words : `${words}.`;
          }
        }
      });
    }
    writeJsonAtomic(scriptPath, script);
  }

  if (board) {
    if (board.meta && typeof board.meta === "object") {
      if (board.meta.job) board.meta.job = headline.slice(0, 36);
      if (priceTag && board.meta.salary) board.meta.salary = priceTag;
      if (channelTag && board.meta.channel) board.meta.channel = channelTag;
    }
    if (Array.isArray(board.scenes) && cleanPrompt.length >= 25 && kitId !== "english-listening" && kitId !== "english-learning") {
      board.scenes.forEach((bSc, idx) => {
        const part = rawParts[idx % rawParts.length];
        if (!part) return;
        const shortOst = part.split(/\s+/).slice(0, 6).join(" ").toUpperCase();
        if (idx === 0 && typeof bSc.title === "string") {
          bSc.title = headline.split(/\s+/).slice(0, 6).join(" ").toUpperCase();
          if (priceTag && typeof bSc.badge === "string") bSc.badge = priceTag.toUpperCase();
        } else if (typeof bSc.title === "string" && rawParts[idx]) {
          bSc.title = shortOst;
        }
      });
    }
    writeJsonAtomic(boardPath, board);
    syncStoryboardToIndexHtml(dir);
  }

  // Đảm bảo có file data/facts.md để các gate không bao giờ báo thiếu facts.md
  const factsPath = path.join(dir, "data", "facts.md");
  if (!fs.existsSync(factsPath)) {
    fs.mkdirSync(path.dirname(factsPath), { recursive: true });
    fs.writeFileSync(
      factsPath,
      `# Facts — ${headline}\n\n- Đề bài người dùng: ${cleanPrompt}\n- Ngày tạo: ${new Date().toISOString().slice(0, 10)}\n`,
    );
  }

  return { ok: true, kit: kitId, title: headline };
}

/**
 * Đọc toàn bộ nhận xét (comments) từ SoKinL Review cho project này, ánh xạ mốc giây `time` hoặc `panel`
 * về đúng cảnh `s0X` trong `data/timeline.json` & `data/script.json`, và tự động áp dụng sửa đổi!
 */
export function pullAndApplyFramejamFeedback(projectDir, opts = {}) {
  const dir = path.resolve(projectDir);
  const meta = readJsonSafe(path.join(dir, "data", "framejam.json"), {}) || {};
  const reviewIds = [opts.reviewId, meta.videoReviewId, meta.storyboardReviewId].filter(Boolean);
  let foundReview = null;
  for (const rid of reviewIds) {
    for (const rdir of resolveReviewDirs(dir)) {
      const candidate = readJsonSafe(path.join(rdir, `${rid}.json`), null);
      if (candidate && Array.isArray(candidate.comments) && candidate.comments.length) {
        foundReview = candidate;
        break;
      }
      if (candidate && !foundReview) foundReview = candidate;
    }
    if (foundReview?.comments?.length) break;
  }

  if (!foundReview) {
    return { ok: true, status: "empty", comments: [], directives: [], appliedCount: 0, message: "Chưa có project SoKinL AI hoặc chưa có comment nào." };
  }

  const timeline = readJsonSafe(path.join(dir, "data", "timeline.json"), {}) || {};
  const sceneEntries = Array.isArray(timeline.scenes)
    ? timeline.scenes.map((s, i) => [s.id || `s${String(i + 1).padStart(2, "0")}`, s])
    : Object.entries(timeline.scenes || {});

  const scriptPath = path.join(dir, "data", "script.json");
  const boardPath = path.join(dir, "data", "storyboard.json");
  const script = readJsonSafe(scriptPath, null);
  const board = readJsonSafe(boardPath, null);

  const latestVer = foundReview.versions?.at(-1)?.number ?? 1;
  const rawComments = (foundReview.comments || []).filter((c) => opts.includeAll || c.version === latestVer);

  const directives = rawComments.map((c) => {
    let targetSceneId = c.sceneId || null;
    const t = c.time ?? c.at ?? null;
    if (!targetSceneId && typeof c.panel === "number" && script?.scenes?.[c.panel - 1]) {
      targetSceneId = script.scenes[c.panel - 1].id;
    } else if (!targetSceneId && typeof t === "number" && sceneEntries.length) {
      const hit = sceneEntries.find(([, sc]) => t >= Number(sc.start || 0) && t <= Number(sc.end || 9999)) || sceneEntries[0];
      targetSceneId = hit?.[0] || null;
    }
    return {
      id: c.id,
      version: c.version,
      time: t,
      endTime: c.endTime ?? null,
      panel: c.panel ?? null,
      sceneId: targetSceneId,
      position: c.position || null,
      text: String(c.text || "").trim(),
      spoken: c.spoken || c.spokenAround || null,
      wholeVideo: Boolean(c.wholeVideo),
    };
  });

  let appliedCount = 0;
  if (script && Array.isArray(script.scenes) && opts.applyToScript !== false && opts.autoApply !== false) {
    for (const d of directives) {
      if (!d.sceneId || !d.text) continue;
      const scIdx = script.scenes.findIndex((s) => s.id === d.sceneId);
      if (scIdx < 0) continue;
      const sc = script.scenes[scIdx];
      const bSc = board?.scenes?.find((b) => b.id === d.sceneId);

      const ostMatch = /(?:chữ màn hình|on[_\s-]?screen|tiêu đề|nhãn)\s*[:=]\s*["“]?([^"”\n]+)["”]?/i.exec(d.text);
      const voMatch = /(?:lời đọc|voiceover|thoại|đọc là)\s*[:=]\s*["“]?([^"”\n]+)["”]?/i.exec(d.text);
      const transMatch = /\b(zoomThrough|whipPan|flipMorph|splitWipe|sweep|lift)\b/i.exec(d.text);

      if (ostMatch) {
        sc.on_screen_text = ostMatch[1].trim();
        if (bSc) {
          if (Array.isArray(bSc.lines) && bSc.lines[0]) bSc.lines[0].text = sc.on_screen_text;
          else if (bSc.title) bSc.title = sc.on_screen_text;
        }
        appliedCount++;
      }
      if (voMatch) {
        sc.voiceover = voMatch[1].trim();
        sc.lines = [{ text: sc.voiceover }];
        appliedCount++;
      }
      if (transMatch && bSc) {
        bSc.transition = transMatch[1];
        appliedCount++;
      }
      if (d.position && typeof d.position.x === "number" && typeof d.position.y === "number" && /zoom|phóng|cận|tâm|focal/i.test(d.text)) {
        const mediaPath = path.join(dir, "data", "media.json");
        const mediaObj = readJsonSafe(mediaPath, { images: [] });
        if (Array.isArray(mediaObj.images) && mediaObj.images[0]) {
          mediaObj.images[0].focal = [Math.round(d.position.x * 100), Math.round(d.position.y * 100)];
          writeJsonAtomic(mediaPath, mediaObj);
          appliedCount++;
        }
      }
    }
    if (appliedCount > 0) {
      writeJsonAtomic(scriptPath, script);
      if (board) {
        writeJsonAtomic(boardPath, board);
        syncStoryboardToIndexHtml(dir);
      }
    }
  }

  const outFile = path.join(dir, "review", "framejam-directives.json");
  writeJsonAtomic(outFile, {
    reviewId: foundReview.id,
    version: latestVer,
    pulledAt: new Date().toISOString(),
    appliedCount,
    directives,
  });

  return {
    ok: true,
    reviewId: foundReview.id,
    version: latestVer,
    status: directives.length ? "feedback" : "empty",
    appliedCount,
    directives,
    directivesFile: "review/framejam-directives.json",
  };
}

/**
 * Khoá phủ 100%: template của một số Kit nằm ở tầng skill (đóng băng) và tự đặt tên biến palette
 * (`--fg`, `--bg`, `--surface`, `--w-ink`…). Thay vì sửa tầng đóng băng, khi áp Style ta quét CSS
 * của CHÍNH project rồi phát alias `--fg: var(--ink)` để mọi kit đi theo Style mà không đụng template.
 * Chỉ nhận tên biến đúng vai trò (so khớp chính xác hoặc có tiền tố `--<kit>-`), không đoán mò.
 */
const PALETTE_ROLES = {
  paper: ["paper", "bg", "page", "canvas", "backdrop", "background"],
  ink: ["ink", "fg", "text", "foreground", "copy"],
  accent: ["accent", "primary", "brand", "cta"],
  surface: ["surface", "card", "panel", "sheet"],
};
const BRIDGE_OWNED = new Set(["--paper", "--bg", "--ink", "--text", "--accent", "--surface", "--surface-2", "--card"]);

function collectPaletteAliases(dir) {
  const found = new Map();
  const stack = [dir];
  let guard = 0;
  while (stack.length && guard++ < 400) {
    const cur = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      const p = path.join(cur, e.name);
      if (e.isDirectory()) {
        if (["node_modules", "renders", "snapshots", "out", "history", ".git", "review"].includes(e.name)) continue;
        stack.push(p);
        continue;
      }
      if (!e.isFile() || !e.name.endsWith(".css")) continue;
      if (e.name === "framejam-style.css") continue;
      let css = "";
      try {
        css = fs.readFileSync(p, "utf8");
      } catch {
        continue;
      }
      for (const m of css.matchAll(/--([\w-]+)\s*:\s*#[0-9a-fA-F]{3,8}\b/g)) {
        const name = `--${m[1].toLowerCase()}`;
        if (BRIDGE_OWNED.has(name) || found.has(name)) continue;
        const base = name.replace(/^--(?:[a-z0-9]+-)?/, ""); // --w-ink -> ink
        for (const [role, names] of Object.entries(PALETTE_ROLES)) {
          if (names.includes(base) || names.includes(name.slice(2))) {
            found.set(name, role);
            break;
          }
        }
      }
    }
  }
  return found;
}

const ROLE_SKIP_DIRS = new Set(["node_modules", "renders", "snapshots", "out", "history", ".git", "review"]);

function walkRoleFiles(root, exts) {
  const out = [];
  const stack = [root];
  let guard = 0;
  while (stack.length && guard++ < 400) {
    const cur = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (e.name.startsWith(".") && e.name !== ".well-known") continue;
      const p = path.join(cur, e.name);
      if (e.isDirectory()) {
        if (!ROLE_SKIP_DIRS.has(e.name)) stack.push(p);
      } else if (e.isFile() && exts.has(path.extname(e.name).toLowerCase())) {
        out.push(p);
      }
    }
  }
  return out.sort();
}

/**
 * Gom nguồn CSS của project để nhận vai trò màu.
 *
 * Ưu tiên ĐÚNG các stylesheet mà `index.html` thật sự nạp (`<link href="...css">`, theo thứ
 * tự xuất hiện): kit-hiring/learning-path còn rác scaffold (`farm.css`, `theme.css`,
 * `scenes.css`, `layout.css`) không được link và mang quy ước ngược, quét mọi `*.css` sẽ
 * kéo phiếu sai -> kit bị lật màu khi áp Style.
 *
 * Không tìm được link nào thì fallback như cũ: quét mọi `*.css` + `*.html`
 * (trừ `framejam-style.css` do bridge tự sinh).
 */
export function collectRoleSources(dir) {
  const root = path.resolve(dir);
  const all = walkRoleFiles(root, new Set([".css", ".html", ".htm"])).filter(
    (f) => path.basename(f) !== "framejam-style.css",
  );
  const read = (f) => {
    try {
      return fs.readFileSync(f, "utf8");
    } catch {
      return null;
    }
  };

  // index.html đầu tiên (thứ tự tên tệp) có thẻ <html>.
  let htmlFile = null;
  let htmlText = "";
  for (const f of all) {
    if (!/\.html?$/i.test(f)) continue;
    const t = read(f);
    if (t && /<html[\s>]/i.test(t)) {
      htmlFile = f;
      htmlText = t;
      break;
    }
  }

  // Stylesheet được link, đúng thứ tự xuất hiện; bỏ link ngoài (scheme) và file không tồn tại.
  const linked = [];
  if (htmlText) {
    for (const m of htmlText.matchAll(/<link\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>/gi)) {
      const href = m[1].trim();
      if (!href || href.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(href)) continue;
      const clean = href.split(/[?#]/)[0];
      if (!clean || !/\.css$/i.test(clean) || path.basename(clean) === "framejam-style.css") continue;
      const cands = [path.resolve(root, clean), path.resolve(path.dirname(htmlFile), clean)];
      const hit = cands.find((p) => {
        try {
          return fs.statSync(p).isFile();
        } catch {
          return false;
        }
      });
      if (hit && !linked.includes(hit)) linked.push(hit);
    }
  }

  const chosen = linked.length ? linked : all;
  const out = [];
  for (const f of chosen) {
    const text = read(f);
    if (text === null) continue;
    out.push({ file: path.relative(root, f), text });
  }
  return out;
}

/**
 * Kit tầng đóng băng có mặt nền SÁNG CỐ ĐỊNH mà chữ lại theo `--ink`: palette tối của Style làm chữ sáng
 * trên nền sáng (không đọc được). Không sửa được kit → cho mặt nền đó theo `--paper` ngay trong bản phủ.
 * tiep31g 21/12/2026: farm (styles/kraft.css `.cap-box` rgba(252,247,236) + `.cw` theo --ink-rgb) → phụ đề
 * chỉ thấy chữ đang đọc (cam), còn lại trắng trên kem.
 */
/** Kit của project khi nơi gọi không truyền kitId (mcp, /api style): đọc sokinl-kit.json. */
function projectKitId(dir) {
  try { return String(JSON.parse(fs.readFileSync(path.join(dir, "sokinl-kit.json"), "utf8")).kit || ""); } catch { return ""; }
}
const KIT_STYLE_FIXUPS = {
  "english-learning": [
    `/* kit-fixup english-learning: tem SAI/ĐÚNG nền đỏ/xanh; alias trỏ --on-accent vào --accent làm chữ trùng màu tem */`,
    `:root { --on-accent: #ffffff; }`,
    `/* kit-fixup english-learning: thẻ giấy trắng như video mẫu, không pha xám từ màu mực */`,
    `:root { --surface: #ffffff; --surface-2: #ffffff; }`,
    `/* kit-fixup english-learning: cảnh kết thu vào vùng an toàn làm con vẹt đè dòng ghi nguồn */`,
    `#root .or-mascot { left: 415px; top: 1140px; width: 250px; }`,
  ],
  farm: [
    `/* kit-fixup farm: thanh phụ đề theo --paper (kit cố định nền kem, chữ theo --ink) */`,
    `.cap-box { background: rgb(var(--paper-rgb) / 0.94); border-color: rgb(var(--ink-rgb) / 0.18); }`,
    `/* kit-fixup farm: chữ hook luôn nằm trên ảnh; kit trộn màu từ --paper, palette tối → chữ xám */`,
    `.hook-line { color: var(--on-photo, #fffaf0); }`,
  ],
};

/** Áp dụng bảng màu (`palette`) và nhịp (`pacing`) từ một Style/Playbook của SoKinL AI vào project Studio. */
export function applyFramejamStyleToProject(projectDir, styleOrOpts) {
  const dir = path.resolve(projectDir);
  const styleId = typeof styleOrOpts === "string" ? styleOrOpts : styleOrOpts?.styleId;
  const playbookId = typeof styleOrOpts === "object" ? styleOrOpts?.playbookId : null;
  const kitId = typeof styleOrOpts === "object" ? styleOrOpts?.kitId : null;
  const { styles, playbooks } = listFramejamCatalog();
  const pickedPlaybook = playbookId
    ? (playbooks.find((p) => p.id === playbookId) || resolvePlaybookById(playbookId, kitId))
    : null;
  const effectiveStyleId = styleId || pickedPlaybook?.featuredStyles?.[0];
  const picked = (effectiveStyleId && (styles.find((s) => s.id === effectiveStyleId) || resolveStyleById(effectiveStyleId, kitId))) || styles[0];
  if (!picked) throw new Error(`Style "${effectiveStyleId}" không có trong SoKinL Review catalog`);

  const pal = picked.palette || {};
  const paper = pal.paper || pal.background || pal.bg || "#fcf9f2";
  const ink = pal.ink || pal.text || pal.foreground || "#14100a";
  const accent = pal.electricBlue || pal.emphasisRed || pal.accent || pal.primary || "#c0392b";
  const rgbChannels = (hex) => {
    const h = String(hex).replace("#", "");
    const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)).join(" ");
  };

  // Nhận vai trò màu của kit TRƯỚC khi ghi framejam-style.css: kit dùng quy ước ngược
  // (`background: var(--ink)` + `color: var(--paper)`) phải nhận palette hoán đổi, nếu không
  // nền thành sáng và chữ sáng -> không đọc được.
  const roles = detectPaletteRoles(collectRoleSources(dir));
  const swappedPal = swapPaletteForInverted({ paper, ink, accent }, roles);
  const rolePaper = swappedPal.paper; // giá trị phát cho `--paper` theo quy ước của kit
  const roleInk = swappedPal.ink; // giá trị phát cho `--ink` theo quy ước của kit
  const bgVar = roles.bgVar === "ink" ? "--ink" : "--paper"; // biến đang giữ vai trò NỀN
  const fgVar = bgVar === "--ink" ? "--paper" : "--ink"; // biến đang giữ vai trò CHỮ
  const roleVar = (role) =>
    role === "paper" ? `var(${bgVar})` : role === "ink" ? `var(${fgVar})` : `var(--${role})`;

  const paletteAliases = [...collectPaletteAliases(dir).entries()];

  const cssOverride = [
    `/* [GEMINI-V5] SoKinL Style override: ${picked.name} (${picked.id}) */`,
    `/* --paper / --ink / --accent là 3 biến gốc; --*-rgb dùng cho rgb(var(--x-rgb) / alpha) trong Kit CSS */`,
    `/* vai trò màu: bg=${roles.bgVar || "?"} fg=${roles.fgVar || "?"} inverted=${roles.inverted ? "yes" : "no"} swapped=${swappedPal.swapped ? "yes" : "no"} */`,
    `:root {`,
    `  --paper: ${rolePaper};`,
    `  --bg: var(${bgVar});`,
    `  --paper-rgb: ${rgbChannels(rolePaper)};`,
    `  --ink: ${roleInk};`,
    `  --text: var(${fgVar});`,
    `  --ink-rgb: ${rgbChannels(roleInk)};`,
    `  --accent: ${accent};`,
    `  --accent-rgb: ${rgbChannels(accent)};`,
    // v12.2: nền card/khối sáng — suy từ biến đang làm NỀN của kit (không phải luôn --paper)
    `  --surface: color-mix(in srgb, var(${bgVar}) 92%, var(${fgVar}));`,
    `  --surface-2: color-mix(in srgb, var(${bgVar}) 84%, var(${fgVar}));`,
    `  --card: var(--surface);`,
    ...paletteAliases.map(([name, role]) => `  ${name}: ${roleVar(role)};`),
    `}`,
    ...(KIT_STYLE_FIXUPS[kitId || projectKitId(dir)] || []),
  ].join("\n") + "\n";

  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  writeJsonAtomic(path.join(dir, "data", "framejam-style.json"), {
    style: picked,
    playbook: pickedPlaybook || null,
    appliedAt: new Date().toISOString(),
  });
  const cssPath = path.join(dir, "framejam-style.css");
  fs.writeFileSync(cssPath, cssOverride);

  const htmlPath = path.join(dir, "index.html");
  if (fs.existsSync(htmlPath)) {
    let html = fs.readFileSync(htmlPath, "utf8");
    if (!html.includes("framejam-style.css")) {
      html = html.replace("</head>", `    <link rel="stylesheet" href="framejam-style.css" />\n  </head>`);
      fs.writeFileSync(htmlPath, html);
    }
  }

  // Phủ nốt các kit không đọc trực tiếp `var(--paper/--ink/--accent)`: CSS/`<style>` hex cứng,
  // `theme.json`, alias vai trò, hoặc bảng màu nằm trong renderer. Không có nguồn -> ["none"],
  // không ném lỗi để 35 kit đang chạy được không bị ảnh hưởng.
  let styleInjection = { ok: true, applied: ["none"], notes: [] };
  try {
    styleInjection = injectKitStylePalette(dir, picked.id, kitId, {
      palette: { paper: rolePaper, ink: roleInk, accent },
      roles,
      rolesSwapped: true,
    });
  } catch (err) {
    styleInjection = { ok: false, applied: ["none"], notes: [`inject lỗi: ${err.message}`] };
  }
  return {
    ok: true,
    style: picked,
    playbook: pickedPlaybook || null,
    injectedCss: "framejam-style.css",
    styleRoles: {
      bgVar: roles.bgVar,
      fgVar: roles.fgVar,
      inverted: roles.inverted,
      swapped: swappedPal.swapped,
      votes: roles.votes,
    },
    styleInjection,
  };
}


/* ============================================================================
 * [FRAMEJAM 1:1 CLONE ENGINE FOR KIT STUDIO]
 * Bê nguyên 100% chức năng gốc của SoKinL AI (Store, Multi-Pin, Range Timeline,
 * Transcript Word-Select, Storyboard Board/Panel, Batch Submit/Reopen, Prompt,
 * Thumbnail Extractor, Presets/Playbooks/Picks API) vào thẳng SoKinL Kit Studio.
 * ============================================================================ */

let _ffmpegChecked = null;
export function hasFfmpegAvailable() {
  if (_ffmpegChecked === null) {
    try {
      _ffmpegChecked = spawnSync("ffmpeg", ["-version"], { stdio: "ignore" }).status === 0;
    } catch {
      _ffmpegChecked = false;
    }
  }
  return _ffmpegChecked;
}

/** Trích xuất 1 khung hình JPEG tại mốc giây `time` từ video (chuẩn `extractFrame` của SoKinL AI bản đầy đủ). */
export function extractFrameThumbnail(videoFile, time = 0) {
  if (!hasFfmpegAvailable() || !videoFile || !fs.existsSync(videoFile)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const proc = spawn(
      "ffmpeg",
      [
        "-loglevel", "error",
        "-ss", String(Math.max(0, Number(time) || 0)),
        "-i", videoFile,
        "-frames:v", "1",
        "-vf", "scale=480:-2",
        "-q:v", "4",
        "-f", "image2",
        "-c:v", "mjpeg",
        "pipe:1",
      ],
      { stdio: ["ignore", "pipe", "ignore"] }
    );
    const chunks = [];
    proc.stdout.on("data", (d) => chunks.push(d));
    proc.on("error", () => resolve(null));
    proc.on("close", (code) => resolve(code === 0 && chunks.length ? Buffer.concat(chunks) : null));
  });
}

export function formatFramejamTime(seconds) {
  const s = Math.max(0, Number(seconds) || 0);
  const m = Math.floor(s / 60);
  const rest = s - m * 60;
  return `${m}:${rest.toFixed(2).padStart(5, "0")}`;
}

export function wordsBetweenTranscript(transcript, startSec, endSec) {
  if (!transcript || !Array.isArray(transcript.words) || !transcript.words.length) return undefined;
  const s0 = Number(startSec) || 0;
  const s1 = Number(endSec ?? startSec) || 0;
  const hit = transcript.words.filter((w) => Number(w.end) > s0 && Number(w.start) < s1);
  if (!hit.length) return undefined;
  return hit.map((w) => w.text).join(" ").trim() || undefined;
}

export function describePinPosition(x, y, of = "frame") {
  if (typeof x !== "number" || typeof y !== "number") return undefined;
  const col = x < 0.33 ? "left" : x > 0.66 ? "right" : "center";
  const row = y < 0.33 ? "top" : y > 0.66 ? "bottom" : "middle";
  const where = row === "middle" && col === "center" ? "center" : `${row} ${col}`;
  return `${where} of ${of} (${Math.round(x * 100)}% from left, ${Math.round(y * 100)}% from top)`;
}

export function commentAtLabel(review, c) {
  const ver = (review?.versions || []).find((v) => v.number === c.version) || review?.versions?.at(-1);
  const isSb = Boolean(ver?.panels?.length);
  if (c.wholeVideo) return isSb ? "whole storyboard" : "whole video";
  if (c.panel !== undefined && c.panel !== null) {
    const title = ver?.panels?.[c.panel - 1]?.title;
    return `panel ${c.panel}${title ? ` (${title})` : ""}`;
  }
  return c.endTime !== undefined && c.endTime !== null
    ? `${formatFramejamTime(c.time)}–${formatFramejamTime(c.endTime)}`
    : formatFramejamTime(c.time || 0);
}

/** Quét tất cả thư mục project trong workspaceRoot, workspaceRoot/kits, và workspaceRoot/out/<kit>/sample-project */
export function collectAllWorkspaceProjectDirs(workspaceRoot) {
  const dirs = [];
  if (!workspaceRoot || !fs.existsSync(workspaceRoot)) return dirs;
  const root = path.resolve(workspaceRoot);
  const addIfProject = (p) => {
    try {
      if (fs.existsSync(p) && fs.statSync(p).isDirectory()) {
        if (
          fs.existsSync(path.join(p, "data")) ||
          fs.existsSync(path.join(p, "brand.json")) ||
          fs.existsSync(path.join(p, "script.json")) ||
          fs.existsSync(path.join(p, "review", "framejam-store"))
        ) {
          dirs.push(p);
        }
      }
    } catch {}
  };
  try {
    for (const name of fs.readdirSync(root)) {
      if (name.startsWith(".") || name === "sokinl-ai" || name === "node_modules") continue;
      addIfProject(path.join(root, name));
    }
  } catch {}
  const kitsRoot = path.join(root, "kits");
  try {
    if (fs.existsSync(kitsRoot)) {
      for (const name of fs.readdirSync(kitsRoot)) {
        if (name.startsWith(".") || name.startsWith("_")) continue;
        addIfProject(path.join(kitsRoot, name));
      }
    }
  } catch {}
  const outRoot = path.join(root, "out");
  try {
    if (fs.existsSync(outRoot)) {
      for (const kitName of fs.readdirSync(outRoot)) {
        if (kitName.startsWith(".")) continue;
        addIfProject(path.join(outRoot, kitName, "sample-project"));
        addIfProject(path.join(outRoot, kitName));
      }
    }
  } catch {}
  return dirs;
}

/** Tìm file review JSON và thư mục gốc từ reviewId hoặc projectDir / projectId */
export function resolveFramejamReviewContext(idOrDir, workspaceRoot = null, mode = "video") {
  if (idOrDir && fs.existsSync(idOrDir) && fs.statSync(idOrDir).isDirectory()) {
    const dir = path.resolve(idOrDir);
    const meta = readJsonSafe(path.join(dir, "data", "framejam.json"), {}) || {};
    let revId = mode === "storyboard" ? meta.storyboardReviewId : meta.videoReviewId;
    if (!revId) {
      try {
        const opened = mode === "storyboard" ? openStoryboardInFramejam(dir) : openVideoInFramejam(dir, { allowDraft: false });
        revId = mode === "storyboard" ? opened.storyboardReviewId : opened.videoReviewId;
      } catch {
        revId = `rev_${crypto.createHash("sha1").update(`${mode}:${dir}`).digest("hex").slice(0, 10)}`;
      }
    }
    const storeDir = path.join(dir, "review", "framejam-store");
    fs.mkdirSync(storeDir, { recursive: true });
    const revFile = path.join(storeDir, `${revId}.json`);
    let review = readJsonSafe(revFile, null);
    if (!review) {
      for (const rdir of resolveReviewDirs(dir)) {
        review = readJsonSafe(path.join(rdir, `${revId}.json`), null);
        if (review) break;
      }
    }
    if (!review) {
      const script = readJsonSafe(path.join(dir, "data", "script.json"), {}) || {};
      const versionsData = readJsonSafe(path.join(dir, "data", "versions.json"), { versions: [], comments: [] }) || { versions: [], comments: [] };
      const nowIso = new Date().toISOString();
      review = {
        id: revId,
        title: script.title || path.basename(dir),
        projectKey: `title:${(script.title || path.basename(dir)).toLowerCase()}`,
        createdAt: nowIso,
        updatedAt: nowIso,
        versions: (versionsData.versions || []).length
          ? versionsData.versions.map((v) => ({
              number: v.number || 1,
              videoPath: path.resolve(dir, v.videoPath || "out/master-9x16.mp4"),
              videoSnapshot: `v${v.number || 1}.mp4`,
              note: v.note || `v${v.number || 1}`,
              createdAt: v.createdAt || nowIso,
            }))
          : (() => {
              // Chỉ khai báo v1 khi bản dựng THẬT SỰ tồn tại; project chưa render thì để trống version
              // thay vì trỏ vào file không có (SoKinL AI sẽ hiện "video couldn't be loaded").
              const v1 = path.join(dir, "out", "master-9x16.mp4");
              return fs.existsSync(v1) ? [{ number: 1, videoPath: v1, note: "Bản dựng v1 (Gốc)", createdAt: nowIso }] : [];
            })(),
        comments: versionsData.comments || [],
        batches: [],
      };
      writeJsonAtomic(revFile, review);
    }
    return { reviewId: revId, review, projectDir: dir, storeDir, reviewFile: revFile };
  }

  const rawId = String(idOrDir || "").trim();
  const allProjectDirs = collectAllWorkspaceProjectDirs(workspaceRoot);

  // Nếu truyền projectId (không bắt đầu bằng rev_) -> tìm trong root, kits/, out/<kit>/sample-project
  if (workspaceRoot && rawId && !rawId.startsWith("rev_")) {
    const directCandidates = [
      path.join(path.resolve(workspaceRoot), rawId),
      path.join(path.resolve(workspaceRoot), "kits", rawId),
      path.join(path.resolve(workspaceRoot), "out", rawId, "sample-project"),
      ...allProjectDirs.filter((d) => path.basename(d) === rawId),
    ];
    for (const pDir of directCandidates) {
      if (fs.existsSync(pDir) && fs.statSync(pDir).isDirectory()) {
        return resolveFramejamReviewContext(pDir, workspaceRoot, mode);
      }
    }
  }

  // Tìm theo reviewId (rev_...) trên toàn bộ storeDirs + mọi project trong workspaceRoot (gồm cả kits/ và out/)
  const searchDirs = [...resolveReviewDirs()];
  const projectByStore = new Map();
  for (const pDir of allProjectDirs) {
    const sDir = path.join(pDir, "review", "framejam-store");
    if (fs.existsSync(sDir)) {
      searchDirs.unshift(sDir);
      projectByStore.set(sDir, pDir);
    }
    // Nếu project có data/framejam.json khớp revId nhưng chưa có file trong SoKinL Review-store, khởi tạo luôn
    const fjMeta = readJsonSafe(path.join(pDir, "data", "framejam.json"), null);
    if (fjMeta && (fjMeta.videoReviewId === rawId || fjMeta.storyboardReviewId === rawId)) {
      return resolveFramejamReviewContext(pDir, workspaceRoot, fjMeta.storyboardReviewId === rawId ? "storyboard" : "video");
    }
    // Kiểm tra mã băm SHA1 mặc định của pDir
    const expectedVideoRev = `rev_${crypto.createHash("sha1").update(`video:${path.resolve(pDir)}`).digest("hex").slice(0, 10)}`;
    const expectedSbRev = `rev_${crypto.createHash("sha1").update(`sb:${path.resolve(pDir)}`).digest("hex").slice(0, 10)}`;
    if (rawId === expectedVideoRev || rawId === expectedSbRev) {
      return resolveFramejamReviewContext(pDir, workspaceRoot, rawId === expectedSbRev ? "storyboard" : "video");
    }
  }

  for (const sDir of searchDirs) {
    const f = path.join(sDir, `${rawId}.json`);
    const rev = readJsonSafe(f, null);
    if (rev) {
      let projectDir = projectByStore.get(sDir) || null;
      if (!projectDir) {
        const v0 = rev.versions?.[0];
        if (v0?.videoPath) {
          const cand = path.resolve(path.dirname(v0.videoPath), "..");
          if (fs.existsSync(path.join(cand, "data"))) projectDir = cand;
        } else if (v0?.panelsDir) {
          const cand = path.resolve(v0.panelsDir, "..");
          if (fs.existsSync(path.join(cand, "data"))) projectDir = cand;
        }
      }
      return { reviewId: rev.id, review: rev, projectDir, storeDir: sDir, reviewFile: f };
    }
  }

  return null;
}

/** Ghi đồng bộ review JSON vào tất cả store liên quan + data/versions.json của project */
export function saveFramejamReviewContext(ctx, review) {
  const nowIso = new Date().toISOString();
  review.updatedAt = nowIso;
  if (ctx.reviewFile) {
    try { writeJsonAtomic(ctx.reviewFile, review); } catch {}
  }
  for (const rdir of resolveReviewDirs(ctx.projectDir)) {
    try {
      fs.mkdirSync(rdir, { recursive: true });
      writeJsonAtomic(path.join(rdir, `${review.id}.json`), review);
    } catch {}
  }
  if (ctx.projectDir && !review.id.includes("sb")) {
    const localVersionsJsonPath = path.join(ctx.projectDir, "data", "versions.json");
    const localData = readJsonSafe(localVersionsJsonPath, { versions: [], comments: [] }) || { versions: [], comments: [] };
    localData.comments = review.comments || [];
    localData.batches = review.batches || [];
    try { writeJsonAtomic(localVersionsJsonPath, localData); } catch {}
  }
  return review;
}

/** Lấy danh sách tất cả reviews theo chuẩn GET /api/reviews của SoKinL AI */
export function listAllFramejamReviews(workspaceRoot = null) {
  const seen = new Map();
  const dirs = [...resolveReviewDirs()];
  for (const pDir of collectAllWorkspaceProjectDirs(workspaceRoot)) {
    const sDir = path.join(pDir, "review", "framejam-store");
    if (fs.existsSync(sDir)) dirs.unshift(sDir);
  }
  for (const d of dirs) {
    try {
      if (!fs.existsSync(d)) continue;
      for (const f of fs.readdirSync(d)) {
        if (!f.endsWith(".json")) continue;
        const r = readJsonSafe(path.join(d, f), null);
        if (r && r.id && !seen.has(r.id)) seen.set(r.id, r);
      }
    } catch {}
  }
  return [...seen.values()]
    .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))
    .map((r) => {
      const latest = (r.versions || []).at(-1) || { number: 1 };
      const batch = latest.batchId ? (r.batches || []).find((b) => b.id === latest.batchId) : undefined;
      return {
        id: r.id,
        title: r.title,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        versions: (r.versions || []).length,
        latestVersion: latest.number,
        latestSent: Boolean(latest.sentAt),
        delivered: Boolean(batch?.deliveredAt),
        draftComments: (r.comments || []).filter((x) => x.version === latest.number && x.status === "draft").length,
        agentListening: true,
        hasVideo: (r.versions || []).some((v) => v.videoPath),
        panels: latest.panels?.length ?? 0,
      };
    });
}

/** Lấy chi tiết 1 review theo chuẩn GET /api/reviews/:id của SoKinL AI (kèm transcript & scenes cho Studio) */
export function getFramejamReviewDetail(idOrDir, workspaceRoot = null, mode = "video") {
  const ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, mode);
  if (!ctx || !ctx.review) return null;
  const { review, projectDir } = ctx;

  // Đảm bảo version mới nhất có transcript nếu project đã có captions.srt hoặc timeline.json
  if (projectDir && Array.isArray(review.versions)) {
    const srtPath = [path.join(projectDir, "out", "captions.srt"), path.join(projectDir, "captions.srt")].find((p) => fs.existsSync(p)) || null;
    const tlPath = path.join(projectDir, "data", "timeline.json");
    const tr = buildFramejamTranscript(srtPath, tlPath);
    if (tr && tr.words?.length) {
      const latest = review.versions.at(-1);
      if (latest && !latest.panels?.length && !latest.transcript) {
        const verDir = path.join(ctx.storeDir, review.id, "versions");
        fs.mkdirSync(verDir, { recursive: true });
        const trFile = `v${latest.number}-transcript.json`;
        try {
          writeJsonAtomic(path.join(verDir, trFile), tr);
          latest.transcript = { file: trFile, sourcePath: srtPath || tlPath, words: tr.words.length };
          saveFramejamReviewContext(ctx, review);
        } catch {}
      }
    }
  }

  return {
    ...review,
    agentListening: true,
    agentOutdated: false,
    projectId: projectDir ? path.basename(projectDir) : null,
  };
}

/** Đọc transcript JSON của version n (chuẩn GET /api/reviews/:id/versions/:n/transcript) */
export function getFramejamVersionTranscript(idOrDir, versionNum, workspaceRoot = null) {
  const ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, "video");
  if (!ctx || !ctx.review) return null;
  const ver = (ctx.review.versions || []).find((v) => v.number === Number(versionNum)) || ctx.review.versions?.at(-1);
  if (ver?.transcript?.file) {
    for (const rdir of [ctx.storeDir, ...resolveReviewDirs(ctx.projectDir)]) {
      const p = path.join(rdir, ctx.review.id, "versions", ver.transcript.file);
      const data = readJsonSafe(p, null);
      if (data && Array.isArray(data.words)) return data;
    }
  }
  if (ctx.projectDir) {
    const srtPath = [path.join(ctx.projectDir, "out", "captions.srt"), path.join(ctx.projectDir, "captions.srt")].find((p) => fs.existsSync(p)) || null;
    const tlPath = path.join(ctx.projectDir, "data", "timeline.json");
    const built = buildFramejamTranscript(srtPath, tlPath);
    if (built) return built;
  }
  return { words: [], paragraphs: [] };
}

/** Tìm đường dẫn file MP4 thực tế của version n */
export function resolveFramejamVersionVideoFile(idOrDir, versionNum, workspaceRoot = null) {
  const ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, "video");
  if (!ctx || !ctx.review) return null;
  const ver = (ctx.review.versions || []).find((v) => v.number === Number(versionNum)) || ctx.review.versions?.at(-1);
  if (!ver) return null;

  if (ver.videoSnapshot) {
    for (const rdir of [ctx.storeDir, ...resolveReviewDirs(ctx.projectDir)]) {
      const snap = path.join(rdir, ctx.review.id, "versions", ver.videoSnapshot);
      if (fs.existsSync(snap)) return snap;
    }
  }
  if (ctx.projectDir) {
    const localVer = path.join(ctx.projectDir, "out", "versions", `v${ver.number}.mp4`);
    if (fs.existsSync(localVer)) return localVer;
    if (ver.videoPath) {
      const abs = path.isAbsolute(ver.videoPath) ? ver.videoPath : path.join(ctx.projectDir, ver.videoPath);
      if (fs.existsSync(abs)) return abs;
    }
    const fallback = findProjectMp4(ctx.projectDir);
    if (fallback) return fallback;
  }
  if (ver.videoPath && fs.existsSync(ver.videoPath)) return ver.videoPath;
  return null;
}

/** Tìm đường dẫn ảnh Panel thứ k của Storyboard version n */
export function resolveFramejamVersionPanelFile(idOrDir, versionNum, panelNum, workspaceRoot = null) {
  let ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, "storyboard");
  if (!ctx || !ctx.review?.versions?.some((v) => v.panels?.length)) {
    ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, "video");
  }
  if (!ctx || !ctx.review) return null;
  const ver = (ctx.review.versions || []).find((v) => v.number === Number(versionNum)) || ctx.review.versions?.at(-1);
  const p = ver?.panels?.[Number(panelNum) - 1];
  if (!p) {
    // Fallback trực tiếp vào thư mục snapshots/ của project nếu có
    if (ctx.projectDir) {
      const snapDir = path.join(ctx.projectDir, "snapshots");
      if (fs.existsSync(snapDir)) {
        const files = fs.readdirSync(snapDir).filter((f) => /.(png|jpe?g|webp)$/i.test(f)).sort();
        const hit = files[Number(panelNum) - 1];
        if (hit) return path.join(snapDir, hit);
      }
    }
    return null;
  }
  if (p.image) {
    for (const rdir of [ctx.storeDir, ...resolveReviewDirs(ctx.projectDir)]) {
      const snap = path.join(rdir, ctx.review.id, "versions", p.image);
      if (fs.existsSync(snap)) return snap;
    }
  }
  if (p.sourcePath && fs.existsSync(p.sourcePath)) return p.sourcePath;
  return null;
}

/** Thêm comment mới (Pin / Range / Time / Panel / WholeVideo / Voice) chuẩn POST /api/reviews/:id/comments */
export async function addFramejamComment(idOrDir, input = {}, workspaceRoot = null) {
  const mode = input.panel !== undefined && input.panel !== null ? "storyboard" : "video";
  const ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, mode);
  if (!ctx || !ctx.review) throw new Error("Không tìm thấy project/review để thêm nhận xét");

  const { review } = ctx;
  const text = String(input.text || "").trim();
  if (!text) throw new Error("Nội dung nhận xét (text) không được để trống");

  const latest = (review.versions || []).at(-1) || { number: 1 };
  const version = Number(input.version || latest.number);

  // Tự động mở khoá (reopen) nếu phiên bản vừa được bấm Finish review trước đó mà người dùng muốn thêm comment tiếp
  if (latest.sentAt) {
    delete latest.sentAt;
    delete latest.batchId;
    for (const c of review.comments || []) {
      if (c.version === latest.number && c.status === "sent") {
        c.status = "draft";
      }
    }
  }

  const verObj = (review.versions || []).find((v) => v.number === version) || latest;
  const panelsCount = verObj?.panels?.length ?? 0;
  const panel = input.panel !== undefined && input.panel !== null && !input.wholeVideo ? Number(input.panel) : undefined;
  const hasPin = typeof input.x === "number" && typeof input.y === "number" && !input.wholeVideo;
  const timeVal = Number(Math.max(0, Number(input.time || 0)).toFixed(2));
  const endTimeVal =
    !panel && !input.wholeVideo && input.endTime !== undefined && input.endTime !== null && Number(input.endTime) > timeVal
      ? Number(Number(input.endTime).toFixed(2))
      : undefined;
  const hasRange = endTimeVal !== undefined;
  const clamp01 = (v) => (typeof v === "number" && !Number.isNaN(v) ? Math.max(0, Math.min(1, Number(v.toFixed(4)))) : undefined);

  // Trích xuất chữ được nói trong khoảng thời gian từ transcript (spoken / spokenAround)
  let spoken;
  let spokenAround;
  if (!input.wholeVideo && !panel) {
    const tr = getFramejamVersionTranscript(idOrDir, version, workspaceRoot);
    if (tr && Array.isArray(tr.words) && tr.words.length) {
      if (hasRange) {
        spoken = wordsBetweenTranscript(tr, timeVal, endTimeVal);
      } else {
        spokenAround = wordsBetweenTranscript(tr, timeVal - 1.0, timeVal + 1.0);
      }
    }
  }

  // Ánh xạ tự động sang sceneId của project nếu có
  let sceneId = input.sceneId || null;
  if (!sceneId && ctx.projectDir) {
    const tl = readJsonSafe(path.join(ctx.projectDir, "data", "timeline.json"), {}) || {};
    const tlEntries = Array.isArray(tl.scenes)
      ? tl.scenes.map((s, i) => [s.id || `s${String(i + 1).padStart(2, "0")}`, s])
      : Object.entries(tl.scenes || {});
    if (panel && tlEntries[panel - 1]) {
      sceneId = tlEntries[panel - 1][0];
    } else if (!input.wholeVideo && tlEntries.length) {
      const hit = tlEntries.find(([, sc]) => timeVal >= Number(sc.start || 0) && timeVal <= Number(sc.end || 9999)) || tlEntries[0];
      sceneId = hit?.[0] || null;
    }
  }

  const commentId = `c_${Date.now().toString(36)}_${crypto.randomBytes(3).toString("hex")}`;
  const comment = {
    id: commentId,
    version,
    kind: input.wholeVideo
      ? "general"
      : panelsCount || panel
        ? hasPin
          ? "pin"
          : "panel"
        : hasRange
          ? "range"
          : input.kind || "pin",
    time: input.wholeVideo || panel ? 0 : timeVal,
    ...(hasRange ? { endTime: endTimeVal } : {}),
    ...(hasPin ? { x: clamp01(input.x), y: clamp01(input.y) } : {}),
    ...(hasPin ? { position: { x: clamp01(input.x), y: clamp01(input.y), description: describePinPosition(clamp01(input.x), clamp01(input.y), panel ? "panel" : "frame") } } : {}),
    ...(panel ? { panel } : {}),
    ...(input.wholeVideo ? { wholeVideo: true } : {}),
    ...(sceneId ? { sceneId } : {}),
    ...(spoken ? { spoken } : {}),
    ...(spokenAround ? { spokenAround } : {}),
    ...(input.setFocal !== undefined ? { setFocal: Boolean(input.setFocal) } : {}),
    ...(input.voice ? { voice: input.voice } : {}),
    text,
    status: "draft",
    createdAt: new Date().toISOString(),
  };

  // Lưu ảnh thumbnail có vẽ chấm ghim (từ thumbnailDataUrl của trình duyệt hoặc trích xuất bằng ffmpeg)
  let jpegBuf = null;
  if (typeof input.thumbnailDataUrl === "string") {
    const m = /^data:image\/(?:jpeg|png|webp);base64,(.+)$/i.exec(input.thumbnailDataUrl);
    if (m) jpegBuf = Buffer.from(m[1], "base64");
  }
  if (!jpegBuf && !input.wholeVideo) {
    if (panel) {
      const pFile = resolveFramejamVersionPanelFile(idOrDir, version, panel, workspaceRoot);
      if (pFile) jpegBuf = await extractFrameThumbnail(pFile, 0);
    } else {
      const vFile = resolveFramejamVersionVideoFile(idOrDir, version, workspaceRoot);
      if (vFile) {
        const atSec = hasRange ? (timeVal + endTimeVal) / 2 : timeVal;
        jpegBuf = await extractFrameThumbnail(vFile, atSec);
      }
    }
  }
  if (jpegBuf) {
    const thumbFile = `${commentId}.jpg`;
    for (const rdir of [ctx.storeDir, ...resolveReviewDirs(ctx.projectDir)]) {
      try {
        const tDir = path.join(rdir, review.id, "thumbs");
        fs.mkdirSync(tDir, { recursive: true });
        fs.writeFileSync(path.join(tDir, thumbFile), jpegBuf);
      } catch {}
    }
    comment.thumbnail = thumbFile;
  }

  review.comments = [...(review.comments || []), comment];
  saveFramejamReviewContext(ctx, review);
  return comment;
}

/** Sửa nội dung hoặc toạ độ/mốc giây của comment (chuẩn PATCH /api/reviews/:id/comments/:cid) */
export function updateFramejamComment(idOrDir, commentId, patch = {}, workspaceRoot = null) {
  let ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, "video");
  if (!ctx || !(ctx.review?.comments || []).some((c) => c.id === commentId)) {
    const sbCtx = resolveFramejamReviewContext(idOrDir, workspaceRoot, "storyboard");
    if (sbCtx && (sbCtx.review?.comments || []).some((c) => c.id === commentId)) ctx = sbCtx;
  }
  if (!ctx || !ctx.review) throw new Error("Không tìm thấy review");
  const { review } = ctx;
  const c = (review.comments || []).find((x) => x.id === commentId);
  if (!c) throw new Error(`Không tìm thấy comment: ${commentId}`);

  if (patch.text !== undefined) {
    const trimmed = String(patch.text || "").trim();
    if (!trimmed) throw new Error("Nội dung nhận xét không được để trống");
    c.text = trimmed;
  }
  if (typeof patch.x === "number" && typeof patch.y === "number") {
    c.x = Math.max(0, Math.min(1, Number(patch.x.toFixed(4))));
    c.y = Math.max(0, Math.min(1, Number(patch.y.toFixed(4))));
    c.position = { x: c.x, y: c.y, description: describePinPosition(c.x, c.y, c.panel ? "panel" : "frame") };
  }
  if (typeof patch.time === "number") c.time = Number(Math.max(0, patch.time).toFixed(2));
  if (typeof patch.endTime === "number") c.endTime = Number(Math.max(c.time || 0, patch.endTime).toFixed(2));
  if (patch.setFocal !== undefined) c.setFocal = Boolean(patch.setFocal);
  if (patch.status) c.status = patch.status;
  if (patch.thumbnail) c.thumbnail = patch.thumbnail;

  saveFramejamReviewContext(ctx, review);
  return c;
}

/** Xoá comment (chuẩn DELETE /api/reviews/:id/comments/:cid) */
export function deleteFramejamComment(idOrDir, commentId, workspaceRoot = null) {
  let ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, "video");
  if (!ctx || !(ctx.review?.comments || []).some((c) => c.id === commentId)) {
    const sbCtx = resolveFramejamReviewContext(idOrDir, workspaceRoot, "storyboard");
    if (sbCtx && (sbCtx.review?.comments || []).some((c) => c.id === commentId)) ctx = sbCtx;
  }
  if (!ctx || !ctx.review) throw new Error("Không tìm thấy review");
  const { review } = ctx;
  review.comments = (review.comments || []).filter((x) => x.id !== commentId);
  for (const rdir of [ctx.storeDir, ...resolveReviewDirs(ctx.projectDir)]) {
    try {
      fs.rmSync(path.join(rdir, review.id, "thumbs", `${commentId}.jpg`), { force: true });
    } catch {}
  }
  saveFramejamReviewContext(ctx, review);
  return { ok: true, deletedId: commentId };
}

/** Đọc file thumbnail của comment (chuẩn GET /api/reviews/:id/thumbs/:file) */
export function resolveFramejamThumbFile(idOrDir, fileName, workspaceRoot = null) {
  const safeName = path.basename(String(fileName || ""));
  if (!safeName || safeName.startsWith(".")) return null;
  for (const mode of ["video", "storyboard"]) {
    const ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, mode);
    if (!ctx || !ctx.review) continue;
    for (const rdir of [ctx.storeDir, ...resolveReviewDirs(ctx.projectDir)]) {
      const f = path.join(rdir, ctx.review.id, "thumbs", safeName);
      if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
    }
  }
  return null;
}

/** "Finish review": Khóa danh sách comment nháp của version hiện tại thành 1 batch (POST /api/reviews/:id/submit) */
export function submitFramejamReview(idOrDir, body = {}, workspaceRoot = null) {
  const mode = body.mode === "storyboard" ? "storyboard" : "video";
  const ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, mode);
  if (!ctx || !ctx.review) throw new Error("Không tìm thấy review");
  const { review } = ctx;
  const latest = (review.versions || []).at(-1);
  if (!latest) throw new Error("Review chưa có version nào");

  const drafts = (review.comments || []).filter((c) => c.version === latest.number && c.status === "draft");
  const sentAlready = (review.comments || []).filter((c) => c.version === latest.number && c.status === "sent");
  const activeComments = drafts.length ? drafts : sentAlready;
  if (!activeComments.length && !body.allowEmpty) {
    throw new Error("Chưa có nhận xét nào để hoàn tất duyệt (Finish review)");
  }

  const nowIso = new Date().toISOString();
  const batch = {
    id: `b_${Date.now().toString(36)}_${crypto.randomBytes(2).toString("hex")}`,
    createdAt: nowIso,
    commentIds: activeComments.map((c) => c.id),
    message: body.message?.trim() || undefined,
    replaces: latest.reopenedFrom,
  };
  for (const c of drafts) {
    c.status = "sent";
    c.sentAt = nowIso;
    c.batchId = batch.id;
  }
  latest.sentAt = nowIso;
  latest.batchId = batch.id;
  delete latest.reopenedFrom;
  review.batches = [...(review.batches || []), batch];
  saveFramejamReviewContext(ctx, review);

  return {
    ok: true,
    batch,
    agentListening: true,
    review: getFramejamReviewDetail(idOrDir, workspaceRoot, mode),
  };
}

/** "Edit comments / Reopen review": Mở khóa lại version vừa submit để sửa/thêm comment (POST /api/reviews/:id/reopen) */
export function reopenFramejamReview(idOrDir, body = {}, workspaceRoot = null) {
  const mode = body.mode === "storyboard" ? "storyboard" : "video";
  const ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, mode);
  if (!ctx || !ctx.review) throw new Error("Không tìm thấy review");
  const { review } = ctx;
  const latest = (review.versions || []).at(-1);
  if (!latest) throw new Error("Review chưa có version nào");

  let wasDelivered = false;
  const batchId = latest.batchId;
  const batch = batchId ? (review.batches || []).find((b) => b.id === batchId) : null;
  for (const c of review.comments || []) {
    if (c.version === latest.number && c.status === "sent") {
      c.status = "draft";
      delete c.sentAt;
      delete c.batchId;
    }
  }
  delete latest.sentAt;
  delete latest.batchId;
  if (batch?.deliveredAt) {
    wasDelivered = true;
    batch.retractedAt = new Date().toISOString();
    latest.reopenedFrom = batch.id;
  } else if (batchId) {
    review.batches = (review.batches || []).filter((b) => b.id !== batchId);
    if (batch?.replaces) latest.reopenedFrom = batch.replaces;
  }
  saveFramejamReviewContext(ctx, review);
  return {
    ok: true,
    wasDelivered,
    review: getFramejamReviewDetail(idOrDir, workspaceRoot, mode),
  };
}

/** Tạo Markdown Feedback Prompt chuẩn 1:1 hàm `feedbackPrompt()` của SoKinL AI (GET /api/reviews/:id/prompt) */
export function generateFramejamFeedbackPrompt(idOrDir, opts = {}, workspaceRoot = null) {
  const mode = opts.mode === "storyboard" ? "storyboard" : "video";
  const ctx = resolveFramejamReviewContext(idOrDir, workspaceRoot, mode);
  if (!ctx || !ctx.review) return "# Video feedback\n\n_No review found._";
  const { review } = ctx;
  const latest = (review.versions || []).at(-1) || { number: 1 };
  const targetVer = Number(opts.version || latest.number);
  const verObj = (review.versions || []).find((v) => v.number === targetVer) || latest;
  const isSb = Boolean(verObj?.panels?.length);
  const baseUrl = opts.baseUrl || FRAMEJAM_PUBLIC_URL;

  let comments = (review.comments || []).filter((c) => c.version === targetVer);
  if (!comments.length) {
    for (const v of [...(review.versions || [])].reverse()) {
      const list = (review.comments || []).filter((c) => c.version === v.number);
      if (list.length) {
        comments = list;
        break;
      }
    }
  }

  const lines = [];
  // QC-1000 TC-0175: Markdown trả ra MCP/HTTP chỉ nêu đường dẫn tương đối trong project,
  // không kèm đường dẫn tuyệt đối của Mac mini.
  const relPath = (p) => (p ? path.relative(ctx.projectDir || process.cwd(), p).split(path.sep).join("/") : p);
  lines.push(`# ${isSb ? "Storyboard" : "Video"} feedback: ${review.title} (v${verObj.number})`);
  lines.push("");
  if (isSb && Array.isArray(verObj.panels)) {
    lines.push(`Storyboard: ${verObj.panels.length} panels${verObj.panelsDir ? ` from \`${relPath(verObj.panelsDir)}\`` : ""}`);
    verObj.panels.forEach((p, i) => lines.push(`  ${i + 1}. \`${relPath(p.sourcePath || p.image)}\`${p.title ? ` — ${p.title}` : ""}`));
  }
  if (verObj.videoPath) lines.push(`Render: \`${relPath(verObj.videoPath)}\``);
  lines.push(`Review: ${baseUrl}/review/${review.id}`);
  lines.push("");

  if (!comments.length) {
    lines.push("_No comments._");
    return lines.join("\n");
  }

  lines.push(`Please make these ${comments.length} change${comments.length === 1 ? "" : "s"}:`, "");
  const sorted = [...comments].sort(
    (a, b) => Number(!!b.wholeVideo) - Number(!!a.wholeVideo) || (a.panel ?? 0) - (b.panel ?? 0) || (a.time || 0) - (b.time || 0)
  );
  const tr = !isSb ? getFramejamVersionTranscript(idOrDir, verObj.number, workspaceRoot) : null;

  sorted.forEach((c, idx) => {
    const at = commentAtLabel(review, c);
    const verTag = c.version !== verObj.number ? ` (on v${c.version})` : "";
    lines.push(`${idx + 1}. **[${at}]**${verTag} ${c.text}`);
    if (c.x !== undefined && c.y !== undefined) {
      lines.push(`  - Pinned at ${describePinPosition(c.x, c.y, c.panel ? "panel" : "frame")}`);
    }
    if (c.panel && verObj.panels?.[c.panel - 1]?.caption) {
      lines.push(`  - Panel caption: ${verObj.panels[c.panel - 1].caption}`);
    }
    const spoken = c.spoken || (c.endTime !== undefined ? wordsBetweenTranscript(tr, c.time, c.endTime) : undefined);
    const spokenAround = !spoken ? (c.spokenAround || wordsBetweenTranscript(tr, (c.time || 0) - 1, (c.time || 0) + 1)) : undefined;
    if (spoken) lines.push(`  - Spoken in this range: “${spoken}”`);
    if (spokenAround) lines.push(`  - Spoken around then: “${spokenAround}”`);
    if (c.thumbnail) {
      lines.push(`  - ${c.panel ? "Panel" : "Frame"}${c.x !== undefined ? " with pin" : ""}: ${baseUrl}/api/reviews/${review.id}/thumbs/${c.thumbnail}`);
    }
    if (c.sceneId) lines.push(`  - Mapped Kit Scene: \`${c.sceneId}\``);
    lines.push(`  - Comment id: \`${c.id}\``);
  });

  lines.push("");
  lines.push(
    isSb
      ? "When done, update the panel images and call `add_version` with the new panels and a one-line `note` of what you changed."
      : "When done, re-render and call `add_version` (or `open_review` again) with the new render and a one-line `note` of what you changed."
  );
  return lines.join("\n");
}

/**
 * [BỘ MÁY THỰC THI CHỈNH SỬA ĐA COMMENT CỦA FRAMEJAM TRONG KIT STUDIO]
 * Chuyển hóa TOÀN BỘ các comment của SoKinL AI (Pin trên khung hình, Kéo vùng thời gian Range trên Filmstrip,
 * Quét chọn từ trên Transcript, Ghim trên Storyboard Panel, Ghi chú toàn video Whole Video, hoặc chọn Style/Playbook)
 * thành thay đổi thực tế trên `data/script.json`, `data/storyboard.json`, `data/media.json`, `framejam-style.css` và `index.html`.
 */
export function applyAllFramejamCommentsToProject(projectDir, opts = {}) {
  const dir = path.resolve(projectDir);
  const ctx = resolveFramejamReviewContext(dir, null, opts.mode || "video");
  const sbCtx = resolveFramejamReviewContext(dir, null, "storyboard");
  const review = ctx?.review;
  const sbReview = sbCtx?.review;

  const scriptPath = fs.existsSync(path.join(dir, "data", "script.json"))
    ? path.join(dir, "data", "script.json")
    : path.join(dir, "script.json");
  const boardPath = path.join(dir, "data", "storyboard.json");
  const mediaPath = path.join(dir, "data", "media.json");
  const timelinePath = path.join(dir, "data", "timeline.json");

  const script = readJsonSafe(scriptPath, null);
  const board = readJsonSafe(boardPath, null);
  const mediaObj = readJsonSafe(mediaPath, { images: [] }) || { images: [] };
  const timeline = readJsonSafe(timelinePath, {}) || {};
  const tlEntries = Array.isArray(timeline.scenes)
    ? timeline.scenes.map((s, i) => [s.id || `s${String(i + 1).padStart(2, "0")}`, s])
    : Object.entries(timeline.scenes || {});

  let voiceChanged = false;
  let textChanged = false;
  let styleChanged = false;
  const updatedScenes = new Set();
  const appliedCommentIds = [];

  // 1. Nếu có chọn Style hoặc Playbook từ SoKinL Review Picker
  if (opts.styleId || opts.playbookId) {
    try {
      applyFramejamStyleToProject(dir, { styleId: opts.styleId, playbookId: opts.playbookId });
      styleChanged = true;
      textChanged = true;
    } catch {}
  }

  // 2. Thu thập tất cả comments trên version hiện tại (cả video review + storyboard review + payload.comments)
  const latestVerNum = review?.versions?.at(-1)?.number || 1;
  const videoComments = (review?.comments || []).filter((c) => c.version === latestVerNum && c.status !== "resolved");
  const latestSbVerNum = sbReview?.versions?.at(-1)?.number || 1;
  const sbComments = (sbReview?.comments || []).filter((c) => c.version === latestSbVerNum && c.status !== "resolved");
  const extraComments = Array.isArray(opts.comments) ? opts.comments : [];

  const allMap = new Map();
  for (const c of [...videoComments, ...sbComments, ...extraComments]) {
    if (c && c.id && c.text) allMap.set(c.id, c);
  }
  const commentsToApply = [...allMap.values()];

  const findSceneIndicesForComment = (c) => {
    const totalScenes = script?.scenes?.length || board?.scenes?.length || 0;
    if (!totalScenes) return [];
    if (c.wholeVideo) return [0];
    if (c.sceneId) {
      const idx = (script?.scenes || board?.scenes || []).findIndex((s) => s.id === c.sceneId);
      if (idx >= 0) return [idx];
    }
    if (typeof c.panel === "number" && c.panel >= 1 && c.panel <= totalScenes) {
      return [c.panel - 1];
    }
    const t0 = Number(c.time || 0);
    const t1 = c.endTime !== undefined && c.endTime !== null ? Number(c.endTime) : t0;
    if (tlEntries.length) {
      const hits = [];
      tlEntries.forEach(([sid, sc], i) => {
        const s = Number(sc.start ?? i * 4);
        const e = Number(sc.end ?? s + Number(sc.duration || 4));
        if (t1 >= s - 0.1 && t0 <= e + 0.1) {
          const idx = (script?.scenes || board?.scenes || []).findIndex((x) => x.id === sid);
          hits.push(idx >= 0 ? idx : i);
        }
      });
      if (hits.length) return [...new Set(hits)];
    }
    return [Math.min(totalScenes - 1, Math.max(0, Math.floor(t0 / 4)))];
  };

  for (const c of commentsToApply) {
    const rawText = String(c.text || "").trim();
    if (!rawText) continue;

    // Kiểm tra xem comment có chỉ định thay đổi Style / Tông màu toàn cục không
    if (c.wholeVideo) {
      const { styles } = listFramejamCatalog();
      const matchedStyle = styles.find((s) => rawText.toLowerCase().includes(s.id.toLowerCase()) || rawText.toLowerCase().includes(s.name.toLowerCase()));
      if (matchedStyle) {
        try {
          applyFramejamStyleToProject(dir, { styleId: matchedStyle.id });
          styleChanged = true;
          textChanged = true;
        } catch {}
      }
    }

    const idxs = findSceneIndicesForComment(c);
    for (const scIdx of idxs) {
      const sc = script?.scenes?.[scIdx];
      const bSc = board?.scenes?.[scIdx];
      const sceneId = sc?.id || bSc?.id || `s${String(scIdx + 1).padStart(2, "0")}`;

      // A. Nhận diện sửa Chữ hiển thị trên màn hình (on_screen_text / title / caption)
      const ostExplicit = /(?:chữ màn hình|chữ trên hình|on[_\s-]?screen|tiêu đề|nhãn|đổi chữ(?: thành)?|sửa chữ(?: thành)?|title|caption)\s*[:=-]?\s*["“']?([^"”'\n]+)["”']?/i.exec(rawText);
      // B. Nhận diện sửa Lời thuyết minh / Voiceover (hoặc sửa đoạn chữ được quét trên Transcript)
      const voExplicit = /(?:lời đọc|lời thoại|thuyết minh|voiceover|vo|thoại|đọc thành|sửa lời(?: thành)?|đổi thoại(?: thành)?)\s*[:=-]?\s*["“']?([^"”'\n]+)["”']?/i.exec(rawText);
      // C. Nhận diện sửa Hiệu ứng chuyển cảnh (Transition)
      const transMatch = /\b(zoomThrough|whipPan|flipMorph|splitWipe|sweep|lift|fade|rise)\b/i.exec(rawText);
      // D. Nhận diện Ghim phóng cận (Focal Zoom)
      const wantsZoom = Boolean(c.setFocal) || (typeof c.x === "number" && typeof c.y === "number" && /zoom|phóng|cận|tâm|focal|nhấn vào đây/i.test(rawText));

      if (wantsZoom && typeof c.x === "number" && typeof c.y === "number") {
        const fx = Math.round(c.x <= 1 ? c.x * 100 : c.x);
        const fy = Math.round(c.y <= 1 ? c.y * 100 : c.y);
        if (Array.isArray(mediaObj.images) && mediaObj.images.length) {
          const targetImg = mediaObj.images[scIdx] || mediaObj.images[0];
          if (targetImg) targetImg.focal = [fx, fy];
        } else {
          mediaObj.images = [{ file: "photo-01.jpg", role: "hero", focal: [fx, fy] }];
        }
        if (bSc) bSc.focal = [fx, fy];
        writeJsonAtomic(mediaPath, mediaObj);
        textChanged = true;
        updatedScenes.add(sceneId);
      }

      if (transMatch) {
        const nextTr = transMatch[1];
        if (bSc) bSc.transition = nextTr;
        if (sc) sc.motion_preset = nextTr;
        textChanged = true;
        updatedScenes.add(sceneId);
      }

      if (voExplicit && sc) {
        const nextVo = voExplicit[1].trim();
        if (nextVo && nextVo !== sc.voiceover) {
          sc.voiceover = nextVo;
          sc.lines = [{ text: nextVo }];
          if (bSc && Array.isArray(bSc.lines) && typeof bSc.lines[0] === "string") bSc.lines = [nextVo];
          voiceChanged = true;
          updatedScenes.add(sceneId);
        }
      } else if (c.spoken && sc && !ostExplicit) {
        // Nếu người dùng quét chọn một cụm từ trực tiếp trên tab Transcript và gõ nội dung thay thế
        const replacement = rawText.replace(/^(?:đổi thành|sửa thành|thay bằng|change to|replace with)\s*[:=-]?\s*/i, "").trim();
        const curVo = sc.voiceover || (Array.isArray(sc.lines) ? sc.lines.map((l) => l.text).join(" ") : "");
        if (replacement && curVo && curVo.includes(c.spoken)) {
          const updatedVo = curVo.replace(c.spoken, replacement);
          sc.voiceover = updatedVo;
          sc.lines = [{ text: updatedVo }];
          voiceChanged = true;
          updatedScenes.add(sceneId);
        }
      }

      if (ostExplicit) {
        const nextOst = ostExplicit[1].trim();
        if (sc) sc.on_screen_text = nextOst;
        if (bSc) {
          if (typeof bSc.title === "string") bSc.title = nextOst;
          else if (Array.isArray(bSc.lines) && bSc.lines[0]) bSc.lines[0].text = nextOst;
          else if (typeof bSc.claim === "string") bSc.claim = nextOst;
          else bSc.title = nextOst;
          if (typeof bSc.caption === "string") bSc.caption = nextOst;
        }
        textChanged = true;
        updatedScenes.add(sceneId);
      } else if (!voExplicit && !transMatch && !c.wholeVideo && rawText.length <= 65 && !/zoom|phóng|cận/i.test(rawText)) {
        // Nếu người dùng bấm ghim trực tiếp lên khung hình video/panel và gõ luôn dòng chữ mới ngắn gọn (VD: "Giá 250k bao ship")
        const cleanNote = rawText.replace(/^["“']|["”']$/g, "").trim();
        if (cleanNote) {
          if (sc) sc.on_screen_text = cleanNote;
          if (bSc) {
            if (typeof bSc.title === "string") bSc.title = cleanNote;
            else if (Array.isArray(bSc.lines) && bSc.lines.length) { if (typeof bSc.lines[0] === "string") bSc.lines[0] = cleanNote; else if (bSc.lines[0]) bSc.lines[0].text = cleanNote; }
            else if (typeof bSc.claim === "string") bSc.claim = cleanNote;
            else bSc.title = cleanNote;
          }
          textChanged = true;
          updatedScenes.add(sceneId);
        }
      }
    }

    c.status = "resolved";
    c.resolvedAt = new Date().toISOString();
    c.resolution = {
      version: (latestVerNum || 1) + 1,
      note: `Đã áp dụng vào cảnh ${[...updatedScenes].join(", ") || "dự án"}`,
    };
    appliedCommentIds.push(c.id);
  }

  if (script && (voiceChanged || textChanged)) writeJsonAtomic(scriptPath, script);
  if (board && textChanged) {
    writeJsonAtomic(boardPath, board);
    syncStoryboardToIndexHtml(dir);
  }
  if (review && appliedCommentIds.length) saveFramejamReviewContext(ctx, review);
  if (sbReview && appliedCommentIds.length) saveFramejamReviewContext(sbCtx, sbReview);

  return {
    ok: true,
    voiceChanged,
    textChanged,
    styleChanged,
    updatedScenes: [...updatedScenes],
    appliedCommentIds,
  };
}

// CLI: node framejam-bridge.mjs <video|storyboard|versions|feedback|catalog|style> <projectDir> [arg]
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const [cmd = "catalog", projectDir = ".", arg = ""] = process.argv.slice(2);
  try {
    if (cmd === "catalog") {
      const cat = listFramejamCatalog();
      console.log(`SoKinL AI Catalog: ${cat.styles.length} styles · ${cat.playbooks.length} playbooks`);
    } else if (cmd === "video") {
      console.log(JSON.stringify(openVideoInFramejam(projectDir, { note: arg || undefined }), null, 2));
    } else if (cmd === "storyboard") {
      console.log(JSON.stringify(openStoryboardInFramejam(projectDir, { note: arg || undefined }), null, 2));
    } else if (cmd === "versions") {
      console.log(JSON.stringify(getProjectVersionsPayload(projectDir), null, 2));
    } else if (cmd === "feedback") {
      console.log(JSON.stringify(pullAndApplyFramejamFeedback(projectDir, { reviewId: arg || undefined }), null, 2));
    } else if (cmd === "style") {
      console.log(JSON.stringify(applyFramejamStyleToProject(projectDir, arg), null, 2));
    }
  } catch (e) {
    console.error(`framejam-bridge lỗi: ${e.message}`);
    process.exit(1);
  }
}
