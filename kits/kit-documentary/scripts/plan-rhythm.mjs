// plan-rhythm.mjs — chia 480 giây cho 46 cảnh DỰA TRÊN độ dài giọng đọc thật.
//
// Vì sao có bước này: scheduler của build-timeline xếp cảnh sát nhau (cảnh sau cắt ngay sau câu cuối của
// cảnh trước), nên một phim 46 cảnh sẽ co lại còn ~giọng đọc và bỏ trống phần cuối. Bước này đo từng cảnh
// trong data/vo-lines.json rồi ghi mốc neo tuyệt đối (data/timeline-config.json "anchors"):
//   - mỗi cảnh = giọng đọc của cảnh + một khoảng thở, kẹp trong 8–12,5 giây (KIT-DOCUMENTARY §3)
//   - cảnh mở đầu một mốc lớn có thêm 1,7 giây im lặng trước câu đầu (im lặng có chủ đích)
//   - tổng vẫn đúng duration, nên qc-kit --expect-sec khớp
//
// Usage: node scripts/plan-rhythm.mjs [--dry]
import { join } from "node:path";
import { parseArgs, projectRoot, readJson, writeJson } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const cfg = readJson(root, "data/timeline-config.json");
const script = readJson(root, "data/script.json");
const vo = readJson(root, "data/vo-lines.json");
const board = readJson(root, "data/storyboard.json");

const TEMPO = cfg.tempo || 1;
const PRE = cfg.segPre ?? 0.15;
const POST = cfg.segPost ?? 0.15;
const PREROLL = 1.7;
const TAIL = 1.0;
const MIN_SCENE = 8;
const MAX_SCENE = 12.5;
const D = cfg.duration;

const milestoneOf = new Map(board.scenes.map((s) => [s.id, s.milestone || null]));

const rows = script.scenes.map((s, i) => {
  const lines = vo[s.id] && vo[s.id].lines;
  if (!lines || !lines.length) throw new Error(`${s.id}: thiếu data/vo-lines.json — chạy align-voiceover trước`);
  const first = lines[0].start;
  const last = lines[lines.length - 1].end;
  const speech = (last + POST - Math.max(0, first - PRE)) / TEMPO;
  const ms = milestoneOf.get(s.id) || null;
  const prev = i ? milestoneOf.get(script.scenes[i - 1].id) || null : null;
  const preroll = ms && ms !== prev ? PREROLL : 0;
  return { id: s.id, act: s.act, milestone: ms, speech, preroll, min: speech + preroll + TAIL };
});

// chia phần dư cho đều, tôn trọng trần 12,5 giây
const sumMin = rows.reduce((a, r) => a + r.min, 0);
if (sumMin > D) throw new Error(`giọng đọc ${sumMin.toFixed(1)}s đã vượt ${D}s — cắt bớt lời thoại`);
let slack = D - sumMin;
const open = new Set(rows.map((_, i) => i));
while (slack > 0.001 && open.size) {
  const give = slack / open.size;
  let used = 0;
  for (const i of [...open]) {
    const room = MAX_SCENE - rows[i].min;
    const add = Math.max(0, Math.min(give, room));
    rows[i].min += add;
    used += add;
    if (rows[i].min >= MAX_SCENE - 1e-6) open.delete(i);
  }
  slack -= used;
  if (used < 0.001) break;
}
// cảnh nào vẫn dưới sàn 8 giây thì lấy bớt từ cảnh dài nhất (giữ nguyên mốc cuối)
for (const r of rows) if (r.min < MIN_SCENE) r.min = MIN_SCENE;

const scale = D / rows.reduce((a, r) => a + r.min, 0);
let t = 0;
const anchors = {};
const table = [];
for (const r of rows) {
  const dur = r.min * scale;
  anchors[r.id] = { scene: Math.round(t * 1000) / 1000 };
  if (r.preroll) anchors[r.id].lines = [Math.round((t + r.preroll) * 1000) / 1000, null, null];
  table.push({ ...r, start: t, dur });
  t += dur;
}
const drift = Math.round((t - D) * 1000) / 1000;
if (Math.abs(drift) > 0.02) throw new Error(`tổng cảnh lệch ${drift}s so với ${D}s`);

for (const row of table)
  console.log(`${row.id.padEnd(31)} ${row.start.toFixed(2).padStart(7)} → ${(row.start + row.dur).toFixed(2).padStart(7)}  ` +
    `(giọng ${row.speech.toFixed(2)}s${row.preroll ? `, im lặng đầu ${row.preroll}s` : ""})`);

if (!args.has("--dry")) {
  writeJson(root, "data/timeline-config.json", { ...cfg, duration: D, anchors });
  console.log(`\nanchors: ${Object.keys(anchors).length} cảnh · ${Object.values(anchors).filter((a) => a.lines).length} mốc có im lặng đầu · tổng ${t.toFixed(2)}s`);
}
