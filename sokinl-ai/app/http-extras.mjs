// SoKinL AI — HTTP extras dùng chung cho server.mjs (hàm thuần + test node:test).
// Tách khỏi server.mjs để sửa nhỏ, kiểm được độc lập:
//   - trang chủ đổi lúc chạy (data/site.json + SOKINL_HOME_PAGE)
//   - nén brotli/gzip cho file tĩnh dạng chữ & JSON API
//   - 404 có giao diện cho request điều hướng trang
//   - payload POST /api/route
//   - ETA dựng video từ lịch sử job
//   - chọn file master mẫu kit (9:16 / 16:9 / 1:1)
import { brotliCompressSync, gzipSync, constants as zlibConstants } from "node:zlib";

export const DEFAULT_HOME_PAGE = "/studio-3d-live.html";
const HOME_RE = /^\/[a-z0-9-]+\.html$/;

/** Đường dẫn trang chủ hợp lệ? Chỉ nhận /<a-z0-9->.html (chặn ../, query, protocol). */
export function isValidHomePath(p) {
  return typeof p === "string" && HOME_RE.test(p);
}

/**
 * Bộ phân giải trang chủ "/" lúc chạy.
 * Thứ tự: SOKINL_HOME_PAGE (thắng) → data/site.json.home → mặc định studio cũ.
 * File site.json được kiểm lại tối đa mỗi 2 giây (cache theo mtime).
 * deps: { existsSync, readFileSync, statSync, join } để test bằng fake.
 */
export function createHomeResolver({
  webDir,
  siteFile,
  envPage = "",
  deps,
  now = () => Date.now(),
  recheckMs = 2000,
} = {}) {
  const { existsSync, readFileSync, statSync, join } = deps;
  const existsInWeb = (p) => {
    try {
      return existsSync(join(webDir, p.replace(/^\//, "")));
    } catch {
      return false;
    }
  };
  let cache = { at: -Infinity, mtimeMs: -1, value: DEFAULT_HOME_PAGE, hasFile: false };

  return function getHomePage() {
    // Biến môi trường thắng file, nhưng vẫn phải là file có thật trong web/.
    if (isValidHomePath(envPage) && existsInWeb(envPage)) return envPage;

    const t = now();
    if (t - cache.at < recheckMs) return cache.value;
    cache.at = t;

    let mtimeMs = -1;
    let raw = null;
    try {
      mtimeMs = statSync(siteFile).mtimeMs;
      raw = readFileSync(siteFile, "utf8");
    } catch {
      // Không có site.json (bình thường trước khi Claude tạo lúc lên live).
    }
    if (cache.hasFile && mtimeMs === cache.mtimeMs) return cache.value;

    cache.mtimeMs = mtimeMs;
    cache.hasFile = raw !== null;
    let next = DEFAULT_HOME_PAGE;
    if (raw !== null) {
      try {
        const home = JSON.parse(raw)?.home;
        if (isValidHomePath(home) && existsInWeb(home)) next = home;
      } catch {}
    }
    cache.value = next;
    return next;
  };
}

/* ------------------------------------------------------------------- nén */
export const COMPRESSIBLE_STATIC_EXTS = new Set([".html", ".js", ".css", ".json", ".svg", ".txt", ".srt"]);
export const MIN_JSON_COMPRESS_BYTES = 1024;

/** Parse Accept-Encoding có q-value; trả {br,gzip} đã tôn trọng q=0. */
export function parseAcceptEncoding(header = "") {
  const out = { br: 0, gzip: 0 };
  for (const part of String(header || "").split(",")) {
    const [rawName, ...params] = part.trim().toLowerCase().split(";");
    const name = rawName.trim();
    if (name !== "br" && name !== "gzip") continue;
    let q = 1;
    for (const p of params) {
      const m = /^\s*q=([0-9.]+)\s*$/.exec(p);
      if (m) q = Number(m[1]);
    }
    if (Number.isFinite(q) && q > 0) out[name] = Math.max(out[name], q);
  }
  return out;
}

/** Chọn encoding cho một loại file; null = không nén (media, ext lạ, client không nhận). */
export function chooseEncoding(acceptEncoding = "", ext = "") {
  if (!COMPRESSIBLE_STATIC_EXTS.has(String(ext || "").toLowerCase())) return null;
  const q = parseAcceptEncoding(acceptEncoding);
  if (q.br > 0) return "br";
  if (q.gzip > 0) return "gzip";
  return null;
}

export function compressBuffer(buf, enc) {
  if (enc === "br") {
    return brotliCompressSync(buf, {
      params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 5 },
    });
  }
  if (enc === "gzip") return gzipSync(buf, { level: 6 });
  return buf;
}

/** Nén JSON API khi > 1 KB và client nhận br/gzip. Trả {body, encoding|null}. */
export function compressJsonBody(body, acceptEncoding = "") {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body ?? ""), "utf8");
  if (buf.length <= MIN_JSON_COMPRESS_BYTES) return { body: buf, encoding: null };
  const q = parseAcceptEncoding(acceptEncoding);
  const enc = q.br > 0 ? "br" : q.gzip > 0 ? "gzip" : null;
  if (!enc) return { body: buf, encoding: null };
  return { body: compressBuffer(buf, enc), encoding: enc };
}

