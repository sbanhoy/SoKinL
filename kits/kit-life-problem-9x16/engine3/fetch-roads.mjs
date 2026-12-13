#!/usr/bin/env node
/** fetch-roads.mjs — đường phố + mặt nước OSM cho lớp "vector map" khi cận cảnh. */
import fs from "node:fs";
const UA = { "User-Agent": "sokinl-kit-life-problem/3.0" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function ov(q) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST", headers: { ...UA, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ data: q })
      });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } catch (e) { await sleep(1500 + i * 1500); }
  }
  return null;
}
const BBOX = "10.755,106.680,10.835,106.775";
const tiers = [
  { name: "primary", q: `[out:json][timeout:60];way["highway"~"^(motorway|trunk|primary)$"](${BBOX});out geom;` },
  { name: "secondary", q: `[out:json][timeout:60];way["highway"~"^(secondary|tertiary)$"](${BBOX});out geom;` },
  { name: "water", q: `[out:json][timeout:60];way["natural"="water"](${BBOX});out geom;` }
];
const out = {};
for (const t of tiers) {
  const d = await ov(t.q);
  const lines = [];
  if (d) for (const el of d.elements) {
    if (!el.geometry || el.geometry.length < 2) continue;
    lines.push(el.geometry.map((p) => [+p.lat.toFixed(6), +p.lon.toFixed(6)]));
  }
  out[t.name] = lines;
  console.log(`[roads] ${t.name}: ${lines.length}`);
  await sleep(800);
}
fs.writeFileSync("assets/osm/roads.json", JSON.stringify(out), "utf8");
console.log("[roads] → assets/osm/roads.json");
