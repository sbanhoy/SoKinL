// Rescue pack builder: creates a rescue.zip archive when video render fails or is interrupted.
// Collects essential project artifacts (script, storyboard, timeline, audio, captions, poster, snapshots)
// and adds HUONG-DAN.txt in Vietnamese detailing missing parts and 3 ways to complete the video.

import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";

const MAX_RESCUE_BYTES = 200 * 1024 * 1024; // 200 MB
const MAX_SNAPSHOTS = 12;

function execFilePromise(file, args, options = {}) {
  return new Promise((resolve, reject) => {
    execFile(file, args, options, (err, stdout, stderr) => {
      if (err) {
        const error = new Error(`zip CLI lỗi: ${stderr || stdout || err.message}`);
        error.stderr = stderr;
        error.stdout = stdout;
        return reject(error);
      }
      resolve({ stdout: String(stdout || ""), stderr: String(stderr || "") });
    });
  });
}

function findAudioFiles(dir) {
  const audioDir = path.join(dir, "assets", "audio");
  if (!fs.existsSync(audioDir) || !fs.statSync(audioDir).isDirectory()) return [];

  const found = [];
  function walk(current) {
    try {
      const items = fs.readdirSync(current);
      for (const item of items) {
        if (item.startsWith(".")) continue;
        const full = path.join(current, item);
        const st = fs.statSync(full);
        if (st.isDirectory()) {
          walk(full);
        } else if (/\.(mp3|m4a)$/i.test(item)) {
          found.push({
            rel: path.relative(dir, full),
            size: st.size,
          });
        }
      }
    } catch {}
  }

  walk(audioDir);
  return found;
}

