#!/usr/bin/env node
/**
 * fetch-wikimedia.mjs — tải ảnh Wikimedia Commons cho phim "TỪ VƯỢN ĐẾN NGƯỜI"
 *
 * - Nguồn: Commons API (generator=search, namespace 6 = File) + imageinfo (url|size|extmetadata)
 * - UA bắt buộc: SoKinL-AI-Doc/1.0 (contact: long@sokinl.ai)
 * - Thumbnail rộng 1600 px (yêu cầu 1440–1600), tải về public/images/<shotId>[-slot].jpg
 * - Chỉ nhận license PD / Public domain / CC0 / CC BY (mọi version) / CC BY-SA (mọi version).
 *   TỪ CHỐI NC, ND, Fair use, copyright, GFDL, "no known restrictions".
 * - Cache: public/images/_cache/q-<hash>.json (kết quả query) → chạy lại không gọi API lần nữa;
 *   file ảnh đã có + entry trong assets.json → bỏ qua (resume).
 * - Retry 3 lần + fallback query ngắn hơn.
 * - Xuất data/assets.json (CONTRACTS §2.3 + §2.6) và CREDITS.md (1 dòng/ file).
 *
 * Chạy (từ human-evolution-10min/):
 *   node scripts/fetch-wikimedia.mjs                     # toàn bộ shot trong data/script.json
 *   node scripts/fetch-wikimedia.mjs --only=ch1-s01,...  # test vài shot
 *   node scripts/fetch-wikimedia.mjs --dry-run           # in danh sách task
 *   node scripts/fetch-wikimedia.mjs --force             # tải lại dù đã có file
 *   node scripts/fetch-wikimedia.mjs --check             # chỉ chạy QC trên assets.json + public/images
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const SCRIPT_FILE = path.join(ROOT, "data/script.json");
const ASSETS_FILE = path.join(ROOT, "data/assets.json");
const CREDITS_FILE = path.join(ROOT, "CREDITS.md");
const IMG_DIR = path.join(ROOT, "public/images");
const CACHE_DIR = path.join(IMG_DIR, "_cache");
const API = "https://commons.wikimedia.org/w/api.php";
const UA = "SoKinL-AI-Doc/1.0 (contact: long@sokinl.ai)";
const THUMB_W = 1600;
const SEARCH_LIMIT = 10;
const MAX_BYTES = 9 * 1024 * 1024;
const DELAY_MS = 380;

// Override query cho các shot bị sai chủ thể / lặp ảnh (Lead soi contact sheet 2026-10-27).
// Key = shotId hoặc shotId-slot (compare). Mảng = chuỗi query thử lần lượt (query đầu là chính).
const FORCE_MISSING = new Set(["ch3-s09", "ch6-s03"]);

const QUERY_OVERRIDES = {
  "intro-s02": ["Sahelanthropus tchadensis reconstruction", "Toumaï reconstruction 3D", "Sahelanthropus lifelike reconstruction"],
  "ch1-s03": ["base of skull foramen magnum hominin", "skull base occipital condyles fossil", "hominin skull base"],
  "ch1-s06": ["Orrorin location", "Tugen Hills landscape", "Orrorin localities"],
  "ch1-s08": ["Ardipithecus ramidus remains", "Resti di ardipithecus ramidus", "Ardipithecus ramidus pelvis"],
  "ch1-s09": ["Acacia Kenya Savannah", "African savanna acacia landscape", "Savannah near Kuruman"],
  "ch2-s07": ["Oldowan tradition chopper", "Oldowan toolkit", "Oldowan tools museum"],
  "ch3-s03": ["Turkana Boy skeleton National Museum Kenya", "KNM-WT 15000 Turkana Boy", "Turkana Boy National Museums of Kenya"],
  "ch3-s04": ["Turkana Boy skeleton display", "Homo erectus skeleton museum", "Turkana Boy reconstruction life"],
  "ch3-s09": ["Wonderwerk Cave excavation", "Wonderwerk Cave interior", "cave excavation South Africa"],
  "ch3-s10": ["burned bone cave", "Gesher Benot Ya'aqov", "cave hearth ash archaeology"],
  "ch3-s11": ["Homo erectus teeth", "Homo erectus mandible fossil", "Homo erectus skull Daka"],
  "ch4-s03": ["La Chapelle-aux-Saints skull", "Neanderthal skull lateral view", "Neanderthal cranium side"],
  "ch4-s04": ["Neanderthal man reconstruction Natural History Museum", "Neanderthal reconstruction museum", "Neanderthal model"],
  "ch4-s05": ["Mousterian stone tools", "Mousterian flint flakes", "Levallois flint flake"],
  "ch4-s09": ["Denisova Cave", "Denisova cave Altai", "Denisova cave entrance"],
  "ch4-s11-left": ["Gibraltar 1 Neanderthal skull", "Neanderthal skull lateral view", "Neanderthal cranium fossil"],
  "ch4-s11-right": ["Homo sapiens sapiens Modern man World Museum Liverpool", "Modern man skull Liverpool", "Homo sapiens skull museum"],
  "ch5-s01": ["Hublin at Jebel Irhoud", "Jebel Irhoud excavation Hublin", "Jebel Irhoud site"],
  "ch5-s05": ["Blombos Cave", "Blombos cave ochre engraving", "ochre engraved block Blombos"],
  "ch5-s11-left": ["Jebel Irhoud 1-Homo Sapiens", "Jebel Irhoud-1 NMNH", "Jebel Irhoud skull fossil"],
  "ch5-s11-right": ["Oase 2 skull", "Oase 2 Homo sapiens skull", "Niah Cave skull Homo Sapiens"],
  "ch6-s02": ["Steppe mammoth skeleton Azov Museum", "Steppe mammoth", "woolly mammoth museum"],
  "ch6-s03": ["Madjedbebe", "Madjedbebe rock shelter", "Australian rock shelter excavation"],
  "ch6-s04": ["Sundaland map", "prehistoric coastline map ice age", "Doggerland map"],
  "ch6-s06": ["Aurignacian", "Hohle Fels cave", "Aurignacian tools cave"],
  "ch6-s08": ["Beringlandbrug", "Bering Strait map ice age", "Beringia land bridge map"],
  "ch6-s09": ["Fertile Crescent map", "Neolithic Fertile Crescent", "Neolithic farming tools"],
  "ch6-s11": ["woolly mammoth skeleton", "woolly mammoth museum", "Wrangel Island mammoth"],
  "ch7-s01": ["Neolithic settlement reconstruction", "Neolithic farming reconstruction", "early farming field"],
  "ch7-s03": ["Çatalhöyük houses", "Catalhoyuk house interior", "Çatalhöyük reconstruction rooftops"],
  "ch7-s08": ["human brain anatomy model", "human brain lateral view", "brain anatomy diagram"],
  "ch7-s09": ["Neanderthal skull lateral", "Neanderthal skull museum", "Neanderthal cranium side view"],
  "outro-s02": ["PortraitGirl2005", "modern portrait photograph woman", "human portrait black and white"],
  "title-s06": ["Human migration map Out of Africa", "early human migration map", "Out of Africa migration route map"],
  "title-s05": ["Chauvet Cave horse painting", "Chauvet cave horse", "Chauvet cave paintings"],
};

const argv = process.argv.slice(2);
const ARG = (name, def = null) => {
  const hit = argv.find((a) => a.startsWith(`--${name}=`) || a === `--${name}`);
  if (!hit) return def;
  if (hit.includes("=")) return hit.split("=").slice(1).join("=");
  return true;
};
const ONLY = ARG("only") ? String(ARG("only")).split(",").map((s) => s.trim()).filter(Boolean) : null;
const DRY = !!ARG("dry-run", false);
const FORCE = !!ARG("force", false);
const CHECK_ONLY = !!ARG("check", false);
const STRICT_QUERY = !!ARG("strict-query", false); // chỉ dùng query gốc, không fallback (để test)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (s) => crypto.createHash("sha1").update(String(s)).digest("hex").slice(0, 16);
const clampStr = (s, n) => (s && s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s || "");

function log(...a) {
  console.log(...a);
}

// ───────────────────────────── license ─────────────────────────────
const ACCEPT_RE = /^(pd|public\s*domain|cc0|cc[-\s]?by(?:[-\s]sa)?(?:\s*\d(?:\.\d)?)?)/i;
const REJECT_RE = /(nc|nd|non[-\s]?commercial|no[-\s]?deriv|fair\s*use|copyright|gfdl|all rights|no known restrictions)/i;

function licenseCheck(shortName) {
  const raw = String(shortName || "").trim();
  if (!raw) return { ok: false, reason: "no LicenseShortName" };
  // "CC BY-SA 4.0" chứa "sa", không chứa NC/ND → ok. Kiểm REJECT trước trên dạng đã tách.
  const cleaned = raw.replace(/\s+/g, " ");
  if (REJECT_RE.test(cleaned.replace(/^cc[-\s]?by[-\s]?sa/i, "ccbySA"))) {
    // cẩn thận: "CC BY-SA" không bị reject; chỉ reject khi có NC/ND/fair use/GFDL...
    const withoutSafe = cleaned.replace(/cc[-\s]?by[-\s]?sa/gi, "ccbysa");
    if (REJECT_RE.test(withoutSafe)) return { ok: false, reason: `rejected: ${raw}` };
  }
  if (!ACCEPT_RE.test(cleaned)) return { ok: false, reason: `not allowed: ${raw}` };
  if (/\d\.\d/.test(cleaned) === false && /^cc[-\s]?by/i.test(cleaned) && !/sa/i.test(cleaned)) {
    // CC BY không version: vẫn chấp nhận (Commons luôn kèm version, đây chỉ là phòng xa)
    return { ok: true, license: raw };
  }
  return { ok: true, license: raw };
}

const PD_LICENSE_URL = "https://en.wikipedia.org/wiki/Public_domain";
const CC0_LICENSE_URL = "https://creativecommons.org/publicdomain/zero/1.0/";

function licenseUrlFor(shortName, metaUrl) {
  if (metaUrl && /^https?:\/\//.test(metaUrl)) return metaUrl;
  if (/cc0/i.test(shortName)) return CC0_LICENSE_URL;
  if (/^(pd|public\s*domain)/i.test(shortName)) return PD_LICENSE_URL;
  return "";
}

// ───────────────────────────── text utils ─────────────────────────────
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&([a-z]+);/gi, (m, e) => ENTITIES[e.toLowerCase()] || m)
    .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

function mimeExt(mime) {
  if (mime === "image/jpeg") return ".jpg";
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  if (mime === "image/svg+xml") return ".svg";
  return "";
}

// ───────────────────────────── API ─────────────────────────────
let apiCalls = 0;
async function apiGet(params, attempt = 1) {
  const url = new URL(API);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  apiCalls += 1;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json", "Accept-Language": "en" },
      redirect: "follow",
    });
    if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    if (attempt < 3) {
      await sleep(700 * attempt);
      return apiGet(params, attempt + 1);
    }
    throw e;
  }
}

const memoryQueryCache = new Map();

async function searchCandidates(query, { allowSvg = false } = {}) {
  const cacheKey = sha(`${query}|${allowSvg ? "svg" : "raster"}`);
  const diskCache = path.join(CACHE_DIR, `q-${cacheKey}.json`);
  if (memoryQueryCache.has(cacheKey)) return memoryQueryCache.get(cacheKey);
  if (fs.existsSync(diskCache)) {
    try {
      const cached = JSON.parse(fs.readFileSync(diskCache, "utf8"));
      memoryQueryCache.set(cacheKey, cached.candidates);
      return cached.candidates;
    } catch {
      /* hỏng cache thì gọi lại */
    }
  }

  const params = {
    action: "query",
    format: "json",
    formatversion: 2,
    generator: "search",
    gsrnamespace: 6,
    gsrsearch: allowSvg ? query : `${query} filetype:bitmap`,
    gsrlimit: SEARCH_LIMIT,
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: THUMB_W,
  };
  const json = await apiGet(params);
  const pages = (json && json.query && json.query.pages) || [];
  const candidates = [];
  for (const page of pages) {
    const ii = page.imageinfo && page.imageinfo[0];
    if (!ii) continue;
    const meta = ii.extmetadata || {};
    const licShort = meta.LicenseShortName && meta.LicenseShortName.value;
    const lic = licenseCheck(licShort);
    if (!lic.ok) continue;
    const mime = ii.mime || "";
    if (!/^image\/(jpeg|png|webp)$/.test(mime) && !(allowSvg && mime === "image/svg+xml")) continue;
    const thumbW = ii.thumbwidth || ii.width || 0;
    const thumbH = ii.thumbheight || ii.height || 0;
    const url = ii.thumburl || ii.url;
    if (!url || !thumbW || !thumbH) continue;
    candidates.push({
      title: page.title,
      mime,
      pageUrl: ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
      original: ii.url || "",
      thumbUrl: url,
      thumbWidth: thumbW,
      thumbHeight: thumbH,
      width: ii.width || thumbW,
      height: ii.height || thumbH,
      license: lic.license,
      licenseUrl: licenseUrlFor(lic.license, meta.LicenseUrl && meta.LicenseUrl.value),
      artist: clampStr(stripHtml(meta.Artist && meta.Artist.value), 140) || "Unknown (Wikimedia Commons)",
      credit: clampStr(stripHtml(meta.Credit && meta.Credit.value), 100),
    });
  }
  candidates.forEach((c, i) => (c._rank = i));
  memoryQueryCache.set(cacheKey, candidates);
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(diskCache, JSON.stringify({ query, at: new Date().toISOString(), candidates }, null, 1));
  } catch {
    /* cache lỗi không chặn */
  }
  await sleep(DELAY_MS);
  return candidates;
}

