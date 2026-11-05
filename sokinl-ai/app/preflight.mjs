// Environment preflight: everything both kits need, with concrete install hints.
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { SKILLS_DIR, KIT_LIST } from "./kits.mjs";

const HOME = os.homedir();
const AGENTVID = path.join(HOME, ".agentvid");

function which(bin) {
  return new Promise((resolve) => {
    execFile("/usr/bin/env", ["bash", "-lc", `command -v ${bin}`], { timeout: 5000 }, (err, stdout) => {
      resolve(err ? null : String(stdout).trim().split("\n")[0]);
    });
  });
}

function version(bin, args = ["--version"]) {
  return new Promise((resolve) => {
    execFile(bin, args, { timeout: 8000 }, (err, stdout, stderr) => {
      resolve(err ? null : String(stdout || stderr).trim().split("\n")[0]);
    });
  });
}

function pyOk(python, code) {
  return new Promise((resolve) => {
    execFile(python, ["-c", code], { timeout: 15000 }, (err) => resolve(!err));
  });
}

export async function preflight() {
  const checks = [];
  const add = (id, label, ok, detail, hint) => checks.push({ id, label, ok, detail, hint });

  const node = await which("node");
  add("node", "Node.js", !!node, node ? await version(node) : "không thấy", "cài Node 20+ (brew install node)");

  const ffmpeg = await which("ffmpeg");
  add("ffmpeg", "FFmpeg + ffprobe", !!ffmpeg, ffmpeg ? await version(ffmpeg, ["-version"]) : "không thấy",
    "brew install ffmpeg (nếu lỗi libx265 thì brew upgrade ffmpeg)");

  const magick = await which("magick");
  add("magick", "ImageMagick 7 (magick)", !!magick, magick ? await version(magick, ["-version"]) : "không thấy",
    "brew install imagemagick");

  const npx = await which("npx");
  const hfCache = path.join(HOME, ".cache", "hyperframes");
  add("hyperframes", "HyperFrames 0.8.75", !!npx && existsSync(hfCache), existsSync(hfCache) ? "cache Chromium có sẵn" : "chưa warm cache",
    "npx --yes hyperframes@0.8.75 --version (tự tải Chromium lần đầu)");

  const py = path.join(AGENTVID, "py", "bin", "python");
  const pyOkRes = existsSync(py) ? await pyOk(py, "import numpy, scipy, PIL; print('ok')") : false;
  add("pipelinePy", "Python pipeline (numpy/scipy/pillow)", pyOkRes, pyOkRes ? py : "thiếu env ~/.agentvid/py",
    "python3.12 -m venv ~/.agentvid/py && ~/.agentvid/py/bin/pip install numpy scipy pillow");

  const voicePy = path.join(AGENTVID, "vieneu-env", "bin", "python");
  const voiceOk = existsSync(voicePy) ? await pyOk(voicePy, "import vieneu; print('ok')") : false;
  add("vieneu", "VieNeu voice (local, free)", voiceOk, voiceOk ? voicePy : "thiếu env ~/.agentvid/vieneu-env",
    "python <skill>/scripts/setup-vieneu.py --align");

  const alignOk = existsSync(voicePy) ? await pyOk(voicePy, "import faster_whisper; print('ok')") : false;
  add("aligner", "Word aligner (faster-whisper)", alignOk, alignOk ? "local recogniser có sẵn" : "chưa cài",
    "python <skill>/scripts/setup-vieneu.py --align; nếu lỗi PyAV: uv pip install av==15.1.0 --python ~/.agentvid/vieneu-env/bin/python");

  for (const kit of KIT_LIST) {
    const dir = path.join(SKILLS_DIR, kit.skillName);
    const ok = existsSync(path.join(dir, "SKILL.md"));
    // [FIX 2026-11-05]: skill theo kit là chỉ tiêu "tuỳ chọn" — thiếu skill của một kit chưa dùng
    // không được làm cả máy chủ báo đỏ (toast "Máy chủ còn thiếu công cụ" hiện ở mọi trang).
    // Kit thiếu skill vẫn hiện ✗ trong tab Kiểm tra máy chủ, và sẽ chặn đúng lúc tạo video của kit đó.
    checks.push({
      id: `skill-${kit.id}`,
      label: `Skill ${kit.name}`,
      ok,
      detail: ok ? dir : "chưa cài vào ~/.claude/skills",
      hint: `giải nén kit vào ${SKILLS_DIR}/${kit.skillName}`,
      optional: true,
    });
  }

  const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
  add("workspace", "Workspace ghi được", existsSync(workspace), workspace, "mở app từ workspace Content Creater");

  const keys = ["SONIOX_API_KEY", "GEMINI_API_KEY", "ELEVENLABS_API_KEY"].filter((k) => process.env[k]);
  add("keys", "API keys (tuỳ chọn)", true, keys.length ? keys.join(", ") : "không có key — dùng VieNeu + synth CC0 (miễn phí)",
    "không bắt buộc; có SONIOX_API_KEY thì align chuẩn hơn, có GEMINI/ELEVENLABS thì thêm giọng/nhạc cloud");

  return { ok: checks.every((c) => c.ok || c.optional || c.id === "keys"), checks, checkedAt: new Date().toISOString() };
}

if (process.argv[1] && process.argv[1].endsWith("preflight.mjs")) {
  preflight().then((r) => {
    for (const c of r.checks) console.log(`${c.ok ? "✓" : c.optional ? "–" : "✗"} ${c.label.padEnd(38)} ${c.detail}${c.optional && !c.ok ? " (tuỳ chọn — chỉ cần khi dùng kit này)" : ""}`);
    process.exit(r.ok ? 0 : 1);
  });
}

export function envFor(kit) {
  const pathParts = [
    path.join(AGENTVID, "py", "bin"),
    process.env.PATH || "/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin",
  ];
  const env = { ...process.env, PATH: pathParts.join(":"), PYTHONIOENCODING: "utf-8" };
  if (kit?.id === "tech") env.AGENTVID_WHISPER_MODEL = env.AGENTVID_WHISPER_MODEL || "medium";
  env.HF_HUB_DISABLE_SYMLINKS_WARNING = "1";
  return env;
}

export function statSafe(p) {
  try {
    return statSync(p);
  } catch {
    return null;
  }
}
