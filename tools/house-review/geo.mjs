#!/usr/bin/env node
// geo.mjs — lấy toạ độ (Nominatim) + tuyến đường thật (OSRM) cho các điểm tiện ích quanh 1 dự án.
// Dùng: node tools/house-review/geo.mjs --config out/house-review/<id>/map.json
// map.json: { "origin": {"label":"Sunview Town","q":"..."} | {"coord":[lng,lat]},
//             "profile": "driving" | "foot",
//             "stops": [{"label":"Chợ đầu mối Thủ Đức","q":"..."} | {"coord":[lng,lat]}] }
// Ra: cùng thư mục, file <id>-spokes.json → nạp vào project.json ở khoá "map".
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
const cfgPath = arg("config");
if (!cfgPath) { console.error("thiếu --config"); process.exit(2); }
const CFG = JSON.parse(readFileSync(cfgPath, "utf8"));
const DIR = path.dirname(path.resolve(cfgPath));
const UA = "content-creator-geo/1.0 (house-review kit)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Nominatim bị chặn DNS trên máy này (2026-11-01) → dùng Photon (cũng dựng từ OSM), dự phòng Nominatim.
async function geocode(q, near) {
  const p = new URLSearchParams({ q, limit: "3" });
  if (near) { p.set("lat", String(near[1])); p.set("lon", String(near[0])); }
  try {
    const r = await fetch(`https://photon.komoot.io/api/?${p}`, { headers: { "User-Agent": UA } });
    if (r.ok) {
      const j = await r.json();
      const feats = j.features || [];
      const f = feats.find((x) => /Vi[eệ]t Nam/i.test((x.properties || {}).country || "")) || feats[0];
      if (f) return f.geometry.coordinates;
    }
  } catch {}
  try {
    const params = new URLSearchParams({ q, format: "json", limit: "1", countrycodes: "vn" });
    const r = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { headers: { "User-Agent": UA } });
    if (!r.ok) return null;
    const j = await r.json();
    return j.length ? [parseFloat(j[0].lon), parseFloat(j[0].lat)] : null;
  } catch { return null; }
}

async function route(a, b, profile) {
  const url = `https://router.project-osrm.org/route/v1/${profile}/${a[0]},${a[1]};${b[0]},${b[1]}?overview=full&geometries=geojson`;
  const r = await fetch(url, { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error("osrm " + r.status);
  const d = await r.json();
  const rt = d.routes && d.routes[0];
  if (!rt) throw new Error("osrm: không có tuyến");
  return { km: +(rt.distance / 1000).toFixed(2), minutes: Math.max(1, Math.round(rt.duration / 60)), line: rt.geometry.coordinates };
}

const origin = CFG.origin.coord || await geocode(CFG.origin.q, null);
if (!origin) throw new Error("không geocode được gốc: " + CFG.origin.q);
console.log("gốc", CFG.origin.label || "", origin.join(","));

const spokes = [];
for (const s of CFG.stops) {
  let coord = s.coord;
  if (!coord) { coord = await geocode(s.q, origin); await sleep(1100); }
  if (!coord) { console.warn("BỎ (không tìm thấy):", s.q); continue; }
  const rt = await route(origin, coord, CFG.profile || "driving");
  await sleep(300);
  spokes.push({ label: s.label, coord, km: rt.km, minutes: rt.minutes, line: rt.line });
  console.log(`  ${s.label}: ${rt.km} km · ${rt.minutes} phút · ${rt.line.length} điểm`);
}

const out = {
  origin: { label: CFG.origin.label || "", coord: origin },
  profile: CFG.profile || "driving",
  source: "OSRM (router.project-osrm.org) + Nominatim, truy cập " + new Date().toISOString().slice(0, 10),
  spokes,
};
const outPath = arg("out", path.join(DIR, path.basename(cfgPath, ".json") + "-spokes.json"));
writeFileSync(outPath, JSON.stringify(out, null, 1));
console.log("→", outPath);