// ───────────────────────────── chọn ảnh ─────────────────────────────
const STOPWORDS = new Set(
  "the of a an and at in on for with museum specimen view front side back photo photograph image picture file model replica cast display exhibit collection".split(" "),
);
const GENERIC_TOKENS = new Set(
  "museum specimen view front side back photo photograph image picture model 3d reconstruction replica cast display exhibit collection".split(" "),
);

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .split(/[^a-z0-9à-ỹđ]+/i)
    .filter((t) => t.length > 1);
}

function relevance(candidate, query) {
  const qTokens = tokenize(query).filter((t) => !STOPWORDS.has(t));
  if (!qTokens.length) return 0;
  const titleTokens = new Set(tokenize(candidate.title));
  let hits = 0;
  for (const t of qTokens) if (titleTokens.has(t)) hits += 1;
  // khớp một phần (số nhiều/ghép) vẫn tính nửa điểm
  for (const t of qTokens) {
    if (titleTokens.has(t)) continue;
    if ([...titleTokens].some((tt) => tt.length > 4 && (tt.includes(t) || t.includes(tt)))) hits += 0.5;
  }
  return Math.min(hits, 6);
}

function scoreCandidate(c, want, query = "") {
  let score = 0;
  const aspect = c.thumbWidth / Math.max(1, c.thumbHeight);
  if (c.mime === "image/jpeg") score += 3;
  if (c.thumbWidth >= 1500) score += 2;
  if (c.thumbWidth >= 1200) score += 1;
  if (want === "map") {
    if (aspect > 1.6 && aspect < 2.6) score += 5; // bản đồ thế giới ngang
    if (c.mime === "image/png") score += 1;
    if (c.mime === "image/svg+xml") score += 2; // BlankMap thường là SVG, thumb PNG nét
  } else {
    if (aspect >= 1.2 && aspect <= 2.1) score += 2; // ưu tiên ảnh ngang cho 16:9
    if (aspect < 0.62) score -= 2; // ảnh dọc rất hẹp crop xấu
    if (c.thumbWidth >= 1500 && c.thumbHeight >= 1000) score += 2;
  }
  score += Math.max(0, 2 - c._rank * 0.25);
  // độ khớp chủ thể: quan trọng nhất — sai chủ thể thì ảnh đẹp cũng vô nghĩa
  const rel = relevance(c, query);
  score += rel * (want === "map" ? 1.2 : 2.4);
  if (want === "compare") score += rel * 0.8; // so sánh 2 bên cần đúng loài
  return score;
}

