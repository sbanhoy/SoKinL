import test from "node:test";
import assert from "node:assert/strict";
import { brotliDecompressSync, gunzipSync } from "node:zlib";
import {
  DEFAULT_HOME_PAGE,
  isValidHomePath,
  createHomeResolver,
  parseAcceptEncoding,
  chooseEncoding,
  compressBuffer,
  compressJsonBody,
  CompressionCache,
  wantsHtmlPage,
  sampleMasters,
  pickSampleMaster,
  isValidSampleFile,
  buildRoutePayload,
  computeEta,
} from "./http-extras.mjs";

test("isValidHomePath chỉ nhận /<a-z0-9->.html", () => {
  assert.equal(isValidHomePath("/studio-next.html"), true);
  assert.equal(isValidHomePath("/a1-b2.html"), true);
  assert.equal(isValidHomePath("/studio_3d.html"), false);
  assert.equal(isValidHomePath("../etc/passwd"), false);
  assert.equal(isValidHomePath("/x.html?y=1"), false);
  assert.equal(isValidHomePath("https://evil/x.html"), false);
});

function fakeFs({ files = {}, mtimes = {} } = {}) {
  return {
    existsSync: (p) => Object.prototype.hasOwnProperty.call(files, p),
    readFileSync: (p) => {
      if (!Object.prototype.hasOwnProperty.call(files, p)) throw new Error("ENOENT");
      return files[p];
    },
    statSync: (p) => {
      if (!Object.prototype.hasOwnProperty.call(files, p)) throw new Error("ENOENT");
      return { mtimeMs: mtimes[p] ?? 1 };
    },
    join: (a, b) => `${a}/${b}`,
  };
}

test("home: mặc định khi chưa có site.json", () => {
  const get = createHomeResolver({ webDir: "/w", siteFile: "/s.json", deps: fakeFs() });
  assert.equal(get(), DEFAULT_HOME_PAGE);
});

test("home: đọc site.json, kiểm mtime lại tối đa 2 giây", () => {
  const files = { "/s.json": JSON.stringify({ home: "/studio-next.html" }), "/w/studio-next.html": "<h1>next</h1>" };
  const mtimes = { "/s.json": 100 };
  let clock = 0;
  const get = createHomeResolver({
    webDir: "/w",
    siteFile: "/s.json",
    deps: fakeFs({ files, mtimes }),
    now: () => clock,
  });
  assert.equal(get(), "/studio-next.html");
  // File đổi nhưng chưa quá 2 giây → vẫn cache giá trị cũ.
  mtimes["/s.json"] = 200;
  files["/s.json"] = JSON.stringify({ home: "/khac.html" });
  files["/w/khac.html"] = "x";
  clock = 1500;
  assert.equal(get(), "/studio-next.html");
  clock = 2500;
  assert.equal(get(), "/khac.html");
});

test("home: SOKINL_HOME_PAGE thắng file, nhưng phải có file thật", () => {
  const files = { "/w/a.html": "a", "/w/studio-3d-live.html": "x" };
  const envOK = createHomeResolver({ webDir: "/w", siteFile: "/s.json", envPage: "/a.html", deps: fakeFs({ files }) });
  assert.equal(envOK(), "/a.html");
  const envMiss = createHomeResolver({ webDir: "/w", siteFile: "/s.json", envPage: "/khong-co.html", deps: fakeFs({ files }) });
  assert.equal(envMiss(), DEFAULT_HOME_PAGE);
});

test("home: site.json hỏng hoặc trỏ file không tồn tại → mặc định", () => {
  const bad = createHomeResolver({
    webDir: "/w",
    siteFile: "/s.json",
    deps: fakeFs({ files: { "/s.json": "{not json" } }),
  });
  assert.equal(bad(), DEFAULT_HOME_PAGE);
  const missing = createHomeResolver({
    webDir: "/w",
    siteFile: "/s.json",
    deps: fakeFs({ files: { "/s.json": JSON.stringify({ home: "/khong-co.html" }) } }),
  });
  assert.equal(missing(), DEFAULT_HOME_PAGE);
});

test("parseAcceptEncoding tôn trọng q-value và q=0", () => {
  assert.deepEqual(parseAcceptEncoding("br, gzip"), { br: 1, gzip: 1 });
  assert.deepEqual(parseAcceptEncoding("gzip;q=0, br;q=0"), { br: 0, gzip: 0 });
  assert.deepEqual(parseAcceptEncoding("gzip, br;q=0.4"), { br: 0.4, gzip: 1 });
  assert.deepEqual(parseAcceptEncoding(""), { br: 0, gzip: 0 });
});

test("chooseEncoding: chọn br trước gzip, bỏ media và ext lạ", () => {
  assert.equal(chooseEncoding("gzip, br", ".html"), "br");
  assert.equal(chooseEncoding("gzip", ".js"), "gzip");
  assert.equal(chooseEncoding("br", ".mp4"), null);
  assert.equal(chooseEncoding("br", ".woff2"), null);
  assert.equal(chooseEncoding("", ".css"), null);
});

test("compressBuffer giải nén trùng byte gốc (br + gzip)", () => {
  const raw = Buffer.from("<html>" + "xin chào ".repeat(400) + "</html>");
  const br = compressBuffer(raw, "br");
  assert.ok(br.length < raw.length);
  assert.deepEqual(brotliDecompressSync(br), raw);
  const gz = compressBuffer(raw, "gzip");
  assert.deepEqual(gunzipSync(gz), raw);
  assert.equal(compressBuffer(raw, null), raw);
});

