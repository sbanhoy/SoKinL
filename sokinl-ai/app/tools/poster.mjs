// poster.mjs — Smart Peak Poster (đề xuất V5, §4.3).
//
// Trước đây `server.mjs` cắt poster cứng ở giây 6.8 nên rất hay trúng lúc chuyển cảnh mờ hoặc chữ
// chưa vào hết. Ảnh bìa quyết định CTR từ trang cá nhân, mà lại là frame tệ nhất của video.
//
// Ở đây: lấy mốc 0.85s của cảnh Hook (hoặc cảnh Climax), thử thêm 0.6s và 1.15s quanh đó, đo
// tương phản từng frame (YSTD + 0.15·YAVG bằng signalstats) và chọn frame nét nhất. Sau đó đính
// chính frame đó làm Frame 0 của bản social, vì TikTok/Reels lấy frame đầu làm bìa.
import path from "node:path";
import { readFileSync, renameSync, rmSync } from "node:fs";
import { execFile } from "node:child_process";

const ff = (args, opts = {}) =>
  new Promise((resolve) => {
    execFile("ffmpeg", args, { timeout: 5 * 60 * 1000, maxBuffer: 20 * 1024 * 1024, ...opts }, (err, stdout, stderr) => {
      resolve({ ok: !err, stdout: String(stdout || ""), stderr: String(stderr || "") });
    });
  });

/** Cảnh trong data/timeline.json, sắp theo thời gian. */
export function timelineScenesOf(dir) {
  try {
    const t = JSON.parse(readFileSync(path.join(dir, "data", "timeline.json"), "utf8"));
    const scenes = Array.isArray(t.scenes) ? t.scenes : Object.entries(t.scenes || {}).map(([id, v]) => ({ id, ...v }));
    return scenes
      .filter((x) => Number.isFinite(Number(x.start)) && Number.isFinite(Number(x.end)) && Number(x.end) > Number(x.start))
      .sort((a, b) => a.start - b.start);
  } catch {
    return [];
  }
}

/** Đo tương phản 1 frame: dải luma (YMAX−YMIN) + 0.15·YAVG (độ sáng trung bình). */
export async function frameContrast(file, t) {
  const r = await ff(["-hide_banner", "-nostats", "-ss", String(t), "-i", file, "-frames:v", "1", "-vf", "signalstats,metadata=print", "-f", "null", "-"]);
  const txt = `${r.stdout}${r.stderr}`;
  const ymax = Number((/lavfi\.signalstats\.YMAX=([0-9.]+)/.exec(txt) || [])[1] ?? 0);
  const ymin = Number((/lavfi\.signalstats\.YMIN=([0-9.]+)/.exec(txt) || [])[1] ?? 0);
  const avg = Number((/lavfi\.signalstats\.YAVG=([0-9.]+)/.exec(txt) || [])[1] ?? 0);
  const range = Math.max(0, ymax - ymin);
  return { std: range, avg, score: range + 0.15 * avg };
}

/**
 * Chọn mốc poster: 0.85s cảnh Hook hoặc cảnh Climax, lấy frame tương phản cao nhất.
 * @returns {Promise<{t:number, scene:string, std:number, avg:number, score:number}>}
 */
export async function pickPosterTime(dir, masterPath) {
  const scenes = timelineScenesOf(dir);
  const hook = scenes[0];
  const climax = scenes.find((s) => s.climax) || scenes.find((s) => s.outro) || scenes[scenes.length - 1];
  const cands = [];
  for (const sc of [hook, climax]) {
    if (!sc) continue;
    for (const off of [0.85, 0.6, 1.15]) {
      const t = Number(sc.start) + off;
      if (t > Number(sc.start) + 0.05 && t < Number(sc.end)) cands.push({ t: Number(t.toFixed(2)), scene: String(sc.id) });
    }
  }
  if (!cands.length) cands.push({ t: 0.85, scene: "đầu video" });
  let best = { ...cands[0], std: 0, avg: 0, score: -1 };
  for (const c of cands) {
    const st = await frameContrast(masterPath, c.t);
    if (st.score > best.score) best = { ...c, ...st };
  }
  return best;
}

/** Đính frame poster làm Frame 0 (0.00s) của video — thay frame đầu, không đổi độ dài/audio. */
export async function injectFrameZero(videoPath, posterPath) {
  const tmp = `${videoPath}.f0.mp4`;
  const r = await ff([
    "-v", "error", "-y",
    "-loop", "1", "-t", "0.033", "-i", posterPath,
    "-ss", "0.033", "-i", videoPath,
    "-filter_complex",
    "[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,trim=end_frame=1,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0[v]",
    "-map", "[v]", "-map", "1:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
    "-c:a", "copy", "-movflags", "+faststart", tmp,
  ]);
  if (!r.ok) {
    try { rmSync(tmp, { force: true }); } catch {}
    throw new Error(`chèn Frame 0 thất bại: ${(r.stderr || "").slice(-300)}`);
  }
  renameSync(tmp, videoPath);
}
