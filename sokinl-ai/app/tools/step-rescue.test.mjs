// Test cho step-rescue: nội suy timing + cứu align (có tiếng / im lặng / đã cứu không cứu lần 2) + chọn bước nhạc.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { spawnSync } from "node:child_process";
import {
  findAlignScene,
  interpolateWords,
  pickUnrescuedAlignScene,
  rescueAlignNoWords,
  rescueMissingMusic,
  sceneTextFromScript,
} from "./step-rescue.mjs";

const FFMPEG = process.env.SOKINL_FFMPEG || "/opt/homebrew/bin/ffmpeg";
const tmpDir = (name) => fs.mkdtempSync(path.join(os.tmpdir(), `step-rescue-${name}-`));
const voiceDir = (dir, scene = "s01") => {
  const d = path.join(dir, "assets", "audio", "vo");
  fs.mkdirSync(d, { recursive: true });
  return path.join(d, `${scene}.wav`);
};

function makeWav(file, { silent = false } = {}) {
  const args = silent
    ? ["-hide_banner", "-nostdin", "-y", "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono", "-t", "1.2", file]
    : ["-hide_banner", "-nostdin", "-y", "-f", "lavfi", "-i", "sine=frequency=440:duration=1.2", "-ar", "16000", "-ac", "1", file];
  const r = spawnSync(FFMPEG, args, { encoding: "utf8" });
  assert.equal(r.status, 0, `ffmpeg tạo wav thất bại: ${r.stderr}`);
}

test("interpolateWords: đúng dạng {t,s,e}, tăng dần, trong [0,duration], chừa 0,15s", () => {
  const words = interpolateWords("Một video ba mươi giây, nhìn thì rất đơn giản.", 3);
  assert.deepEqual(words.map((w) => w.t), ["Một", "video", "ba", "mươi", "giây,", "nhìn", "thì", "rất", "đơn", "giản."]);
  assert.ok(words[0].s >= 0.15 - 1e-9, "từ đầu không bắt đầu trước 0,15s");
  assert.ok(words.at(-1).e <= 3 - 0.15 + 1e-9, "từ cuối kết thúc trước 0,15s cuối");
  for (let i = 0; i < words.length; i++) {
    assert.ok(words[i].s < words[i].e, `từ ${i} phải có s < e`);
    assert.ok(words[i].s >= 0 && words[i].e <= 3, `từ ${i} nằm trong clip`);
    if (i) assert.ok(words[i].s >= words[i - 1].e - 1e-9, `từ ${i} phải tăng dần`);
  }
});

test("interpolateWords: clip quá ngắn vẫn không vượt duration", () => {
  const words = interpolateWords("a b c", 0.2);
  assert.equal(words.length, 3);
  for (const w of words) assert.ok(w.s >= 0 && w.e <= 0.2 && w.s < w.e);
});

test("interpolateWords: text rỗng hoặc duration hỏng → []", () => {
  assert.deepEqual(interpolateWords("", 3), []);
  assert.deepEqual(interpolateWords("abc", 0), []);
  assert.deepEqual(interpolateWords("abc", NaN), []);
});

test("rescueAlignNoWords: wav có tiếng → cứu, ghi cache interpolated + .bak", async () => {
  const dir = tmpDir("loud");
  makeWav(voiceDir(dir));
  fs.mkdirSync(path.join(dir, "data", "align"), { recursive: true });
  fs.writeFileSync(path.join(dir, "data", "align", "s01.json"), JSON.stringify({ engine: "local", words: [] }));
  const res = await rescueAlignNoWords({ projectDir: dir, sceneId: "s01", text: "Một hai ba" });
  assert.equal(res.ok, true);
  assert.equal(res.method, "interpolate");
  assert.equal(res.words, 3);
  const cache = JSON.parse(fs.readFileSync(path.join(dir, "data", "align", "s01.json"), "utf8"));
  assert.equal(cache.engine, "interpolated");
  assert.deepEqual(cache.words.map((w) => w.t), ["Một", "hai", "ba"]);
  assert.ok(fs.existsSync(path.join(dir, "data", "align", "s01.json.bak")), "file cũ phải được sao lưu .bak");
});

test("rescueAlignNoWords: wav im lặng → không cứu, thông báo tiếng Việt", async () => {
  const dir = tmpDir("silent");
  makeWav(voiceDir(dir), { silent: true });
  const res = await rescueAlignNoWords({ projectDir: dir, sceneId: "s01", text: "Một hai ba" });
  assert.equal(res.ok, false);
  assert.equal(res.reason, "silent");
  assert.match(res.message, /im lặng/);
  assert.ok(!fs.existsSync(path.join(dir, "data", "align", "s01.json")), "không được ghi cache khi im lặng");
});

test("rescueAlignNoWords: thiếu wav → không cứu", async () => {
  const dir = tmpDir("missing");
  const res = await rescueAlignNoWords({ projectDir: dir, sceneId: "s01", text: "Một hai ba" });
  assert.equal(res.ok, false);
  assert.equal(res.reason, "no-audio");
});

test("pickUnrescuedAlignScene: cảnh đã cứu mà vẫn lỗi → không cứu lần 2", () => {
  const err = 'Error: s01: the aligner heard no words — check the audio file';
  assert.equal(findAlignScene(err), "s01");
  assert.equal(pickUnrescuedAlignScene(err, []), "s01");
  assert.equal(pickUnrescuedAlignScene(err, [{ step: "align", scene: "s01" }]), null, "không được cứu lại s01");
  const two = `${err}\nError: s02: the aligner heard no words — check the audio file`;
  assert.equal(pickUnrescuedAlignScene(two, [{ step: "align", scene: "s01" }]), "s02");
});

test("rescueMissingMusic: kit có bước music/sfx → trả bước; kit không có → false", () => {
  const ok = rescueMissingMusic({
    kit: { steps: [{ id: "timeline", cmd: "node scripts/build-timeline.mjs" }, { id: "music", label: "Music", cmd: "node scripts/arrange-music.mjs" }] },
  });
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.steps.map((s) => s.id), ["music"]);
  const none = rescueMissingMusic({ kit: { steps: [{ id: "timeline", cmd: "node scripts/build-timeline.mjs" }] } });
  assert.equal(none.ok, false);
  assert.equal(none.reason, "no-music-step");
});

test("sceneTextFromScript: đọc đúng cảnh, say thắng text", () => {
  const dir = tmpDir("script");
  fs.mkdirSync(path.join(dir, "data"), { recursive: true });
  fs.writeFileSync(
    path.join(dir, "data", "script.json"),
    JSON.stringify({ scenes: [{ id: "s01", lines: [{ text: "một", say: "mốt" }, { text: "hai" }] }] }),
  );
  assert.equal(sceneTextFromScript(dir, "s01"), "mốt hai");
  assert.equal(sceneTextFromScript(dir, "s99"), null);
});