function coreSubject(query) {
  const tokens = String(query || "").split(/\s+/);
  const kept = tokens.filter((t) => !GENERIC_TOKENS.has(t.toLowerCase()));
  return kept.length >= 2 ? kept.join(" ") : String(query || "").trim();
}

function fallbackQueries(query) {
  const q = String(query || "").trim();
  const out = [q];
  const core = coreSubject(q);
  if (core && core !== q && !out.includes(core)) out.push(core);
  const noParen = q.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  if (noParen && !out.includes(noParen)) out.push(noParen);
  const words = q.split(/\s+/);
  if (words.length > 3) {
    const short = words.slice(0, 3).join(" ");
    if (!out.includes(short)) out.push(short);
  }
  if (words.length > 2) {
    const tail = words.slice(-2).join(" ");
    if (!out.includes(tail)) out.push(tail);
  }
  return out;
}

async function findCandidate(query, { allowSvg = false, want = "image" } = {}) {
  const queries = STRICT_QUERY ? [query] : fallbackQueries(query);
  for (let qi = 0; qi < queries.length; qi++) {
    const q = queries[qi];
    let candidates = [];
    try {
      candidates = await searchCandidates(q, { allowSvg });
      if (!candidates.length && !allowSvg) {
        // thử không filter filetype (một số query hiếm chỉ trả SVG/PNG trong thư viện render)
        candidates = await searchCandidates(`${q}`, { allowSvg: true });
      }
    } catch (e) {
      log(`      api error q="${q}": ${e.message}`);
      continue;
    }
    const usable = candidates.filter((c) => c.thumbWidth >= 1000 && c.thumbHeight >= 600);
    if (!usable.length) continue;
    usable.sort((a, b) => scoreCandidate(b, want, q) - scoreCandidate(a, want, q));
    const best = usable[0];
    return { candidate: best, queryUsed: q, usedFallback: qi > 0 };
  }
  return null;
}

