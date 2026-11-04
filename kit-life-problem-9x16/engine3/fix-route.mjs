/** fix-route.mjs — sắp lại polyline tuyến metro theo hình chiếu lên chuỗi 14 ga.
 * (cách nối way nearest-neighbour bị zig-zag → 35 km thay vì ~20 km)
 */
import fs from "node:fs";
const p = "assets/osm/line1.json";
const L = JSON.parse(fs.readFileSync(p, "utf8"));
const raw = JSON.parse(fs.readFileSync("assets/osm/route-raw.json", "utf8")).elements[0];
const M_LAT = 110540, M_LON = 111320 * Math.cos((10.823 * Math.PI) / 180);
const toXY = (q) => ({ x: q.lon * M_LON, y: q.lat * M_LAT });

// chuỗi ga: sắp theo khoảng cách tới Bến Thành dọc trục tuyến (lat giảm dần từ Suối Tiên)
const stations = L.stations.slice().sort((a, b) => b.lat - a.lat); // Suối Tiên → Bến Thành
const chain = stations.map(toXY);

function projOnChain(pt) {
  let best = { d: Infinity, t: 0 };
  let acc = 0;
  for (let i = 0; i < chain.length - 1; i++) {
    const a = chain[i], b = chain[i + 1];
    const vx = b.x - a.x, vy = b.y - a.y;
    const len2 = vx * vx + vy * vy;
    let t = ((pt.x - a.x) * vx + (pt.y - a.y) * vy) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = a.x + vx * t, py = a.y + vy * t;
    const d = Math.hypot(pt.x - px, pt.y - py);
    if (d < best.d) best = { d, t: (i + t) / (chain.length - 1) };
    acc += Math.sqrt(len2);
  }
  return best;
}

const pts = [];
for (const m of raw.members) {
  if (m.type !== "way" || !m.geometry) continue;
  for (const q of m.geometry) {
    const xy = toXY(q);
    const pr = projOnChain(xy);
    if (pr.d > 900) continue; // bỏ điểm lạc (way không thuộc trục chính)
    pts.push({ lat: q.lat, lon: q.lon, t: pr.t, d: pr.d });
  }
}
pts.sort((a, b) => a.t - b.t);
// khử trùng lặp + làm mượt nhẹ
const out = [];
for (const q of pts) {
  const last = out[out.length - 1];
  if (last && Math.hypot((q.lon - last.lon) * M_LON, (q.lat - last.lat) * M_LAT) < 25) continue;
  out.push({ lat: q.lat, lon: q.lon });
}
if (out[0].lat > out[out.length - 1].lat) out.reverse();

// ga xếp lại theo hình chiếu trên polyline mới
const projOnPoly = (s) => {
  let best = 0, bd = Infinity;
  out.forEach((q, i) => { const d = Math.hypot((q.lon - s.lon) * M_LON, (q.lat - s.lat) * M_LAT); if (d < bd) { bd = d; best = i; } });
  return best;
};
const st = L.stations.map((s) => ({ ...s, at: projOnPoly(s) })).sort((a, b) => a.at - b.at);
let km = 0;
for (let i = 0; i < out.length - 1; i++) km += Math.hypot((out[i + 1].lon - out[i].lon) * M_LON, (out[i + 1].lat - out[i].lat) * M_LAT);
fs.writeFileSync(p, JSON.stringify({ poly: out, stations: st }), "utf8");
console.log(`[fix-route] ${out.length} điểm · ${(km / 1000).toFixed(2)} km · ${st.length} ga`);
