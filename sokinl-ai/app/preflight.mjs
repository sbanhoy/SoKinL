// Environment preflight: everything both kits need, with concrete install hints.
// [2026-11-06 Cloud Offload]: Tự động bơm cấu hình Command-Code (`deepseek/deepseek-v4.1-flash`)
// từ `.agents/state/cmdcode.env` vào `envFor()` để mọi tiến trình con của Studio (simple-draft,
// refine-script, reviewer, auto-rescue) ưu tiên chạy trên Cloud DeepSeek V4.1 Flash (Thinking + Vision 1M),
// giảm tải tối đa RAM/CPU/GPU cho Mac mini.
import { existsSync, statSync, readFileSync, accessSync, mkdirSync, constants as fsConstants } from "node:fs";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { SKILLS_DIR, KIT_LIST } from "./kits.mjs";

const HOME = os.homedir();
const AGENTVID = path.join(HOME, ".agentvid");
const WORKSPACE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const CMD_ENV_FILE = path.join(WORKSPACE_ROOT, ".agents", "state", "cmdcode.env");
// [2026-11-10 Não mạnh hơn]: gateway codex.fosta.app có model `cx/gpt-6.1-sol` (vision + reasoning).
// Có FOSTA_KEY thì Studio viết kịch bản bằng model đó; thiếu thì giữ nguyên Command-Code.
const FOSTA_ENV_FILE = path.join(WORKSPACE_ROOT, ".agents", "state", "fosta.env");
const FOSTA_BASE_URL = "https://codex.fosta.app/v1";
const FOSTA_MODEL = "cx/gpt-6.1-sol";