// ───────────────────────────── tải file ─────────────────────────────
async function downloadTo(url, destJpg, attempt = 1) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, Referer: "https://commons.wikimedia.org/" }, redirect: "follow" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get("content-type") || "";
    if (!/^image\//.test(type)) throw new Error(`content-type ${type}`);
    const len = Number(res.headers.get("content-length") || 0);
    if (len > MAX_BYTES) throw new Error(`too large ${(len / 1e6).toFixed(1)}MB`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > MAX_BYTES) throw new Error(`too large ${(buf.length / 1e6).toFixed(1)}MB`);
    if (buf.length < 12_000) throw new Error(`suspiciously small (${buf.length} B)`);
    fs.mkdirSync(path.dirname(destJpg), { recursive: true });
    const tmp = destJpg + ".part";
    fs.writeFileSync(tmp, buf);
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8;
    if (!isJpeg) {
      // PNG/WebP/SVG-thumb → JPEG thật để đuôi .jpg khớp nội dung (magick có sẵn trên máy)
      try {
        execFileSync("magick", [tmp, "-strip", "-quality", "88", destJpg], { stdio: "ignore" });
        fs.rmSync(tmp, { force: true });
      } catch {
        fs.renameSync(tmp, destJpg); // fallback: giữ nguyên bytes, ghi note ext thật
        return { bytes: buf.length, converted: false };
      }
    } else {
      fs.renameSync(tmp, destJpg);
    }
    return { bytes: fs.statSync(destJpg).size, converted: true };
  } catch (e) {
    fs.rmSync(destJpg + ".part", { force: true });
    if (attempt < 3) {
      await sleep(900 * attempt);
      return downloadTo(url, destJpg, attempt + 1);
    }
    throw e;
  }
}

