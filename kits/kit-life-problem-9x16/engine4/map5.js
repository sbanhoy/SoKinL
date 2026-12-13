/* map5.js — tầng bản đồ bằng MapLibre GL (thay three.js tự vẽ).
 * v9 (crossfade): 
 *  - camera nội suy theo ZOOM (log) thay vì altitude → cú bay đều tốc độ, không giật
 *  - vệ tinh ESRI ↔ vector positron: crossfade liên tục theo độ cao (không còn công tắc nhị phân)
 *  - lớp sương "atmosphere" đỉnh ở giữa dải chuyển → hai ngôn ngữ bản đồ hoà vào nhau
 *  - nhãn thành phố/đường + tuyến metro luôn nằm TRÊN vệ tinh → có điểm neo xuyên suốt
 *  - toà nhà 3D: ramp fill-extrusion-opacity thay vì bật/tắt visibility
 *  - mặt cắt: crossfade #map ↔ #cutwrap thay vì tắt đèn đột ngột
 */
const DATA = window.__DATA__;
const BEATS = DATA.beats;
const KEEP_LABELS = new Set(["water_name_point_label", "water_name_line_label", "waterway_line_label",
  "highway-name-major", "highway-name-minor", "label_city", "label_city_capital", "label_state"]);
const HIDE_BY_RULE = (id) => !KEEP_LABELS.has(id);

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const altToZoom = (alt) => clamp(16.15 - Math.log2(Math.max(120, alt) / 480), 8.5, 17.2);
const zToAlt = (z) => 480 * Math.pow(2, 16.15 - z);
const zToPitch = (z) => clamp(61.5 - (16.15 - z) * 7.46, 26, 64);

/* dải chuyển cảnh: z >= FAR_Z0 = vector thuần, z <= FAR_Z1 = vệ tinh thuần
   (fade TUYẾN TÍNH theo zoom: tốc độ đổi đều, không dốc ở giữa như smoothstep) */
const FAR_Z0 = 15.20;   // ≈ 930 m
const FAR_Z1 = 11.30;   // ≈ 13.900 m
const CUT_FADE = 0.55;            // giây crossfade vào/ra mặt cắt

const map = new maplibregl.Map({
  container: "map", style: "file:///Users/luongthanhvanlong/VScode/Content%20Creater/kit-life-problem-9x16/assets/maplibre/style-light.json",
  center: [106.7005, 10.7765], zoom: 15.2, pitch: 55, bearing: 26,
  attributionControl: false, antialias: true, fadeDuration: 200, preserveDrawingBuffer: true
});
window.__map = map;
map.setPadding({ top: 210, bottom: 280, right: 150, left: 40 });

const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

map.on("load", async () => {
  // ẩn nhãn rác
  map.getStyle().layers.forEach((l) => {
    if (l.type === "symbol" && HIDE_BY_RULE(l.id)) map.setLayoutProperty(l.id, "visibility", "none");
  });

  // mốc chèn: ngay dưới lớp symbol đầu tiên → vệ tinh + sương nằm dưới nhãn
  const firstSymbol = (map.getStyle().layers.find((l) => l.type === "symbol") || {}).id;
  const below = firstSymbol ? [firstSymbol] : [];

  // vệ tinh ESRI — luôn ở dưới cùng của nhóm nền, opacity do crossfade điều khiển
  map.addSource("sat", { type: "raster", tiles: [ESRI], tileSize: 256, maxzoom: 19, attribution: "© Esri, Maxar" });
  map.addLayer({ id: "sat-layer", type: "raster", source: "sat",
    paint: { "raster-opacity": 0, "raster-saturation": -0.18, "raster-contrast": 0.04, "raster-brightness-min": 0.03 } }, ...below);

  // lớp sương khí quyển: đỉnh 0.34 khi hai lớp đang chồng nhau 50/50
  map.addLayer({ id: "haze", type: "background",
    paint: { "background-color": "#c3ccd4", "background-opacity": 0 } }, ...below);

  // 3D building theo height có sẵn trong tiles — opacity ramp, không bật/tắt
  if (map.getLayer("building")) map.removeLayer("building");
  map.addLayer({
    id: "b3d", type: "fill-extrusion", source: "openmaptiles", "source-layer": "building",
    paint: {
      "fill-extrusion-color": ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 6], 0, "#f4f7fa", 40, "#dfe7ef", 120, "#cfdae5"],
      "fill-extrusion-height": ["coalesce", ["get", "render_height"], ["get", "height"], 7],
      "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
      "fill-extrusion-opacity": 0, "fill-extrusion-vertical-gradient": true
    }
  }, ...below);

  // tuyến + ga (GeoJSON OSM thật) — trên cùng, luôn nhìn thấy qua mọi cú chuyển
  const geo = await new Promise((res) => {
    const x = new XMLHttpRequest();
    x.open("GET", "../assets/osm/line1.geojson"); x.onload = () => res(JSON.parse(x.responseText)); x.onerror = () => res(null); x.send();
  }).catch(() => null);
  if (geo) {
    map.addSource("line1", { type: "geojson", data: geo });
    const base = { layout: { "line-cap": "round", "line-join": "round" }, filter: ["==", ["get", "kind"], "line"] };
    map.addLayer({ id: "l-casing", type: "line", source: "line1", ...base, paint: { "line-color": "#0a1119", "line-width": ["interpolate", ["linear"], ["zoom"], 9, 4, 13, 9, 17, 16], "line-opacity": 0.9 } });
    map.addLayer({ id: "l-glow", type: "line", source: "line1", ...base, paint: { "line-color": "#ff6a1a", "line-width": ["interpolate", ["linear"], ["zoom"], 9, 10, 13, 18, 17, 26], "line-blur": 10, "line-opacity": 0.45 } });
    map.addLayer({ id: "l-main", type: "line", source: "line1", ...base, paint: { "line-color": "#ff6a1a", "line-width": ["interpolate", ["linear"], ["zoom"], 9, 3, 13, 6, 17, 11] } });
    map.addLayer({ id: "st-dot", type: "circle", source: "line1", filter: ["==", ["get", "kind"], "station"],
      paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, 4, 13, 6, 17, 9], "circle-color": ["case", ["get", "under"], "#ff6a1a", "#2fa8e0"], "circle-stroke-color": "#f5f0e4", "circle-stroke-width": 2 } });
  }
  window.__ready = true;
});

