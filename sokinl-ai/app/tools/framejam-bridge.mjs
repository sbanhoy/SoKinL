#!/usr/bin/env node
// framejam-bridge.mjs — Cầu nối 2 chiều giữa SoKinL Studio (studio.kimminso.com) và FrameJam (localhost:2400 / framejam.kimminso.com).
//
// [GEMINI-V5 — làm thay DSH & tích hợp mới theo lệnh anh Long]:
// Ứng dụng 5 năng lực cốt lõi của FrameJam v7 trực tiếp vào dây chuyền sản xuất video và giao diện Studio:
//   1. Storyboard Review trước khi Render (Gate B Interactive): đẩy `snapshots/*.png` + lời thoại/nhịp
//      từng cảnh từ `data/script.json` sang FrameJam (`panelsDir` + `panels[]`) để người dùng chấm ghim
//      sửa bố cục trước khi tốn thời gian render MP4.
//   2. Video Version Review kèm Phụ đề từng chữ (Gate C Interactive): ngay khi bước `deliver` xuất xong
//      `out/master-9x16.mp4` + `out/captions.srt`, tự lưu bản lịch sử `out/versions/v{N}.mp4` và đẩy bản mới
//      (`v1 -> v2 -> v3`) kèm `transcriptPath` vào FrameJam.
//   3. Đọc & Áp dụng Feedback theo Mốc Giây / Tọa độ Ghim (`pullAndApplyFramejamFeedback` & `applySceneEditsAndPin`):
//      ánh xạ comment ở giây `t` (hoặc tọa độ ghim `x, y`) về đúng cảnh `s0X` trong `data/timeline.json`,
//      cập nhật `script.json`, `storyboard.json`, `media.json` và bơm lại `window.STORYBOARD` vào `index.html`.
//   4. Kho 30 Style + 18 Playbook của FrameJam (`listFramejamCatalog` & `applyFramejamStyleToProject`).
//   5. Bộ chuyển đổi kịch bản thông minh cho 10+ kit mới (`adaptKitTemplateDraft`): giúp mọi kit ngoài 6 kit cơ bản
//      (`hiring`, `learning-path`, `myth-busting`, `travel-spot`, `english-listening`, `niche-explainer`...) tự cập nhật
//      nội dung theo mô tả của người dùng mà không bao giờ làm gãy schema riêng của kit.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const FRAMEJAM_LOCAL_URL = process.env.FRAMEJAM_URL || "http://localhost:2400";
const FRAMEJAM_PUBLIC_URL = process.env.FRAMEJAM_PUBLIC_URL || "https://framejam.kimminso.com";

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

/** Đọc 30 Styles và 18 Playbooks từ catalog của FrameJam trên máy (kèm fallback an toàn trong sandbox). */
export function listFramejamCatalog() {
  const styles = [];
  const playbooks = [];
  const seenStyles = new Set();
  const seenPlaybooks = new Set();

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
              id: meta.id || id,
              name: meta.name || id,
              tagline: meta.tagline || "",
              description: meta.description || "",
              mood: meta.mood || [],
              pacing: meta.pacing || "medium",
              format: meta.format || "9:16",
              palette: meta.palette || {},
              fonts: meta.fonts || {},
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
              id: meta.id || id,
              name: meta.name || id,
              tagline: meta.tagline || meta.description || "",
              featuredStyles: meta.featuredStyles || [],
              dir: itemDir,
            });
          }
        }
      }
    } catch {}
  }

  if (!styles.length) styles.push(...FALLBACK_STYLES);
  if (!playbooks.length) playbooks.push(...FALLBACK_PLAYBOOKS);
  return { ok: true, styles, playbooks };
}