// ───────────────────────────── task builder ─────────────────────────────
function buildTasks(script, existingById) {
  const tasks = [];
  const mapShotIds = [];
  for (const chapter of script.chapters || []) {
    for (const shot of chapter.shots || []) {
      if (shot.kind === "kenburns" && shot.imageQuery) {
        const ov = QUERY_OVERRIDES[shot.id];
        tasks.push({
          shotId: shot.id,
          kind: "single",
          query: ov ? ov[0] : shot.imageQuery,
          queries: ov || undefined,
          file: `public/images/${shot.id}.jpg`,
          absFile: path.join(IMG_DIR, `${shot.id}.jpg`),
          chapter: chapter.id,
        });
      } else if (shot.kind === "compare") {
        const sd = shot.sceneData || {};
        const slots = ["left", "right"].filter((s) => sd[s] && sd[s].imageQuery);
        for (const slot of slots) {
          const ov = QUERY_OVERRIDES[`${shot.id}-${slot}`];
          tasks.push({
            shotId: shot.id,
            slot,
            kind: "compare-slot",
            query: ov ? ov[0] : sd[slot].imageQuery,
            queries: ov || undefined,
            file: `public/images/${shot.id}-${slot}.jpg`,
            absFile: path.join(IMG_DIR, `${shot.id}-${slot}.jpg`),
            chapter: chapter.id,
          });
        }
      } else if (shot.kind === "map") {
        mapShotIds.push({ shotId: shot.id, chapter: chapter.id });
      }
    }
  }
  const mapTask = {
    shotId: "map-base",
    kind: "shared",
    want: "map",
    allowSvg: true,
    file: "public/images/map-base.jpg",
    absFile: path.join(IMG_DIR, "map-base.jpg"),
    query: "BlankMap-World",
    queries: ["BlankMap-World", "world map equirectangular blank", "blank world map continents"],
    chapter: "shared",
  };
  tasks.push(mapTask);
  return { tasks, mapShotIds, mapTask };
}

