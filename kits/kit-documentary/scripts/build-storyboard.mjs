// build-storyboard.mjs — ghép 3 nguồn thành storyboard + credits để không có ảnh nào thiếu credit:
//   data/scenes.json        (nội dung: tiêu đề, mốc, lớp giấy/đồ hoạ — phải sửa tay ở đây)
//   data/image-sources.json (thứ tự ảnh, năm, nơi, chủ đề)
//   data/image-manifest.json(do scripts/fetch-wikimedia.mjs ghi: tác giả, giấy phép, URL Commons)
// Ghi ra data/storyboard.json (bơm vào index.html) và data/credits.md (bản giao).
//
// Usage: node scripts/build-storyboard.mjs
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { projectRoot, readJson, writeJson } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const scenes = readJson(root, "data/scenes.json");
const sources = readJson(root, "data/image-sources.json");
const manifest = readJson(root, "data/image-manifest.json");
const byOut = new Map(manifest.files.map((f) => [f.out, f]));
const script = readJson(root, "data/script.json");
const actOf = new Map(script.scenes.map((s) => [s.id, s.act]));

const tidyAuthor = (a = "") => {
  const clean = a
    .replace(/Unknown author/gi, "")
    .replace(/Anonymous/gi, "")
    .replace(/\s+from\s+.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  return clean || "Không rõ tác giả";
};

if (scenes.scenes.length !== sources.files.length) {
  throw new Error(`scenes.json có ${scenes.scenes.length} cảnh nhưng image-sources.json có ${sources.files.length} ảnh`);
}

const board = [];
const rows = [];
for (const [i, spec] of scenes.scenes.entries()) {
  const src = sources.files[i];
  const meta = byOut.get(src.out);
  if (!meta) throw new Error(`${src.out}: chưa tải — chạy scripts/fetch-wikimedia.mjs trước`);
  const credit = `Ảnh: ${tidyAuthor(meta.author)} · ${meta.licence} · Wikimedia Commons`;
  const entry = {
    id: spec.id,
    type: "photo",
    act: actOf.get(spec.id),
    photos: [{ src: `assets/images/documentary/${src.out}` }],
    credit,
    focus: spec.focus || "center",
    title: spec.title,
    stamp: spec.stamp,
    year: src.year,
    place: src.place,
  };
  if (spec.milestone) entry.milestone = spec.milestone;
  if (spec.paper) entry.paper = spec.paper;
  if (spec.figure) entry.figure = spec.figure;
  board.push(entry);
  rows.push({ ...src, author: tidyAuthor(meta.author), licence: meta.licence, licenceUrl: meta.licenceUrl, commons: meta.commons, credit });
}

writeJson(root, "data/storyboard.json", {
  meta: { ...scenes.meta, photos: board.length, generatedFrom: ["data/scenes.json", "data/image-sources.json", "data/image-manifest.json"] },
  scenes: board,
});

const lines = [
  "# Credits — ảnh và nhạc của phim",
  "",
  `Phim: ${scenes.meta.topic}`,
  `Số ảnh: ${rows.length} (mỗi cảnh một ảnh, không lặp). Giấy phép: CC0 / CC BY / CC BY-SA / Public domain.`,
  "Toàn bộ ảnh tải qua Commons API bằng `scripts/fetch-wikimedia.mjs`; cột URL là trang file gốc, mở được.",
  "",
  "| # | File | Tác giả | Giấy phép | Năm chụp | Nơi | Nội dung | Commons |",
  "|---|---|---|---|---|---|---|---|",
  ...rows.map((r, i) => `| ${i + 1} | \`assets/images/documentary/${r.out}\` | ${r.author} | ${r.licence} | ${r.year} | ${r.place} | ${r.subject} | ${r.commons} |`),
  "",
  "## Nhạc nền",
  "- `assets/audio/music/bgm-raw.mp3` = `music-lib/moods/explainer-ambient.mp3` (thư viện nội bộ, CC0 1.0 — xem `music-lib/MUSIC-LICENSE.md`).",
  "",
  "## Giọng đọc",
  "- VieNeu-TTS, preset `Thiện Minh`, tempo 0,94 (model chạy máy nội bộ, không dùng giọng của người thật ngoài đời).",
  "",
];
writeFileSync(join(root, "data/credits.md"), lines.join("\n"));
console.log(`storyboard: ${board.length} cảnh · credits.md: ${rows.length} dòng`);
