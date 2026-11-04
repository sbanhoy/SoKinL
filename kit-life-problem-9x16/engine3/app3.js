(function () {
"use strict";
/* app3.js — lớp overlay (banner, pill, nhãn ga, caption, mascot) trên cảnh 3D.
 * Không CSS transition: mọi thứ tính từ T để render tất định.
 */
const DATA3 = window.__DATA__;
const CX = 1080, CY = 1920;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (p) => 1 - Math.pow(1 - clamp(p), 3);
const easeInOut = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const backOut = (p) => { p = clamp(p); const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };

const bannerEl = document.getElementById("banner");
const bannerText = document.getElementById("banner-text");
const bannerTab = document.getElementById("banner-tab");
const capEl = document.getElementById("captions");
const capBand = document.getElementById("capband");
const bigEl = document.getElementById("big");
const bigL1 = bigEl.querySelector(".line1");
const bigL2 = bigEl.querySelector(".line2");
const mascotEl = document.getElementById("mascot");
const labelBox = document.getElementById("labels");
const pillBox = document.getElementById("pills");

const VARIANTS = { ticket: { bg: "#F5F0E4", tab: "#FF6A1A" }, hazard: { bg: "#FFC21A", tab: "#101820" }, doc: { bg: "#E9E3D4", tab: "#2FA8E0" }, bill: { bg: "#FFFFFF", tab: "#FF6A1A" } };
let lastBeat = -1;
let labelsFor = -1;

function applyBanner(b) {
  const v = VARIANTS[b.variant || "ticket"] || VARIANTS.ticket;
  bannerEl.querySelector(".txt").style.background = v.bg;
  bannerEl.querySelector(".tab").style.background = v.tab;
  bannerText.textContent = b.text || "";
  bannerTab.textContent = b.tab || "";
  bannerEl.style.display = (b.text || "") === "" ? "none" : "flex";
  const L = (b.text || "").length;
  bannerEl.querySelector(".txt").style.fontSize = (L > 22 ? 42 : L > 19 ? 48 : L > 16 ? 54 : L > 13 ? 60 : 68) + "px";
}

function buildLabels(b) {
  labelBox.innerHTML = "";
  pillBox.innerHTML = "";
  (b.pills || []).forEach((p) => {
    const el = document.createElement("div");
    el.className = "pill tone-" + (p.tone || "cream");
    el.innerHTML = (p.sub ? `<span class="sub">${p.sub}</span>` : "") + `<span class="val">${p.text}</span>`;
    el.style.left = p.x + "px";
    el.style.top = p.y + "px";
    el.dataset.delay = p.delay ?? 0.2;
    pillBox.appendChild(el);
  });
  (b.cutLabels || []).forEach((l) => {
    const el = document.createElement("div");
    el.className = "cutlabel tone-" + (l.tone || "dark");
    el.textContent = l.text;
    el.style.left = l.x + "px";
    el.style.top = l.y + "px";
    el.dataset.delay = 0.45;
    pillBox.appendChild(el);
  });
  (b.pins || []).forEach((pin, i) => {
    const el = document.createElement("div");
    el.className = "pinpin";
    el.dataset.pin = i;
    el.textContent = pin.text;
    el.dataset.delay = pin.delay ?? 0.3;
    labelBox.appendChild(el);
  });
  (b.labels || []).forEach((l) => {
    const el = document.createElement("div");
    el.className = "slabel";
    el.dataset.station = l.station;
    el.dataset.side = l.side || "right";
    el.dataset.dy = l.dy || 0;
    el.textContent = l.text;
    el.dataset.delay = l.delay ?? 0.2;
    labelBox.appendChild(el);
  });
  labelsFor = b.t0;
}

function seekOverlay(T, proj) {
  const BEATS = DATA3.beats;
  let bi = 0;
  for (let i = 0; i < BEATS.length; i++) if (T < BEATS[i].t1) { bi = i; break; }
  const b = BEATS[bi];
  const lt = T - b.t0;

  if (b.t0 !== labelsFor) { applyBanner(b.banner || {}); buildLabels(b); }

  // pill
  [...pillBox.children].forEach((el) => {
    const d = Number(el.dataset.delay);
    const p = clamp((lt - d) / 0.45);
    el.style.opacity = String(clamp(p * 1.6) * (lt > b.t1 - b.t0 - 0.2 ? 0.0 : 1));
    el.style.transform = `translate(-50%,-50%) translateY(${(1 - backOut(p)) * 26}px) scale(${0.92 + 0.08 * backOut(p)})`;
  });

  // nhãn ga bám toạ độ 3D
  [...labelBox.children].forEach((el) => {
    const idx = Number(el.dataset.station);
    const p = proj && proj[idx];
    const d = Number(el.dataset.delay);
    const a = clamp((lt - d) / 0.4);
    if (!p || p.z > 1) { el.style.opacity = "0"; return; }
    el.style.opacity = String(clamp(a * 1.6));
    const side = el.dataset.side;
    const dy = Number(el.dataset.dy) || 0;
    el.style.left = p.x + "px";
    el.style.top = p.y + dy + "px";
    el.style.transform = side === "right" ? "translate(18px,-50%)" : "translate(calc(-100% - 18px),-50%)";
  });

  // pin địa danh (không bám ga)
  [...labelBox.querySelectorAll(".pinpin")].forEach((el) => {
    const i = Number(el.dataset.pin);
    const p = proj && proj.pins ? proj.pins[i] : null;
    const a = clamp((lt - Number(el.dataset.delay)) / 0.4);
    if (!p || p.z > 1) { el.style.opacity = "0"; return; }
    el.style.opacity = String(clamp(a * 1.6));
    const inSafe = p.y > 360 && p.y < 1180;
    if (!inSafe) { el.style.opacity = "0"; return; }
    el.style.left = Math.max(60, Math.min(920, p.x)) + "px";
    el.style.top = p.y + "px";
  });

  // banner
  const bin = easeOut(clamp(lt / 0.32));
  bannerEl.style.opacity = String(bin);
  bannerEl.style.transform = `translateY(${(1 - bin) * -20}px) scale(${0.95 + 0.05 * bin})`;

  // big text
  if (b.big) {
    const p = clamp((lt - 0.2) / 0.55);
    bigEl.style.opacity = String(easeOut(p));
    bigL1.textContent = b.big.line1 || "";
    bigL2.textContent = b.big.line2 || "";
    bigEl.style.transform = `translateY(${(1 - easeOut(p)) * 26}px)`;
  } else bigEl.style.opacity = "0";

  // thước độ sâu (chỉ ở cảnh mặt cắt)
  const cr = document.getElementById("cutruler");
  if (cr) cr.style.opacity = "0";  // đã có thước 3D trong cảnh mặt cắt

  // mascot
  if (b.mascot) {
    const p = backOut(clamp((lt - 0.5) / 0.6));
    mascotEl.style.opacity = String(clamp(p));
    mascotEl.style.transform = `translate(${(1 - clamp(p)) * 50}px, ${(1 - clamp(p)) * 70}px) scale(${0.86 + 0.14 * clamp(p)})`;
  } else mascotEl.style.opacity = "0";

  // caption
  const cap = DATA3.captions.find((c) => T >= c.t0 && T < c.t1);
  if (cap) {
    const cp = clamp((T - cap.t0) / 0.12);
    capEl.textContent = cap.text;
    capEl.style.opacity = String(clamp(cp * 1.4));
    capBand.style.opacity = String(clamp(cp * 1.2) * 0.9);
  } else {
    capEl.style.opacity = "0";
    capBand.style.opacity = "0";
  }
}

window.__overlay = seekOverlay;

/* vòng seek tổng: scene 3D + overlay */
function drawRoute2d(proj) {
  const svg = document.getElementById("route2d");
  if (!svg) return;
  const pts = window.__route2d || [];
  const alt = window.__camAlt || 0;
  if (!pts.length || alt < 6000) { svg.innerHTML = ""; return; }
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const w = alt > 15000 ? 9 : 6;
  const dots = Object.entries(proj || {}).filter(([k, v]) => /^\d+$/.test(k) && v && v.z < 1)
    .map(([k, v]) => `<circle cx="${v.x.toFixed(1)}" cy="${v.y.toFixed(1)}" r="${alt > 15000 ? 9 : 7}" fill="${Number(k) < 3 ? "#ff6a1a" : "#2fa8e0"}" stroke="#f5f0e4" stroke-width="2.5"/>`).join("");
  svg.innerHTML = dots + `<path d="${d}" fill="none" stroke="#0a1119" stroke-width="${w + 7}" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
    <path d="${d}" fill="none" stroke="#ff6a1a" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="#ffd9a8" stroke-width="${Math.max(2, w - 4)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>`;
}

window.__seek = (T) => {
  const proj = window.__seek3 ? window.__seek3(T) : null;
  seekOverlay(T, proj);
  drawRoute2d(proj);
  lastBeat = 0;
};

(async () => {
  // chờ scene 3D sẵn sàng + texture nạp xong
  const t0 = Date.now();
  while (!window.__sceneReady && Date.now() - t0 < 60000) await new Promise((r) => setTimeout(r, 100));
  while (window.__pendingTex && window.__pendingTex() > 0 && Date.now() - t0 < 90000) await new Promise((r) => setTimeout(r, 120));
  window.__seek(0);
  await new Promise((r) => setTimeout(r, 200));
  window.__ready = true;
})();

})();