function beatAt(T) { for (let i = 0; i < BEATS.length; i++) if (T < BEATS[i].t1) return i; return BEATS.length - 1; }

/* độ mờ của tấm mặt cắt — fade vào đầu beat, fade ra trước khi beat kết thúc */
function cutOpacity(T, b) {
  if (b.mode !== "cutaway") return 0;
  return ease(Math.min(clamp((T - b.t0) / CUT_FADE), clamp((b.t1 - T) / CUT_FADE)));
}

window.__seekMap = (T) => {
  const bi = beatAt(T);
  const b = BEATS[bi];
  const prev = bi > 0 ? BEATS[bi - 1] : b;
  const p = ease(Math.min(1, (T - b.t0) / 1.5));
  const lerp = (a, c) => a + (c - a) * p;

  // nội suy ZOOM (thang log) chứ không phải độ cao tuyến tính → tốc độ bay đều mắt nhìn
  const za = altToZoom(prev.cam.alt), zb = altToZoom(b.cam.alt);
  const z = za + (zb - za) * p;
  const alt = zToAlt(z);
  map.jumpTo({
    center: [lerp(prev.cam.lon, b.cam.lon), lerp(prev.cam.lat, b.cam.lat)],
    zoom: z, pitch: zToPitch(z), bearing: 26
  });

  // ---- crossfade vệ tinh ↔ vector (liên tục, không công tắc) ----
  const fl = clamp((FAR_Z0 - z) / (FAR_Z0 - FAR_Z1));  // tuyến tính
  const f = 0.5 * fl + 0.5 * smoothstep(FAR_Z0, FAR_Z1, z);  // + smoothstep: mềm hai đầu, không gãy khúc
  if (map.getLayer("sat-layer")) map.setPaintProperty("sat-layer", "raster-opacity", f);
  if (map.getLayer("haze")) map.setPaintProperty("haze", "background-opacity", 0.40 * 4 * f * (1 - f));

  // ---- toà nhà 3D: ramp độ mờ ----
  const bf = 1 - smoothstep(6000, 14000, alt);
  if (map.getLayer("b3d")) {
    map.setLayoutProperty("b3d", "visibility", bf > 0.02 ? "visible" : "none");
    map.setPaintProperty("b3d", "fill-extrusion-opacity", 0.97 * bf);
  }

  // tuyến + ga: giữ nguyên qua mọi cú chuyển (điểm neo thị giác)
  ["l-casing", "l-glow", "l-main", "st-dot"].forEach((id) => {
    if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", "visible");
  });

  // ---- mặt cắt: fade ĐƠN — chỉ mờ dần tấm sơ đồ đè lên map (map giữ nguyên 100%)
  // (dim cả map + hiện sơ đồ = fade kép → hụt sáng ở giữa)
  const cut = cutOpacity(T, b);
  map.getContainer().style.opacity = "1";
  const cw = document.getElementById("cutwrap");
  if (cw) cw.style.opacity = String(cut);

  window.__lastBeat = bi;
  return { zoom: z, alt, sat: f, cut };
};

window.__idle = () => new Promise((res) => { if (map.areTilesLoaded()) return res(); map.once("idle", res); setTimeout(res, 450); });

/* nạp trước tile cho cả dải chuyển cảnh → không còn ô trống/nhảy tile giữa cú bay */
window.__preloadFar = async () => {
  const seen = new Set();
  const jump = async (lat, lon, z) => {
    const k = `${lat.toFixed(2)},${lon.toFixed(2)},${z.toFixed(1)}`;
    if (seen.has(k)) return; seen.add(k);
    map.jumpTo({ center: [lon, lat], zoom: z, pitch: zToPitch(z), bearing: 26 });
    await window.__idle();
  };
  for (let i = 1; i < BEATS.length; i++) {
    const a = BEATS[i - 1].cam, c = BEATS[i].cam;
    const za = altToZoom(a.alt), zc = altToZoom(c.alt);
    if (Math.max(za, zc) < FAR_Z0) continue;              // cả hai đầu đều gần → bỏ
    const lo = Math.min(za, zc), hi = Math.max(za, zc);
    for (let z = hi; z >= lo - 1e-6; z -= 0.75) {
      const t = (z - za) / (zc - za || 1);
      await jump(a.lat + (c.lat - a.lat) * t, a.lon + (c.lon - a.lon) * t, z);
    }
    await jump(c.lat, c.lon, zc);
  }
  await jump(BEATS[0].cam.lat, BEATS[0].cam.lon, altToZoom(BEATS[0].cam.alt));
  return seen.size;
};

const ol = (window.__overlay = null);
// overlay (banner/pill/caption) dùng lại logic engine3
(async () => {
  while (!window.__ready) await new Promise((r) => setTimeout(r, 60));
  await document.fonts.ready;
  window.__seekReady = true;
})();