// ───────────────────────────── assets / credits ─────────────────────────────
function loadAssets() {
  if (!fs.existsSync(ASSETS_FILE)) return { generatedAt: new Date().toISOString(), shots: [] };
  try {
    return JSON.parse(fs.readFileSync(ASSETS_FILE, "utf8"));
  } catch {
    return { generatedAt: new Date().toISOString(), shots: [] };
  }
}

function assetFromCandidate({ shotId, slot, candidate, queryUsed, usedFallback, file, note }) {
  const base = {
    commonsTitle: candidate.title,
    width: candidate.thumbWidth,
    height: candidate.thumbHeight,
    license: candidate.license,
    licenseUrl: candidate.licenseUrl,
    artist: candidate.artist,
    sourcePage: candidate.pageUrl,
    query: queryUsed,
  };
  if (note) base.note = note;
  if (slot) return { slot, file, ...base };
  return { shotId: shotId || "map-base", status: usedFallback ? "fallback" : "ok", file, ...base };
}

function writeJsonAtomic(file, data) {
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 1));
  fs.renameSync(tmp, file);
}

function writeCredits(assets) {
  const seen = new Set();
  const lines = [];
  for (const entry of assets.shots) {
    const files = entry.files ? entry.files : [entry];
    for (const f of files) {
      if (!f || !f.file || seen.has(f.file)) continue;
      seen.add(f.file);
      lines.push(`- \`${f.file}\` — ${f.artist || "Không rõ tác giả"} — **${f.license || "?"}** — ${f.sourcePage || ""}`);
    }
  }
  const head = [
    "# CREDITS — hình ảnh",
    "",
    "Toàn bộ ảnh tải từ **Wikimedia Commons**, chỉ dùng giấy phép PD / CC0 / CC BY / CC BY-SA (mọi version).",
    `Sinh tự động bởi \`scripts/fetch-wikimedia.mjs\` — ${new Date().toISOString()} · ${lines.length} file.`,
    "",
    "| File | Tác giả | License | Trang nguồn |",
    "|---|---|---|---|",
  ];
  const table = lines.map((l) => {
    // lines: - `file` — artist — **lic** — url  → table row
    const m = l.match(/^- `([^`]+)` — (.*?) — \*\*(.*?)\*\* — (.*)$/);
    if (!m) return l;
    return `| \`${m[1]}\` | ${m[2]} | ${m[3]} | ${m[4]} |`;
  });
  fs.writeFileSync(CREDITS_FILE, [...head, ...table, ""].join("\n"));
  return lines.length;
}

// ───────────────────────────── QC ─────────────────────────────
function qc(assets, script) {
  const entries = assets.shots || [];
  const flat = [];
  for (const e of entries) {
    if (e.files) for (const f of e.files) flat.push({ ...f, shotId: e.shotId, parentStatus: e.status });
    else flat.push({ ...e, shotId: e.shotId });
  }
  const files = flat.filter((f) => f.file);
  const okCount = entries.filter((e) => e.status === "ok").length;
  const fallbackCount = entries.filter((e) => e.status === "fallback").length;
  const missing = entries.filter((e) => e.status === "missing");
  const licenses = {};
  let bytes = 0;
  let minW = Infinity;
  let minH = Infinity;
  const bad = [];
  const seenFiles = new Set();
  for (const f of files) {
    if (seenFiles.has(f.file)) continue;
    seenFiles.add(f.file);
    const abs = path.join(ROOT, f.file);
    if (!fs.existsSync(abs)) {
      bad.push(`${f.file}: missing on disk`);
      continue;
    }
    const st = fs.statSync(abs);
    bytes += st.size;
    minW = Math.min(minW, f.width || 0);
    minH = Math.min(minH, f.height || 0);
    licenses[f.license] = (licenses[f.license] || 0) + 1;
    if (!f.artist) bad.push(`${f.file}: no artist`);
    if (!f.sourcePage) bad.push(`${f.file}: no sourcePage`);
    if (!licenseCheck(f.license).ok) bad.push(`${f.file}: bad license ${f.license}`);
    if ((f.width || 0) < 1000) bad.push(`${f.file}: width ${f.width} < 1000`);
  }
  const expected = 78 + 6 + 2; // kenburns + compare slots + map shots (theo CONTENT-SPEC)
  const usable = okCount + fallbackCount;
  const pct = entries.length ? (usable / entries.length) * 100 : 0;
  const strictPct = entries.length ? (okCount / entries.length) * 100 : 0;
  return {
    expectedShots: expected,
    assetsEntries: entries.length,
    filesOnDisk: seenFiles.size,
    ok: okCount,
    fallback: fallbackCount,
    missing: missing.length,
    missingIds: missing.map((m) => m.shotId),
    okPercent: Number(pct.toFixed(2)),
    strictOkPercent: Number(strictPct.toFixed(2)),
    licenses,
    bytes,
    mb: Number((bytes / 1024 / 1024).toFixed(1)),
    minWidth: minW === Infinity ? 0 : minW,
    minHeight: minH === Infinity ? 0 : minH,
    bad,
  };
}


