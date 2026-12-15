// Downloads the curated archival stills from Wikimedia Commons and writes the licence manifest.
// Only files whose licence is CC0 / CC BY / CC BY-SA / public domain and whose width is >= MIN_WIDTH are kept:
// a documentary cannot use an image whose licence is unclear, and a 600px scan cannot fill 1080x1920.
//
// Usage:
//   node scripts/fetch-wikimedia.mjs                      # download every entry of data/image-sources.json
//   node scripts/fetch-wikimedia.mjs --list               # print the manifest without downloading
//   node scripts/fetch-wikimedia.mjs --force              # re-download files already on disk
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs, projectRoot, readJson } from "./lib/project-io.mjs";

const MIN_WIDTH = 1200;
const WIDTH = 1600; // 9:16 crop needs headroom above the 1080 frame width
const UA = "SoKinL-kit-documentary/1.0 (archival stills; contact: editor.kimminso.com)";
const LICENCE = /^(CC0|CC BY|CC BY-SA|Public domain|PD)/i;

const root = projectRoot(import.meta.url);
const args = parseArgs();
const sources = readJson(root, "data/image-sources.json");
const outDir = join(root, sources.dir || "assets/images/documentary");

const api = async (titles) => {
  const params = new URLSearchParams({
    action: "query", format: "json", titles: titles.map((t) => `File:${t}`).join("|"),
    prop: "imageinfo", iiprop: "url|extmetadata|size|mime|sha1", iiurlwidth: String(WIDTH),
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`commons api ${res.status}`);
  return res.json();
};

const plain = (html = "") => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const bytes = async (url) => {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`download ${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
};

const manifest = [];
let failures = 0;
for (let i = 0; i < sources.files.length; i += 20) {
  const chunk = sources.files.slice(i, i + 20);
  const data = await api(chunk.map((f) => f.title));
  const byTitle = new Map(Object.values(data.query?.pages || {}).map((p) => [p.title.replace(/^File:/, ""), p]));
  for (const entry of chunk) {
    const page = byTitle.get(entry.title);
    const info = page?.imageinfo?.[0];
    if (!info) { console.warn(`thiếu trên Commons: ${entry.title}`); failures++; continue; }
    const meta = info.extmetadata || {};
    const licence = plain(meta.LicenseShortName?.value);
    const width = Number(info.width || 0);
    if (!LICENCE.test(licence)) { console.warn(`giấy phép không dùng được: ${entry.title} — ${licence}`); failures++; continue; }
    if (width < MIN_WIDTH) { console.warn(`ảnh nhỏ hơn ${MIN_WIDTH}px: ${entry.title} — ${width}px`); failures++; continue; }
    const file = join(outDir, entry.out);
    const record = {
      out: entry.out, title: entry.title, slug: entry.slug, year: entry.year, place: entry.place,
      subject: entry.subject, author: plain(meta.Artist?.value) || "Không rõ tác giả",
      licence, licenceUrl: plain(meta.LicenseUrl?.value), credit: plain(meta.Credit?.value),
      date: plain(meta.DateTimeOriginal?.value), width, height: Number(info.height || 0),
      commons: info.descriptionurl || `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(entry.title)}`,
    };
    if (!args.has("--list")) {
      if (!existsSync(file) || args.has("--force")) {
        const url = info.thumburl || info.url;
        if (!url) { console.warn(`không có url tải: ${entry.title}`); failures++; continue; }
        mkdirSync(outDir, { recursive: true });
        const buf = await bytes(url);
        if (buf.length < 20000) { console.warn(`file tải về quá nhỏ: ${entry.title} — ${buf.length} byte`); failures++; continue; }
        writeFileSync(file, buf);
        record.sha1 = createHash("sha1").update(buf).digest("hex");
        record.bytes = buf.length;
        process.stdout.write(`↓ ${entry.out}  ${width}x${info.height}  ${licence}\n`);
      } else {
        const buf = readFileSync(file);
        record.sha1 = createHash("sha1").update(buf).digest("hex");
        record.bytes = buf.length;
        process.stdout.write(`= ${entry.out} (đã có)\n`);
      }
    }
    manifest.push(record);
  }
}

if (!args.has("--list")) {
  writeFileSync(join(root, "data/image-manifest.json"), JSON.stringify({ fetchedAt: new Date().toISOString(), files: manifest }, null, 2) + "\n");
}
console.log(`\n${args.has("--list") ? "danh sách" : "đã tải"}: ${manifest.length}/${sources.files.length} ảnh, ${failures} lỗi`);
if (failures) process.exit(1);