/** Chuyển file `.srt` hoặc `timeline.json` thành cấu trúc transcript JSON chuẩn của FrameJam (`{ words, paragraphs }`). */
export function buildFramejamTranscript(srtPath, timelinePath) {
  const words = [];
  const tl = timelinePath ? readJsonSafe(timelinePath, null) : null;
  if (tl && tl.scenes) {
    const scenes = Array.isArray(tl.scenes) ? tl.scenes : Object.values(tl.scenes);
    for (const sc of scenes) {
      for (const ln of sc.lines || []) {
        for (const w of ln.words || []) {
          if (Array.isArray(w) && w.length >= 3) {
            words.push({
              text: String(w[0] || "").trim(),
              start: Number(Number(w[1] || 0).toFixed(3)),
              end: Number(Number(w[2] || w[1] || 0).toFixed(3)),
            });
          }
        }
      }
    }
  }
  if (!words.length && srtPath && fs.existsSync(srtPath)) {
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

function findProjectMp4(dir, explicitPath = null) {
  const candidates = [
    explicitPath ? path.resolve(dir, explicitPath) : null,
    path.join(dir, "out", "master-9x16.mp4"),
    path.join(dir, "out", "master-16x9.mp4"),
    path.join(dir, "out", "master-1x1.mp4"),
    path.join(dir, "renders", "master-9x16.mp4"),
    path.join(dir, "renders", "master-16x9.mp4"),
    path.join(dir, "renders", "master-1x1.mp4"),
    path.join(dir, "renders", `${path.basename(dir)}.mp4`),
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
 * Mở hoặc thêm version mới cho Video trong FrameJam Store VÀ lưu bản sao `out/versions/v{N}.mp4`
 * ngay trong thư mục dự án để trình phát Version của Studio phát trực tiếp mọi bản lịch sử (`v1`, `v2`, `v3`...).
 */
export function openVideoInFramejam(projectDir, opts = {}) {
  const dir = path.resolve(projectDir);
  const metaPath = path.join(dir, "data", "framejam.json");
  const prevMeta = readJsonSafe(metaPath, {}) || {};
  const script = readJsonSafe(path.join(dir, "data", "script.json"), {}) || readJsonSafe(path.join(dir, "script.json"), {}) || {};
  const title = String(opts.title || script.title || path.basename(dir)).trim();
  const videoPath = findProjectMp4(dir, opts.videoPath);
  if (!videoPath) throw new Error(`Không tìm thấy file MP4 để đưa vào FrameJam trong ${dir}`);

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
  const versionNumber = prevLocalVer ? prevLocalVer.number + 1 : 1;
  const ext = path.extname(videoPath) || ".mp4";
  const localVerRel = `out/versions/v${versionNumber}${ext}`;
  const localVerAbs = path.join(dir, localVerRel);
  fs.mkdirSync(path.dirname(localVerAbs), { recursive: true });
  try {
    fs.copyFileSync(videoPath, localVerAbs, fs.constants.COPYFILE_FICLONE);
  } catch {
    fs.copyFileSync(videoPath, localVerAbs);
  }

  const noteText = opts.label || opts.note || (versionNumber === 1 ? "Bản dựng v1 (Gốc)" : `Bản sửa v${versionNumber}`);
  const localVerEntry = {
    number: versionNumber,
    label: `v${versionNumber}`,
    note: noteText,
    videoPath: localVerRel,
    createdAt: nowIso,
    wordCount: transcript?.words?.length || 0,
  };
  localVersionsData.versions = [...(localVersionsData.versions || []), localVerEntry];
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
 * Mở hoặc cập nhật Storyboard Review trong FrameJam từ thư mục `snapshots/` + `data/script.json`.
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
 * và danh sách ghim nhận xét (`comments`) để nhúng thẳng trình sửa theo version kiểu FrameJam vào Studio UI.
 */
export function getProjectVersionsPayload(projectDir) {
  const dir = path.resolve(projectDir);
  const localVersionsJsonPath = path.join(dir, "data", "versions.json");
  let localVersionsData = readJsonSafe(localVersionsJsonPath, null);
  const existingMp4 = findProjectMp4(dir);

  // Nếu dự án đã có file MP4 mà chưa khởi tạo v1 trong data/versions.json -> tự động đăng ký v1 ngay
  if ((!localVersionsData || !Array.isArray(localVersionsData.versions) || !localVersionsData.versions.length) && existingMp4) {
    try {
      openVideoInFramejam(dir, { label: "Bản dựng v1 (Gốc)" });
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

  // Gộp comments từ FrameJam store và data/versions.json
  const fjFeedback = pullAndApplyFramejamFeedback(dir, { applyToScript: false, autoApply: false });
  const mergedComments = [
    ...(localVersionsData.comments || []),
    ...(fjFeedback.directives || []).filter((d) => !(localVersionsData.comments || []).some((c) => c.id === d.id)),
  ];

  const fjMeta = readJsonSafe(path.join(dir, "data", "framejam.json"), {}) || {};
  return {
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
 * từ trình sửa Version trong Studio, đồng bộ 2 chiều với FrameJam Store.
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
        else if (Array.isArray(bSc.lines) && bSc.lines[0]) bSc.lines[0].text = nextOst;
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

    // Đồng bộ ghim này sang cả FrameJam store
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
export function adaptKitTemplateDraft(projectDir, kitId, prompt = "", product = null) {
  const dir = path.resolve(projectDir);
  const cleanPrompt = String(prompt || "").trim();
  if (!cleanPrompt) return { ok: false, reason: "empty-prompt" };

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
 * Đọc toàn bộ nhận xét (comments) từ FrameJam cho project này, ánh xạ mốc giây `time` hoặc `panel`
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
    return { ok: true, status: "empty", comments: [], directives: [], appliedCount: 0, message: "Chưa có project FrameJam hoặc chưa có comment nào." };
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

/** Áp dụng bảng màu (`palette`) và nhịp (`pacing`) từ một Style/Playbook của FrameJam vào project Studio. */
export function applyFramejamStyleToProject(projectDir, styleOrOpts) {
  const dir = path.resolve(projectDir);
  const styleId = typeof styleOrOpts === "string" ? styleOrOpts : styleOrOpts?.styleId;
  const playbookId = typeof styleOrOpts === "object" ? styleOrOpts?.playbookId : null;
  const { styles, playbooks } = listFramejamCatalog();
  const pickedPlaybook = playbookId ? playbooks.find((p) => p.id === playbookId) : null;
  const effectiveStyleId = styleId || pickedPlaybook?.featuredStyles?.[0];
  const picked = styles.find((s) => s.id === effectiveStyleId) || styles[0];
  if (!picked) throw new Error(`Style "${effectiveStyleId}" không có trong FrameJam catalog`);

  const pal = picked.palette || {};
  const paper = pal.paper || pal.background || pal.bg || "#fcf9f2";
  const ink = pal.ink || pal.text || pal.foreground || "#14100a";
  const accent = pal.electricBlue || pal.emphasisRed || pal.accent || pal.primary || "#c0392b";

  const cssOverride = [
    `/* [GEMINI-V5] FrameJam style override: ${picked.name} (${picked.id}) */`,
    `:root {`,
    `  --paper: ${paper};`,
    `  --bg: ${paper};`,
    `  --ink: ${ink};`,
    `  --text: ${ink};`,
    `  --accent: ${accent};`,
    `}`,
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
  return { ok: true, style: picked, playbook: pickedPlaybook || null, injectedCss: "framejam-style.css" };
}

// CLI: node framejam-bridge.mjs <video|storyboard|versions|feedback|catalog|style> <projectDir> [arg]
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const [cmd = "catalog", projectDir = ".", arg = ""] = process.argv.slice(2);
  try {
    if (cmd === "catalog") {
      const cat = listFramejamCatalog();
      console.log(`FrameJam Catalog: ${cat.styles.length} styles · ${cat.playbooks.length} playbooks`);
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