/** Cache nén trong RAM: key = path + mtime + encoding, trần tổng maxBytes. */
export class CompressionCache {
  constructor({ maxBytes = 30 * 1024 * 1024 } = {}) {
    this.maxBytes = maxBytes;
    this.total = 0;
    this.map = new Map(); // key → Buffer (Map giữ thứ tự chèn = LRU thô)
  }

  static key(file, mtimeMs, encoding) {
    return `${file}\u0000${mtimeMs}\u0000${encoding}`;
  }

  get(key) {
    const hit = this.map.get(key);
    if (!hit) return null;
    this.map.delete(key);
    this.map.set(key, hit); // đưa lên cuối
    return hit;
  }

  set(key, buf) {
    if (this.map.has(key)) this.total -= this.map.get(key).length;
    this.map.delete(key);
    if (buf.length > this.maxBytes) return false;
    while (this.total + buf.length > this.maxBytes && this.map.size) {
      const [oldKey, oldBuf] = this.map.entries().next().value;
      this.map.delete(oldKey);
      this.total -= oldBuf.length;
    }
    this.map.set(key, buf);
    this.total += buf.length;
    return true;
  }

  clear() {
    this.map.clear();
    this.total = 0;
  }
}

/** Request điều hướng trang? Accept có text/html và không phải /api/. */
export function wantsHtmlPage(req) {
  try {
    const accept = String(req?.headers?.accept || "").toLowerCase();
    const pathname = String(req?.url || "").split("?")[0];
    return accept.includes("text/html") && !pathname.startsWith("/api/");
  } catch {
    return false;
  }
}

/* -------------------------------------------------------- mẫu kit / ETA */
export const SAMPLE_MASTERS = [
  ["master-9x16.mp4", "9:16"],
  ["master-16x9.mp4", "16:9"],
  ["master-1x1.mp4", "1:1"],
];

/** Tỉ lệ theo tên file master; null nếu không phải master đã biết. */
export function ratioOfMaster(filename) {
  const hit = SAMPLE_MASTERS.find(([name]) => name === filename);
  return hit ? hit[1] : null;
}

/** Các master có thật trong thư mục mẫu, giữ thứ tự 9:16 → 16:9 → 1:1. */
export function sampleMasters(files = []) {
  const set = new Set(files);
  return SAMPLE_MASTERS.filter(([name]) => set.has(name)).map(([filename, ratio]) => ({ filename, ratio }));
}

/** Master đại diện cho kit (ưu tiên 9:16); null nếu chưa render. */
export function pickSampleMaster(files = []) {
  return sampleMasters(files)[0] || null;
}

/** Tên file được phép phát qua /media/samples/<kit>/<file>. */
export function isValidSampleFile(filename) {
  return filename === "poster.jpg" || SAMPLE_MASTERS.some(([name]) => name === filename);
}

export function buildRoutePayload(route) {
  const missing = Array.isArray(route?.missing) ? route.missing : [];
  const passed = Array.isArray(route?.prefilter?.passed) ? route.prefilter.passed : [];
  const kit = route?.kit || route?.selected_kit || null;
  return {
    ok: true,
    kit,
    style: route?.style || null,
    reason: route?.reason || "",
    needAssets: missing.length > 0,
    missing,
    alternatives: passed.filter((id) => id !== kit),
  };
}

function percentileSec(sortedAsc, p) {
  if (!sortedAsc.length) return null;
  const idx = Math.min(sortedAsc.length - 1, Math.max(0, Math.ceil((p / 100) * sortedAsc.length) - 1));
  return Math.round(sortedAsc[idx]);
}

/**
 * ETA dựng video từ mẫu lịch sử.
 * samples: [{ kit, durationSec, endedMs }]
 * Kit có ≥5 mẫu → source "kit"; không đủ → dùng chung "global";
 * chưa có mẫu nào → mặc định 150/480, n:0, source "default".
 */
export function computeEta(samples = [], { kit = "", nowMs = Date.now(), windowDays = 14, minSamples = 5 } = {}) {
  const cutoff = nowMs - windowDays * 24 * 60 * 60 * 1000;
  const valid = samples.filter(
    (s) => Number.isFinite(s?.durationSec) && s.durationSec > 0 && Number.isFinite(s?.endedMs) && s.endedMs >= cutoff
  );
  const build = (rows, source) => {
    const sorted = rows.map((s) => s.durationSec).sort((a, b) => a - b);
    return { kit, p50Sec: percentileSec(sorted, 50), p90Sec: percentileSec(sorted, 90), n: rows.length, source };
  };
  const byKit = kit ? valid.filter((s) => s.kit === kit) : [];
  if (byKit.length >= minSamples) return build(byKit, "kit");
  if (valid.length > 0) return build(valid, "global");
  return { kit, p50Sec: 150, p90Sec: 480, n: 0, source: "default" };
}
