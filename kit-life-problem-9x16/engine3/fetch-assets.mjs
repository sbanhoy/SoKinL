#!/usr/bin/env node
/**
 * fetch-assets.mjs — tải dữ liệu THẬT cho engine 3D của kit life-problem.
 *
 *   1. Tuyến metro số 1 (OSM relation 11919222): polyline + 14 ga toạ độ thật
 *   2. Ảnh vệ tinh ESRI World Imagery: tile z14 (toàn tuyến) + z16 (nội đô chi tiết)
 *   3. Footprint nhà có chiều cao (OSM building) quanh các ga lớn
 *
 * Chạy: node engine3/fetch-assets.mjs [--skip-sat] [--skip-buildings]
 * Ra:  assets/osm/line1.json · assets/osm/buildings.json · assets/sat/*.jpg · assets/sat/manifest.json
 *
 * License ghi ở MUSIC-LICENSE.md: ảnh vệ tinh © Esri/Maxar (ghi nguồn trong mô tả video),
 * dữ liệu OSM © OpenStreetMap contributors (ODbL).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_OSM = path.join(KIT, "assets/osm");
const OUT_SAT = path.join(KIT, "assets/sat");
const UA = { "User-Agent": "sokinl-kit-life-problem/2.0 (local render; contact: long)" };
const args = process.argv.slice(2);
fs.mkdirSync(OUT_OSM, { recursive: true });
fs.mkdirSync(OUT_SAT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- 1. tuyến metro ---------------- */
function buildLine(relPath) {
  const raw = JSON.parse(fs.readFileSync(relPath, "utf8"));
  const rel = raw.elements[0];
  const stations = rel.members.filter((m) => m.type === "node")
    .map((m) => ({ lat: m.lat, lon: m.lon, role: m.role }));
  const ways = rel.members.filter((m) => m.type === "way" && m.geometry)
    .map((m) => m.geometry.map((p) => ({ lat: p.lat, lon: p.lon })));

  // nối các way thành 1 polyline liên tục bằng nearest-neighbour
  const key = (p) => `${p.lat.toFixed(6)},${p.lon.toFixed(6)}`;
  const used = new Array(ways.length).fill(false);
  const startIdx = 0;
  let poly = ways[startIdx].slice();
  used[startIdx] = true;
  let guard = 0;
  while (used.some((u) => !u) && guard++ < 100) {
    const tail = poly[poly.length - 1];
    let best = -1, bestD = Infinity, reverse = false;
    for (let i = 0; i < ways.length; i++) {
      if (used[i]) continue;
      const w = ways[i];
      const dHead = Math.hypot(w[0].lat - tail.lat, w[0].lon - tail.lon);
      const dTail = Math.hypot(w[w.length - 1].lat - tail.lat, w[w.length - 1].lon - tail.lon);
      if (dHead < bestD) { bestD = dHead; best = i; reverse = false; }
      if (dTail < bestD) { bestD = dTail; best = i; reverse = true; }
    }
    if (best < 0) break;
    const w = reverse ? ways[best].slice().reverse() : ways[best];
    poly = poly.concat(w.slice(1));
    used[best] = true;
  }
  // đảm bảo chiều Bến Thành → Suối Tiên
  if (poly[0].lat > poly[poly.length - 1].lat) poly.reverse();
  // 14 ga xếp theo vị trí dọc tuyến
  const proj = (p) => {
    let bestI = 0, bestD = Infinity;
    poly.forEach((q, i) => { const d = (q.lat - p.lat) ** 2 + (q.lon - p.lon) ** 2; if (d < bestD) { bestD = d; bestI = i; } });
    return bestI;
  };
  const ordered = stations.map((s) => ({ ...s, at: proj(s) })).sort((a, b) => a.at - b.at);
  return { poly, stations: ordered };
}

const line = buildLine(path.join(OUT_OSM, "route-raw.json"));
fs.writeFileSync(path.join(OUT_OSM, "line1.json"), JSON.stringify(line), "utf8");
console.log(`[osm] tuyến: ${line.poly.length} điểm · ${line.stations.length} ga`);

/* ---------------- 2. ảnh vệ tinh ---------------- */
const LON2X = (lon, z) => ((lon + 180) / 360) * 2 ** z;
const LAT2Y = (lat, z) => {
  const r = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z;
};
const X2LON = (x, z) => (x / 2 ** z) * 360 - 180;
const Y2LAT = (y, z) => {
  const n = Math.PI - (2 * Math.PI * y) / 2 ** z;
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
};

