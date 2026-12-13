// Test chọn nguồn nhạc CC0 cho kit comic (template comic không kèm nhạc).
// Chạy: node --test sokinl-ai/app/tools/audio-sources.test.mjs
//
// Vì sao có: ensureProjectBasics chỉ chép nhạc từ "SoKinL AI-kits-2026-10/audio-cc0";
// thư mục đó không còn trên máy nên ca 06h ngày 12/11 dựng tới build-timeline thì chết
// "missing music … bgm.flac" (bước Music bị điều kiện files.has(bgm-raw.mp3) bỏ qua).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { resolveAudioSource } from "./audio-sources.mjs";

function tmpRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "audio-src-"));
}

function seed(dir, files) {
  for (const f of files) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), "x");
  }
}

test("1. ưu tiên bộ audio-cc0 cũ khi nó còn trên máy", () => {
  const root = tmpRoot();
  const workspace = path.join(root, "ws");
  const studioDir = path.join(root, "studio");
  seed(path.join(workspace, "SoKinL AI-kits-2026-10", "audio-cc0", "assets"), ["music/bgm-raw.mp3", "sfx/tick.wav"]);
  seed(path.join(studioDir, "templates", "audio"), ["music/bgm-raw.mp3"]);

  const src = resolveAudioSource({ workspace, studioDir });
  assert.equal(src, path.join(workspace, "SoKinL AI-kits-2026-10", "audio-cc0", "assets"));
});

test("2. audio-cc0 mất -> rơi về templates/audio của studio (đúng lỗi 12/11)", () => {
  const root = tmpRoot();
  const workspace = path.join(root, "ws");
  const studioDir = path.join(root, "studio");
  seed(path.join(studioDir, "templates", "audio"), ["bgm-raw.mp3", "sfx/tick.wav"]);

  const src = resolveAudioSource({ workspace, studioDir });
  assert.equal(src, path.join(studioDir, "templates", "audio"));
});

test("3. không có nguồn nào -> null, không ném lỗi", () => {
  const root = tmpRoot();
  const src = resolveAudioSource({ workspace: path.join(root, "ws"), studioDir: path.join(root, "studio") });
  assert.equal(src, null);
});

// --- ensureKitMusic: bù bed cho MỌI kit thiếu nhạc (option-compare ngày 5 là ca kế tiếp) ---
import { ensureKitMusic } from "./audio-sources.mjs";

test("4. kit template có bed riêng (bgm-default-a.mp3) -> chép thành bgm-raw.mp3", () => {
  const root = tmpRoot();
  const projectDir = path.join(root, "proj");
  const kitMusicDir = path.join(root, "kit-template", "assets", "audio", "music");
  seed(kitMusicDir, ["bgm-default-a.mp3", "library.json"]);
  const r = ensureKitMusic({ projectDir, kitMusicDir, sharedSourceDirs: [] });
  assert.equal(r.copied, true);
  assert.equal(r.from, path.join(kitMusicDir, "bgm-default-a.mp3"));
  assert.ok(fs.existsSync(path.join(projectDir, "assets", "audio", "music", "bgm-raw.mp3")));
});

test("5. template không có nhạc -> rơi về bộ dùng chung", () => {
  const root = tmpRoot();
  const projectDir = path.join(root, "proj");
  const shared = path.join(root, "shared");
  seed(shared, ["music/bgm-raw.mp3"]);
  const r = ensureKitMusic({ projectDir, kitMusicDir: path.join(root, "none"), sharedSourceDirs: [path.join(root, "missing"), shared] });
  assert.equal(r.copied, true);
  assert.equal(r.from, path.join(shared, "music", "bgm-raw.mp3"));
});

test("6. project đã có bgm-raw.mp3 thì không ghi đè", () => {
  const root = tmpRoot();
  const projectDir = path.join(root, "proj");
  const existing = path.join(projectDir, "assets", "audio", "music", "bgm-raw.mp3");
  seed(projectDir, ["assets/audio/music/bgm-raw.mp3"]);
  fs.writeFileSync(existing, "GIU-NGUYEN");
  const kitMusicDir = path.join(root, "kit-template", "assets", "audio", "music");
  seed(kitMusicDir, ["bgm-default-a.mp3"]);
  const r = ensureKitMusic({ projectDir, kitMusicDir, sharedSourceDirs: [] });
  assert.equal(r.copied, false);
  assert.equal(fs.readFileSync(existing, "utf8"), "GIU-NGUYEN");
});

test("7. không có nguồn nào -> không ném lỗi", () => {
  const root = tmpRoot();
  const r = ensureKitMusic({ projectDir: path.join(root, "proj"), kitMusicDir: null, sharedSourceDirs: [] });
  assert.equal(r.copied, false);
  assert.equal(r.reason, "no-source");
});
