#!/usr/bin/env node
/**
 * power-gate.mjs — Cổng Cưỡng Chế Sức Mạnh (Power Enforcement Gate) cho Studio & DSH
 *
 * Mục đích:
 *   Chặn bệnh "làm chay / lười nạp skill & tool mạnh" của DSH và worker.
 *   1. --prescribe <task.md|dir> : xuất Power Bundle (skill + tool + gate bắt buộc)
 *   2. --check <project_dir>     : kiểm tra dự án video/UI có thực sự dùng vũ khí mạnh
 *                                  (GSAP 3.14 plugins / MotionTiers / Three.js, gsap-gate,
 *                                   impeccable, safe-box, motionEnergy) thay vì slide tĩnh.
 *   3. --audit-monthly           : quét toàn bộ skill & tool, phân loại HOT / LIBRARY / ARCHIVE
 *                                  mà KHÔNG gỡ nhầm vũ khí chiến lược.
 *
 * Dùng:
 *   node tools/power-gate.mjs --check <project_dir> [--strict] [--json]
 *   node tools/power-gate.mjs --prescribe <task.md|project_dir>
 *   node tools/power-gate.mjs --audit-monthly
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");

const args = process.argv.slice(2);
const hasFlag = (f) => args.includes(f);
const getFlag = (f, dflt = null) => {
  const idx = args.indexOf(f);
  if (idx >= 0 && args[idx + 1] && !args[idx + 1].startsWith("--")) return args[idx + 1];
  const eq = args.find((a) => a.startsWith(`${f}=`));
  return eq ? eq.slice(f.length + 1) : dflt;
};

function walkFiles(dir, exts = [".html", ".js", ".mjs", ".css"], depth = 0, out = []) {
  if (depth > 3 || !fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".git", ".hyperframes", "history", "archive", "vendor", "out", "renders", "snapshots"].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, exts, depth + 1, out);
    else if (exts.some((ext) => e.name.endsWith(ext))) out.push(p);
  }
  return out;
}

function checkProject(targetDir, strict = false) {
  const abs = path.resolve(ROOT, targetDir);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isDirectory()) {
    console.error(`power-gate: không tìm thấy thư mục dự án: ${abs}`);
    process.exit(2);
  }

  const files = walkFiles(abs);
  const codeBlob = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");

  const hasGsap = /\bgsap\.(timeline|to|fromTo|from|set|registerPlugin)\b/.test(codeBlob);
  const hasMotionTiers = /\bMotionTiers\b|motion-tiers\.js/.test(codeBlob);
  const hasGsapPlugins = /\b(SplitText|DrawSVGPlugin|Flip|MotionPathPlugin|CustomEase|MorphSVGPlugin)\b/.test(codeBlob);
  const hasThree3D = /\bTHREE\b|three\.module|three\.min\.js|WebGLRenderer/.test(codeBlob);
  const hasCustomCanvasEngine = /\brenderAt\s*=|\b__timelines\b/.test(codeBlob);

  // 1. Kiểm tra mức độ vận dụng vũ khí chuyển động (Motion Power Score)
  const powerSignals = [];
  if (hasGsap) powerSignals.push("GSAP Core/Timeline");
  if (hasGsapPlugins) powerSignals.push("GSAP Plugins (SplitText/DrawSVG/Flip/MotionPath)");
  if (hasMotionTiers) powerSignals.push("MotionTiers V5 (enterHero/enterCard/enterText/sheen/rhythm)");
  if (hasThree3D) powerSignals.push("Three.js / WebGL 3D");
  if (hasCustomCanvasEngine) powerSignals.push("Seek-safe Frame Engine (__timelines / renderAt)");

  // 2. Chạy GSAP Gate nếu dự án dùng GSAP
  let gsapErrors = 0;
  let gsapWarns = 0;
  if (hasGsap) {
    // gsap-gate gọi process.exit sớm: qua pipe chỉ xả được ~64 KB đầu của JSON (đo 09/12: 64 KB / 680 KB)
    // → parse hỏng → trước đây lặng lẽ tính 0 lỗi. Ghi ra file tạm để nhận đủ JSON.
    const dumpDir = fs.mkdtempSync(path.join(os.tmpdir(), "power-gate-"));
    const dump = path.join(dumpDir, "gsap.json");
    const fd = fs.openSync(dump, "w");
    let gRun; // giữ để chẩn đoán stderr khi cần
    try {
      gRun = spawnSync(process.execPath, [path.join(ROOT, "tools/gsap-gate/check.mjs"), "--path", abs, "--json"], {
        cwd: ROOT,
        stdio: ["ignore", fd, "pipe"],
      });
    } finally {
      fs.closeSync(fd);
    }
    try {
      const gJson = JSON.parse(fs.readFileSync(dump, "utf8"));
      gsapErrors = Number(gJson.summary?.errors ?? gJson.summary?.error ?? gJson.errors ?? 0);
      gsapWarns = Number(gJson.summary?.warns ?? gJson.summary?.warnings ?? gJson.summary?.warn ?? gJson.warnings ?? 0);
    } catch {
      // Không đọc được kết quả thì không được coi là sạch.
      gsapErrors = 1;
    } finally {
      fs.rmSync(dumpDir, { recursive: true, force: true });
    }
  }

  // 3. Kiểm tra QC & Motion Energy nếu đã có file MP4 đầu ra
  let qcVerdict = "no-mp4";
  let motionEnergyOk = null;
  const dirName = path.basename(abs);
  // kit nằm ở kits/kit-<id>/ nhưng bản render ở out/<id>/ — phải bỏ tiền tố "kit-" khi dò
  const outSlug = dirName.startsWith("kit-") ? dirName.slice(4) : dirName;
  const qcCandidates = [
    path.join(abs, "out/qc.json"),
    path.join(abs, "renders/qc.json"),
    path.join(ROOT, "out", dirName, "qc.json"),
    path.join(ROOT, "out", outSlug, "qc.json"),
  ];
  const qcFile = qcCandidates.find((p) => fs.existsSync(p));
  if (qcFile) {
    try {
      const qc = JSON.parse(fs.readFileSync(qcFile, "utf8"));
      qcVerdict = qc.verdict || "unverified";
      motionEnergyOk = qc.checks?.motionEnergy ?? null;
    } catch {
      qcVerdict = "unreadable";
    }
  }

  // 4. Kiểm tra nhận diện kit (`sokinl-kit.json` hoặc `hyperframes.json` hoặc `spec.md`)
  const hasKitMeta = ["sokinl-kit.json", "hyperframes.json", "project.json", "spec.md", "PLAYBOOK.md"].some((fn) =>
    fs.existsSync(path.join(abs, fn))
  );

  const problems = [];
  const advices = [];

  if (files.length > 0 && powerSignals.length === 0) {
    problems.push("Dự án chưa tích hợp vũ khí chuyển động (thiếu GSAP / MotionTiers / Three.js / renderAt)");
  }
  if (hasGsap && !hasGsapPlugins && !hasMotionTiers && !hasThree3D) {
    advices.push("Đang dùng GSAP cơ bản nhưng chưa kích hoạt SplitText/DrawSVG/Flip hoặc MotionTiers V5 — nên nạp `gsap-plugins` + `motion-design`");
  }
  if (gsapErrors > 0) {
    problems.push(`GSAP Gate phát hiện ${gsapErrors} lỗi error (vi phạm seek-safe S1-S3)`);
  }
  if (qcVerdict !== "no-mp4" && qcVerdict !== "pass") {
    problems.push(`QC video chưa đạt (verdict=${qcVerdict}${motionEnergyOk === false ? ", motionEnergy=FAIL" : ""})`);
  }
  if (!hasKitMeta) {
    advices.push("Thiếu file định danh dự án (`sokinl-kit.json` / `spec.md` / `project.json`)");
  }

  const ok = problems.length === 0 && (!strict || advices.length === 0);
  const report = {
    project: path.relative(ROOT, abs) || ".",
    ok,
    powerSignals,
    gsapGate: { errors: gsapErrors, warnings: gsapWarns },
    qc: { file: qcFile ? path.relative(ROOT, qcFile) : null, verdict: qcVerdict, motionEnergy: motionEnergyOk },
    problems,
    advices,
  };

  if (hasFlag("--json")) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`=== POWER GATE: ${report.project} ===`);
    console.log(`Vũ khí đã kích hoạt (${powerSignals.length}): ${powerSignals.join(" · ") || "CHƯA CÓ"}`);
    console.log(`GSAP Gate          : ${gsapErrors} error, ${gsapWarns} warn`);
    console.log(`QC & Motion Energy : ${qcVerdict} (motionEnergy=${motionEnergyOk ?? "chưa đo"})`);
    if (problems.length) {
      console.log(`LỖI CẦN SỬA (${problems.length}):`);
      for (const p of problems) console.log(`  ✗ ${p}`);
    }
    if (advices.length) {
      console.log(`ĐỀ XUẤT NÂNG CẤP (${advices.length}):`);
      for (const a of advices) console.log(`  ! ${a}`);
    }
    console.log(`KẾT LUẬN: ${ok ? "PASS" : "FAIL"}`);
  }
  process.exit(ok ? 0 : 1);
}

function runPrescribe(target) {
  const r = spawnSync("bash", [path.join(ROOT, "tools/skill-router.sh"), "--for-task", target], {
    cwd: ROOT,
    encoding: "utf8",
  });
  process.stdout.write(r.stdout || "");
  process.stderr.write(r.stderr || "");
  process.exit(r.status ?? 0);
}

function runMonthlyAudit() {
  console.log("=== KIỂM KÊ VŨ KHÍ ĐỊNH KỲ (POWER ARSENAL AUDIT) ===");
  const s1 = spawnSync("bash", [path.join(ROOT, "tools/skill-router.sh"), "--stats"], { cwd: ROOT, encoding: "utf8" });
  process.stdout.write(s1.stdout || "");
  const s2 = spawnSync(process.execPath, [path.join(ROOT, "tools/tool-registry/registry.mjs"), "validate"], { cwd: ROOT, encoding: "utf8" });
  console.log("Tool Registry:", (s2.stdout || "").trim());
  const s3 = spawnSync(process.execPath, [path.join(ROOT, "tools/kit-gate/theme-gate.mjs")], { cwd: ROOT, encoding: "utf8" });
  const tail = (s3.stdout || "").trim().split("\n").slice(-4).join("\n");
  console.log(tail);
  console.log("\nNguyên tắc bảo toàn sức mạnh:");
  console.log("  1. CẤM gỡ các skill thuộc trục Motion/GSAP/3D/Impeccable/Emil/Superpowers chỉ vì DSH quên gọi.");
  console.log("  2. Skill phụ trợ ít dùng chuyển sang tầng LIBRARY (`python3 tools/skill-tiers.py --plan`), gọi qua `skill-router.sh`.");
  console.log("  3. Script kiểm thử mốc ngày cũ (`*-1029`, `*-1030`) dọn vào `_archive/oneoff-scripts-2026-10/`.");
}

if (hasFlag("--prescribe")) {
  runPrescribe(getFlag("--prescribe", "."));
} else if (hasFlag("--check")) {
  checkProject(getFlag("--check", "."), hasFlag("--strict"));
} else if (hasFlag("--audit-monthly")) {
  runMonthlyAudit();
} else {
  console.log("Dùng: node tools/power-gate.mjs --check <dir> [--strict] [--json] | --prescribe <task|dir> | --audit-monthly");
}
