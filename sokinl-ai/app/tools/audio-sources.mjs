// audio-sources.mjs — chọn thư mục nguồn âm thanh CC0 cho kit không kèm nhạc (vd comic).
//
// Bối cảnh 12/11/2026: comic template không ship nhạc; ensureProjectBasics chép từ
// "SoKinL AI-kits-2026-10/audio-cc0". Thư mục đó đã bị dọn khỏi máy nên không chép được gì,
// bước Music (điều kiện files.has("assets/audio/music/bgm-raw.mp3")) bị bỏ qua và
// build-timeline chết với "missing music … bgm.flac".
// Nguồn dự phòng nằm sẵn trong studio: sokinl-ai/templates/audio (bgm-raw.mp3 + sfx/).
import fs from "node:fs";
import path from "node:path";

/**
 * Thư mục nguồn âm thanh dùng chung, theo thứ tự ưu tiên.
 * Trả về thư mục đầu tiên có music/bgm-raw.mp3 (hoặc bgm-raw.mp3 ở gốc thư mục), null nếu không có.
 * Hàm thuần: mọi phụ thuộc I/O truyền qua `exists`.
 */
export function resolveAudioSource({ workspace, studioDir, exists = fs.existsSync } = {}) {
  if (!workspace || !studioDir) return null;
  const candidates = [
    path.join(workspace, "SoKinL AI-kits-2026-10", "audio-cc0", "assets"),
    path.join(workspace, "SoKinL AI-kits-2026-10", "audio-cc0"),
    path.join(studioDir, "templates", "audio"),
  ];
  for (const dir of candidates) {
    if (exists(path.join(dir, "music", "bgm-raw.mp3")) || exists(path.join(dir, "bgm-raw.mp3"))) return dir;
  }
  return null;
}

/** File bgm-raw.mp3 nằm đâu trong thư mục nguồn (music/ hoặc gốc). */
export function audioSourceBgmPath(srcDir) {
  return [path.join(srcDir, "music", "bgm-raw.mp3"), path.join(srcDir, "bgm-raw.mp3")].find((p) => fs.existsSync(p)) || null;
}

const AUDIO_FILE_RE = /\.(mp3|wav|m4a|flac|ogg)$/i;

/**
 * Bù nhạc nền cho project khi thiếu `assets/audio/music/bgm-raw.mp3`.
 *
 * Thứ tự: bed riêng của kit trong template (vd option-compare `bgm-default-a.mp3`) -> bộ dùng chung.
 * Nhờ vậy mọi kit không kèm `bgm-raw.mp3` vẫn qua được bước Music thay vì chết ở
 * build-timeline "missing music … bgm.flac".
 */
export function ensureKitMusic({ projectDir, kitMusicDir = null, sharedSourceDirs = [] } = {}) {
  const musicDir = path.join(projectDir, "assets", "audio", "music");
  const dest = path.join(musicDir, "bgm-raw.mp3");
  if (fs.existsSync(dest)) return { copied: false, reason: "already-has-music", dest };

  let from = null;
  if (kitMusicDir && fs.existsSync(kitMusicDir)) {
    const files = fs.readdirSync(kitMusicDir).filter((f) => AUDIO_FILE_RE.test(f)).sort();
    const pick = files.find((f) => f === "bgm-raw.mp3") || files[0] || null;
    if (pick) from = path.join(kitMusicDir, pick);
  }
  if (!from) {
    for (const dir of sharedSourceDirs || []) {
      if (!dir) continue;
      const bgm = [path.join(dir, "music", "bgm-raw.mp3"), path.join(dir, "bgm-raw.mp3")].find((p) => fs.existsSync(p));
      if (bgm) {
        from = bgm;
        break;
      }
    }
  }
  if (!from) return { copied: false, reason: "no-source", dest };

  fs.mkdirSync(musicDir, { recursive: true });
  fs.copyFileSync(from, dest);
  return { copied: true, from, dest };
}