test("compressJsonBody: chỉ nén khi > 1 KB và client nhận encoding", () => {
  const small = JSON.stringify({ ok: true });
  assert.deepEqual(compressJsonBody(small, "br").encoding, null);
  const big = JSON.stringify({ rows: Array.from({ length: 200 }, (_, i) => `hàng ${i}`) });
  const br = compressJsonBody(big, "gzip, br");
  assert.equal(br.encoding, "br");
  assert.deepEqual(brotliDecompressSync(br.body), Buffer.from(big));
  const none = compressJsonBody(big, "");
  assert.equal(none.encoding, null);
  const zero = compressJsonBody(big, "br;q=0, gzip;q=0");
  assert.equal(zero.encoding, null);
  const gz = compressJsonBody(big, "gzip");
  assert.equal(gz.encoding, "gzip");
  assert.deepEqual(gunzipSync(gz.body), Buffer.from(big));
});

test("CompressionCache: key theo path+mtime+encoding, LRU và trần 30 MB", () => {
  const cache = new CompressionCache({ maxBytes: 100 });
  const k1 = CompressionCache.key("/a.html", 1, "br");
  const k2 = CompressionCache.key("/b.html", 1, "br");
  assert.equal(cache.set(k1, Buffer.alloc(60)), true);
  assert.equal(cache.set(k2, Buffer.alloc(60)), true);
  assert.equal(cache.total, 60);
  assert.equal(cache.get(k1), null); // bị đẩy ra
  assert.ok(cache.get(k2));
  assert.equal(cache.set(CompressionCache.key("/c.html", 1, "br"), Buffer.alloc(101)), false);
  assert.equal(cache.total, 60);
  cache.clear();
  assert.equal(cache.total, 0);
});

test("wantsHtmlPage: chỉ request điều hướng, không /api/", () => {
  assert.equal(wantsHtmlPage({ headers: { accept: "text/html,application/xhtml+xml" }, url: "/abc" }), true);
  assert.equal(wantsHtmlPage({ headers: { accept: "text/html" }, url: "/api/abc" }), false);
  assert.equal(wantsHtmlPage({ headers: { accept: "application/json" }, url: "/abc" }), false);
  assert.equal(wantsHtmlPage({ headers: { accept: "text/html" }, url: "/x.js?v=1" }), true);
});

test("mẫu kit: nhận master 16x9/1x1 và trả tỉ lệ thật", () => {
  assert.deepEqual(pickSampleMaster(["poster.jpg", "master-16x9.mp4"]), { filename: "master-16x9.mp4", ratio: "16:9" });
  assert.deepEqual(pickSampleMaster(["master-1x1.mp4", "master-16x9.mp4"]).ratio, "16:9");
  assert.deepEqual(pickSampleMaster(["master-9x16.mp4"]).ratio, "9:16");
  assert.deepEqual(
    sampleMasters(["master-1x1.mp4", "master-9x16.mp4"]).map((m) => m.ratio),
    ["9:16", "1:1"]
  );
  assert.equal(pickSampleMaster(["poster.jpg"]), null);
  assert.equal(isValidSampleFile("master-16x9.mp4"), true);
  assert.equal(isValidSampleFile("poster.jpg"), true);
  assert.equal(isValidSampleFile("../secret.mp4"), false);
});

test("buildRoutePayload: đủ trường, alternatives bỏ kit đã chọn", () => {
  const payload = buildRoutePayload({
    kit: "tech",
    style: "clean",
    reason: "Phù hợp",
    missing: ["nguồn"],
    prefilter: { passed: ["tech", "explainer"] },
  });
  assert.deepEqual(payload, {
    ok: true,
    kit: "tech",
    style: "clean",
    reason: "Phù hợp",
    needAssets: true,
    missing: ["nguồn"],
    alternatives: ["explainer"],
  });
  assert.equal(buildRoutePayload({ kit: "x" }).needAssets, false);
});

test("computeEta: ưu tiên kit khi đủ 5 mẫu, không đủ thì dùng chung, rỗng thì mặc định", () => {
  const nowMs = 1_700_000_000_000;
  const day = 24 * 60 * 60 * 1000;
  const sample = (kit, durationSec, ageDays) => ({ kit, durationSec, endedMs: nowMs - ageDays * day });
  const five = Array.from({ length: 5 }, (_, i) => sample("tech", 100 + i * 10, 1));
  const eta = computeEta(five, { kit: "tech", nowMs });
  assert.equal(eta.source, "kit");
  assert.equal(eta.n, 5);
  assert.ok(eta.p50Sec > 0 && eta.p90Sec >= eta.p50Sec);

  const four = five.slice(0, 4);
  const globalEta = computeEta([...four, sample("farm", 300, 2)], { kit: "tech", nowMs });
  assert.equal(globalEta.source, "global");
  assert.equal(globalEta.n, 5);

  assert.deepEqual(computeEta([], { kit: "tech", nowMs }), {
    kit: "tech",
    p50Sec: 150,
    p90Sec: 480,
    n: 0,
    source: "default",
  });

  const old = Array.from({ length: 6 }, (_, i) => sample("tech", 90, 20 + i));
  assert.equal(computeEta(old, { kit: "tech", nowMs }).source, "default");
});
