#!/usr/bin/env node
// self-test.mjs — Tự kiểm tra gate với 2 fixture (clean và dirty)
import { writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { RULES } from "./rules.mjs";

const FIXTURES_DIR = path.resolve("tools/gsap-gate/fixtures");
mkdirSync(FIXTURES_DIR, { recursive: true });

const CLEAN_FILE = path.join(FIXTURES_DIR, "clean.html");
const DIRTY_FILE = path.join(FIXTURES_DIR, "dirty.html");

// 1. Tạo file sạch (tuân thủ 100% GSAP-CONTRACT)
const CLEAN_CONTENT = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <title>Clean Studio Engine</title>
  <style>
    .title { opacity: 0; }
  </style>
</head>
<body>
  <div id="root">
    <div id="bar"></div>
  </div>
  <script>
    gsap.registerPlugin(MotionPathPlugin, DrawSVGPlugin, SplitText);

    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: "power3.out", duration: 0.5 },
    });
    window.__timelines = { main: tl };

    tl.fromTo(".title", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, immediateRender: false }, "hook+=0.2");
    tl.fromTo(".fade", { opacity: 1 }, { opacity: 0, duration: 0.2 }, 0);

    // gsap-gate: allow G-COMP-02 Cần đổi width thanh tiến độ trực tiếp
    window.renderAt = async function(t) {
      tl.time(t, false);
      const bar = document.getElementById("bar");
      if (bar) bar.style.width = (t * 10) + "px";
      await new Promise((r) => requestAnimationFrame(r));
    };
  </script>
</body>
</html>`;

// 2. Tạo file bẩn (chứa đầy đủ các vi phạm theo 16 mã)
const DIRTY_CONTENT = `<!DOCTYPE html>
<html>
<head>
  <title>Dirty Studio Engine</title>
  <style>
    /* G-COMP-01: keyframes trong engine */
    @keyframes pulse { 0% { opacity: 0; } 100% { opacity: 1; } }

    /* G-COMP-03: > 6 selector will-change */
    .w1 { will-change: transform; }
    .w2 { will-change: opacity; }
    .w3 { will-change: top; }
    .w4 { will-change: left; }
    .w5 { will-change: width; }
    .w6 { will-change: height; }
    .w7 { will-change: filter; }
  </style>
</head>
<body>
  <!-- G-SEEK-04: Thieu driver frame va timeline -->
  <script>
    // G-SEEK-01: Date.now()
    const now = Date.now();

    // G-SEEK-02: Math.random()
    const rand = Math.random();

    // G-SEEK-03: gsap.timeline không paused: true
    const badTl = gsap.timeline({ defaults: { duration: 1 } });

    // G-SEEK-05: setInterval
    setInterval(() => {}, 1000);

    // G-SEEK-06: requestAnimationFrame sai vi tri
    requestAnimationFrame(() => {});

    // G-SEEK-07: gsap.ticker
    gsap.ticker.fps(30);

    // G-TL-01: delay trong tween
    badTl.to(".box", { delay: 0.5, x: 100 });

    // G-TL-02: fromTo ở mốc > 0 thiếu immediateRender: false
    badTl.fromTo(".box", { x: 0 }, { x: 100 }, "start+=0.5");

    // G-COMP-02: style.width trong hàm animate
    function animateLoop(t) {
      document.body.style.width = "100px";
    }

    // G-PLUG-01: SplitText chưa registerPlugin
    SplitText.create(".txt", { type: "chars" });

    // G-UTIL-01: tự viết clamp01
    const clamp01 = (v) => Math.min(1, Math.max(0, v));

    // G-PERF-01: force3D: true toàn cục
    gsap.config({ force3D: true });

    // G-RULE-01: miễn trừ thiếu lý do
    // gsap-gate: allow G-SEEK-01
  </script>
</body>
</html>`;

writeFileSync(CLEAN_FILE, CLEAN_CONTENT, "utf8");
writeFileSync(DIRTY_FILE, DIRTY_CONTENT, "utf8");

function runGate(args) {
  try {
    const stdout = execFileSync("node", ["tools/gsap-gate/check.mjs", ...args], {
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    return { status: 0, stdout, stderr: "" };
  } catch (err) {
    return { status: err.status || 1, stdout: err.stdout || "", stderr: err.stderr || "" };
  }
}

// Kiểm tra 1: File sạch
const cleanRes = runGate(["--path", CLEAN_FILE, "--json", "--strict"]);
if (cleanRes.status !== 0) {
  console.error("FAIL: File sạch bị exit code != 0");
  console.error(cleanRes.stdout);
  process.exit(1);
}

const cleanJson = JSON.parse(cleanRes.stdout);
if (cleanJson.summary.errors !== 0) {
  console.error(`FAIL: File sạch có ${cleanJson.summary.errors} error!`);
  console.error(cleanJson.findings);
  process.exit(1);
}

// Kiểm tra 2: File bẩn
const dirtyStrictRes = runGate(["--path", DIRTY_FILE, "--strict"]);
if (dirtyStrictRes.status !== 1) {
  console.error(`FAIL: File bẩn với --strict kỳ vọng exit 1 nhưng nhận ${dirtyStrictRes.status}`);
  process.exit(1);
}

const dirtyRes = runGate(["--path", DIRTY_FILE, "--json"]);
const dirtyJson = JSON.parse(dirtyRes.stdout);

const expectedCodes = new Set(RULES.map((r) => r.id));
const foundCodes = new Set(dirtyJson.findings.map((f) => f.code));

const missingCodes = [];
for (const code of expectedCodes) {
  if (!foundCodes.has(code)) {
    missingCodes.push(code);
  }
}

const extraCodes = [];
for (const code of foundCodes) {
  if (!expectedCodes.has(code)) {
    extraCodes.push(code);
  }
}

if (missingCodes.length > 0 || extraCodes.length > 0) {
  console.error("FAIL: Tập mã vi phạm không khớp kỳ vọng!");
  if (missingCodes.length > 0) console.error("Thiếu mã:", missingCodes);
  if (extraCodes.length > 0) console.error("Thừa mã:", extraCodes);
  process.exit(1);
}

// Kiểm tra chi tiết từng rule
let passedCount = 0;
for (const code of expectedCodes) {
  const ruleFindings = dirtyJson.findings.filter((f) => f.code === code);
  if (ruleFindings.length > 0) {
    passedCount++;
  }
}

console.log(`SELF-TEST PASS ${passedCount}/${expectedCodes.size}`);
process.exit(0);