export async function buildRescueZip(dir) {
  if (!dir || !fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    const err = new Error("no_artifact: Không tìm thấy thư mục dự án");
    err.status = 404;
    err.code = "no_artifact";
    throw err;
  }

  const rawEntries = [];

  // 1. Data JSONs
  for (const rel of ["data/script.json", "script.json", "data/storyboard.json", "data/timeline.json"]) {
    const full = path.join(dir, rel);
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      if (!rawEntries.some((e) => e.rel === rel || (rel.endsWith("script.json") && e.rel.endsWith("script.json")))) {
        rawEntries.push({ rel, size: fs.statSync(full).size, type: "data" });
      }
    }
  }

  // 2. Captions
  for (const rel of ["out/captions.srt", "renders/captions.srt"]) {
    const full = path.join(dir, rel);
    if (fs.existsSync(full) && fs.statSync(full).isFile()) {
      rawEntries.push({ rel, size: fs.statSync(full).size, type: "captions" });
      break;
    }
  }

  // 3. Poster files
  if (fs.existsSync(path.join(dir, "out", "poster.jpg"))) {
    rawEntries.push({ rel: "out/poster.jpg", size: fs.statSync(path.join(dir, "out", "poster.jpg")).size, type: "poster" });
  }

  const rendersDir = path.join(dir, "renders");
  if (fs.existsSync(rendersDir) && fs.statSync(rendersDir).isDirectory()) {
    try {
      for (const name of fs.readdirSync(rendersDir)) {
        if (/poster/i.test(name)) {
          const full = path.join(rendersDir, name);
          if (fs.statSync(full).isFile()) {
            rawEntries.push({ rel: path.join("renders", name), size: fs.statSync(full).size, type: "poster" });
          }
        }
      }
    } catch {}
  }

  // 4. Audio (single largest file)
  const audioFiles = findAudioFiles(dir);
  if (audioFiles.length) {
    audioFiles.sort((a, b) => b.size - a.size);
    const largest = audioFiles[0];
    rawEntries.push({ rel: largest.rel, size: largest.size, type: "audio" });
  }

  // 5. Snapshots (up to 12 files)
  const snapsDir = path.join(dir, "snapshots");
  if (fs.existsSync(snapsDir) && fs.statSync(snapsDir).isDirectory()) {
    try {
      const snapNames = fs.readdirSync(snapsDir).filter((n) => /\.(jpe?g)$/i.test(n)).sort().slice(0, MAX_SNAPSHOTS);
      for (const name of snapNames) {
        const full = path.join(snapsDir, name);
        if (fs.statSync(full).isFile()) {
          rawEntries.push({ rel: path.join("snapshots", name), size: fs.statSync(full).size, type: "snapshot" });
        }
      }
    } catch {}
  }

  // Không có gì để cứu → 404 no_artifact
  if (rawEntries.length === 0) {
    const err = new Error("no_artifact: Không tìm thấy nguyên liệu để cứu hộ");
    err.status = 404;
    err.code = "no_artifact";
    throw err;
  }

  // Kiểm soát dung lượng > 200 MB: bỏ snapshots rồi bỏ poster
  let currentEntries = [...rawEntries];
  let totalSize = currentEntries.reduce((sum, e) => sum + e.size, 0);

  if (totalSize > MAX_RESCUE_BYTES) {
    // Bỏ snapshots
    currentEntries = currentEntries.filter((e) => e.type !== "snapshot");
    totalSize = currentEntries.reduce((sum, e) => sum + e.size, 0);
  }

  if (totalSize > MAX_RESCUE_BYTES) {
    // Bỏ poster
    currentEntries = currentEntries.filter((e) => e.type !== "poster");
    totalSize = currentEntries.reduce((sum, e) => sum + e.size, 0);
  }

  // Tạo HUONG-DAN.txt
  const hasScript = currentEntries.some((e) => e.rel.endsWith("script.json"));
  const hasStoryboard = currentEntries.some((e) => e.rel.endsWith("storyboard.json"));
  const hasTimeline = currentEntries.some((e) => e.rel.endsWith("timeline.json"));
  const hasAudio = currentEntries.some((e) => e.type === "audio");
  const hasCaptions = currentEntries.some((e) => e.type === "captions");
  const hasVideo = fs.existsSync(path.join(dir, "out", "master-9x16.mp4")) || fs.existsSync(path.join(dir, "renders", "master-9x16.mp4"));

  const missingParts = [];
  if (!hasScript) missingParts.push("- Kịch bản (script.json)");
  if (!hasStoryboard) missingParts.push("- Phân cảnh (storyboard.json)");
  if (!hasTimeline) missingParts.push("- Dòng thời gian (timeline.json)");
  if (!hasAudio) missingParts.push("- Bản thu giọng đọc/âm thanh");
  if (!hasCaptions) missingParts.push("- Phụ đề đồng bộ (captions.srt)");
  if (!hasVideo) missingParts.push("- Video render hoàn chỉnh");

  const guideContent = [
    "================================================================================",
    "HƯỚNG DẪN CỨU HỘ DỰ ÁN VIDEO (SOKINL AI STUDIO RESCUE PACK)",
    "================================================================================",
    "",
    "1. HIỆN TRẠNG DỰ ÁN:",
    `   - Kịch bản (script.json):       ${hasScript ? "ĐÃ CÓ" : "THIẾU"}`,
    `   - Phân cảnh (storyboard.json):  ${hasStoryboard ? "ĐÃ CÓ" : "THIẾU"}`,
    `   - Dòng thời gian (timeline.json): ${hasTimeline ? "ĐÃ CÓ" : "THIẾU"}`,
    `   - Âm thanh / Giọng đọc:         ${hasAudio ? "ĐÃ CÓ" : "THIẾU"}`,
    `   - Phụ đề (captions.srt):        ${hasCaptions ? "ĐÃ CÓ" : "THIẾU"}`,
    `   - Video master hoàn tất:        ${hasVideo ? "ĐÃ HOÀN TẤT" : "CHƯA XONG / LỖI RENDER"}`,
    "",
    "Các phần còn thiếu:",
    missingParts.length ? missingParts.join("\n") : "   (Dự án đã có đủ các thành phần chính)",
    "",
    "2. BA (3) CÁCH ĐỂ HOÀN TẤT VIDEO:",
    "--------------------------------------------------------------------------------",
    "Cách 1: CHẠY TIẾP TỪ BƯỚC LỖI (RESUME)",
    "   - Mở giao diện SoKinL Studio, chọn dự án này và bấm 'Chạy tiếp'.",
    "   - Hoặc gửi yêu cầu API POST /api/projects/:id/run kèm body:",
    '     { "action": "resume", "jobId": "<ID_JOB_TRƯỚC>" }',
    "   - Hệ thống sẽ tự động khôi phục từ bước bị gián đoạn (voice, timeline hay render)",
    "     mà không cần tạo lại từ đầu, tiết kiệm thời gian và tài nguyên.",
    "",
    "Cách 2: XUẤT SANG CAPCUT (EXPORT CAPCUT DRAFT)",
    "   - Trên giao diện Studio, bấm 'Xuất CapCut' (hoặc gọi API POST /api/projects/:id/export-capcut).",
    "   - Tải file zip CapCut về máy, giải nén vào thư mục CapCut Drafts và mở trực tiếp",
    "     bằng CapCut để kiểm tra, chỉnh sửa hiệu ứng và xuất video.",
    "",
    "Cách 3: DỰNG TAY THỦ CÔNG",
    "   - Sử dụng các tài nguyên đã đóng gói trong file cứu hộ này:",
    "     + Kịch bản lời thoại: data/script.json",
    "     + Mốc thời gian từng phân cảnh: data/timeline.json",
    "     + File phụ đề đồng bộ: out/captions.srt",
    "     + File âm thanh / giọng đọc: thư mục assets/audio",
    "     + Ảnh minh hoạ / poster: out/poster.jpg và snapshots/",
    "   - Đưa các nguyên liệu trên vào bất kỳ phần mềm dựng video nào (CapCut, Premiere,",
    "     DaVinci Resolve) và biên tập thủ công theo mốc thời gian trong kịch bản.",
    "================================================================================",
  ].join("\n");

  const guidePath = path.join(dir, "HUONG-DAN.txt");
  fs.writeFileSync(guidePath, guideContent + "\n", "utf8");

  const outDir = path.join(dir, "out");
  fs.mkdirSync(outDir, { recursive: true });
  const zipPath = path.join(outDir, "rescue.zip");

  try {
    fs.rmSync(zipPath, { force: true });
  } catch {}

  const entriesToZip = ["HUONG-DAN.txt", ...currentEntries.map((e) => e.rel)];

  try {
    await execFilePromise("zip", ["-r", "-q", zipPath, ...entriesToZip], {
      cwd: dir,
      timeout: 120000,
    });
  } finally {
    try {
      fs.rmSync(guidePath, { force: true });
    } catch {}
  }

  const zipStat = fs.statSync(zipPath);
  return {
    file: zipPath,
    entries: entriesToZip,
    bytes: zipStat.size,
  };
}

export default buildRescueZip;
