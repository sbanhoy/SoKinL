// Giọng đọc không bao giờ được chồng nhau, dù lời mới dài hơn giọng mẫu mà mốc cảnh được đo theo.
// Ca thật: english-listening 22/12 (câu đố hiện 0,5 s rồi đáp án đọc đè lên), travel-spot 21/12.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { scheduleVoiceLines } from "../../sokinl-core/pipeline/scripts/schedule-voice-lines.mjs";

const WS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const REL = "scripts/lib/schedule-voice-lines.mjs";
const BEAT = 0.5;
console.warn = () => {};

const line = (start, end) => ({ start, end, words: [{ t: "chữ", s: start, e: end }] });
const gridOf = (duration, anchors = {}) => ({
  cfg: { duration, anchors, tempo: 1, cutAfter: 0.25, voLead: 0.05, segPre: 0.15, segPost: 0.15 },
  nextBeat: (t) => Math.ceil(t / BEAT - 1e-6) * BEAT,
  time: (v) => (v == null ? null : v),
});
const run = (lengths, duration, anchors) => {
  const ids = lengths.map((_, i) => `s${i + 1}`);
  const vo = Object.fromEntries(ids.map((id, i) => [id, { lines: [].concat(lengths[i]).reduce((ls, len) => {
    const from = (ls.at(-1)?.end ?? 0) + 0.2;
    return [...ls, line(from, from + len)];
  }, []) }]));
  const grid = gridOf(duration, anchors);
  return { scenes: scheduleVoiceLines({ scenes: ids.map((id) => ({ id })) }, vo, grid), cfg: grid.cfg };
};
const worstOverlap = (scenes) => {
  const ls = scenes.flatMap((s) => s.lines);
  return Math.max(0, ...ls.slice(1).map((l, i) => ls[i].off - l.on));
};

test("lời dài vượt thời lượng mẫu: cảnh sau đứng sau giọng cảnh trước, không về «đầu cảnh + 0,5 s»", () => {
  const { scenes, cfg } = run([4, 6, 5], 8);
  assert.equal(worstOverlap(scenes), 0);
  assert.ok(scenes.every((s) => s.end - s.start > 4), "mỗi cảnh phải đủ chỗ cho lời của nó");
  assert.ok(cfg.duration >= scenes.at(-1).lines.at(-1).off);
});

test("mốc cảnh mẫu đứng trước khi giọng cũ đọc xong: dời cảnh và bỏ neo câu của cảnh đó", () => {
  const { scenes } = run([6, 3, 3], 20, { s2: { scene: 3, lines: [3.2] }, s3: { scene: 6, lines: [6.2] } });
  assert.equal(worstOverlap(scenes), 0);
  assert.ok(scenes[1].start >= scenes[0].lines[0].off);
});

test("chỉ neo câu đầu bị sớm, cảnh vẫn đúng chỗ: câu lùi ra sau giọng trước", () => {
  const { scenes } = run([4, 3], 20, { s2: { scene: 5, lines: [2] } });
  assert.equal(scenes[1].start, 5);
  assert.equal(worstOverlap(scenes), 0);
});

test("cắt cảnh sớm hơn chữ cuối 0,1 s nhưng câu mới vẫn vào sau: nhịp dựng cố ý, không dời", () => {
  const { scenes } = run([3, 2], 10, { s2: { scene: 3.1 } });
  assert.ok(scenes[0].lines[0].off > 3.1);
  assert.equal(scenes[1].start, 3.1);
  assert.equal(worstOverlap(scenes), 0);
});

test("mốc mẫu còn đúng thì giữ nguyên từng số", () => {
  const { scenes, cfg } = run([2, 2], 10, { s2: { scene: 4, lines: [4.5] } });
  assert.equal(scenes[1].start, 4);
  assert.equal(scenes[1].lines[0].on, 4.5);
  assert.equal(cfg.duration, 10);
});

// kit-kinetic-type là bản gốc MANIFEST dùng để so (baseSha) và kit đó không gọi scheduler, nên được giữ nguyên.
const BASELINE = "kit-kinetic-type";
const stretch = (vo, k) => Object.fromEntries(Object.entries(vo).map(([id, v]) => [id, { ...v, lines: v.lines.map((l) => ({
  ...l, start: l.start * k, end: l.end * k, words: l.words.map((w) => ({ ...w, s: w.s * k, e: w.e * k })),
})) }]));
const copies = [
  ...readdirSync(path.join(WS, "kits")).map((d) => path.join(WS, "kits", d)),
  ...["kids-story", "book-summary", "food-recipe"].map((k) => path.join(WS, "skills", `sokinl-${k}-9x16`)),
].filter((d) => existsSync(path.join(d, REL)) && path.basename(d) !== BASELINE);

for (const dir of copies) {
  const name = path.relative(WS, dir);
  test(`${name}: bản chép không còn mã cũ`, () => {
    const src = readFileSync(path.join(dir, REL), "utf8");
    assert.ok(src.startsWith("// Shim:") || src.includes("voiceClear"), "thiếu bản vá chống chồng giọng");
  });
  if (!existsSync(path.join(dir, "data/vo-lines.json"))) continue;
  test(`${name}: giọng dài gấp 1 / 1,3 / 1,7 lần mẫu đều không chồng`, async () => {
    const lib = (f) => import(pathToFileURL(path.join(dir, "scripts/lib", f)));
    const { loadTimeline } = await lib("timeline-config.mjs");
    const { scheduleVoiceLines: schedule } = await lib("schedule-voice-lines.mjs");
    const json = (f) => JSON.parse(readFileSync(path.join(dir, "data", f), "utf8"));
    for (const k of [1, 1.3, 1.7])
      assert.ok(worstOverlap(schedule(json("script.json"), stretch(json("vo-lines.json"), k), loadTimeline(dir))) <= 0.005, `chồng ở x${k}`);
  });
}