// ───────────────────────────── gộp + flush ─────────────────────────────
function mergeAssets(results, assets, mapShotIds) {
  const newEntries = new Map();
  for (const r of results) {
    const id = r.task.shotId;
    const flat = r.flat;
    if (!r.task.slot) {
      if (flat) newEntries.set(id, { ...flat, ...(flat.shotId ? {} : { shotId: id }) });
      else newEntries.set(id, { shotId: id, status: "missing", note: "no acceptable Commons image", query: r.task.query });
    } else {
      const cur = newEntries.get(id) || { shotId: id, status: "ok", files: [] };
      cur.files = cur.files || [];
      if (flat) cur.files.push(flat);
      newEntries.set(id, cur);
    }
  }
  for (const [, e] of newEntries) {
    if (e.files) {
      const found = e.files.filter((f) => f.file).length;
      e.files.sort((a, b) => (a.slot === "left" ? -1 : 1) - (b.slot === "left" ? -1 : 1));
      e.status = found === 0 ? "missing" : found < 2 ? "missing" : e.files.some((f) => (f.note || "").includes("fallback")) ? "fallback" : "ok";
      if (found < 2) e.note = `only ${found}/2 slot(s) found`;
    }
  }
  for (const m of mapShotIds) {
    const base = newEntries.get("map-base") || assets.shots.find((e) => e.shotId === "map-base");
    if (base && base.file) {
      newEntries.set(m.shotId, { ...base, shotId: m.shotId, shared: true, note: "dùng chung public/images/map-base.jpg (map scene)" });
    } else {
      newEntries.set(m.shotId, { shotId: m.shotId, status: "missing", note: "map base image not found" });
    }
  }
  const mergedShots = [...assets.shots.filter((e) => !newEntries.has(e.shotId))];
  const ordered = [...newEntries.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  assets.generatedAt = new Date().toISOString();
  assets.shots = [...mergedShots, ...ordered.map(([, v]) => v)];
  return assets;
}

// ───────────────────────────── main ─────────────────────────────
async function main() {
  fs.mkdirSync(IMG_DIR, { recursive: true });
  fs.mkdirSync(CACHE_DIR, { recursive: true });

  const script = JSON.parse(fs.readFileSync(SCRIPT_FILE, "utf8"));
  const assets = loadAssets();
  const byShot = new Map(assets.shots.map((e) => [e.shotId, e]));

  if (CHECK_ONLY) {
    const result = qc(assets, script);
    log("QC:", JSON.stringify(result, null, 2));
    process.exit(result.okPercent >= 95 && result.bad.length === 0 && result.mb < 1536 && result.minWidth >= 1000 ? 0 : 1);
  }

  const { tasks, mapShotIds } = buildTasks(script, byShot);
  const todo = ONLY ? tasks.filter((t) => ONLY.includes(t.shotId)) : tasks;

  log(`Wikimedia Commons fetch — ${todo.length} task · ${script.chapters.length} segment · UA=${UA}`);
  log(`Thư mục: ${path.relative(ROOT, IMG_DIR)} · cache: ${path.relative(ROOT, CACHE_DIR)} · thumb ${THUMB_W}px`);
  if (DRY) {
    for (const t of todo) log(`  [dry] ${t.kind.padEnd(12)} ${t.shotId.padEnd(14)} q="${t.query}"`);
    process.exit(0);
  }

  const results = [];
  let done = 0;
  let cached = 0;
  // flush assets.json/CREDITS.md định kỳ: phiên bị ngắt không mất tiến độ (ảnh đã tải vẫn được giữ)
  const flush = (silent = false) => {
    const snapshot = mergeAssets(results.slice(), assets, mapShotIds);
    writeJsonAtomic(ASSETS_FILE, snapshot);
    const lines = writeCredits(snapshot);
    if (!silent) log(`      ↳ flush assets.json (${snapshot.shots.length} entries · ${lines} credits)`);
    return lines;
  };
  const maybeFlush = () => {
    if (done % 4 === 0) flush(true);
  };

  for (const task of todo) {
    done += 1;
    const tag = `[${String(done).padStart(2)}/${todo.length}] ${task.shotId}${task.slot ? "-" + task.slot : ""}`;

    // resume: ảnh + entry đã có trong assets.json (và không --force) → bỏ qua
    const prev = byShot.get(task.shotId);
    const prevFile = prev && (task.slot ? (prev.files || []).find((f) => f.slot === task.slot) : prev);
    if (!FORCE && prevFile && prevFile.file && fs.existsSync(path.join(ROOT, prevFile.file))) {
      cached += 1;
      log(`${tag}  cached  ${prevFile.license}  ${prevFile.width}x${prevFile.height}`);
      results.push({ task, entry: null, status: prevFile.status || prev.status || "ok", cached: true, flat: prevFile });
      maybeFlush();
      continue;
    }

    if (FORCE_MISSING.has(task.shotId)) {
      log(`${tag}  MISSING (forced: không có ảnh Commons đúng chủ đề)`);
      const entry = task.slot
        ? { slot: task.slot, file: null, status: "missing", note: "no reliable Commons image — render card" }
        : { shotId: task.shotId, status: "missing", note: "no reliable Commons image — render card", query: task.query };
      results.push({ task, entry, status: "missing", flat: null });
      maybeFlush();
      continue;
    }

    // chọn candidate (query gốc → fallback query ngắn/core)
    const queries = task.queries || [task.query];
    let found = null;
    for (const q of queries) {
      found = await findCandidate(q, { allowSvg: !!task.allowSvg, want: task.want || "image" });
      if (found) break;
      log(`      no license/dimension OK for "${q}" → fallback query`);
    }
    if (!found) {
      log(`${tag}  MISSING  (queries: ${queries.join(" | ")})`);
      const entry = task.slot
        ? { slot: task.slot, file: null, status: "missing", note: "no acceptable Commons image" }
        : { shotId: task.shotId, status: "missing", note: "no acceptable Commons image", query: task.query };
      results.push({ task, entry, status: "missing", flat: null });
      maybeFlush();
      continue;
    }

    try {
      const dl = await downloadTo(found.candidate.thumbUrl, task.absFile);
      const note = found.usedFallback ? `fallback query: ${found.queryUsed}` : undefined;
      const flat = assetFromCandidate({
        shotId: task.shotId,
        slot: task.slot,
        candidate: found.candidate,
        queryUsed: found.queryUsed,
        usedFallback: found.usedFallback,
        file: task.file,
        note,
      });
      if (dl.converted === false) flat.note = `${flat.note ? flat.note + "; " : ""}raw bytes, không convert được sang jpeg`;
      log(
        `${tag}  ${found.usedFallback ? "fallback" : "ok"}  ${found.candidate.license}  ` +
          `${found.candidate.thumbWidth}x${found.candidate.thumbHeight}  ${(dl.bytes / 1024).toFixed(0)}KB  "${clampStr(found.candidate.title, 62)}"`,
      );
      results.push({ task, entry: null, status: found.usedFallback ? "fallback" : "ok", flat });
    } catch (e) {
      log(`${tag}  DOWNLOAD-FAIL  ${e.message}`);
      const entry = task.slot
        ? { slot: task.slot, file: null, status: "missing", note: `download failed: ${e.message}` }
        : { shotId: task.shotId, status: "missing", note: `download failed: ${e.message}`, query: task.query };
      results.push({ task, entry, status: "missing", flat: null });
    }
    maybeFlush();
  }

  const creditLines = flush();
  const result = qc(assets, script);
  log("");
  log(`Xong: ${results.filter((r) => r.status === "ok").length} ok · ${results.filter((r) => r.status === "fallback").length} fallback · ` +
    `${results.filter((r) => r.status === "missing").length} missing · ${cached} cached · ${apiCalls} API calls`);
  log(`assets.json → ${path.relative(ROOT, ASSETS_FILE)} (${assets.shots.length} entries)`);
  log(`CREDITS.md → ${creditLines} dòng file`);
  log("QC:", JSON.stringify(result, null, 1));
  const pass = result.okPercent >= 95 && result.bad.length === 0 && result.mb < 1536 && result.minWidth >= 1000;
  log(pass ? "QC PASS" : "QC FAIL");
  process.exit(pass ? 0 : 1);
}

main().catch((e) => {
  console.error("FATAL:", e);
  process.exit(2);
});