/** Đọc 1 khoá theo thứ tự: process.env trước, rồi file .env dạng KEY=value. Không log giá trị. */
function readEnvKey(envName, file) {
  if (process.env[envName]) return process.env[envName].trim();
  try {
    if (!existsSync(file)) return "";
    for (const line of readFileSync(file, "utf8").split("\n")) {
      const m = line.match(new RegExp("^\\s*" + envName + "\\s*=\\s*(.+)\\s*$"));
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {}
  return "";
}

function readCmdApiKey() {
  // Cho phép đổi đường dẫn file trong test (SOKINL_CMD_ENV_FILE=/khong/co).
  return readEnvKey("CMD_API_KEY", process.env.SOKINL_CMD_ENV_FILE || CMD_ENV_FILE);
}

function readFostaKey() {
  // Cho phép đổi đường dẫn file trong test (SOKINL_FOSTA_ENV_FILE=/khong/co).
  return readEnvKey("FOSTA_KEY", process.env.SOKINL_FOSTA_ENV_FILE || FOSTA_ENV_FILE);
}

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

  const cmdKey = readCmdApiKey();
  const fostaKey = readFostaKey();
  add(
    "cloudOffload",
    fostaKey ? `Cloud Offload (${FOSTA_MODEL})` : "Cloud Offload (deepseek/deepseek-v4.1-flash)",
    !!(fostaKey || cmdKey),
    fostaKey
      ? `codex.fosta.app · ${FOSTA_MODEL} (vision + reasoning 500k, làm não viết kịch bản)`
      : cmdKey
        ? "Command-Code GOAT (Thinking + Vision 1M, giảm tải Mac mini)"
        : "chưa có FOSTA_KEY / CMD_API_KEY",
    fostaKey ? "đặt FOSTA_KEY trong .agents/state/fosta.env" : ".agents/bin/cmdcode set-key <CMD_API_KEY>"
  );

  const musicCacheDir = path.join(WORKSPACE_ROOT, "assets", "music-cache");
  const hasMusicCache = existsSync(path.join(musicCacheDir, "index.json"));
  add(
    "flowMusicCache",
    "Google Flow Music Cache (40 kits)",
    hasMusicCache,
    hasMusicCache ? `${musicCacheDir} (0% CPU khi dựng)` : "chưa khởi tạo cache nhạc nền",
    "node tools/seed-flow-music-cache.mjs"
  );

  for (const kit of KIT_LIST) {
    const dir = path.join(SKILLS_DIR, kit.skillName);
    const ok = existsSync(path.join(dir, "SKILL.md"));
    checks.push({
      id: `skill-${kit.id}`,
      label: `Skill ${kit.name}`,
      ok,
      detail: ok ? dir : "chưa cài vào ~/.claude/skills",
      hint: `giải nén kit vào ${SKILLS_DIR}/${kit.skillName}`,
      optional: true,
    });
  }

  add("workspace", "Workspace ghi được", existsSync(WORKSPACE_ROOT), WORKSPACE_ROOT, "mở app từ workspace Content Creater");

  const keys = ["SONIOX_API_KEY", "GEMINI_API_KEY", "ELEVENLABS_API_KEY"].filter((k) => process.env[k]);
  add("keys", "API keys (tuỳ chọn)", true, keys.length ? keys.join(", ") : "dùng DeepSeek V4.1 Flash Cloud + VieNeu + Flow Music Cache",
    "không bắt buộc; có SONIOX_API_KEY thì align chuẩn hơn");

  return { ok: checks.every((c) => c.ok || c.optional || c.id === "keys"), checks, checkedAt: new Date().toISOString() };
}

if (process.argv[1] && process.argv[1].endsWith("preflight.mjs")) {
  preflight().then((r) => {
    for (const c of r.checks) console.log(`${c.ok ? "✓" : c.optional ? "–" : "✗"} ${c.label.padEnd(42)} ${c.detail}${c.optional && !c.ok ? " (tuỳ chọn — chỉ cần khi dùng kit này)" : ""}`);
    process.exit(r.ok ? 0 : 1);
  });
}

/**
 * npm cache của tiến trình con PHẢI nằm trong workspace.
 *
 * VÌ SAO: fail-analysis nhóm 6 (2 job 05/11) — `npm` ghi vào `$HOME/.npm` có file root-owned
 * (`~/.npm/_cacache` do lần chạy sudo cũ) nên hyperframes chết EPERM giữa lúc render. Cache nằm
 * trong workspace thì không bao giờ đụng file root-owned ở $HOME, và vẫn tái dùng cache có sẵn
 * (197 MB) để khỏi tải lại package. Không tạo cache mới ở $HOME.
 */
function usableCacheDir(candidates) {
  for (const dir of candidates) {
    try {
      if (existsSync(dir)) {
        accessSync(dir, fsConstants.W_OK);
        return dir;
      }
    } catch {}
  }
  const fallback = candidates[candidates.length - 1];
  try {
    mkdirSync(fallback, { recursive: true });
    accessSync(fallback, fsConstants.W_OK);
    return fallback;
  } catch {
    return null;
  }
}

export function npmCacheDir() {
  const candidates = [
    path.join(WORKSPACE_ROOT, ".cache", "npm"), // cache lớn có sẵn từ trước
    path.join(WORKSPACE_ROOT, "tmp", "npm-cache"),
    path.join(WORKSPACE_ROOT, ".studio", "tmp", "npm-cache"),
  ];
  return usableCacheDir(candidates);
}

export function envFor(kit) {
  // /opt/homebrew/bin đứng trước PATH kế thừa: launchd của Studio không mang PATH của shell
  // (ffprobe/ffmpeg/node nằm ở đây), thiếu nó là "spawn ffprobe ENOENT" — nhóm 6/10.
  const pathParts = [
    path.join(AGENTVID, "py", "bin"),
    "/opt/homebrew/bin",
    "/opt/homebrew/sbin",
    "/usr/local/bin",
    process.env.PATH || "/usr/bin:/bin:/usr/sbin:/sbin",
  ];
  const cmdKey = readCmdApiKey();
  const fostaKey = readFostaKey();
  let cloudEnv = {};
  if (fostaKey) {
    cloudEnv = {
      CLOUD_LLM_PROVIDER: process.env.CLOUD_LLM_PROVIDER || "openai",
      CLOUD_LLM_BASE_URL: process.env.CLOUD_LLM_BASE_URL || FOSTA_BASE_URL,
      CLOUD_LLM_API_KEY: process.env.CLOUD_LLM_API_KEY || fostaKey,
      CLOUD_LLM_MODEL: process.env.CLOUD_LLM_MODEL || FOSTA_MODEL,
      REVIEW_VISION_MODEL: process.env.REVIEW_VISION_MODEL || process.env.CLOUD_LLM_MODEL || FOSTA_MODEL,
    };
    // Giữ CMD_API_KEY cho các công cụ cũ nếu máy còn key đó; không có thì thôi.
    if (cmdKey) cloudEnv.CMD_API_KEY = cmdKey;
  } else if (cmdKey) {
    cloudEnv = {
      CMD_API_KEY: cmdKey,
      CLOUD_LLM_PROVIDER: process.env.CLOUD_LLM_PROVIDER || "openai",
      CLOUD_LLM_BASE_URL: process.env.CLOUD_LLM_BASE_URL || "https://api.commandcode.ai/provider/v1",
      CLOUD_LLM_API_KEY: process.env.CLOUD_LLM_API_KEY || cmdKey,
      CLOUD_LLM_MODEL: process.env.CLOUD_LLM_MODEL || "deepseek/deepseek-v4.1-flash",
      COMMAND_CODE_MODEL: process.env.COMMAND_CODE_MODEL || "deepseek/deepseek-v4.1-flash",
      REVIEW_VISION_MODEL: process.env.REVIEW_VISION_MODEL || "deepseek/deepseek-v4.1-flash",
    };
  }

  const env = {
    ...process.env,
    ...cloudEnv,
    PATH: [...new Set(pathParts)].join(":"),
    PYTHONIOENCODING: "utf-8",
  };
  // npm luôn dùng cache trong workspace (npm đọc biến thường `npm_config_cache`, không phải NPM_CONFIG_CACHE).
  const cacheDir = npmCacheDir();
  if (cacheDir) {
    env.npm_config_cache = cacheDir;
    env.NPM_CONFIG_CACHE = cacheDir;
  }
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