async function fetchTile(z, x, y, file) {
  if (fs.existsSync(file) && fs.statSync(file).size > 2000) return "cache";
  const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(url, { headers: UA });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length < 2000) throw new Error("tile rỗng");
      fs.writeFileSync(file, buf);
      return "ok";
    } catch (e) {
      await sleep(400 + attempt * 800);
    }
  }
  return "fail";
}

async function buildSat(name, z, bounds) {
  const x0 = Math.floor(LON2X(bounds.west, z)), x1 = Math.floor(LON2X(bounds.east, z));
  const y0 = Math.floor(LAT2Y(bounds.north, z)), y1 = Math.floor(LAT2Y(bounds.south, z));
  const dir = path.join(OUT_SAT, name);
  fs.mkdirSync(dir, { recursive: true });
  const tiles = [];
  let ok = 0, fail = 0, cache = 0;
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      const file = path.join(dir, `${z}_${x}_${y}.jpg`);
      const st = await fetchTile(z, x, y, file);
      if (st === "fail") { fail++; continue; }
      if (st === "cache") cache++; else ok++;
      tiles.push({
        z, x, y,
        west: X2LON(x, z), east: X2LON(x + 1, z),
        north: Y2LAT(y, z), south: Y2LAT(y + 1, z),
        file: path.relative(KIT, file)
      });
      if ((ok + cache) % 40 === 0) process.stdout.write(`\r[sat:${name}] ${ok + cache} tile`);
    }
  }
  console.log(`\r[sat:${name}] ${tiles.length} tile (${ok} mới, ${cache} cache, ${fail} lỗi)`);
  return { name, zoom: z, tiles };
}

if (!args.includes("--skip-sat")) {
  const layers = [];
  layers.push(await buildSat("z14", 14, { north: 10.905, south: 10.745, west: 106.660, east: 106.880 }));
  layers.push(await buildSat("z16", 16, { north: 10.812, south: 10.762, west: 106.688, east: 106.742 }));
  fs.writeFileSync(path.join(OUT_SAT, "manifest.json"), JSON.stringify({ layers }, null, 1), "utf8");
  console.log(`[sat] manifest: ${layers.reduce((n, l) => n + l.tiles.length, 0)} tile`);
}

/* ---------------- 3. footprint nhà ---------------- */
async function overpass(query) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const r = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST", headers: { ...UA, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ data: query })
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      await sleep(1500 + attempt * 2000);
    }
  }
  return null;
}

if (!args.includes("--skip-buildings")) {
  const zones = [
    { name: "ben-thanh", lat: 10.7735, lon: 106.7005, d: 0.0075 },
    { name: "nha-hat", lat: 10.7790, lon: 106.7060, d: 0.0060 },
    { name: "ba-son", lat: 10.7880, lon: 106.7105, d: 0.0060 },
    { name: "tan-cang", lat: 10.7986, lon: 106.7233, d: 0.0055 },
    { name: "thao-dien", lat: 10.8005, lon: 106.7337, d: 0.0055 },
    { name: "an-phu", lat: 10.8022, lon: 106.7422, d: 0.0055 },
    { name: "rach-chiec", lat: 10.8086, lon: 106.7553, d: 0.0055 },
    { name: "thu-duc", lat: 10.8464, lon: 106.7716, d: 0.0060 },
    { name: "suoi-tien", lat: 10.8796, lon: 106.8141, d: 0.0060 }
  ];
  const buildings = [];
  for (const zn of zones) {
    const bbox = `${(zn.lat - zn.d).toFixed(5)},${(zn.lon - zn.d).toFixed(5)},${(zn.lat + zn.d).toFixed(5)},${(zn.lon + zn.d).toFixed(5)}`;
    const data = await overpass(`[out:json][timeout:40];way["building"](${bbox});out geom;`);
    if (!data) { console.log(`[bld] ${zn.name}: lỗi, bỏ qua`); continue; }
    let n = 0;
    for (const el of data.elements) {
      if (!el.geometry || el.geometry.length < 3) continue;
      const t = el.tags || {};
      const lv = Number(t["building:levels"]);
      const hTag = Number(t.height);
      const h = Number.isFinite(hTag) && hTag > 1 ? hTag : Number.isFinite(lv) && lv > 0 ? lv * 3.3 : 6 + (el.id % 5) * 2.4;
      buildings.push({
        id: el.id, zone: zn.name, h: Math.max(3, Math.min(90, h)),
        pts: el.geometry.map((p) => [Number(p.lat.toFixed(6)), Number(p.lon.toFixed(6))])
      });
      n++;
    }
    console.log(`[bld] ${zn.name}: ${n} nhà`);
    await sleep(600);
  }
  fs.writeFileSync(path.join(OUT_OSM, "buildings.json"), JSON.stringify(buildings), "utf8");
  console.log(`[bld] tổng ${buildings.length} footprint`);
}
